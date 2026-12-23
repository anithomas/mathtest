# MCV4U course — setup

The MCV4U Calculus and Vectors course lives at **https://mathtest.logicmanse.ca/MCV4U/** (`MCV4U/index.html` and
`MCV4U/models.js`). It uses the same Firebase project, Google sign-in and `allowedUsers` allowlist as every other course.

## Two Firebase steps for a new course

1. **Rules.** Progress is saved in `mcv4u/{uid}`. Publish the checked-in [`firestore.rules`](firestore.rules)
   (`firebase deploy --only firestore:rules`, or paste the file into the console's Rules tab). Until then, invited
   accounts save to a `mcv4u` field in their `users/{uid}` record, and the page merges it into `mcv4u/{uid}` later.
2. **Open self-enrollment.** Create the document `courseSettings/MCV4U` with `selfEnrollmentOpen: true` (boolean) and
   `priceCents: 0` (number). Without it, only invited accounts and administrators can open the course.

To invite a student instead, open **Admin** in any course, enter their Google email and choose **Grade 12 · MCV4U**.
Student names and emails live only in Firestore, never in this public repo.

## Content

Everything is in the `MCV4U` object inside `MCV4U/index.html`:

- 6 units and 43 lessons that map to the three strands of the Ontario MCV4U curriculum (2007): Rate of Change,
  Derivatives and Their Applications, and Geometry and Algebra of Vectors.
- 361 practice questions: multiple choice, typed numeric answers with a tolerance, and written Communication items with
  a model answer. 114 (19 per unit) are the **Challenge tier** (`h2:1`), all indirect (`ind:1`) with staged hints.
- 24 worked examples, 7 step-checked guided problems, 19 Mistake Clinic cards, 61 formulas, 50 glossary terms and an
  8-week plan. Exam simulations take an equal share per unit: 30 questions (full or Challenge) or 18 (mini).
- Models (`MCV4U/models.js`): limit explorer (1.4), tangent and f′ (2.3), base e (3.1), motion (4.1), box optimizer (4.6),
  dot product (5.4), line and plane in space (6.5), and a concept map per unit. The audit tests their mathematics.
- Films: `secant` (2.1) and `product` (2.5), source in [films/chalk/](films/chalk/README.md).

Extensions that some classes add are labelled as such: distance to a line in space and between skew lines (6.7).
Integrals, related rates and derivatives of logarithms are not in the MCV4U curriculum and are left out.

Before changing content, run `node scripts/audit-course-content.mjs`, `node scripts/test-challenge-hints.mjs` and
`node scripts/test-admin-analytics.mjs`, and recompute every numeric answer from the question wording. Displayed counts
appear in the sign-in card, the root catalogue card (attributes, `aria-label` and visible numbers), `README.md`, this file
and `docs/PRODUCT-DESIGN-NOTES.md`.

GitHub Pages paths are case-sensitive; `404.html` sends `/mcv4u` to `/MCV4U/`.
