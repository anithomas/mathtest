# Prep kit (MPT and LMCA study content)

MPT and LMCA prepare for a specific test, so they are organized by strand rather than by unit, but they give students the same things as the unit courses (SCH4U, MHF4U, MCR3U): lessons with quick checks, worked examples revealed a step at a time, guided problems, interactive models, concept maps, formula and glossary flashcards, staged hints, a Challenge level, a weekly plan and a score trend.

| File | What it holds |
|---|---|
| `prep-kit.js`, `prep-kit.css` | The shared engine (`window.LMPrep`). Each page passes its own store, bank and helpers to `LMPrep.create({...})`. |
| `prep-models.js` | The interactive models and concept maps, loaded when the Study Hub opens. |
| `<COURSE>/course.js` | `window.PREP`: all of the course's study content. Edit this file to change content. |
| `scripts/test-prep-kit.mjs` | Checks the content and the arithmetic written in it. |

## Content fields

- `UNITS`, `LESSONS` (`id` is `<unit>-<n>`; `big`, `how`, `ex`, `watch`, `check`; optional `mx`, `model`, `vid`), `WORKED`, `GUIDED`, `FORMULAS` and `GLOSSARY` (unit id included, used for flashcards), `STRATEGIES`, `MODELS`, `PLAN8` (lesson ids per week), `MAPS`.
- `CHALLENGE`: Challenge questions, added to the page's `BANK` with difficulty 4. They appear only in Challenge practice and the Challenge set. Normal quizzes and mock tests never use them, so mocks stay faithful to the real test.
- `WRITTEN` (LMCA only): open-response questions with a worked solution, a second strategy and a 3-mark checklist, like the real assessment's marking.
- `HINTS`: one hint per question in the bank, by question id.

Markup is `{top|bottom}`, `^{sup}` and `_{sub}`. Don't put a fraction inside a fraction.

## Adding questions to MPT or LMCA

**LMCA stops at Ontario Grade 7.** Lakehead sets its assessment at a Grade 6/7 level. Leave out Grade 8+ work: multiplying or dividing negative numbers, expanding with a negative, exponent laws, slope, spheres and the Pythagorean theorem. The kindergarten to Grade 6 range is what graduates teach, not the level of the test.

1. Add the question to the bank in `<COURSE>/index.html` as before.
2. Give it a hint: `h:'…'` on the question, or an entry in `HINTS` in `<COURSE>/course.js`. The hint names the first idea to try and never states the answer.
3. Update the counts shown on the course sign-in page and on the root catalogue card. They include Challenge and written questions.
4. Run `node scripts/audit-course-content.mjs && node scripts/test-prep-kit.mjs`.

## What is saved

`lessons`, `missed`, `cards`, `reviews` and `recalled` sit beside the existing fields in the student's own progress document, under the same Firestore rules. A half-finished written set is kept on the device only, until it is marked.
