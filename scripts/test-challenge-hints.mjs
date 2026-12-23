// Tests for indirect Challenge questions: staged hints, "What to notice", audit rules, page wiring.
// Run: node scripts/test-challenge-hints.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const queue = [];
function test(name, fn) { queue.push([name, fn]); } // run in order at the end so async tests are awaited

/* ---------- Task 1: hints helper ---------- */
const H = require('../hints.js');
const id = s => s;
const up = s => s.toUpperCase();
test('list: string h gives one hint', () => assert.deepEqual(H.list({ h: 'Look at the ratio.' }), ['Look at the ratio.']));
test('list: array h drops empty and non-string items', () => assert.deepEqual(H.list({ h: ['a', '', '  ', 5, 'b'] }), ['a', 'b']));
test('list: array h is capped at three', () => assert.deepEqual(H.list({ h: ['1', '2', '3', '4'] }), ['1', '2', '3']));
test('list: missing h gives an empty list', () => { assert.deepEqual(H.list({}), []); assert.deepEqual(H.list(null), []); });
test('canMore: true until every hint is shown', () => {
  const q = { h: ['a', 'b'] };
  assert.equal(H.canMore(q, 0), true); assert.equal(H.canMore(q, 1), true); assert.equal(H.canMore(q, 2), false);
});
test('canMore: false when the question has no hint', () => assert.equal(H.canMore({}, 0), false));
test('boxHtml: empty when nothing is shown', () => assert.equal(H.boxHtml({ h: ['a', 'b'] }, 0, id), ''));
test('boxHtml: shows exactly the revealed hints, numbered when there are several', () => {
  const html = H.boxHtml({ h: ['first', 'second', 'third'] }, 2, id);
  assert.ok(html.includes('hintbox') && html.includes('1. first') && html.includes('2. second') && !html.includes('third'));
});
test('boxHtml: a single hint is not numbered', () => {
  const html = H.boxHtml({ h: 'only one' }, 1, id);
  assert.ok(html.includes('only one') && !html.includes('1. '));
});
test('boxHtml: passes each hint through M', () => assert.ok(H.boxHtml({ h: ['abc'] }, 1, up).includes('ABC')));
test('noticeHtml: empty without n', () => { assert.equal(H.noticeHtml({}, id), ''); assert.equal(H.noticeHtml({ n: '  ' }, id), ''); });
test('noticeHtml: shows label and text, through M', () => {
  const html = H.noticeHtml({ n: 'two ratios given' }, up);
  assert.ok(html.includes('What to notice') && html.includes('TWO RATIOS GIVEN') && html.includes('notice'));
});

/* ---------- Task 2: audit rules ---------- */
const { checkChallenge } = await import('./challenge-rules.mjs');
const good = { id: 'c1', h2: 1, ind: 1, n: 'Two ratios are given.', h: ['topic', 'method', 'first step'] };
test('rules: direct question with a string hint is fine', () => assert.deepEqual(checkChallenge({ id: 'c2', h2: 1, h: 'one hint' }), []));
test('rules: a valid rewritten question is fine', () => assert.deepEqual(checkChallenge(good), []));
test('rules: ind without n is a problem', () => assert.equal(checkChallenge({ ...good, n: undefined }).length, 1));
test('rules: ind with a string hint is a problem', () => assert.ok(checkChallenge({ ...good, h: 'one hint' }).length >= 1));
test('rules: ind without h2 is a problem', () => assert.ok(checkChallenge({ ...good, h2: undefined }).length >= 1));
test('rules: hint array of four is a problem', () => assert.ok(checkChallenge({ ...good, h: ['a', 'b', 'c', 'd'] }).length >= 1));
test('rules: hint array with an empty string is a problem', () => assert.ok(checkChallenge({ ...good, h: ['a', ''] }).length >= 1));
test('rules: a blank n is a problem even without ind', () => assert.ok(checkChallenge({ id: 'c3', h2: 1, h: 'x', n: ' ' }).length >= 1));

/* ---------- Task 3: pages use the helper ---------- */
for (const course of ['SCH4U', 'MHF4U', 'MCR3U', 'MDM4U', 'MCV4U']) {
  const src = fs.readFileSync(new URL(`../${course}/index.html`, import.meta.url), 'utf8');
  test(`${course}: loads /hints.js and has an inline fallback`, () => {
    assert.ok(src.includes('<script src="/hints.js"></script>'));
    assert.ok(src.includes('window.LMHints = window.LMHints ||'));
  });
  test(`${course}: hint state is a count and the click adds one hint`, () => {
    assert.ok(src.includes('hint: 0, chk: {}'));
    assert.ok(!src.includes('item.hint = true'));
    assert.ok(src.includes('item.hint = Math.min(LMHints.list(q).length, (item.hint | 0) + 1)'));
  });
  test(`${course}: button and box use the helper`, () => {
    assert.ok(src.includes('LMHints.canMore(q, item.hint | 0)'));
    assert.ok(src.includes('LMHints.boxHtml(q, item.hint | 0, M)'));
  });
  test(`${course}: What to notice shows in practice, review and missed card`, () => {
    assert.ok(src.includes('const steps = LMHints.noticeHtml(q, M) +'));
    assert.ok(src.includes('<summary>Worked solution</summary>${LMHints.noticeHtml(q, M)}'));
    assert.ok(src.includes('"<br><b>What to notice:</b> " + q.n'));
  });
  test(`${course}: notice box has a style`, () => assert.ok(src.includes('.explain.notice{')));
}

/* ---------- Tasks 5+: rewritten questions ---------- */
import vm from 'node:vm';
function loadCourse(course) {
  const html = fs.readFileSync(new URL(`../${course}/index.html`, import.meta.url), 'utf8');
  const source = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(b => b.includes(`var ${course}`));
  const context = { module: { exports: {} }, console, globalThis: null };
  context.globalThis = context;
  vm.runInNewContext(`${source}\nglobalThis.__data = ${course};`, context, { timeout: 5000 });
  return context.__data;
}
// Minimum number of indirect (ind:1) Challenge questions per course, raised as the rewrite proceeds so it cannot silently shrink.
const MIN_INDIRECT = { SCH4U: 39, MHF4U: 39, MCR3U: 28, MCV4U: 114, MDM4U: 114 };
for (const [course, min] of Object.entries(MIN_INDIRECT)) {
  test(`${course}: at least ${min} indirect Challenge questions`, () => {
    const q = loadCourse(course).Q.filter(x => x.ind);
    assert.ok(q.length >= min, `found ${q.length}`);
    for (const x of q) assert.equal(x.h2, 1, `${x.id} is ind but not h2:1`);
  });
}

/* ---------- Final review findings ---------- */
const find = (course, qid) => loadCourse(course).Q.find(x => x.id === qid);
const tolOf = q => q.tol || Math.max(0.005, Math.abs(q.ans) * 0.001); // same rule as the pages
for (const course of ['SCH4U', 'MHF4U', 'MCR3U', 'MDM4U', 'MCV4U']) {
  test(`${course}: the scientific-notation example in a prompt is not accepted as the answer`, () => {
    for (const q of loadCourse(course).Q.filter(x => x.t === 'num')) {
      const m = q.p.match(/ as ([\d.]+)\*10\^-(\d+)/);
      if (m) assert.ok(Math.abs(Number(m[1]) * 10 ** -Number(m[2]) - q.ans) > tolOf(q), `${q.id}: example ${m[0]} would be marked correct`);
    }
  });
}
test('r207: the final figure in the worked solution is accepted', () => {
  const q = find('MCR3U', 'r207');
  const shown = Number(q.s.at(-1).match(/\$([\d.]+\d)/)[1]);
  assert.ok(Math.abs(shown - q.ans) <= tolOf(q), `solution shows ${shown}, answer is ${q.ans}`);
});
test('MCR3U: no rewritten question asks for logarithms (not in the course)', () => {
  for (const q of loadCourse('MCR3U').Q.filter(x => x.ind)) {
    const text = [q.p, q.n, ...q.h, ...(q.s || [])].join(' ');
    assert.ok(!/\blog(arithms?|\s*[\d{])/i.test(text), `${q.id} uses logarithms`);
  }
});
test('r304: forgetting the minus one is not accepted', () => {
  const q = find('MCR3U', 'r304');
  assert.ok(Math.abs(3072 - q.ans) > tolOf(q));
});

/* Mistake log: an answer saved against the old wording of a rewritten question must not be shown. */
function mistakeLog(question, entry) {
  const win = {};
  vm.runInNewContext(fs.readFileSync(new URL('../clinic.js', import.meta.url), 'utf8'), { window: win, document: { getElementById: () => ({}) } });
  const store = { mlog: { [question.id]: entry } };
  const view = q => ({ id: q.id, unit: 'u1', prompt: q.p, options: q.o, correct: q.a, explain: [], type: q.t, answerText: q.o ? undefined : String(q.ans) });
  return win.LMClinic.create({ cards: [], store: () => store, persist() {}, questions: () => [question], view }).sectionHTML();
}
const mc = { id: 'q1', t: 'mc', p: 'Which?', o: ['alpha', 'beta'], a: 0, ind: 1 };
const before = Date.parse('2026-11-30T00:00:00Z'), after = Date.parse('2026-12-10T00:00:00Z');
test('mistake log: hides a choice saved before a question was rewritten', () => {
  const html = mistakeLog(mc, { n: 1, t: before, c: 1 });
  assert.ok(!html.includes('You answered') && html.includes('Correct:'));
});
test('mistake log: shows a choice saved after the rewrite', () => assert.ok(mistakeLog(mc, { n: 1, t: after, c: 1 }).includes('You answered')));
test('mistake log: an untouched question keeps its old saved choice', () => assert.ok(mistakeLog({ ...mc, ind: undefined }, { n: 1, t: before, c: 1 }).includes('You answered')));

/* Rewrites that became story problems belong in the "Word problems" quiz pool. */
const STORY = { SCH4U: ['c106', 'c313', 'c509', 'c511'], MHF4U: ['m108', 'm111', 'm207', 'm411', 'm502', 'm508'],
  MCR3U: ['r101', 'r107', 'r301', 'r303', 'r304', 'r305', 'r310', 'r405'] };
for (const [course, ids] of Object.entries(STORY)) {
  test(`${course}: story questions are tagged as word problems`, () => {
    const untagged = ids.filter(qid => find(course, qid).w !== 1);
    assert.deepEqual(untagged, []);
  });
}
test('c110: asks for a positive amount, not a signed difference', () => {
  const q = find('SCH4U', 'c110');
  assert.ok(q.p.includes('How many kJ/mol less energy') && !/differ/.test(q.p) && q.ans > 0);
});

/* ---------- runner ---------- */
let passed = 0, failed = 0;
for (const [name, fn] of queue) {
  try { await fn(); passed++; } catch (e) { failed++; console.error('FAIL', name, '\n  ', e.message.split('\n')[0]); }
}
console.log(`${passed}/${passed + failed} passed`);
if (failed) process.exitCode = 1;
