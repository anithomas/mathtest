// Checks the MPT and LMCA study content (<COURSE>/course.js) against the live question bank:
// shapes and links, a hint for every auto-marked question, and the arithmetic written in the text.
//   node scripts/test-prep-kit.mjs
import fs from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');
const exists = p => fs.existsSync(new URL(p, root));
let failures = 0, sums = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.error('  FAIL ' + msg); } };

/* ---------- arithmetic in the text: every "a = b" or "a ≈ b" between two plain numeric expressions must be true ---------- */
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6 };
function numeric(raw) {
  let s = raw.replace(/\$/g, '').replace(/(\d)[ ,](?=\d{3}(?!\d))/g, '$1').trim();
  s = s.replace(/[⁰¹²³⁴⁵⁶]/g, c => '**' + SUP[c]).replace(/\^\{(-?\d+)\}/g, '**($1)').replace(/√\(([^()]*)\)/g, 'Math.sqrt($1)').replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)');
  s = s.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)').replace(/\)\s*(?=[\d(])/g, ')*').replace(/(\d)\s*\(/g, '$1*(');
  if (!/^[\d.()+\-*/ ]*$/.test(s.replace(/Math\.sqrt/g, '')) || !/\d/.test(s) || /\d\s+\d/.test(s) || /^\s*[*/+]|[*/+-]\s*$/.test(s)) return null;
  try { const v = vm.runInNewContext(s.replace(/(^|[(+*/ -])0+(?=\d)/g, '$1')); return Number.isFinite(v) ? v : null; } catch { return null; }
}
function arithmetic(text, where) {
  const s = String(text).replace(/<[^>]*>/g, ' ').replace(/(\d+)\{(\d+)\|(\d+)\}/g, '($1+$2/$3)').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '(($1)/($2))')
    .replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/ of (?=[$\d(])/g, ' * ');
  for (const m of s.matchAll(/[\d$(√-][\d.,$%()+\-*/=≈√^{}⁰¹²³⁴⁵⁶ ]*/g)) {
    if (!/[=≈]/.test(m[0])) continue;
    const before = s.slice(0, m.index).trimEnd().slice(-1), rest = s.slice(m.index + m[0].length), after = rest[0] || '';
    const sides = m[0].replace(/[.,(\s]+$/, '').split(/[=≈]/);
    if (/^[-+]/.test(m[0]) && /[\w)]/.test(before) || /\bat $/.test(s.slice(0, m.index)) || /[+\-*/=≈^<>:|–]/.test(before) || /[A-Za-zπθ]$/.test(s.slice(0, m.index))) sides[0] = '';
    if (/^with /.test(rest) || /[A-Za-zπ°/:]/.test(after) && !/\s$/.test(m[0])) sides[sides.length - 1] = '';
    const vals = sides.map(numeric);
    for (let i = 1; i < vals.length; i++) {
      if (vals[i - 1] === null || vals[i] === null) continue;
      const places = side => (side.match(/\.(\d+)/g) || ['.']).reduce((n, d) => Math.max(n, d.length - 1), 0);
      // a rounded side may differ by half a unit in its last place; percents are compared as decimals
      const pct = /%/.test(sides[i]) ? 0.01 : 1, tol = 0.5 * 10 ** -places(sides[i]) * pct * (places(sides[i]) || /≈/.test(m[0]) ? 1.02 : 1e-6) + 1e-9;
      let ok = Math.abs(vals[i - 1] - vals[i]) <= tol;
      if (!ok && /%/.test(sides[i]) !== /%/.test(sides[i - 1])) ok = Math.abs(vals[i - 1] - vals[i] * 100) <= tol * 100 || Math.abs(vals[i - 1] * 100 - vals[i]) <= tol * 100;
      sums++; check(ok, `${where}: "${sides[i - 1].trim()} = ${sides[i].trim()}" is not true (${+vals[i - 1].toFixed(5)} and ${+vals[i].toFixed(5)})`);
    }
  }
}
const walk = (o, where, fn) => { if (typeof o === 'string') fn(o, where); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, where + '.' + (v && v.id || k), fn); };

const M = s => s.replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '$1/$2');
const kit = read('prep-kit.js') + read('prep-models.js');

for (const course of ['MPT', 'LMCA']) {
  const html = read(course + '/index.html'), ctx = { window: {}, console };
  vm.runInNewContext(read(course + '/course.js'), ctx);
  const P = ctx.window.PREP;
  // the live bank: the content script plus every later BANK.push
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]), src = scripts.find(s => s.includes('const BANK'));
  const bankCtx = { console }; bankCtx.globalThis = bankCtx;
  vm.runInNewContext(src + '\nglobalThis.BANK = BANK;', bankCtx);
  for (const m of scripts.join('\n').matchAll(/BANK\.push\([\s\S]*?\n\]?\);/g)) if (!src.includes(m[0])) vm.runInNewContext(m[0], bankCtx);
  const BANK = bankCtx.BANK, units = new Set(P.UNITS.map(u => u.id)), lessons = new Set(P.LESSONS.map(l => l.id)), models = new Set(P.MODELS.map(m => m[0]));
  const clinic = new Set([...html.matchAll(/\bid["']?\s*:\s*["'](mx-[a-z0-9-]+)["']/g)].map(m => m[1]));

  // hints: every auto-marked question has one, and no hint points at a question that is gone
  const staged = h => (Array.isArray(h) ? h : [h]).every(x => typeof x === 'string' && x.length > 8);
  const letters = q => q.opts.map(o => String(o).trim());
  for (const q of BANK) {
    const h = q.h || P.HINTS[q.id];
    check(h && staged(h), `${course} ${q.id}: needs a hint (add h:'…' to the question, or an entry in HINTS in ${course}/course.js)`);
    if (h) check(!letters(q).some((o, i) => i === q.ans && o.length > 12 && String(h).includes(o)), `${course} ${q.id}: the hint gives away the answer`);
  }
  const ids = new Set(BANK.map(q => q.id));
  for (const id of Object.keys(P.HINTS)) check(ids.has(id), `${course}: HINTS has ${id}, which is not in the question bank`);

  const seen = new Set();
  for (const l of P.LESSONS) {
    const w = `${course} lesson ${l.id}`;
    check(!seen.has(l.id), w + ' is listed twice'); seen.add(l.id);
    check(units.has(l.u) && l.id.startsWith(l.u + '-'), w + ' has a unit that matches its id');
    check(l.t && l.big && l.how?.length >= 3 && l.ex?.p && l.ex.s?.length >= 2 && l.watch, w + ' has the big idea, 3+ steps, an example and a watch-out');
    check(l.check?.o?.length === 4 && l.check.a >= 0 && l.check.a < 4 && l.check.why && new Set(l.check.o).size === 4, w + ' has a quick check with 4 different choices');
    if (l.model) check(models.has(l.model), w + ` uses model "${l.model}", which is not in MODELS`);
    if (l.vid) { check(l.vid.alt && l.vid.desc, w + ' film has alt text and a description'); for (const e of ['mp4', 'jpg']) check(exists(`${course}/media/${l.vid.f}.${e}`), w + ` film file ${l.vid.f}.${e} is missing`); }
    for (const mx of l.mx || []) check(clinic.has(mx), w + ` links to clinic card ${mx}, which does not exist`);
  }
  for (const [k] of P.MODELS) check(new RegExp(`\\b${k}\\b\\s*[:(,=]`).test(kit), `${course}: model "${k}" is not built in prep-models.js`);
  const planned = P.PLAN8.flat();
  check(planned.length === new Set(planned).size && [...lessons].every(id => planned.includes(id)) && planned.every(id => lessons.has(id)), `${course}: the weekly plan lists every lesson exactly once`);

  for (const u of P.UNITS) {
    const n = a => a.filter(x => (x.u || x[0]) === u.id).length, w = `${course} ${u.id}`;
    check(n(P.LESSONS) >= 4, w + ' has 4+ lessons'); check(n(P.WORKED) >= 2, w + ' has 2+ worked examples'); check(n(P.FORMULAS) >= 6, w + ' has 6+ formula cards');
    const map = P.MAPS[u.id]; check(Boolean(map), w + ' has a concept map'); if (!map) continue;
    const nodes = new Set(map.n.map(x => x[0]));
    check(map.n.every(x => lessons.has(x[4])), w + ' map boxes open real lessons'); check(map.e.every(e => nodes.has(e[0]) && nodes.has(e[1])), w + ' map lines join real boxes');
  }
  check(P.GLOSSARY.length >= 40, `${course} has 40+ glossary terms`);
  check(P.GUIDED.length >= 5, `${course} has 5+ guided problems`);
  for (const g of P.GUIDED) for (const [i, s] of g.steps.entries()) check(Number.isFinite(s.ans) && s.q && s.h && s.why, `${course} guided ${g.id} step ${i + 1} has a number, a hint and a reason`);

  const strands = {};
  for (const q of P.CHALLENGE) {
    strands[q.strand] = (strands[q.strand] || 0) + 1;
    check(!ids.has(q.id), `${course} ${q.id}: Challenge id is already used`); ids.add(q.id);
    check(q.opts?.length === 4 && new Set(q.opts).size === 4 && q.ans >= 0 && q.ans < 4 && q.exp && q.n && q.h?.length >= 2, `${course} ${q.id}: Challenge question has 4 choices, a solution, a note and 2+ staged hints`);
  }
  for (const s of new Set(BANK.map(q => q.strand))) check((strands[s] || 0) >= 4, `${course}: 4+ Challenge questions in ${s}`);
  for (const w of P.WRITTEN || []) check(w.q && w.s?.length >= 2 && w.a && w.alt && w.chk?.length === 3, `${course} ${w.id}: written question has steps, an answer, a second strategy and a 3-mark checklist`);

  // displayed counts
  const live = BANK.length + P.CHALLENGE.length + (P.WRITTEN || []).length, proof = html.match(/class="signin-proof"[^>]*>([\s\S]*?)<\/(?:p|div|ul)>/)?.[1] || '';
  for (const n of [P.LESSONS.length, live, P.WORKED.length]) check(new RegExp(`\\b${n}\\b`).test(proof), `${course}: the sign-in page should show ${n}`);
  const card = read('index.html').match(new RegExp(`<a[^>]*href="/${course}/?"[^>]*>[\\s\\S]*?</a>`))?.[0] || '';
  check(card.includes(`data-questions="${live}"`) && card.includes(`data-lessons="${P.LESSONS.length}"`), `${course}: the catalogue card should say ${live} questions and ${P.LESSONS.length} lessons`);

  const { HINTS, ...content } = P;
  walk(content, course, (s, w) => { check(!/[{}]|\^/.test(M(s)), `${w}: markup would show raw in "${s.slice(0, 80)}"`); if (!/\.(p|q|watch|m|o|opts|h)(\.\d+)?$/.test(w)) arithmetic(s, w); });
  walk(HINTS, course + '.HINTS', (s, w) => check(!/[{}]|\^/.test(M(s)), `${w}: markup would show raw`));
  console.log(`${course}: ${P.LESSONS.length} lessons, ${live} questions (${BANK.length} core, ${P.CHALLENGE.length} Challenge, ${(P.WRITTEN || []).length} written), ${P.WORKED.length} worked, ${P.FORMULAS.length} formulas, ${P.GLOSSARY.length} terms, ${P.MODELS.length} models`);
}
console.log(failures ? `\nPrep-kit check failed: ${failures} issue(s); ${sums} calculations read.` : `\nPrep-kit check passed; ${sums} calculations in the text are correct.`);
process.exitCode = failures ? 1 : 0;
