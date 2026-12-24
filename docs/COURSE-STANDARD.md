# Course standard

What every course on MathTest Trail offers, set by the chemistry course (SCH4U). `scripts/check-course-standard.mjs`
measures a course against this page, and `scripts/new-course.mjs` creates a course that starts with every feature below.

```
node scripts/check-course-standard.mjs                 one line per course
node scripts/check-course-standard.mjs SCH4U           full report
node scripts/verify-course-ui.mjs SCH4U --shots /tmp/s use the course in a browser like a student, with screenshots
```

## What a student gets

| Area | Contents |
|---|---|
| Study Hub | Lessons by unit, each with a quick check; a concept map per unit; worked examples; guided problems with every step checked; interactive models and tools; an 8-week plan; study habits; curriculum notes |
| Quiz | By unit and by level, with hints and full solutions |
| Exam Sim | Full (5 questions per unit), mini (3 per unit) and Challenge (5 per unit) |
| Cheatsheet | Formulas or key facts by unit, how marks are earned, test-day strategies, glossary |
| Review | Spaced flashcards from formulas, glossary and missed questions |
| Mistake Clinic | Common mistakes with the reason, the fix and a fresh question ([MISTAKE-CLINIC.md](MISTAKE-CLINIC.md)) |
| Progress and Notes | Readiness by unit and level, trend, badges, notes tied to a question |

## Difficulty levels

| Level | Field | Meaning |
|---|---|---|
| 🌱 Knowledge | `c: 'K'` | Recall and one-step methods |
| 🌿 Application | `c: 'A'` | A known method in a familiar setting |
| 🌋 Thinking | `c: 'T'` | Several steps, or an unfamiliar setup |
| ✍️ Communication | `c: 'C'`, usually `t: 'write'` | Explain; the student compares with a model answer and a checklist |
| 🔥 Challenge | `h2: 1` on a K, A or T question | Harder than a unit test. Left out of "Any" and the standard simulations |

An **indirect** Challenge question (`ind: 1`) asks for something the student must work back to. It needs 2 or 3 staged
hints and a "What to notice" line. See [the design](superpowers/specs/2026-12-01-indirect-challenge-design.md).

## How much content

"Full" is for new courses. It is what chemistry has in its thinnest unit, except Mistake Clinic cards and guided
problems, which every unit of a new course should have. "Floor" (`--level floor`) is the minimum for older courses.

| Per unit | Full | Floor | | Whole course | Full | Floor |
|---|---|---|---|---|---|---|
| Lessons | 7 | 4 | | Lessons | 32 | |
| Worked examples | 4 | 2 | | Guided problems | 6 | 5 |
| Formula or key-fact cards | 9 | 6 | | Glossary terms | 50 | 40 |
| Questions | 60 | | | Models and tools together | 6 | 6 |
| Challenge questions | 19 | 1 | | Films | 2 | 1 |
| of which indirect | 6 | | | Word problems (`w: 1`) | 20 | |
| Written questions | 4 | | | Strategies | 8 | |
| Mistake Clinic cards | 3 | | | Weeks in the plan | 8 | 8 |
| Guided problems | 1 | | | Concept maps | one per unit | one per unit |
| Lessons with an interactive model | 1 | | | Answers confirmed (see Correctness) | all | |
| Lessons with something that moves | 1 | 1 | | | | |

These are minimums, not a reason to pad. If a unit is small, say so in the course's setup file and leave the gap.

## Content fields

All content is in `var <ID> = {}` inside `<ID>/index.html`. MPT and LMCA prepare for one
test and are organized by strand: see [PREP-KIT.md](PREP-KIT.md). For those two, the checker reads the study content and the
browser script opens each tab; `node scripts/test-prep-kit.mjs` checks their questions and arithmetic.

| List | One entry |
|---|---|
| `UNITS` | `{id:'u1', no:'Unit 1', name, strand, goal, can:['I can …']}` |
| `LESSONS` | `{id:'u1-1', u:'u1', t, big, how:['step'], ex:{p, s:['line']}, watch, check:{p, o:[4], a:index, why}, mx?, vid?, model?}` |
| `WORKED` | `{u, t, p, s:['line'], m:'final answer', tip, w?:1}` |
| `FORMULAS` | `['u1', title, text]` |
| `GLOSSARY` | `[term, definition]` |
| `MISTAKES` | `{id, u, l:lessonId, t, wrong, why, fix, redo:{p, o:[4], a, why}}` |
| `GUIDED` | `{id, u, t, p, steps:[{q, ans, tol, un, h, why}]}` |
| `PLAN8` | `{t, d, lessons:[lessonId]}`; every lesson appears in the plan |
| `STRATEGIES` | plain sentences |
| `Q` | see below |

Lesson parts: `big` is the idea in one or two sentences, `how` the method, `ex` one solved example, `watch` the usual
slip. `vid` is `{f, snd: 1, alt, desc}` for `/<ID>/media/<f>.mp4`, `.jpg` and `.vtt` (see Films). `model` names an entry in `MODELS`.

Question fields:

| Field | Meaning |
|---|---|
| `id`, `u`, `c`, `t` | Unique and permanent id (progress is saved under it), unit, level, type: `mc`, `num` or `write` |
| `p` | The question |
| `o`, `a` | `mc`: four different choices and the index of the right one |
| `ans`, `tol`, `un` | `num`: the answer, the accepted difference and the unit. Default tolerance: the larger of 0.005 and 0.1% |
| `model`, `chk` | `write`: a model answer and checklist lines |
| `h` | A hint, or 1 to 3 staged hints. Every auto-marked question needs one, and it must not give the answer |
| `s` | The solution, one line per step |
| `dx` | `{choiceIndex: 'why this is tempting'}` for wrong choices |
| `mx` | Mistake Clinic card this question practises |
| `n`, `ind`, `h2`, `w` | "What to notice", indirect, Challenge, word problem |

**Markup:** `^{…}` superscript, `_{…}` subscript, `{top|bottom}` fraction. A superscript or subscript can go inside a
fraction. A fraction can't go inside another fraction, a superscript or a subscript, and a superscript can't hold a
subscript: rewrite the line. No LaTeX. Unit names and goals, plan titles and answer units are plain text.

**Tolerance:** when a typed answer doesn't terminate, state the rounding in the question, and set `tol` to match it. When the answer is close to zero, set `tol`
well below the answer, or 0 is marked correct. Always set `tol` for probabilities and for exact counts: the default accepts
0.045 for 0.05, and 5005 for 5000 ways. Use 0.5 or less for a count.

**Answer positions:** spread the right choice evenly over the four positions with a script, not by hand. The page shuffles
question choices, so hints, solutions and `dx` notes name a choice by its content, never "option B" or "the first".

**Tables:** if students read a value from a table, such as z-scores, choose numbers that land on a table entry. A z of 1.125 falls
halfway between two, which gives two defensible answers.

## Interactives

- `<ID>/models.js` holds `MODELS` (a function per model that draws into an element) and `MAPS` (one per unit:
  nodes `[id, label, column 0–2, row, lessonId]` and edges `[from, to, label]`). Keep an arrow label to about one short word,
  or it overlaps the boxes, and look at each map in a screenshot. List models in `MODEL_LIST` in the page.
- `TOOLS` and `TOOL_FN` in the page hold calculators. `sliders()` and `statsHtml()` are there to build them.
- Each one answers a question the student would otherwise get wrong, shows its values as text as well as a picture, works
  with a keyboard and on a phone, and doesn't rely on colour alone.
- Give each slider an `aria-label`. If the `<output>` comes first inside a `<label>`, the slider has no name.
- Draw 3D axes right-handed (x cross y points along z), and check the picture against a known cross product.
- Every unit has a lesson with a model, and something that moves: a film, or a model with a Play button. `/motion.js` adds
  Play and Pause to any model with a slider (`addPlay(el)` in `mountAll`). Mark the slider worth animating with `data-play`:
  time, angle, amount added, the thing the idea depends on. A model that moves without a slider sets `el.dataset.moves`.
- Motion shows the idea: a tangent sliding along a curve, pH jumping at equivalence. Nothing moves until the student asks,
  except a small looping cue such as electrons in a wire, and "reduce motion" is respected.
- Put the mathematics in a function the audit can call, and add a numeric test to `scripts/audit-course-content.mjs`.

## Films

Two per new course, on its hardest ideas (floor: one). More only when a lesson needs it. Make new ones in `films/studio/`: its
[README](../films/studio/README.md) has the rules, the steps and the checks before release.

- **What:** 30 to 45 seconds. One common slip and one worked example, shown with a real object that students can count or measure.
- **Sound:** the tutor's voice (`am_michael`, the same male tutor in every course) and effects that have a cause on screen. No
  music and no paid credits. The effects may go inside a film, but not into this public repo as loose files.
- **Player:** a film never starts by itself. It has a poster (`.jpg`), captions (`.vtt`) and a text description (`desc`).
- **Lesson field:** `vid: {f, snd: 1, alt, desc}`. `snd: 1` turns on the sound and captions. Add `cap: 0` when the film already
  shows its words, so that captions start off.
- **Check it:** solve the example again, compare the numbers in the voice, the screen, the captions and the description, and
  look at a still of every beat.

Older films keep their source in [`films/chalk/`](../films/chalk/README.md) or [`remotion/`](../remotion/README.md);
[`films/narrate/`](../films/narrate/README.md) gives a silent one the voice and captions.

## The tutor's voice

Every lesson and worked example has a **Listen to the tutor** button (`/narrate.js`), in the same voice as the films. The
line being read is highlighted, and it never starts by itself. How it works: [`narration/README.md`](../narration/README.md).

1. `node narration/build.mjs --text <ID>`: read the whole spoken script before recording. Fix wording in `speak.mjs`.
   For a new subject, check how names, formulas and abbreviations are said; `SOUND` there corrects a word.
2. `node narration/build.mjs <ID>`: record what is new or changed.
3. The page loads the player with `<script src="/narrate.js" defer></script>`, which a generated course already has. It
   shows no button until there are recordings.

Record again after any edit to a lesson or worked example, including by the weekly refresh. `--check` finds the ones that
no longer match.

## Correctness

No course and no new question goes live until every answer has been confirmed by a second, independent solve.

1. Write original questions. Don't copy from textbooks, past exams or EQAO.
2. **Solve again from the wording alone.** `--blind u1` prints a unit's questions without answers: the bank, Challenge,
   lesson checks, clinic redo questions and guided steps. The solver must not have the page, the answer or the solution in
   view. Best is a fresh agent that gets only this list. Compute with Python where possible; look up facts that aren't certain.
3. **Read every text.** `--review u1` prints model answers, checklists, lesson examples and worked examples. Check each line,
   that the numbers describe a possible situation, and that the last line is the answer. Mark a good one `"ok"`; for a bad
   one write what is wrong.
4. **Compare and record.** `--key key.json --record` compares with the page and saves what agreed in
   `scripts/answer-checks/<ID>.json`. When they differ, find out which side is wrong. Never copy the page's answer into the key.
5. **Read each question's own solution, hints and `dx` notes** too. The scripts don't compare these with the answer.
   Work each wrong choice out from its `dx` note: the mistake described must really give that choice. Rounded steps must
   agree with each other, no choice may give itself away ("oddly", "guessed", a unit price in a best-buy question), and
   nothing may point to "the previous question", because questions are shuffled.

The record stores a fingerprint of the wording and answer. A question that is added or changed later is unconfirmed again,
and the check fails until it is solved again (`--blind --new` lists only those). Courses made before this rule have no record
yet: the "full" check says so, and "floor" shows a note.

```
node scripts/check-course-standard.mjs <ID> --blind u1 > /tmp/u1.jsonl
node scripts/check-course-standard.mjs <ID> --review u1 > /tmp/u1-texts.jsonl
node scripts/check-course-standard.mjs <ID> --key /tmp/u1-key.json --record      {"q101": 12.5, "q102": "option text", "q119": "ok"}
```

## When a request applies to every course

If Ani asks for something in one course that should hold for all of them, add it here in the same pull request, without
waiting to be asked. Add a rule to `check-course-standard.mjs` or `verify-course-ui.mjs` if a script can check it, and to
`new-course.mjs` if a new course should start with it. The "add a course" skill reads this file each time, so it follows the
new rule at once. The skill's own text needs a change only when the order of the work changes.

| Date | Request | Where it is now |
|---|---|---|
| 2026-12-23 | Every course has chemistry's interactions, study material, cheat sheet and difficulty levels | Whole page |
| 2026-12-23 | Motion graphics and interactives in every course | Interactives; Films |
| 2026-12-23 | Questions and answers thoroughly checked before release | Correctness |
| 2026-12-23 | No free sign-up in any course; only students an admin adds | Where a course is wired |
| 2026-12-23 | Professional motion graphics with sound and real objects | Films |
| 2026-12-23 | One proper male tutor voice on every film, lesson and worked example (Ani chose "Michael", `am_michael`) | The tutor's voice; Films |
| 2026-12-23 | A student can open only the courses assigned to them | Where a course is wired |
| 2026-12-23 | Requests that apply to the skill are added to it automatically | This section |

## Where a course is wired

`scripts/new-course.mjs` does these: root `index.html` card, `404.html`, `analytics.js`, `firestore.rules`, the footer and
Admin lists of every course, the course lists in `scripts/` and `narration/`, and `<ID>-SETUP.md`. It also removes the course's own "coming
soon" card.

By hand: a "coming soon" card that names this course and others, `README.md`, `docs/PRODUCT-DESIGN-NOTES.md`, `docs/CONTENT-LOG.md`,
`docs/MISTAKE-CLINIC.md`, `docs/ADMIN-ANALYTICS.md`, `privacy.html` if the course links to Desmos or another outside
service, and the lesson, question and worked-example counts: sign-in card, catalogue card (attributes, `aria-label` and
visible numbers), README, setup file and design notes.

In Firebase, by an administrator: publish the rules.

**Access is admin-only in every course.** Students get in only when an administrator adds them in **Admin**. Don't create a
`courseSettings/<ID>` document with `selfEnrollmentOpen: true`, and don't offer free enrollment on any page.

**A student opens only the courses assigned to them.** Admin saves the ticked courses in `allowedUsers/{email}.courses`, a list
of course ids. Administrators open every course. A new course gets this from the generator, and the checker confirms it:

- its progress rule in `firestore.rules` uses `hasCourseAccess('<ID>')`, with its own id. Never open it to everyone on the list.
- its page asks for the student's own record in this course at sign-in, and shows the "not added yet" card if the rules refuse.
- it is in the Admin course lists of every page, so an administrator can tick it.

After any other change to `firestore.rules`, also run `node scripts/test-firestore-rules.mjs <emulator jar>`. It finds the
courses in the rules by itself. It needs Java and Google's Firestore emulator, so ask Ani before installing the emulator.

## Before it goes live

Run `git status` before the first commit and add only the files you meant to.

```
node scripts/audit-course-content.mjs
node scripts/test-challenge-hints.mjs
node scripts/test-admin-analytics.mjs
node narration/build.mjs --check
node scripts/check-course-standard.mjs <ID>
node scripts/verify-course-ui.mjs <ID>
```

All six pass before a merge. A missed content target may stay if the setup file says why. An unconfirmed answer may not.
