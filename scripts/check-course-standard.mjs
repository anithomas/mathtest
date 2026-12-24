// Scores a course against the chemistry standard (docs/COURSE-STANDARD.md): amount of content per unit, broken links
// between content, displayed counts, portal wiring and leftovers from the page it was copied from.
//
//   node scripts/check-course-standard.mjs                    every course, one line each
//   node scripts/check-course-standard.mjs SBI4U              full report; exits 1 if a "full" target or a rule is missed
//   node scripts/check-course-standard.mjs SBI4U --level floor   the lower targets agreed for the older courses
//   node scripts/check-course-standard.mjs SBI4U --blind [u1]    questions without answers, for an independent solve
//   node scripts/check-course-standard.mjs SBI4U --review [u1]   model answers and worked examples, to read line by line
//   node scripts/check-course-standard.mjs SBI4U --key key.json [--record]   compare {"id": number, option text, or "ok"
//       for a text that was read} with the page; --record saves what agreed in scripts/answer-checks/SBI4U.json
//   Add --new to --blind or --review for only what is not confirmed yet.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(ROOT, ...p), has = (...p) => fs.existsSync(at(...p)), read = (...p) => fs.readFileSync(at(...p), 'utf8');
const args = process.argv.slice(2), opt = name => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1] ?? ''; };
const course = args[0] && !args[0].startsWith('--') ? args[0] : null, level = opt('--level') || 'full';
if (!['full', 'floor'].includes(level)) { console.error('--level is "full" or "floor"'); process.exit(2); }

// "full" is what chemistry has in its thinnest unit (except Mistake Clinic cards and guided problems, where MHF4U
// covers every unit and chemistry does not). "floor" is the minimum agreed for bringing the older courses up.
const TARGETS = {
  unit: { lessons: [7, 4], worked: [4, 2], formulas: [9, 6], questions: [60, 0], challenge: [19, 1], indirect: [6, 0], written: [4, 0], mistakes: [3, 0], guided: [1, 0], models: [1, 0], moving: [1, 1] },
  total: { lessons: [32, 0], guided: [6, 5], glossary: [50, 40], interactives: [6, 6], films: [2, 1], wordProblems: [20, 0], strategies: [8, 0], planWeeks: [8, 8] },
};
const want = (group, key) => TARGETS[group][key][level === 'full' ? 0 : 1];

/* ---------- load ---------- */
const courses = fs.readdirSync(ROOT, { withFileTypes: true }).filter(d => d.isDirectory() && has(d.name, 'index.html') && read(d.name, 'index.html').includes('const COURSE_ID')).map(d => d.name);
function load(id) {
  const html = read(id, 'index.html');
  const run = (src, tail) => { const ctx = { console, module: { exports: {} } }; ctx.globalThis = ctx; ctx.window = ctx; vm.runInNewContext(src + tail, ctx, { timeout: 5000 }); return ctx; };
  const block = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(b => b.includes(`var ${id} = {}`));
  if (block) return { html, prep: false, d: run(block, `\n;globalThis.__d = ${id};`).__d };
  if (has(id, 'course.js')) { // prep courses (docs/PREP-KIT.md): study content in course.js, Mistake Clinic cards in the page
    const d = run(read(id, 'course.js'), '').PREP, cards = html.match(/\nconst MISTAKES = (\[[\s\S]*?\n\]);/);
    return { html, prep: true, d: { ...d, MISTAKES: cards ? vm.runInNewContext(`(${cards[1]})`) : [], PLAN8: (d.PLAN8 || []).map(w => Array.isArray(w) ? { lessons: w } : w) } };
  }
  return { html, prep: true, d: null };
}
const clean = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const tolOf = q => q.tol || Math.max(0.005, 0.001 * Math.abs(q.ans)); // same rule as the pages

/* ---------- independent answer check ----------
   answers: solved again from the wording alone. texts: model answers and worked examples, read line by line.
   Each has a fingerprint of its wording and answer, so a question that changes after it was confirmed needs a new check. */
function checkable(d, html) {
  const answers = [], texts = [], units = d.UNITS || [];
  const strand = q => (units.find(u => u.s === q.strand) || {}).id;
  if (!d.Q) { // prep courses keep their bank in the page
    const block = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]), main = block.find(b => b.includes('const BANK')) || '';
    const ctx = { module: { exports: {} }, console }; ctx.globalThis = ctx;
    if (main) {
      vm.runInNewContext(main + '\n;globalThis.BANK = BANK;', ctx, { timeout: 5000 });
      for (const m of block.join('\n').matchAll(/BANK\.push\([\s\S]*?\n\]?\);/g)) if (!main.includes(m[0])) vm.runInNewContext(m[0], ctx, { timeout: 5000 });
    }
    for (const q of [...(ctx.BANK || []), ...(d.CHALLENGE || [])]) answers.push({ id: q.id, u: strand(q), p: q.q, o: q.opts, right: q.opts[q.ans] });
    for (const q of d.WRITTEN || []) texts.push({ id: q.id, u: strand(q), text: q });
  }
  for (const q of d.Q || []) {
    if (q.t === 'write') texts.push({ id: q.id, u: q.u, text: { p: q.p, model: q.model, chk: q.chk } });
    else answers.push({ id: q.id, u: q.u, p: q.p, o: q.o, un: q.un, right: q.t === 'mc' ? q.o[q.a] : q.ans, tol: q.t === 'num' ? tolOf(q) : undefined });
  }
  for (const l of d.LESSONS || []) answers.push({ id: `${l.id}:check`, u: l.u, p: l.check.p, o: l.check.o, un: l.check.un, right: l.check.o ? l.check.o[l.check.a] : l.check.ans, tol: l.check.o ? undefined : tolOf(l.check) });
  for (const m of d.MISTAKES || []) if (m.redo) answers.push({ id: `${m.id}:redo`, u: m.u, p: m.redo.p, o: m.redo.o, right: m.redo.o[m.redo.a] });
  for (const g of d.GUIDED || []) g.steps.forEach((s, i) => answers.push({ id: `${g.id}:${i + 1}`, u: g.u, p: `${g.p} || Step ${i + 1}: ${s.q}`, un: s.un, right: s.ans, tol: tolOf(s) }));
  for (const l of d.LESSONS || []) texts.push({ id: `${l.id}:example`, u: l.u, text: l.ex });
  (d.WORKED || []).forEach(w => texts.push({ id: `worked:${w.u}:${clean(w.t)}`, u: w.u, text: { p: w.p, s: w.s, m: w.m } }));
  const print = v => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 12);
  answers.forEach(x => { x.print = print([x.p, x.o && [...x.o].sort(), x.right, x.un, x.tol]); });
  texts.forEach(x => { x.print = print(x.text); });
  return { answers, texts };
}
const recordFile = id => at('scripts', 'answer-checks', `${id}.json`);
const readRecord = id => fs.existsSync(recordFile(id)) ? JSON.parse(fs.readFileSync(recordFile(id), 'utf8')) : null;

if (['--blind', '--review', '--key'].some(f => args.includes(f))) {
  if (!course || !courses.includes(course)) { console.error('Name a course first, such as: check-course-standard.mjs MCV4U --blind u1'); process.exit(2); }
  const { d, html } = load(course), { answers, texts } = checkable(d, html);
  const listing = args.includes('--blind') ? '--blind' : args.includes('--review') ? '--review' : null;
  if (listing) {
    const unit = opt(listing) && !opt(listing).startsWith('--') ? opt(listing) : null, done = args.includes('--new') ? readRecord(course) || {} : {};
    const pick = arr => arr.filter(x => (!unit || x.u === unit) && done[x.id] !== x.print);
    if (listing === '--blind') for (const { id, u, p, o, un } of pick(answers)) console.log(JSON.stringify({ id, u, p, o: o && [...o].sort(), un }));
    else for (const { id, u, text } of pick(texts)) console.log(JSON.stringify({ id, u, ...text }));
    process.exit(0);
  }
  const key = JSON.parse(fs.readFileSync(opt('--key'), 'utf8')), record = readRecord(course) || {};
  const agrees = x => x.text ? key[x.id] === 'ok' : typeof x.right === 'number' ? key[x.id] !== '' && key[x.id] !== null && Math.abs(Number(key[x.id]) - x.right) <= x.tol : clean(key[x.id]) === clean(x.right);
  const all = [...answers, ...texts], ids = new Set(all.map(x => x.id)), given = all.filter(x => x.id in key), wrong = given.filter(x => !agrees(x));
  Object.keys(key).filter(k => !ids.has(k)).forEach(k => console.log(`UNKNOWN ${k}: no such question`));
  wrong.forEach(x => console.log(x.text ? `NOT OK ${x.id}: ${key[x.id]}` : `DIFFERS ${x.id}: page says ${JSON.stringify(x.right)}, your solve says ${JSON.stringify(key[x.id])}`));
  if (args.includes('--record')) {
    given.forEach(x => { if (agrees(x)) record[x.id] = x.print; else delete record[x.id]; });
    const kept = Object.fromEntries(Object.entries(record).filter(([k]) => ids.has(k)).sort(([a], [b]) => a < b ? -1 : 1));
    fs.mkdirSync(path.dirname(recordFile(course)), { recursive: true });
    fs.writeFileSync(recordFile(course), JSON.stringify(kept, null, 1) + '\n');
    Object.assign(record, kept);
  }
  const open = all.filter(x => record[x.id] !== x.print && !(x.id in key && agrees(x)));
  console.log(`${given.length - wrong.length} of ${given.length} in this key agree. ${open.length} of ${all.length} in the course still to confirm${open.length ? `: ${open.slice(0, 12).map(x => x.id).join(', ')}${open.length > 12 ? ' …' : ''}` : ''}.`);
  process.exit(wrong.length || open.length ? 1 : 0);
}

/* ---------- score one course ---------- */
function score(id) {
  const { html, d, prep } = load(id), bad = [], warn = [], table = [];
  if (!d) return { bad: ['no lessons, worked examples, guided problems, flashcards or Challenge tier (question bank only)'], warn, table };
  const Q = d.Q || [], L = d.LESSONS || [], U = d.UNITS || [], modelsSrc = has(id, 'models.js') ? read(id, 'models.js') : '';
  const by = (arr, u, f = x => x.u) => (arr || []).filter(x => f(x) === u);

  // amount per unit
  const plays = /addPlay\(/.test(prep ? read('prep-models.js') : modelsSrc);
  for (const u of U) {
    const q = by(Q, u.id), row = { unit: u.id, lessons: by(L, u.id).length, worked: by(d.WORKED, u.id).length, formulas: by(d.FORMULAS, u.id, x => x[0]).length };
    if (!prep) Object.assign(row, { questions: q.length, challenge: q.filter(x => x.h2).length, indirect: q.filter(x => x.ind).length, written: q.filter(x => x.t === 'write').length, mistakes: by(d.MISTAKES, u.id).length, guided: by(d.GUIDED, u.id).length });
    const lessons = by(L, u.id), withModel = lessons.filter(l => l.model).length; // a slider model plays through /motion.js
    Object.assign(row, { models: withModel, moving: lessons.filter(l => l.vid).length + (plays ? withModel : 0) });
    table.push(row);
    for (const k of Object.keys(row).slice(1)) if (row[k] < want('unit', k)) bad.push(`${u.id}: ${row[k]} ${k}, target ${want('unit', k)}`);
    if (!prep) for (const c of 'KATC') if (!q.some(x => x.c === c)) bad.push(`${u.id}: no ${c} questions`);
  }
  // amount overall
  const listed = (name, src) => { const m = src.match(new RegExp(`const ${name} = (\\[[^\\n]*\\]);`)); return m ? vm.runInNewContext(m[1]) : []; };
  const models = (prep ? d.MODELS || [] : listed('MODEL_LIST', html)).map(x => x[0]), tools = listed('TOOLS', html).map(x => x[0]);
  const total = { lessons: L.length, guided: (d.GUIDED || []).length, glossary: (d.GLOSSARY || []).length, planWeeks: (d.PLAN8 || []).length };
  if (!prep) Object.assign(total, { interactives: models.length + tools.length, films: L.filter(l => l.vid).length, wordProblems: Q.filter(q => q.w).length, strategies: (d.STRATEGIES || []).length });
  if (prep) { // the plan is as long as the time before that test, so its length isn't scored
    delete total.planWeeks; total.interactives = models.length;
    if (!d.PLAN8.length) bad.push('no study plan');
    for (const u of U) if (!(d.CHALLENGE || []).some(q => q.strand === u.s)) bad.push(`${u.id}: no Challenge questions`);
  }
  for (const [k, v] of Object.entries(total)) if (v < want('total', k)) bad.push(`${v} ${k}, target ${want('total', k)}`);

  // every lesson complete, every link leads somewhere
  const lessonIds = new Set(L.map(l => l.id)), cards = new Set((d.MISTAKES || []).map(m => m.id));
  const dup = arr => arr.filter((x, i) => arr.indexOf(x) !== i);
  [['lesson', L.map(l => l.id)], ['question', Q.map(q => q.id)], ['Mistake Clinic card', [...(d.MISTAKES || [])].map(m => m.id)], ['guided problem', (d.GUIDED || []).map(g => g.id)]].forEach(([n, ids]) => dup(ids).forEach(x => bad.push(`${n} id ${x} is used twice`)));
  dup(Q.map(q => clean(q.p))).forEach(p => warn.push(`two questions have the same text: "${p.slice(0, 60)}"`));
  const mc = (o, a, where) => { if (!Array.isArray(o) || o.length !== 4) bad.push(`${where}: needs 4 choices`); else { if (!(Number.isInteger(a) && a >= 0 && a < 4)) bad.push(`${where}: answer index is wrong`); if (new Set(o.map(clean)).size !== o.length) bad.push(`${where}: two choices are the same`); } };
  const numeric = l => html.includes('l.check.o ?') && Number.isFinite(l.check?.ans) && l.check.s?.length > 0; // MCR3U's page also draws number checks
  for (const l of L) {
    for (const [ok, what] of [[l.t, 'title'], [l.big, 'explanation (big)'], [l.how?.length >= 3, 'at least 3 steps (how)'], [l.ex?.p && l.ex?.s?.length >= 2, 'worked example (ex)'], [l.watch, 'watch-out'], [l.check?.why || numeric(l), 'quick check with a reason']]) if (!ok) bad.push(`lesson ${l.id}: no ${what}`);
    if (l.check && !numeric(l)) mc(l.check.o, l.check.a, `lesson ${l.id} check`);
    if (!(prep ? /^[a-z]+\d*-\d+$/ : /^u\d-\d+$/).test(l.id) || l.id.split('-')[0] !== l.u) bad.push(`lesson ${l.id}: id must be <unit>-<number>`);
    (Array.isArray(l.mx) ? l.mx : l.mx ? [l.mx] : []).forEach(m => { if (!cards.has(m)) bad.push(`lesson ${l.id}: Mistake Clinic card ${m} does not exist`); });
    if (l.model && !models.includes(l.model)) bad.push(`lesson ${l.id}: model "${l.model}" is not in MODEL_LIST`);
    if (l.vid) {
      for (const ext of ['mp4', 'jpg', 'vtt']) if (!has(id, 'media', `${l.vid.f}.${ext}`)) bad.push(`lesson ${l.id}: ${id}/media/${l.vid.f}.${ext} is missing`);
      if (!l.vid.alt || !l.vid.desc) bad.push(`lesson ${l.id}: film needs a caption (alt) and a text description (desc)`);
      if (!l.vid.snd) bad.push(`lesson ${l.id}: film has no voice (snd: 1), see "Films" in the standard`);
    }
  }
  // the tutor's voice: the player is loaded, and every lesson and worked example has a recording that matches its text
  if (!html.includes('<script src="/narrate.js"')) bad.push('the page does not load /narrate.js, the tutor\'s voice');
  const voice = spawnSync(process.execPath, [at('narration', 'build.mjs'), '--check', id], { encoding: 'utf8' });
  if (voice.status !== 0) bad.push(`tutor's voice: ${(voice.stderr.match(/^(?:Error: .*|\w+: .*)$/m) || ['narration/build.mjs --check failed'])[0].slice(0, 200)}`);
  const planned = new Set((d.PLAN8 || []).flatMap(w => w.lessons || []));
  planned.forEach(x => { if (!lessonIds.has(x)) bad.push(`study plan links to ${x}, which does not exist`); });
  const unplanned = L.filter(l => !planned.has(l.id)).map(l => l.id);
  if (unplanned.length) bad.push(`not in the study plan: ${unplanned.join(', ')}`);
  for (const m of d.MISTAKES || []) {
    if (m.l && !lessonIds.has(m.l)) bad.push(`${m.id}: links to lesson ${m.l}, which does not exist`);
    if (m.redo) mc(m.redo.o, m.redo.a, `${m.id} redo`); else bad.push(`${m.id}: no redo question`);
    const n = Q.filter(q => q.mx === m.id).length;
    if (!prep && n < 2) bad.push(`${m.id}: ${n} tagged practice question(s), needs 2`);
  }
  for (const q of Q) {
    if (q.mx && !cards.has(q.mx)) bad.push(`${q.id}: Mistake Clinic card ${q.mx} does not exist`);
    if (q.t === 'mc') mc(q.o, q.a, q.id);
    if (q.dx) for (const k of Object.keys(q.dx)) if (+k === q.a || !q.o?.[k]) bad.push(`${q.id}: "why this is tempting" is on choice ${k}, which is ${+k === q.a ? 'the right answer' : 'not a choice'}`);
    if (q.t === 'write' && !(q.chk?.length >= 2)) bad.push(`${q.id}: written question needs a checklist of at least 2 points`);
    if (q.t === 'num' && Math.abs(q.ans) < 0.01 && q.ans !== 0 && !q.tol) bad.push(`${q.id}: answer ${q.ans} is smaller than the default tolerance, so 0 would be marked right; set tol`);
    // choices are shuffled on the page, so a letter or a position points at the wrong one
    const pointer = q.t === 'mc' && !/\boption [A-D]\b/i.test(q.p) && JSON.stringify([q.h, q.s, q.dx, q.n]).match(/\b(?:options?|choices?|answers?) \(?[A-D]\b|\b(?:first|second|third|fourth|last) (?:option|choice|answer)\b/i);
    if (pointer) bad.push(`${q.id}: says "${pointer[0]}", but choices are shuffled; name the choice by its content`);
  }
  const loose = Q.filter(q => q.t === 'num' && !q.tol && q.ans && (Math.abs(q.ans) < 0.1 || (Number.isInteger(q.ans) && Math.abs(q.ans) >= 1000)));
  if (loose.length) warn.push(`default tolerance may be too loose (small decimal, or a large whole number whose neighbours are accepted): ${loose.map(q => `${q.id} = ${q.ans} ± ${+tolOf(q).toPrecision(2)}`).join(', ')}`);
  for (const g of d.GUIDED || []) {
    if (!(g.steps?.length >= 3)) bad.push(`guided ${g.id}: needs at least 3 steps`);
    (g.steps || []).forEach((s, i) => { if (!Number.isFinite(s.ans) || !s.h || !s.why) bad.push(`guided ${g.id} step ${i + 1}: needs a number, a hint and a reason`); });
  }
  // concept maps
  const mapsSrc = modelsSrc.match(/const MAPS = (\{[\s\S]*?\n\});/), maps = prep ? d.MAPS || {} : mapsSrc ? vm.runInNewContext(`(${mapsSrc[1]})`) : {};
  for (const u of U) {
    const map = maps[u.id];
    if (!map) { bad.push(`${u.id}: no concept map`); continue; }
    const nodes = new Set(map.n.map(n => n[0])), cells = map.n.map(n => `${n[2]},${n[3]}`);
    map.n.forEach(n => { if (!lessonIds.has(n[4])) bad.push(`${u.id} concept map: "${n[1].replace('\n', ' ')}" links to ${n[4]}, which does not exist`); if (n[2] > 2) bad.push(`${u.id} concept map: only columns 0 to 2 fit`); });
    map.e.forEach(([a, b]) => { if (!nodes.has(a) || !nodes.has(b)) bad.push(`${u.id} concept map: arrow ${a} → ${b} has a missing end`); });
    if (dup(cells).length) bad.push(`${u.id} concept map: two boxes share a position`);
    const covered = new Set(map.n.map(n => n[4])), left = by(L, u.id).filter(l => !covered.has(l.id)).map(l => l.id);
    if (left.length) warn.push(`${u.id} concept map leaves out ${left.join(', ')}`);
  }
  if (!prep) for (const m of models) if (!new RegExp(`const MODELS = \\{[^}]*\\b${m}:`).test(modelsSrc)) bad.push(`model "${m}" is listed but models.js has no code for it`);
  // markup the page cannot draw
  JSON.stringify(d, (k, v) => { if (typeof v === 'string') { const left = v.replace(/\^\{[^}]*\}/g, '').replace(/_\{[^}]*\}/g, '').replace(/\{[^{}|]*\|[^{}|]*\}/g, ''); if (/[\^_]\{|\{[^}]*\||\|[^{]*\}/.test(left)) bad.push(`markup will not render (nested or unbalanced): "${v.slice(0, 70)}"`); if (/\\(frac|sqrt|times|cdot)|\$\$/.test(v)) bad.push(`LaTeX will not render: "${v.slice(0, 70)}"`); } return v; });
  // these fields are shown as plain text
  const plain = (v, w) => { if (/[\^_]\{|\{[^{}]*\|/.test(v || '')) bad.push(`${w}: this field is plain text, so the markup in "${v.slice(0, 50)}" would show raw`); };
  const drawn = f => html.includes(f); // newer pages draw some of them
  for (const q of Q) { plain(q.un, `${q.id} unit (un)`); if (!/type="checkbox"[^\n]*\$\{M\(c\)\}/.test(html)) (q.chk || []).forEach(c => plain(c, `${q.id} checklist`)); }
  U.forEach(u => { plain(u.name, `${u.id} name`); plain(u.goal, `${u.id} goal`); });
  if (!drawn('"🧩 " : ""}${M(w.t)}')) (d.WORKED || []).forEach(w => plain(w.t, 'worked example title'));
  (d.GUIDED || []).forEach(g => { if (!drawn('${M(x.t)}</button>')) plain(g.t, `guided ${g.id} title`); (g.steps || []).forEach(s => plain(s.un, `guided ${g.id} unit`)); });
  (d.PLAN8 || []).forEach((w, i) => plain(w.t, `plan week ${i + 1} title`));
  // answer giveaways
  const mcs = Q.filter(q => q.t === 'mc' && q.o?.length === 4), longest = mcs.filter(q => q.o.every((o, i) => i === q.a || clean(o).length < clean(q.o[q.a]).length)).length;
  if (mcs.length > 20 && longest / mcs.length > 0.4) warn.push(`the right choice is the longest in ${Math.round(100 * longest / mcs.length)}% of multiple-choice questions (25% is chance)`);
  if (L.length > 10) { const pos = [0, 1, 2, 3].map(i => L.filter(l => l.check?.a === i).length); if (Math.max(...pos) / L.length > 0.45) warn.push(`lesson checks are not shuffled on the page and the answers sit at A/B/C/D ${pos.join('/')} times`); }

  if (!prep) {
    // displayed counts
    const n = { lessons: L.length, questions: Q.length, worked: (d.WORKED || []).length };
    const sign = html.match(/signin-proof"[^>]*><span><b>(\d+)<\/b> lessons<\/span><span><b>(\d+)<\/b> questions<\/span><span><b>(\d+)<\/b>/);
    if (!sign || +sign[1] !== n.lessons || +sign[2] !== n.questions || +sign[3] !== n.worked) bad.push(`sign-in page counts are out of date (now ${n.lessons} lessons, ${n.questions} questions, ${n.worked} worked examples)`);
    const card = read('index.html').split('\n').find(l => l.includes(`href="/${id}/"`)) || '';
    for (const [name, ok] of [['data-lessons', card.includes(`data-lessons="${n.lessons}"`)], ['data-questions', card.includes(`data-questions="${n.questions}"`)], ['aria-label', card.includes(`aria-label="${n.lessons} lessons, ${n.questions} practice questions, ${n.worked} worked examples"`)], ['visible question count', card.includes(`<strong>${n.questions}</strong><span>practice questions`)], ['visible lesson count', card.includes(`<strong>${n.lessons}</strong><span>lessons`)]]) if (!ok) bad.push(`catalogue card: ${name} is out of date`);
    for (const f of ['README.md', `${id}-SETUP.md`]) if (!has(f) || !new RegExp(`\\b${n.questions}\\b`).test(read(f))) bad.push(`${f}: does not state ${n.questions} questions`);
    // leftovers from the page this one was copied from
    const engine = html.slice(html.indexOf('<!-- APP LOGIC -->')).split('\n').filter(l => !/const (COURSES|COURSE_INFO|courseInfo) = |=== "(SCH4U|MPT)"|\? 11 : |created from SCH4U/.test(l)).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const o of courses) if (o !== id) {
      if (new RegExp(`["'/]${o}["'/]|["'./]${o.toLowerCase()}["'/-]|${o}-SETUP`).test(engine)) bad.push(`the page code still uses ${o} (a leftover from copying)`);
      else if (new RegExp(`\\b${o}\\b`).test(engine)) warn.push(`the page text mentions ${o}; check that it is meant to`);
    }
    if (id !== 'SCH4U' && /wireEquilibriumModel|ATOMIC_MASS|chemistry calculators|Interactive Chemistry Tools/.test(engine)) bad.push('the page code still has chemistry text or tools');
    if (new RegExp(`const COLL = "${id.toLowerCase()}"`).test(html) === false) bad.push('COLL must be this course\'s own collection');
  }
  // every answer confirmed by an independent solve, and not changed since
  const record = readRecord(id), toConfirm = checkable(d, html);
  if (!record) (level === 'full' ? bad : warn).push('no answer-check record: solve every question from --blind, read --review, then --key … --record');
  else for (const [what, arr] of [['answer(s)', toConfirm.answers], ['model answer(s) or example(s)', toConfirm.texts]]) {
    const open = arr.filter(x => record[x.id] !== x.print).map(x => x.id);
    if (open.length) bad.push(`${open.length} ${what} not confirmed since they were written or changed: ${open.slice(0, 8).join(', ')}${open.length > 8 ? ' …' : ''}`);
  }
  if (/join this course for free/i.test(html)) bad.push('the sign-in page offers to join for free, but every course is admin-only');
  // a student opens only the courses assigned to them: the rules decide, the page asks them, Admin sets the list
  const rule = (read('firestore.rules').match(new RegExp(`match /${id.toLowerCase()}/\\{uid\\} \\{[\\s\\S]*?\\n    \\}`)) || [''])[0].replace(/\/\/.*/g, '');
  const own = rule.match(/allow read, write: if ([^;]*);/), other = rule.replace(/allow read, write: if [^;]*;/, '').replace('allow read: if isAdmin();', '');
  if (!own || !/request\.auth\.uid == uid/.test(own[1]) || !own[1].includes(`&& hasCourseAccess('${id}')`) || own[1].includes('||') || /allow/.test(other)) bad.push(`firestore.rules: /${id.toLowerCase()} must open only to its own student with hasCourseAccess('${id}'), and to administrators to read`);
  if (!/const PUBLIC_ENROLLMENT_ENABLED = true;/.test(html) || !/getDoc\(cloud\.fns\.doc\(cloud\.db, (COLL|LMCA_COLLECTION), u\.uid\)\)/.test(html)) bad.push('sign-in must ask for this course\'s own record before opening the page');
  if (!/data-user-courses/.test(html)) bad.push('Admin has no course tick boxes for each student');
  // portal wiring
  const wired = [['analytics.js', `${id}: {`], ['404.html', `"/${id}/"`], ['firestore.rules', `match /${id.toLowerCase()}/{uid}`], ['index.html', `href="/${id}/"`], ['scripts/audit-course-content.mjs', `'${id}/index.html'`], ['scripts/test-admin-analytics.mjs', `'${id}'`], ['README.md', `/${id}/`], ['docs/PRODUCT-DESIGN-NOTES.md', id], ['docs/MISTAKE-CLINIC.md', id]];
  wired.forEach(([f, s]) => { if (!read(f).includes(s)) bad.push(`${f}: not wired (${s} not found)`); });
  if (new RegExp(`course soon" aria-label="[^"]*${id}`).test(read('index.html'))) bad.push(`index.html: a "coming soon" card still names ${id}`);
  for (const o of courses) if (o !== id) {
    const h = read(o, 'index.html');
    if (!h.includes(`<a href="/${id}/"`)) bad.push(`${o}: footer has no link to ${id}`);
    for (const list of h.match(/const (COURSES|COURSE_INFO|courseInfo) = \[\[[^\n]*/g) || []) if (!list.includes(`"${id}"`)) bad.push(`${o}: Admin list ${list.split(' ')[1]} has no ${id}`);
  }
  return { bad, warn, table, total };
}

const ids = course ? [course] : courses;
if (course && !courses.includes(course)) { console.error(`No course page at ${course}/index.html`); process.exit(2); }
let failed = false;
for (const id of ids) {
  const r = score(id);
  if (!course) { console.log(`${id.padEnd(8)} ${r.bad.length ? `${r.bad.length} gap(s) at level "${level}"` : `meets "${level}"`}`); continue; }
  console.log(`${id} against the chemistry standard, level "${level}"\n`);
  if (r.table.length) console.table(r.table);
  if (r.total) console.log('Totals: ' + Object.entries(r.total).map(([k, v]) => `${k} ${v}/${want('total', k)}`).join(' · ') + '\n');
  r.bad.forEach(b => console.log('  GAP  ' + b)); r.warn.forEach(w => console.log('  note ' + w));
  console.log(r.bad.length ? `\n${r.bad.length} gap(s).` : '\nMeets the standard.');
  failed = r.bad.length > 0;
}
if (failed) process.exitCode = 1;
