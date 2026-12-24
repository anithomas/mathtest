// Creates a new course that starts with every feature of the chemistry course (SCH4U), and wires it into the portal.
//
//   node scripts/new-course.mjs --example > /tmp/course.json   print a course spec to edit
//   node scripts/new-course.mjs /tmp/course.json --dry-run     show what would change, write nothing
//   node scripts/new-course.mjs /tmp/course.json               create the course
//
// The page engine is copied from the live SCH4U page, so a new course inherits every later improvement. Chemistry
// content and chemistry-only tools are removed. Every edit is worked out before anything is written: if a required
// anchor is missing (because a page changed), the script lists it and writes nothing. Safe to run again: a file that
// already mentions the course is skipped.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = 'SCH4U';
const GROUPS = { 12: 'grade-12-heading', 11: 'grades-9-11-heading', 10: 'grades-9-11-heading', 9: 'grades-9-11-heading' };

const EXAMPLE = {
  id: 'SBI4U',
  subject: 'Biology',
  label: 'Grade 12 University Biology',
  menuLabel: 'Grade 12 · SBI4U Biology',
  grade: 12,
  group: 'grade-12-heading',
  stream: 'University Prep',
  icon: '🧬',
  formulaIcon: '📐',
  signinBlurb: 'Build confidence with guided lessons, worked examples, interactive models and exam-style practice.',
  cardBlurb: 'Build confidence with guided lessons, worked examples, interactive models, and exam-style practice.',
  cardIncludes: 'interactive models, spaced-review flashcards, guided problems, and an 8-week study plan.',
  toolsTitle: '🛠 Interactive Biology Tools',
  toolsIntro: 'Work out a value or test an idea, then check your reasoning.',
  curriculumTitle: 'The Ontario Curriculum, Grades 11 and 12: Science',
  curriculumNote: 'This course covers the SBI4U content strands. Scientific investigation skills are practised across them.',
  strandsSentence: 'biochemistry; metabolic processes; molecular genetics; homeostasis; and population dynamics',
  habits: [
    ['Recall before reviewing.', 'Draw the process or write the definition from memory, then compare with your notes.'],
    ['Space the practice.', 'Revisit a skill the next day, later in the week and again the following week. Mix old and new units.'],
    ['Show the chain of reasoning.', 'Link each cause to its effect, one step per line.'],
    ['Communicate precisely.', 'Use the correct term, label diagrams fully and include units.'],
    ['Check the answer.', 'Compare its size, sign and units with what you expected.'],
    ['Use tools after making a prediction.', 'Test your reasoning with a model, then try a similar item without it.'],
  ],
  strategies: ['Read the whole question first and start with what you are sure of.'],
  units: [
    { id: 'u1', name: 'Biochemistry', strand: 'Strand B: Biochemistry', icon: '🧪', goal: 'Explain how the structure of biological molecules gives them their function.', can: ['Identify functional groups in biological molecules'] },
  ],
};

const args = process.argv.slice(2);
if (args.includes('--example')) { console.log(JSON.stringify(EXAMPLE, null, 2)); process.exit(0); }
const specPath = args.find(a => !a.startsWith('--')), dryRun = args.includes('--dry-run');
if (!specPath) { console.error('usage: node scripts/new-course.mjs <course.json> [--dry-run]   (or --example)'); process.exit(2); }

/* ---------- spec ---------- */
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const specErrors = [];
for (const key of Object.keys(EXAMPLE)) if (spec[key] === undefined || spec[key] === '') specErrors.push(`"${key}" is missing`);
if (!/^[A-Z][A-Z0-9]{2,9}$/.test(spec.id || '')) specErrors.push('"id" must be 3 to 10 capital letters and digits, such as SBI4U');
const units = Array.isArray(spec.units) ? spec.units : [];
if (units.length < 2 || units.length > 9) specErrors.push('"units" needs 2 to 9 units');
units.forEach((u, i) => {
  if (u.id !== `u${i + 1}`) specErrors.push(`unit ${i + 1} must have id "u${i + 1}"`); // lesson numbers are read from the id
  for (const k of ['name', 'strand', 'icon', 'goal']) if (!u[k]) specErrors.push(`unit ${i + 1} has no "${k}"`);
  if (!Array.isArray(u.can) || !u.can.length) specErrors.push(`unit ${i + 1} has no "can" list`);
});
if (!Array.isArray(spec.habits) || !spec.habits.every(h => Array.isArray(h) && h.length === 2)) specErrors.push('"habits" must be a list of [heading, sentence] pairs');
if (specErrors.length) { console.error('The course spec needs fixing:\n  ' + specErrors.join('\n  ')); process.exit(2); }

const ID = spec.id, COLL = ID.toLowerCase(), N = units.length;
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const html = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inTemplate = s => html(s).replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${'); // text inside a JS template literal
const js = v => JSON.stringify(v).replace(/</g, '\\u003c');

/* ---------- edit helpers: nothing is written until every edit has succeeded ---------- */
const problems = [], notes = [], out = new Map();
const read = file => out.get(file) ?? fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n');
const exists = file => out.has(file) || fs.existsSync(path.join(ROOT, file));
const count = (s, find) => s.split(find).length - 1;
class Doc {
  constructor(file, text) { this.file = file; this.s = text; }
  fail(what) { problems.push(`${this.file}: ${what}`); return this; }
  one(find, put) { // must match exactly once
    const n = count(this.s, find);
    if (n !== 1) return this.fail(`expected once, found ${n} times: ${find.slice(0, 90)}`);
    this.s = this.s.replace(find, () => put); return this;
  }
  all(find, put, soft) { // must match at least once, unless soft
    if (!this.s.includes(find)) return soft ? this : this.fail(`not found: ${find.slice(0, 90)}`);
    this.s = this.s.split(find).join(put); return this;
  }
  span(from, to, put) { // replace from the start of `from` up to the start of `to`
    const a = this.s.indexOf(from), b = a < 0 ? -1 : this.s.indexOf(to, a + from.length);
    if (a < 0 || b < 0 || count(this.s, from) !== 1) return this.fail(`block not found: ${from.slice(0, 50)} … ${to.slice(0, 40)}`);
    this.s = this.s.slice(0, a) + put + this.s.slice(b); return this;
  }
  done() { out.set(this.file, this.s); }
}
const edit = (file, fn, marker = ID) => {
  if (!exists(file)) { problems.push(`${file}: file not found`); return; }
  const text = read(file);
  if (text.includes(marker)) { notes.push(`${file}: already mentions ${ID}, left alone`); return; }
  const doc = new Doc(file, text); fn(doc); doc.done();
};

if (!fs.existsSync(path.join(ROOT, SOURCE, 'index.html'))) { console.error(`${SOURCE}/index.html not found`); process.exit(1); }
if (fs.existsSync(path.join(ROOT, ID, 'index.html'))) { console.error(`${ID}/index.html already exists. This script only creates courses; edit that file instead.`); process.exit(1); }

/* ---------- 1. every existing course page: footer link, Admin course lists, grade lookup ---------- */
const coursePages = fs.readdirSync(ROOT, { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(path.join(ROOT, d.name, 'index.html')) && /Switch: /.test(read(`${d.name}/index.html`))).map(d => d.name);
const LINK = (id) => `<a href="/${id}/" style="color:var(--teal);font-weight:600">${id}</a>`;
function addGrade(line) { // (course === "SCH4U" ...) ? 12 : course === "MCR3U" ? 11 : null
  const list = /(\["[^\]]*"SCH4U"[^\]]*)\]\.includes/g; // ["MHF4U", "SCH4U", "MDM4U"].includes(course) ? 12, whatever the order
  if (spec.grade === 12 && line.search(list) >= 0) return line.replace(list, (m, items) => `${items}, "${ID}"].includes`);
  if (spec.grade === 12) return line.replace(/(\w+) === "SCH4U"/g, (m, v) => `${m} || ${v} === "${ID}"`);
  if (spec.grade === 11) return line.replace(/(\w+) === "MCR3U" \? 11/g, (m, v) => `(${v} === "MCR3U" || ${v} === "${ID}") ? 11`);
  return line.replace(/\? 11 : null/g, () => `? 11 : ${/to === /.test(line) ? 'to' : 'course'} === "${ID}" ? ${Number(spec.grade) || 'null'} : null`);
}
for (const c of coursePages) edit(`${c}/index.html`, d => {
  d.one('Switch: ', `Switch: ${LINK(ID)} · `);
  let lists = 0, grades = 0;
  d.s = d.s.split('\n').map(line => {
    if (/const (COURSES|COURSE_INFO|courseInfo) = \[\[/.test(line)) { lists++; return line.replace(/\]\];/, () => `], [${js(ID)}, ${js(spec.menuLabel)}${/const COURSES/.test(line) ? `, ${js(COLL)}` : ''}]];`); }
    if (/\? 11 : null/.test(line) && /"SCH4U"/.test(line)) { const next = addGrade(line); if (next !== line) grades++; return next; }
    return line;
  }).join('\n');
  if (lists !== 2) d.fail(`expected 2 Admin course lists, found ${lists}`);
  if (!grades) d.fail('Admin grade lookup not found');
});

/* ---------- 2. the new course page, from the live chemistry engine ---------- */
const page = new Doc(`${ID}/index.html`, read(`${SOURCE}/index.html`));
page.one(`<title>MathTest Trail · SCH4U Chemistry</title>`, `<title>MathTest Trail · ${ID} ${html(spec.subject)}</title>`)
  .one('<b>SCH4U · Grade 12 University Chemistry.</b>', `<b>${ID} · ${html(spec.label)}.</b>`)
  .one('SCH4U · GRADE 12 UNIVERSITY CHEMISTRY', `${ID} · ${html(spec.label.toUpperCase())}`)
  .one('⚗️ SCH4U Formula Reference', `${html(spec.formulaIcon)} ${ID} Formula Reference`)
  .one('MathTest Trail · SCH4U · a <b>LogicManse</b>', `MathTest Trail · ${ID} · a <b>LogicManse</b>`);
page.one(LINK(ID), LINK(SOURCE)); // the footer links to the other courses, not to itself
{ // sign-in blurb and counts
  const before = page.s;
  page.s = page.s.replace(/(<br>)Build confidence with guided lessons[^<]*(<\/p>\n\s*<div class="signin-proof")/, (_, a, b) => a + html(spec.signinBlurb) + b)
    .replace(/<div class="signin-proof"[^\n]*<\/div>/, () => '<div class="signin-proof" aria-label="Course contents"><span><b>0</b> lessons</span><span><b>0</b> questions</span><span><b>0</b> worked examples</span></div>');
  if (page.s === before) page.fail('sign-in text not found');
}
page.span('<!-- SCH4U CONTENT', '<!-- APP LOGIC -->', `<!-- ${ID} CONTENT: lessons, formulas, worked examples, question bank, plan -->
<script>
/* ${ID} content. Markup: ^{..} superscript, _{..} subscript, {top|bottom} fraction (a fraction cannot hold another fraction).
   Field shapes and target sizes: docs/COURSE-STANDARD.md. */
var ${ID} = {};

${ID}.UNITS = ${js(units.map((u, i) => ({ id: u.id, no: `Unit ${i + 1}`, name: u.name, strand: u.strand, goal: u.goal, can: u.can }))).replace(/\{"id"/g, '\n {"id"')}
;
${ID}.KATC = [
 ['K','Knowledge and Understanding','Facts, definitions and recall of methods. Speed and accuracy matter most.'],
 ['A','Application','Using a known method in a familiar setting. Define variables, show formulas, include units.'],
 ['T','Thinking','Multi-step and unfamiliar problems. Plan before you calculate.'],
 ['C','Communication','Correct notation and clear explanations using proper terminology.']
];
${ID}.STRATEGIES = ${js(spec.strategies)};
${ID}.FORMULAS = [
];
${ID}.GLOSSARY = [
];
${ID}.MISTAKES = [
];
${ID}.LESSONS = [
];
${ID}.WORKED = [
];
${ID}.Q = [
];
${ID}.PLAN8 = [
];
${ID}.GUIDED = [
];
</script>

`);
page.span('/* MathTest Trail · SCH4U course.', '/* ================= state', `/* MathTest Trail · ${ID} course. Same engine and look as the other courses (created from SCH4U by scripts/new-course.mjs).
   Progress lives in Firestore collection "${COLL}/{uid}". */

`);
page.one('const D = SCH4U;', `const D = ${ID};`)
  .one('const COURSE_ID = "SCH4U";', `const COURSE_ID = "${ID}";`)
  .one('const COURSE_LABEL = "Grade 12 University Chemistry";', `const COURSE_LABEL = ${js(spec.label)};`)
  .one('const COLL = "sch4u";', `const COLL = "${COLL}";`)
  .one('const lsKey = () => "sch4u-"', `const lsKey = () => "${COLL}-"`)
  .one('window.lmTrackPage("SCH4U")', `window.lmTrackPage("${ID}")`)
  .one('course: "SCH4U", store:', `course: "${ID}", store:`)
  .one('"/SCH4U/media/"', `"/${ID}/media/"`)
  .one('<h2 style="font-size:2rem">MathTest Trail · SCH4U</h2>', `<h2 style="font-size:2rem">MathTest Trail · ${ID}</h2>`);
// every course is admin-only, so the sign-in page must not offer free enrollment (soft: the source page may already say so)
page.all('textContent = "Sign in with Google, then join this course for free. Your progress syncs to your account.";', 'textContent = "Sign in with the Google account your administrator added. Your progress syncs to your account.";', true);
page.s = page.s.replace(/const UNIT_ICON = \{[^}]*\};/, () => `const UNIT_ICON = ${js(Object.fromEntries(units.map(u => [u.id, u.icon])))};`);
page.s = page.s.replace(/const MODEL_LIST = \[[^\n]*\];/, 'const MODEL_LIST = [];').replace(/let modelSel = "[^"]*"/, 'let modelSel = MODEL_LIST.length ? MODEL_LIST[0][0] : ""');

// wording that depends on the subject or the number of units
const full = N * 5, mini = N * 3, word = WORDS[N];
page.all('Practise all 5 units', `Practise all ${N} units`, true).all('FULL 25-question', `FULL ${full}-question`, true).all('a.total>=25', `a.total>=${full}`, true)
  .all('A 25-question final-exam run (5 per unit) or a 15-question mini', `A ${full}-question final-exam run (5 per unit) or a ${mini}-question mini`, true)
  .all('All five units', `All ${word} units`, true).all('all five units', `all ${word} units`, true)
  .all('Full simulation · 25 questions', `Full simulation · ${full} questions`, true).all('Mini simulation · 15 questions', `Mini simulation · ${mini} questions`, true)
  .all('Challenge simulation · 25 questions', `Challenge simulation · ${full} questions`, true)
  .all('worked examples, chemistry calculators and your 8-week plan', 'worked examples, interactive tools and your 8-week plan', true);
page.s = page.s.replace(/<p style="font-size:\.93rem">A private study companion for Ontario's <b>[^\n]*<\/p>/, () => `<p style="font-size:.93rem">A private study companion for <b>${inTemplate(spec.label)} (${ID})</b>, covering ${inTemplate(spec.strandsSentence)}.</p>`);

// these fields may hold ^{..}, _{..} and fractions, so draw them instead of showing the raw markup
page.all('> ${esc(c)}</label>', '> <span class="m">${M(c)}</span></label>', true).all('${w.w ? "🧩 " : ""}${esc(w.t)}</p>', '${w.w ? "🧩 " : ""}${M(w.t)}</p>', true).all('${esc(x.t)}</button>`).join("")}</div>\n    <div class="card" style="padding:14px;margin-top:12px">', '${M(x.t)}</button>`).join("")}</div>\n    <div class="card" style="padding:14px;margin-top:12px">', true);

// chemistry-only Study Hub sections
page.s = page.s.replace(/\n\.eq-flow\{[^\n]*/, '').replace(/\n@media\(prefers-reduced-motion:reduce\)\{\.eq-molecule[^\n]*/, '');
page.span('  const tools = { id: "tools"', '  const p90 = ', `  const tools = { id: "tools", title: ${js(spec.toolsTitle)}, body: () => \`<p style="font-size:.9rem">${inTemplate(spec.toolsIntro)}</p>
    <div class="lenrow" id="toolchips">\${TOOLS.map(t => \`<button class="lenbtn \${toolSel === t[0] ? "sel" : ""}" data-tool="\${t[0]}">\${t[1]}</button>\`).join("")}</div><div id="toolbox" style="margin-top:14px"></div>\` };
  const res = { id: "res", title: "🔗 Curriculum & Course Notes", body: () => \`
    <ul><li><b>${inTemplate(spec.curriculumTitle)}.</b> ${inTemplate(spec.curriculumNote)}</li></ul>\` };
`);
page.span('  const p90 = ', '  const models = ', `  const p90 = { id: "p90", title: "🎯 High-mark study habits", body: () => \`
    <p style="font-size:.9rem">Use these routines to make practice deliberate. They support preparation but cannot guarantee a particular result.</p>
    <ul>${spec.habits.map(([h, t]) => `<li><b>${inTemplate(h)}</b> ${inTemplate(t)}</li>`).join('\n    ')}</ul>
    <p class="note">Keep an error log with the concept, the step that went wrong and a fresh question to retry later.</p>\` };
`);
page.s = page.s.replace(/title: "🧪 Interactive models[^"]*"/, 'title: "🧪 Interactive models"');
page.one('[guidedSec, models, tools, equilibrium, res]', 'D.GUIDED.length ? [guidedSec] : [], MODEL_LIST.length ? [models] : [], TOOLS.length ? [tools] : [], [res]')
  .one('  if (openAcc.has("equilibrium")) wireEquilibriumModel();\n', '')
  .one('    if (acc.dataset.sec === "equilibrium" && acc.classList.contains("open")) wireEquilibriumModel();\n', '')
  .span('function wireEquilibriumModel(){', 'function wireStudy(){', '');
{ // calculators: keep the shared helpers, drop the chemistry ones
  const src = page.s, pick = (from, to) => { const a = src.indexOf(from), b = src.indexOf(to, a + 1); if (a < 0 || b < 0) { page.fail(`helper not found: ${from}`); return ''; } return src.slice(a, b); };
  const numberHelpers = pick('function fmtSig(v){', '/* ---- molar mass');
  // helpers the tools share: added only if the source page does not already define them outside the replaced block
  const outside = src.slice(0, src.indexOf('const TOOLS = [')) + src.slice(src.indexOf('function renderCheat(){'));
  const shared = (/(const|function) statsHtml\b/.test(outside) ? '' : `const statsHtml = rows => \`<div class="factgrid">\${rows.map(x => \`<div class="fact"><b>\${M(x[0])}</b><br><span class="m">\${M(x[1])}</span></div>\`).join("")}</div>\`;\n`)
    + (/(const|function) sliders\b/.test(outside) ? '' : `function sliders(defs){ return \`<div class="toolgrid">\${defs.map(d => \`<label for="\${d.id}">\${d.l} <span id="v\${d.id}" class="mono"></span><input type="range" id="\${d.id}" min="\${d.min}" max="\${d.max}" step="\${d.step}" value="\${d.v}"></label>\`).join("")}</div>\`; }\n`);
  page.span('const TOOLS = [', 'function renderCheat(){', `// Each tool is [key, button label]; TOOL_FN[key] draws it into #toolbox.
const TOOLS = [];
const TOOL_FN = {};
let toolSel = TOOLS.length ? TOOLS[0][0] : "";
function renderTool(){ const box = $("#toolbox"); if (box && TOOL_FN[toolSel]) TOOL_FN[toolSel](); }
${shared}${numberHelpers.trimEnd()}

/* ================= cheatsheet ================= */
`);
}
{ // names that are left are display text and comments; the lists of all courses keep SCH4U
  const keep = /const (COURSES|COURSE_INFO|courseInfo) = |=== "SCH4U"|"SCH4U", "|"SCH4U"\]|Switch: |created from SCH4U/;
  page.s = page.s.split('\n').map(l => keep.test(l) ? l : l.replace(/SCH4U/g, ID).replace(/sch4u/g, COLL)).join('\n');
}
page.done();

/* ---------- 3. models.js: concept maps ready, no models yet ---------- */
{
  const src = read(`${SOURCE}/models.js`), a = src.indexOf('function conceptMap(el){'), b = src.indexOf('const MODELS = {');
  const helpers = src.slice(src.indexOf('const NS = '), src.indexOf('/* ---------------- 1.'));
  if (a < 0 || b < 0 || !helpers) problems.push(`${SOURCE}/models.js: concept map code not found`);
  out.set(`${ID}/models.js`, `/* ${ID} interactive models and unit concept maps.
   Self-contained (plain SVG + DOM, no dependencies). The course page loads this with a dynamic import and calls
   mountAll(root) after rendering the Study Hub; every model is keyboard-operable through native form controls. */
import { addPlay } from "../motion.js";

${helpers.trimEnd()}

/* ---------------- unit concept maps ---------------- */
// nodes: [id, label (\\n for a second line), column 0–2, row, lessonId]; edges: [from, to, label]
const MAPS = {
};
${src.slice(a, b).trimEnd()}

const MODELS = {};

export function mountAll(root){
  root.querySelectorAll("[data-model]").forEach(el => { if (!el.dataset.mounted && MODELS[el.dataset.model]){ el.dataset.mounted = "1"; MODELS[el.dataset.model](el); addPlay(el); } });
  root.querySelectorAll("[data-cmap]").forEach(el => { if (!el.dataset.mounted){ el.dataset.mounted = "1"; conceptMap(el); } });
}
`);
}

/* ---------- 4. portal files ---------- */
edit('index.html', d => {
  const at = d.s.indexOf(`id="${spec.group || GROUPS[spec.grade]}"`);
  if (at < 0) return d.fail(`course group "${spec.group}" not found`);
  const grid = d.s.indexOf('<div class="grid">', at), end = d.s.indexOf('</section>', at), soon = d.s.indexOf('<div class="course soon"', grid);
  const close = d.s.lastIndexOf('</div>', end);
  const pos = soon > 0 && soon < end ? soon : close;
  if (grid < 0 || pos < 0) return d.fail('course grid not found');
  const card = `<a class="course available" href="/${ID}/" data-coll="${COLL}" data-lessons="0" data-questions="0"><div class="course-top"><span class="icon" aria-hidden="true">${html(spec.icon)}</span><span class="badge">AVAILABLE</span></div><h4>${html(spec.subject)} · ${ID}</h4><span class="stream">${html(spec.stream)}</span><p>${html(spec.cardBlurb)}</p><div class="course-stats" aria-label="0 lessons, 0 practice questions, 0 worked examples"><div><strong>0</strong><span>lessons</span></div><div><strong>0</strong><span>practice questions</span></div><div><strong>0</strong><span>worked examples</span></div></div><div class="course-progress" data-progress-slot></div><p class="course-includes"><b>Also includes:</b> 5/10/15-question quick quizzes, ${full}-question full and ${mini}-question mini exam simulations, ${html(spec.cardIncludes)}</p><div class="course-bottom"><span>View course preview</span><span class="path">/${ID}/ →</span></div></a>\n        `;
  const start = d.s.lastIndexOf('\n', pos) + 1, indent = d.s.slice(start, pos);
  // a "coming soon" card for this course alone is replaced by the real card; one that names several courses needs a person
  // (start was measured above, so the card is removed after the new one is placed)
  const soonCard = new RegExp(`\\n[^\\n]*<div class="course soon"[^\\n]*<h4>${ID}</h4>[^\\n]*`);
  if (!soonCard.test(d.s) && new RegExp(`course soon"[^\\n]*${ID}`).test(d.s)) notes.push(`index.html: a "coming soon" card still names ${ID}; update or remove it`);
  d.s = pos === close ? d.s.slice(0, start) + '        ' + card.trimEnd() + '\n' + indent + d.s.slice(pos) : d.s.slice(0, pos) + card + d.s.slice(pos);
  d.s = d.s.replace(soonCard, '');
}, `href="/${ID}/"`);
edit('404.html', d => {
  d.one('</script>', `  if (/^\\/${COLL}(\\/|$)/i.test(location.pathname) && !/^\\/${ID}\\//.test(location.pathname)) location.replace("/${ID}/" + location.hash);\n</script>`);
  d.one('<a href="/MPT/">MPT prep</a>, ', `<a href="/MPT/">MPT prep</a>, <a href="/${ID}/">${ID} ${html(spec.subject)}</a>, `);
});
edit('analytics.js', d => {
  const m = d.s.match(/(const pages = \{[\s\S]*?\})(\n  \};)/);
  if (!m) return d.fail('page list not found');
  d.s = d.s.replace(m[0], () => `${m[1]},\n    ${ID}: { path: "/${ID}/", title: ${js(`MathTest Trail · ${ID} ${spec.subject}`)} }${m[2]}`);
});
edit('firestore.rules', d => {
  const m = d.s.match(/    match \/sch4u\/\{uid\} \{[\s\S]*?\n    \}\n\n/);
  if (!m) return d.fail('SCH4U progress rule not found');
  d.s = d.s.replace(m[0], () => m[0] + m[0].replace('/sch4u/', `/${COLL}/`).replace("'SCH4U'", `'${ID}'`));
});

/* ---------- 5. checks: every list of engine courses in scripts/ gains the new course ---------- */
const quote = /'MCR3U'(?=[^\n]*\])/;
edit('scripts/audit-course-content.mjs', d => {
  const m = d.s.match(/const courses = \[\n[\s\S]*?\n\];/);
  if (m) d.s = d.s.replace(m[0], () => m[0].replace(/\n\];$/, `\n  ['${ID}/index.html', '${ID}', 'var ${ID}', '${ID}'],\n];`)); else d.fail('course list not found');
  // lists such as ['MHF4U', 'SCH4U', 'MCR3U'].includes(name), however many courses they hold by now
  d.s = d.s.replace(/\[((?:'\w+', )*'\w+')\]\.includes\(/g, (m, list) => list.includes("'SCH4U'") && list.includes("'MCR3U'") ? `[${list}, '${ID}'].includes(` : m);
});
for (const f of ['scripts/test-challenge-hints.mjs', 'scripts/list-challenge.mjs', 'scripts/test-admin-analytics.mjs']) edit(f, d => {
  let n = 0;
  d.s = d.s.split('\n').map(l => {
    if (/\[\s*'(SCH4U|MHF4U|MCR3U|MPT)', /.test(l) && quote.test(l) && !/\[\['/.test(l)) { n++; return l.replace(/'MCR3U'/, `'MCR3U', '${ID}'`).replace('SCH4U|MHF4U|MCR3U', `SCH4U|MHF4U|MCR3U|${ID}`); }
    if (/\['MCR3U', '\/MCR3U\/'\]/.test(l)) { n++; return l.replace(/\['MCR3U', '\/MCR3U\/'\]/, m => `${m}, ['${ID}', '/${ID}/']`); }
    if (/'sch4u', 'mcr3u'/.test(l)) { n++; return l.replace(/'mcr3u'/, `'mcr3u', '${COLL}'`); }
    return l;
  }).join('\n');
  if (!n) d.fail('no course list found');
});

edit('narration/lessons.mjs', d => { // the courses the tutor can record
  const m = d.s.match(/export const COURSES = \[[^\]]*'SCH4U'[^\]]*(?=\];)/);
  if (m) d.s = d.s.replace(m[0], () => `${m[0]}, '${ID}'`); else d.fail('course list not found');
});
edit('scripts/wire-admin-analytics.py', d => {
  if (!/const COURSES = \[\[[^\n]*\]\];/.test(d.s)) return d.fail('course list not found');
  d.s = d.s.replace(/(const COURSES = \[\[[^\n]*\])\];/, (_, a) => `${a}, [${js(ID)}, ${js(spec.menuLabel)}, ${js(COLL)}]];`);
});

/* ---------- 6. setup note ---------- */
if (!exists(`${ID}-SETUP.md`)) out.set(`${ID}-SETUP.md`, `# ${ID} course: setup

The ${ID} course (${spec.label}) lives at **https://mathtest.logicmanse.ca/${ID}/** (the file \`${ID}/index.html\`).
It uses the same Firebase project, Google sign-in and \`allowedUsers\` allowlist as the other courses.

## Before students can use it

1. **Rules.** Progress is saved in \`${COLL}/{uid}\`. Publish the checked-in [\`firestore.rules\`](firestore.rules)
   (\`firebase deploy --only firestore:rules\`, or paste the file into the console's Rules tab). Until then
   nobody can open the course, because the page asks the rules for access.
2. **Access is admin-only.** Only students an administrator assigns to this course can open it; being assigned to
   another course isn't enough. Administrators can open every course. Don't create a
   \`courseSettings/${ID}\` document: that is what opens self-enrollment.

## Assigning a student

Sign in, open **Admin**, enter the student's Google sign-in email, tick **${spec.menuLabel}** and any other
course the student takes, and select **Add**. For a student already on the list, tick it beside their name. The ticked
courses are saved as a list in \`allowedUsers/{email}.courses\`.
Student names and emails live only in the private Firestore allowlist, never in this public repo.

## Content

All content is in the \`${ID}\` object inside \`${ID}/index.html\`; interactive models and concept maps are in
\`${ID}/models.js\`. The standard it is held to is in [docs/COURSE-STANDARD.md](docs/COURSE-STANDARD.md). Check it with
\`node scripts/check-course-standard.mjs ${ID}\`.
`);

/* ---------- write ---------- */
if (problems.length) {
  console.error(`Nothing was written. ${problems.length} place(s) no longer look the way this script expects:\n  ${problems.join('\n  ')}\nUpdate the matching step in scripts/new-course.mjs, then run it again.`);
  process.exit(1);
}
for (const [file, text] of out) {
  const target = path.join(ROOT, file), isNew = !fs.existsSync(target);
  if (!isNew && fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') === text) continue;
  console.log(`${dryRun ? 'would ' : ''}${isNew ? 'create' : 'update'} ${file}`);
  if (dryRun) continue;
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
}
notes.forEach(n => console.log('note: ' + n));
if (!dryRun) console.log(`\n${ID} is wired in and empty. Next: write the content (docs/COURSE-STANDARD.md), then run\n  node scripts/check-course-standard.mjs ${ID}\n  node scripts/verify-course-ui.mjs ${ID}`);
