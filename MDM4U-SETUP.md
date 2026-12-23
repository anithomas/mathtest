# MDM4U course: setup

The MDM4U course (Grade 12 University Data Management) lives at **https://mathtest.logicmanse.ca/MDM4U/** (the file `MDM4U/index.html`).
It uses the same Firebase project, Google sign-in and `allowedUsers` allowlist as the other courses.

## Two Firebase steps before students can use it

1. **Rules.** Progress is saved in `mdm4u/{uid}`. Publish the checked-in [`firestore.rules`](firestore.rules)
   (`firebase deploy --only firestore:rules`, or paste the file into the console's Rules tab). Until then, invited
   accounts save to a `mdm4u` field in their `users/{uid}` record, which moves across at the next sign-in.
2. **Open enrollment.** Create the document `courseSettings/MDM4U` with `selfEnrollmentOpen: true` (boolean) and
   `priceCents: 0` (number). Without it, only invited accounts and administrators can open the course.

## Assigning a student

Sign in, open **Admin**, enter the student's Google sign-in email, choose **Grade 12 · MDM4U Data Management** and select **Add**.
Student names and emails live only in the private Firestore allowlist, never in this public repo.

## Content

All content is in the `MDM4U` object inside `MDM4U/index.html`; interactive models and concept maps are in
`MDM4U/models.js`. The standard it is held to is in [docs/COURSE-STANDARD.md](docs/COURSE-STANDARD.md).

- 6 units and 43 lessons that map to the five strands of the Ontario MDM4U curriculum (2007): Counting and Probability,
  Probability Distributions, Organization of Data for Analysis, Statistical Analysis, and the Culminating Investigation.
- 360 practice questions: multiple choice, typed numeric answers with a tolerance, and written Communication items with
  a model answer. 114 (19 per unit) are the **Challenge tier** (`h2:1`), all indirect (`ind:1`) with staged hints.
- 24 worked examples, 6 step-checked guided problems, 26 Mistake Clinic cards, 68 formulas, 60 glossary terms and an
  8-week plan. Exam simulations take an equal share per unit: 30 questions (full or Challenge) or 18 (mini).
- Models: Pascal's triangle (1.6), dice in the long run (2.2), 100 people (2.4), binomial (3.4), marbles without
  replacement (3.6), mean and median (4.6), normal curve (5.2), 95% confidence (5.7) and line of best fit (6.3). The
  audit tests their mathematics.
- Calculators: counting, one-variable statistics, binomial and hypergeometric, normal areas, line of best fit.
- Films with a voice, sound effects and captions: `choose` (1.4) and `given` (2.6), in `MDM4U/media/`.

Before changing content, run `node scripts/check-course-standard.mjs MDM4U`, `node scripts/audit-course-content.mjs`,
`node scripts/test-challenge-hints.mjs`, `node scripts/test-admin-analytics.mjs` and `node scripts/verify-course-ui.mjs MDM4U`.
A changed question needs a new independent solve (`--blind --new`, then `--key … --record`).

GitHub Pages paths are case-sensitive; `404.html` sends `/mdm4u` to `/MDM4U/`.
