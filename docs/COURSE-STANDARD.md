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
slip. `vid` is `{f, alt, desc}` for `/<ID>/media/<f>.mp4` and `.jpg`. `model` names an entry in `MODELS`.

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
well below the answer, or 0 is marked correct.

**Answer positions:** spread the right choice evenly over the four positions with a script, not by hand.

## Interactives

- `<ID>/models.js` holds `MODELS` (a function per model that draws into an element) and `MAPS` (one per unit:
  nodes `[id, label, column 0–2, row, lessonId]` and edges `[from, to, label]`). List models in `MODEL_LIST` in the page.
- `TOOLS` and `TOOL_FN` in the page hold calculators. `sliders()` and `statsHtml()` are there to build them.
- Each one answers a question the student would otherwise get wrong, shows its values as text as well as a picture, works
  with a keyboard and on a phone, and doesn't rely on colour alone.
- Give each slider an `aria-label`. If the `<output>` comes first inside a `<label>`, the slider has no name.
- Draw 3D axes right-handed (x cross y points along z), and check the picture against a known cross product.
- Put the mathematics in a function the audit can call, and add a numeric test to `scripts/audit-course-content.mjs`.

## Films

One or two for the course's hardest ideas; more is overkill. They are short and silent, never start by themselves,
and have a poster and a text description. `films/chalk/render.mjs` renders them. Source goes in [`films/chalk/`](../films/chalk/README.md) or
[`remotion/`](../remotion/README.md).

## Correctness

1. Write original questions. Don't copy from textbooks, past exams or EQAO.
2. Solve every question again from its wording alone, without looking at the answer or the solution. Compute it where it
   can be computed. `--blind u1` prints a unit without answers, and `--key key.json` compares your solve with the page.
3. Read the solution separately: its last line must match the answer. Check that the numbers describe a possible situation.
4. Cover lesson checks, clinic questions, worked examples and guided steps too, not only `Q`.

## Where a course is wired

`scripts/new-course.mjs` does these: root `index.html` card, `404.html`, `analytics.js`, `firestore.rules`, the footer and
Admin lists of every course, the course lists in `scripts/`, and `<ID>-SETUP.md`.

By hand: a "coming soon" card that names the course, `README.md`, `docs/PRODUCT-DESIGN-NOTES.md`, `docs/CONTENT-LOG.md`,
`docs/MISTAKE-CLINIC.md`, `docs/ADMIN-ANALYTICS.md`, `privacy.html` if the course links to Desmos or another outside
service, and the lesson, question and worked-example counts: sign-in card, catalogue card (attributes, `aria-label` and
visible numbers), README, setup file and design notes.

In Firebase, by an administrator: publish the rules, then create `courseSettings/<ID>` with `selfEnrollmentOpen: true` and
`priceCents: 0`. Without the second step only invited accounts can join.

## Before it goes live

```
node scripts/audit-course-content.mjs
node scripts/test-challenge-hints.mjs
node scripts/test-admin-analytics.mjs
node scripts/check-course-standard.mjs <ID>
node scripts/verify-course-ui.mjs <ID>
```

All five pass, or the setup file says which target is missed and why.
