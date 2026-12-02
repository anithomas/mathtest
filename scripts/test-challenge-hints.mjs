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

/* ---------- runner ---------- */
let passed = 0, failed = 0;
for (const [name, fn] of queue) {
  try { await fn(); passed++; } catch (e) { failed++; console.error('FAIL', name, '\n  ', e.message.split('\n')[0]); }
}
console.log(`${passed}/${passed + failed} passed`);
if (failed) process.exitCode = 1;
