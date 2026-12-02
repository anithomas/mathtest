# Indirect Challenge Questions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite about 60% of each course's Challenge (`h2:1`) questions in SCH4U, MHF4U and MCR3U so they don't name the method, with a "What to notice" line and staged hints so stuck students still learn.

**Architecture:** A small shared helper `/hints.js` (same pattern as `/usage.js`) normalises `q.h` (string or array of up to 3) and builds the hint box and the "What to notice" box. The three course pages use it with an inline fallback so a failed script load never breaks a quiz. Audit rules live in a testable module used by `scripts/audit-course-content.mjs`. Content is rewritten in place, unit by unit, SCH4U first (pilot, owner reviews live), then MHF4U and MCR3U.

**Tech Stack:** Static HTML + classic scripts, Node (`node:assert`, `node:vm`) tests, Python/sympy for answer checks.

**Spec:** `docs/superpowers/specs/2026-12-01-indirect-challenge-design.md`

## Global Constraints

- Question ids never change. A rewritten question gets `ind:1`, `n:'<what to notice>'` and `h:[topic, method, first step]` (3 strings; 2 allowed). Existing string `h` stays valid everywhere.
- Question markup is unchanged: `^{}` `_{}` `{top|bottom}` fractions, no nested fractions. `h2:1`, `t`, `c`, `u` keep their meaning.
- Every changed `ans`/`a`/`tol` is re-derived by a script (Python/sympy or plain arithmetic) before commit; every question has exactly one defensible answer.
- Only questions where indirectness trains an exam skill are rewritten (target about 60% of each course's `h2:1` set); recall or single clean procedures stay direct.
- Do not touch non-Challenge tiers, scoring, or quiz formats. Merge to `main` and push after each course (standing instruction); run `node scripts/audit-course-content.mjs` and `node scripts/test-challenge-hints.mjs` first; tell the user to hard-refresh.
- The weekly agent appends questions to the same files on `main`: run `git merge origin/main` before each merge to main and resolve by keeping both sides.

## Review Focus

- A legacy string `h`, an array containing empty strings, and a missing `h` (write-type) must all render without error.
- `n` containing `^{}`, `_{}` and fractions must render through `M()`.
- The hint button must keep working until all hints are shown, then stop offering more.
- The missed-question flashcard and the review-screen solution must show `n` too.
- A rewritten MC question must still have distinct options and a valid `a`.

---

### Task 1: Hint helper `/hints.js`

**Files:**
- Create: `hints.js`
- Create: `scripts/test-challenge-hints.mjs`

**Interfaces:**
- Produces (global `LMHints`, also `module.exports`):
  - `list(q): string[]` — `q.h` as an array of non-empty trimmed strings (string -> one item; array -> filtered; else `[]`), at most 3.
  - `canMore(q, shown): boolean` — `shown < list(q).length`.
  - `boxHtml(q, shown, M): string` — `""` when `shown<=0` or no hints; else `<div class="explain hintbox"><b>💡 Hint</b>` followed by one `<div class="m">` per revealed hint (prefixed `1. ` etc. only when the question has more than one hint), each passed through `M`.
  - `noticeHtml(q, M): string` — `""` when `q.n` is not a non-empty string; else `<div class="explain notice"><b>🔎 What to notice</b><br><span class="m">…</span></div>`.

- [ ] **Step 1: Write failing tests** in `scripts/test-challenge-hints.mjs` (same `test()` queue style as `scripts/test-admin-analytics.mjs`, `require('../hints.js')`, identity `M = s => s`): string h gives one item; array h filters `''`/non-strings and caps at 3; no `h` gives `[]`; `canMore` is true at 0 and false at list length; `boxHtml` is `""` at 0, shows exactly `shown` hints, numbers them only when more than one; `noticeHtml` empty without `n`, contains the text and the label when present; `M` is applied (use `M = s => s.toUpperCase()`).
- [ ] **Step 2: Run** `node scripts/test-challenge-hints.mjs`. Expected: FAIL (cannot find `../hints.js`).
- [ ] **Step 3: Implement** `hints.js` with the signatures above, using the `usage.js` wrapper (`(function(global){...})(typeof window!=="undefined"?window:globalThis)`, `global.LMHints = api; module.exports = api`).
- [ ] **Step 4: Run the test.** Expected: all PASS.
- [ ] **Step 5: Commit** `git add hints.js scripts/test-challenge-hints.mjs && git commit -m "Hints helper: staged hints and What to notice"` (end with the Co-Authored-By trailer from the system reminder).

### Task 2: Audit rules module

**Files:**
- Create: `scripts/challenge-rules.mjs`
- Modify: `scripts/audit-course-content.mjs` (the `question.u` branch around the `has hint and worked solution` check)
- Test: `scripts/test-challenge-hints.mjs`

**Interfaces:**
- Produces: `export function checkChallenge(q): string[]` returning a list of problem strings (empty = ok). Rules: if `q.h` is an array it has 1–3 non-empty strings; if `q.n` is present it is a non-empty string; if `q.ind` then `q.h2===1`, `q.n` is a non-empty string, and `q.h` is an array of 2–3 strings.

- [ ] **Step 1: Write failing tests** (import with dynamic `import('./challenge-rules.mjs')`): direct question with string `h` -> `[]`; `ind:1` without `n` -> a problem; `ind:1` with string `h` -> a problem; `ind:1` without `h2` -> a problem; array `h` of 4 -> a problem; array with `''` -> a problem; a valid rewritten question -> `[]`.
- [ ] **Step 2: Run.** Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `checkChallenge`, then in the audit call it for every question in the `question.u` branch, reporting each returned problem as a failed check named with the course and question id. Replace the `question.h &&` truthiness test with `Array.isArray(question.h) ? question.h.length>0 : !!question.h`.
- [ ] **Step 4: Run** the tests and `node scripts/audit-course-content.mjs`. Expected: PASS, "Audit passed".
- [ ] **Step 5: Commit** "Audit: staged hints and What-to-notice rules".

### Task 3: Wire the helper into the three course pages

**Files:**
- Create: `scripts/wire-hints.py` (one-off patcher in the style of `scripts/wire-usage.py`: every anchor must match exactly once or that file is not written)
- Modify: `SCH4U/index.html`, `MHF4U/index.html`, `MCR3U/index.html`
- Test: `scripts/test-challenge-hints.mjs` (source-regex wiring tests per page)

**Interfaces:** Consumes `LMHints` from Task 1.

Changes per page (anchors are the existing lines: hint button `tool-hint`, hint box `item.hint && !answered`, `hint: false` in the question state, `const steps =`, the review `<summary>Worked solution</summary>` line, and the missed-card `back:` line):
- Load `<script src="/hints.js"></script>` next to `/usage.js`, followed by an inline fallback that defines `window.LMHints` only if missing, with the same four functions in minimal form (single string hint list, `canMore`, a basic `boxHtml`, and a `noticeHtml` that returns an empty string), so a failed load degrades to the old single-hint behaviour.
- State `hint: false` becomes `hint: 0`; the button click sets `item.hint` to `Math.min(LMHints.list(q).length, (item.hint|0) + 1)`; the button shows when `LMHints.canMore(q, item.hint|0)` and reads "💡 Hint", then "💡 Another hint" once one is showing; the box renders `LMHints.boxHtml(q, item.hint|0, M)`.
- `LMHints.noticeHtml(q, M)` is placed before the steps list in the practice solution (`steps`), in the review "Worked solution" `<details>`, and in the missed-card back.
- Add CSS `.explain.notice{background:var(--coral-tint);border:1px solid var(--line)}` beside `.explain.hintbox`.

- [ ] **Step 1: Write failing wiring tests**: for each of the three pages, source contains `/hints.js`, `LMHints.boxHtml(`, `LMHints.noticeHtml(` at least 3 times, `hint: 0`, and no remaining `item.hint = true`.
- [ ] **Step 2: Run.** Expected: FAIL for all three pages.
- [ ] **Step 3: Write and run `scripts/wire-hints.py`** on the three pages.
- [ ] **Step 4: Run tests and audit.** Expected: PASS.
- [ ] **Step 5: Browser check** with `preview_start` on a local static server for each of SCH4U, MHF4U, MCR3U (they have a local sign-in bypass): add one temporary in-memory question via the console with `ind:1`, `n`, a 3-item `h`, open it in a quiz, press 💡 three times (one more hint each time, button disappears after the third), answer wrong, confirm the "What to notice" box and steps show, check at 375px width, and confirm a legacy string-`h` question still shows a single hint. Expected: no console errors.
- [ ] **Step 6: Commit** "Staged hints and What to notice in SCH4U, MHF4U, MCR3U".

### Task 4: List the Challenge questions

**Files:** Create `scripts/list-challenge.mjs`

- [ ] **Step 1: Implement** a script that loads a course's content like the audit does (reuse its vm approach) and prints, for `h2:1` questions: id, unit, type, whether already `ind`, and the first 110 characters of the prompt. Usage: `node scripts/list-challenge.mjs SCH4U`.
- [ ] **Step 2: Run** for each course; expected counts at the time of writing: SCH4U 75, MHF4U 71, MCR3U 57 (the weekly agent may have added more).
- [ ] **Step 3: Commit** "Script: list Challenge questions".

### Tasks 5–9: SCH4U rewrites, one task per unit (u1 Organic, u2 Structure and Properties, u3 Energy and Rates, u4 Equilibrium, u5 Electrochemistry)

**Files:** Modify `SCH4U/index.html` (the Challenge block starting `/* ---------- Challenge tier (h2:1)`), Test: `scripts/test-challenge-hints.mjs`.

For each unit:
- [ ] **Step 1: Select** about 60% of that unit's `h2:1` questions to rewrite using `list-challenge.mjs`; keep recall or single-procedure ones direct. Write the chosen ids into the ledger.
- [ ] **Step 2: For each chosen question,** rewrite `p` so the method is not named (scenario or data, student decides what applies, or a hidden step is added), keep the same `id`, `u`, `c`, `h2:1`, `t`; set `ind:1`, `n`, `h` (array: topic, method, first step) and `s` (worked solution consistent with the new wording). Prefer: unlabelled lab data, "which statement is consistent with", asking for a consequence rather than the quantity, mixed units, and a distractor that is the answer to the obvious-but-wrong method.
- [ ] **Step 3: Verify every answer with a script** (Python/sympy or arithmetic for `num`; reasoned and listed for `mc`; for `mc`, each wrong option must correspond to a real error path). Put the check script in the scratchpad, not the repo; record "N/N answers re-derived" in the ledger.
- [ ] **Step 4: Run** `node scripts/audit-course-content.mjs` and `node scripts/test-challenge-hints.mjs`. Expected: PASS. Add a test asserting that the number of `ind:1` questions in SCH4U is at least the running target (cumulative: 9, 18, 27, 36, 45) so the pilot cannot silently shrink.
- [ ] **Step 5: Browser spot-check** three rewritten questions in the local preview (render, hints, notice, answer accepted).
- [ ] **Step 6: Commit** "SCH4U Challenge: indirect rewrites, <unit>".

### Task 10: SCH4U release and pilot review

- [ ] **Step 1:** `git merge origin/main` (keep both sides), re-run audit and tests.
- [ ] **Step 2:** Fast-forward `main`, push both branches; confirm `/hints.js` returns HTTP 200 from the live site and the live SCH4U page contains `LMHints`.
- [ ] **Step 3: Stop and ask the user** to review SCH4U live (hard-refresh) and tell Rachel; continue only on their go-ahead, applying any wording or difficulty feedback first.

### Tasks 11–12: MHF4U and MCR3U rewrites

Repeat Tasks 5–10's per-unit procedure (select about 60% -> rewrite -> sympy-verify -> audit/test -> spot-check -> commit) for **MHF4U** (Task 11) and **MCR3U** (Task 12), one commit per unit (get unit ids from `list-challenge.mjs`). Math-specific styles: unlabelled graph/table data, a context where the function must be recognised, restricted domains or extraneous roots, asking "which of these must be true". Release each course the same way as Task 10 (merge, push, live check), without a separate stop unless the user asked for one.

### Task 13: Weekly agent, docs and log

**Files:** Modify `docs/CONTENT-LOG.md`, the weekly routine prompt (`trig_015oqriYa4wu66kgK9NXoqt4`), add a short section to `docs/PRODUCT-DESIGN-NOTES.md`.

- [ ] **Step 1:** Read the routine's current prompt (RemoteTrigger get) and write the change into the scratchpad.
- [ ] **Step 2:** Append to the routine's brief: new Challenge questions must be indirect, carry `ind:1`, `n` and a 3-item `h`, and pass the audit; never reuse an existing id. Update the routine (RemoteTrigger update) and confirm by re-reading it.
- [ ] **Step 3:** Document the `ind`, `n`, array `h` fields and the rewrite rules in the docs; add a dated line to `docs/CONTENT-LOG.md`.
- [ ] **Step 4:** Run audit and tests; commit, merge, push.

## Self-review

- Spec coverage: wording (Tasks 5–12), ids/answers (Global Constraints + verify steps), `n` line and staged hints (Tasks 1, 3), weekly agent + audit (Tasks 2, 13), docs (Task 13), rollout and pilot stop (Task 10). Calibration is existing Analytics, no task.
- Types: `LMHints.list/canMore/boxHtml/noticeHtml` and `checkChallenge` used with the same names everywhere; `item.hint` becomes a count in Task 3 only.
- Proportion: code is limited to Tasks 1–4; Tasks 5–12 are content procedures with exact acceptance checks.
