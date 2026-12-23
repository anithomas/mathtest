// Tests firestore.rules in the Firestore emulator: who can open which course's records.
// Needs Java and the emulator jar (Firebase CLI downloads it, or see storage.googleapis.com/firebase-preview-drop/emulator/).
// Usage: node scripts/test-firestore-rules.mjs path/to/cloud-firestore-emulator.jar
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const jar = process.argv[2];
if (!jar || !fs.existsSync(jar)) { console.error('Usage: node scripts/test-firestore-rules.mjs path/to/cloud-firestore-emulator.jar'); process.exit(2); }
const RULES = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'firestore.rules');
const PORT = 8787, BASE = `http://127.0.0.1:${PORT}/v1/projects/demo-rules/databases/(default)/documents`;
const COURSES = [...fs.readFileSync(RULES, 'utf8').matchAll(/hasCourseAccess\('(\w+)'\)/g)].map(m => m[1]);

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (uid, email) => `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, email, email_verified: true, iss: 'https://securetoken.google.com/demo-rules', aud: 'demo-rules', iat: 1, exp: 9999999999, auth_time: 1, firebase: { sign_in_provider: 'google.com', identities: {} } })}.`;
const value = v => v === null ? { nullValue: null } : Array.isArray(v) ? { arrayValue: { values: v.map(value) } } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v };
const body = o => JSON.stringify({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, value(v)])) });
const call = (method, doc, who, data) => fetch(`${BASE}/${doc}`, { method, headers: { 'content-type': 'application/json', ...(who ? { authorization: `Bearer ${who}` } : {}) }, body: data && body(data) }).then(r => r.status);
// A missing document that may be read answers 404, a refused one 403.
const canRead = async (doc, who) => { const s = await call('GET', doc, who); if (![200, 404, 403].includes(s)) throw new Error(`GET ${doc}: ${s}`); return s !== 403; };
const canWrite = async (doc, who, data = { email: 'x' }) => { const s = await call('PATCH', doc, who, data); if (![200, 403].includes(s)) throw new Error(`PATCH ${doc}: ${s}`); return s === 200; };

const emulator = spawn('java', ['-jar', jar, '--host=127.0.0.1', `--port=${PORT}`, `--rules=${RULES}`, '--project_id=demo-rules', '--single_project_mode=true'], { stdio: 'ignore' });
let passed = 0; const failures = [];
const check = (name, got, want) => { if (got === want) passed++; else failures.push(`${name}: got ${got}, expected ${want}`); };
try {
  for (let i = 0; ; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch (e) { if (i > 100) throw new Error('the emulator did not start'); await new Promise(r => setTimeout(r, 200)); } }
  const people = {
    list: [{ admin: false, courses: ['MHF4U', 'SCH4U'], course: 'MHF4U' }, ['MHF4U', 'SCH4U']],
    listWins: [{ courses: ['MPT'], course: 'LMCA' }, ['MPT']],
    emptyList: [{ courses: [], course: null }, []],
    oldSingle: [{ course: 'LMCA', name: 'Old', grade: null }, ['LMCA']],
    nameOnly: [{ name: 'No course' }, []],
    nullCourse: [{ course: null }, []],
    admin: [{ admin: true, course: 'MPT' }, COURSES],
    superAdmin: [null, COURSES],
    stranger: [null, []],
  };
  await call('PATCH', 'superAdmins/superadmin@example.com', 'owner', { role: 'owner' });
  for (const [who, [record]] of Object.entries(people)) if (record) await call('PATCH', `allowedUsers/${who.toLowerCase()}@example.com`, 'owner', record);
  for (const [who, [, open]] of Object.entries(people)) {
    const t = token(who, `${who}@Example.com`), isAdmin = who === 'admin' || who === 'superAdmin';
    for (const c of COURSES) {
      check(`${who} reads own ${c}`, await canRead(`${c.toLowerCase()}/${who}`, t), open.includes(c));
      check(`${who} saves own ${c}`, await canWrite(`${c.toLowerCase()}/${who}`, t), open.includes(c));
      check(`${who} reads another student's ${c}`, await canRead(`${c.toLowerCase()}/someone`, t), isAdmin);
      check(`${who} writes another student's ${c}`, await canWrite(`${c.toLowerCase()}/someone`, t), false);
    }
    check(`${who} assigns courses`, await canWrite('allowedUsers/new@example.com', t, { courses: ['MPT'] }), isAdmin);
    check(`${who} edits their own assignment`, await canWrite(`allowedUsers/${who.toLowerCase()}-self@example.com`, t, { courses: COURSES }), isAdmin);
    check(`${who} joins without an admin`, await canWrite(`enrollments/${who}__MPT`, t, { uid: who, courseId: 'MPT', status: 'active', source: 'self-service-free' }), isAdmin);
  }
  for (const c of COURSES) check(`signed out reads ${c}`, await canRead(`${c.toLowerCase()}/list`, null), false);
} finally { emulator.kill(); }
failures.forEach(f => console.log('  FAIL ' + f));
console.log(`${passed} passed, ${failures.length} failed (${COURSES.length} courses)`);
process.exit(failures.length ? 1 : 0);
