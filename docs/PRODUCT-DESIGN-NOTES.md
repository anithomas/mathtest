# MathTest Trail product and learning design notes

Updated 2026-10-14 from the owner's direction.

## Product goal

Turn the site into a multi-course study product that makes learning engaging, helps students understand concepts, and supports stronger assessment performance. Build for better preparation, not guaranteed grades.

## Information architecture

- `https://mathtest.logicmanse.ca/` is the course catalogue.
- Courses use their own routes, such as `/MHF4U/`, `/MPT/`, and `/LMCA/`.
- Organize the catalogue into grade/course groups and a distinct special-preparation group for courses like MPT and LMCA. Add Chemistry and other subjects without changing the overall structure.
- Students should be able to sign up or be enrolled for a course and then enter that course. Enforce course authorization in Firebase, not just by hiding a link.
- Keep the price catalogue adaptable until pricing is decided.

## Public enrollment rollout (recommended plan)

### Current state

- Course pages use Google sign-in through Firebase Authentication. Google sign-in can create a Firebase account, but that is not the same as course enrollment.
- Access is currently invite/allowlist-managed through Firestore rules. The two apps still refer to the legacy `allowedUsers` model and a single course field in the admin UI.
- The course catalogue and course HTML are static files on GitHub Pages. Firestore rules protect account/progress data; they do not make static HTML or course assets private. Treat client-side route guards as user experience only, never as the security boundary for protected course materials.
- The current Firestore rules were supplied by the owner. A candidate replacement is now checked in as `firestore.rules`; it is not deployed. No Firebase CLI config is checked into the repository.

### Implementation started

- Added shared Firestore enrollment helpers in `enrollment.js`. The record path is `enrollments/{uid}__{courseId}`; free self-enrollment records use `uid`, `courseId`, `status: "active"`, `source: "self-service-free"`, and a server timestamp. The flat collection supports admin roster queries and future packages that grant multiple independent course entitlements. New course IDs can be configured in `courseSettings` without changing the core enrollment rule.
- Added a course-specific join screen and auth decision path to both `MPT/index.html` and `MHF4U/index.html`.
- The `PUBLIC_ENROLLMENT_ENABLED` flag is deliberately `false` in both apps. The existing invite-only sign-in/access flow remains in effect until the candidate Firestore rules are reviewed, emulator-tested, and deployed together with the app. The join button cannot safely work against the currently deployed rules.
- Added per-course progress paths: new MPT progress moves to `mpt/{uid}` and MHF4U progress uses `mhf4u/{uid}`. MPT can read its legacy fields from `users/{uid}` and migrate them on the first public-mode sign-in. The candidate rules retain legacy allowlist access during transition.
- Super-admin accounts are no longer named in the rules. They are documents in the `superAdmins/{email}` collection, which only the owner can manage from the Firebase console.
- No payment or package checkout is implemented. A future package should grant several course entitlements rather than merge courses into one inseparable record.

### First public pilot: free self-enrollment (withdrawn)

**Decision, 2026-12-23:** every course is admin-add only. The join screen was removed from all course pages and `courseSettings/MCV4U` was closed; nobody had joined. A student can open only the courses an administrator ticks for them: `allowedUsers/{email}.courses` is a list of course IDs, checked by `isAssigned()` in `firestore.rules`. Records with the older single `course` still work, and administrators open every course. The notes below are kept as history only.

Keep invite-only access in production until the new rules and enrollment flow are tested. The first public pilot can allow any student with a Google account to join selected free courses, with no payment integration yet. Student identity and course enrollment remain separate records.

Suggested Firestore model:

- `profiles/{uid}`: minimal student profile (`email`, `displayName`, timestamps); students can write only their own identity fields and admins can list profiles for a roster.
- `enrollments/{uid}__{courseId}`: one entitlement per UID/course, with course ID, status, enrollment source, and server timestamp. Students must not be able to grant themselves admin roles, paid status, or change another student's entitlement. Self-enrollment is possible only for a course configured by an admin.
- `courseSettings/{courseId}`: non-sensitive course settings. A course is available for free self-enrollment only when an admin sets `selfEnrollmentOpen: true` and `priceCents: 0`. Missing settings keep enrollment closed by default; adding a new course does not require changing the rule's course allowlist.
- `mpt/{uid}`, `mhf4u/{uid}`, and `lmca/{uid}`: isolated course progress, each readable/writable only by that student when they have the corresponding course entitlement (or temporary legacy allowlist access).
- Admin grants/revokes should remain an explicit trusted operation. If using a server SDK or Cloud Functions, remember server libraries bypass Firestore Security Rules; protect that service with IAM and trusted server-side checks.

Implementation sequence:

1. Review `firestore.rules` against the active Firebase rules, then test it in the Firebase Emulator before deploying. The candidate is based on the rules the owner pasted and has not been emulator-validated or deployed.
2. Enable and refine the prepared **Sign in / Join this course** flow in the course pages. After Google sign-in, ask the student to explicitly enroll in the selected free course and explain what account/work data is saved.
3. Create enrollment records with narrowly scoped rules (or a trusted backend). Enforce each course's entitlement in Firestore rules for progress and course-specific data.
4. Update both course apps to check the selected course entitlement and display a clear not-enrolled state with a **Join course** action. Keep existing invited students' access during migration.
5. Test with a new student account, enrolled and unenrolled direct links, course-to-course isolation, own-progress-only access, revoked enrollment, and admin access before opening the pilot.
6. Open only the chosen free pilot courses after the tests pass. Keep payment and fixed pricing for a later phase.

When paid enrollment is introduced, payment confirmation must be verified by a trusted server/webhook before granting or renewing an entitlement. Never let the browser mark its own course as paid. If lesson content itself must be confidential, move it behind an authenticated backend/storage layer; static GitHub Pages files are publicly retrievable regardless of a client-side sign-in screen.

## Brand and visual direction

- Maintain one LogicManse / MathTest Trail brand system across the catalogue and all courses: logo, fonts, colour palette, layout rhythm, cards, navigation, and responsive behaviour.
- The owner likes the visual style and typography of [Ontario Maths](https://ontariomaths.ca/grades.php) as inspiration, while the site must retain its own LogicManse identity and original content/assets.
- Course-specific elements can differ where they support the subject or assessment, but the shared design should remain recognizable.

## Engagement and understanding

Build toward this learning flow where appropriate:

1. Explain an idea in clear, student-friendly language.
2. Show it with a worked example, diagram, graph, model, or simulation.
3. Let the student try a low-stakes check and receive an explanation or hint.
4. Offer focused practice and connect it to the relevant lesson.
5. Track skills and recommend a useful next step for weak areas.
6. Provide exam-style practice that reflects the real assessment.

Current course-specific observations and opportunities:

- **MHF4U:** Includes custom interactive graphing tools such as sign charts, unit circle, sinusoid parameter sliders, rational functions, exponential/logarithmic graphs, and rates of change. It has 43 lessons, 20 progressive worked examples and a 337-question bank (including a 100-question Challenge tier) across five in-app units mapped to the official MHF4U strands. Six models sit inside lessons (`MHF4U/models.js`): zeros and multiplicity, hole or asymptote, what a radian is, exponential and log as mirror images, secant to tangent, and a Ferris wheel (when is the rider above a height?). Lesson 4.4 has a chalkboard film on the product law of logarithms. MHF4U, MCR3U and SCH4U share the same learning loop: Challenge level and simulation, Review flashcards, score-trend chart, guided problems and unit concept maps. New questions add practice in every unit; the high-mark habits card now emphasizes retrieval, spaced review, full reasoning and error correction without promising a grade.
- **MCV4U:** Added 2026-12-23 to the SCH4U standard. Six in-app units (limits, derivatives, exponential and trig derivatives, applications, vectors, lines and planes) map to the three official MCV4U strands. It has 43 lessons, 24 worked examples, a 361-question bank (19 Challenge questions per unit), seven models in `MCV4U/models.js`, the graphing tools shared with MHF4U and a vector calculator. Because it has six units, simulations are 30 and 18 questions. Distances to lines and skew lines are labelled as extensions; integrals and derivatives of logarithms are left out because they are not in the course.
- **MDM4U:** Added 2026-12-23 to the SCH4U standard, the first course built with `scripts/new-course.mjs`. Six in-app units (counting, probability, discrete distributions, one-variable statistics, the normal distribution, two-variable statistics and the investigation) map to the five official MDM4U strands. It has 43 lessons, 24 worked examples, a 360-question bank (19 Challenge questions per unit, all indirect), nine models in `MDM4U/models.js`, each with a Play button, five calculators and 26 Mistake Clinic cards. Models use real objects (dice, people, marbles, a balance beam, polls). Quartiles leave out the overall median when the count is odd, and answers from a z-table or a calculator are both accepted.
- **SCH4U:** Has 47 lessons, 22 worked examples, a 386-question bank (including a 104-question Challenge tier) across five units, and molar-mass/mole, pH/pOH and ideal-gas calculators. A new interactive concentration-curve model demonstrates dynamic equilibrium for a clearly labelled simplified 1:1 system; its limitations are stated alongside the model. The practice set now covers investigation design, calorimetry, Hess's law, rate laws, equilibrium, acids/bases and electrochemistry, with units and worked reasoning. Six lessons carry a short Remotion animation (self-hosted MP4, no autoplay, with a text description); the source lives in `remotion/`. Lesson 2.12 (Ions) also carries a silent chalkboard film on how sodium and chlorine become ions (source in `films/chalk/`), and lesson 4.8 carries one on Q vs K. Lesson 4.10 has a "buffer vs water" model comparing pH curves when strong acid or base is added. All six models now also appear inside their lessons. A 2026-11-01 pass, grounded against Ani's Nelson *Chemistry 12* reference text, added bonding-theory, kinetics and electrochemistry depth (hybridization/sigma-pi bonds, half-life/Arrhenius, corrosion/sacrificial anodes) — see `docs/CONTENT-LOG.md`.
- **MPT:** Has strand-based quizzes, mock tests, explanations in practice mode, progress tracking, and test-day calculator/formula-sheet tools. It shares the prep kit with LMCA (`docs/PREP-KIT.md`): 32 lessons, 12 worked examples, 7 guided problems, 8 models, a concept map per strand, flashcards, a hint on every question and a 24-question Challenge level that never appears in the mocks. The question bank has 258 original items (counted from the code), including 28 that rehearse the Mistake Clinic cards. A keyboard-operable fraction bar, practice strategies and additional items across math strands and pedagogy extend the Study Hub. The Study Hub's Number notes carry a silent chalkboard film on why multiplying by a number less than 1 makes it smaller (source in `films/chalk/`). Spatial Sense has a second film (doubling the sides quadruples the area) and a scale-factor slider showing perimeter × k and area × k². Future visuals can add geometry and data/probability models. Keep mock tests faithful to official test-day conditions.
- **Chemistry and future courses:** Select interactions for the discipline. SCH4U now has an animated reversible-particle flow cue and interactive concentration graph that clarifies dynamic equilibrium, plus (in `SCH4U/models.js`) a potential energy / Maxwell–Boltzmann model, a titration curve builder, an animated galvanic cell, a VSEPR shape explorer and a clickable concept map per unit. Its practice loop adds step-checked guided problems, spaced-review flashcards (Review tab) and a score-trend chart on Progress. Candidate additions include equation-balancing visualizations.
- **LMCA (Lakehead Math Competency):** A separate course from MPT, added for Lakehead University's own internal Mathematics Competency Assessment (Primary/Junior division, EDUC 0450) — distinct from EQAO's province-wide MPT that `/MPT/` already covers correctly. **Scope ceiling: Ontario Grade 7** (checked 2026-12-23 against [Lakehead's assessment page](https://www.lakeheadu.ca/education/undergraduate/student-resources/math-exam), which says "Grade 6/7 level"). Primary/Junior teachers teach kindergarten to Grade 6, but that is not the level of the test. Leave out Grade 8+ work: multiplying or dividing negative numbers, expanding with a negative, exponent laws, slope, spheres and the Pythagorean theorem. Scoped to Grade 6/7-level content across the five strands named in Lakehead's own prep materials: Number Sense & Numeration, Measurement, Patterning & Algebra, Data Management & Probability, and Commercial & Financial Math (no pedagogy component, since that isn't part of what this assessment tests). Built on the same shared engine as MPT/MHF4U. The real assessment's format is confirmed from Lakehead's own "Making Sense of the MCA" materials: 15 open-response questions worth 3 marks each (45 total), a 2-hour limit, no calculator or formula sheet (manipulatives are provided), and a 75% pass line, with students encouraged to show at least two solution strategies per question. The course's own question bank stays original and multiple-choice for quick self-checking — it does not reproduce any official Lakehead question — and the UI states clearly, wherever the format is discussed, that this is an independent study aid, not affiliated with or endorsed by Lakehead University. The practice-set lengths (15 full / 10 mini) and the Study Hub/Cheatsheet copy were updated to this confirmed format; the on-screen calculator and formula-sheet overlay are labelled as practice-only conveniences since the real exam permits neither. Five silent chalkboard films sit in the Study Hub under the matching notes (comparing unit fractions, +50% then −50%, working backwards, an outlier and the mean, markup vs margin), each built around a common mistake that is wiped and corrected; they follow the SCH4U video pattern (self-hosted MP4, no autoplay, poster, text description) and their source is in `films/chalk/`. Under the percent film, a slider raises $100 by a percent and lowers it by the same percent, so students see the loss grow with the percent.
  It shares the prep kit with MPT (`docs/PREP-KIT.md`): 27 lessons, 11 worked examples, 5 guided problems, 9 models, a concept map per strand, flashcards, a hint on every question and a 20-question Challenge level. Because the real assessment is written, it also has 27 open-response questions with a worked solution, a second strategy and a 3-mark checklist, and a 15-question, 45-mark written simulation that students mark themselves.
  Its original multiple-choice bank has 148 questions (counted from the code, including 26 that rehearse the Mistake Clinic cards), with an interactive fraction bar and written-response strategies; these self-check questions remain clearly distinguished from the real assessment's open-response format.

### Indirect Challenge questions (SCH4U, MHF4U, MCR3U)

Many Challenge (`h2:1`) questions are written indirectly: the student has to recognise which idea applies and set up the problem. Fields:

- `ind:1` marks an indirect question (Challenge only).
- `n` is the "What to notice" line shown after answering: the clue that points to the method and the trap to avoid.
- `h` is an array of staged hints (topic, method, first step), revealed one at a time. A plain string still works for direct questions.

Rewrite rules: wording stays precise with one correct answer (never vague or trick-worded); techniques include not naming the method, describing a graph or experiment, running the calculation backwards, context where the function or reaction must be identified, and restricted domains or extraneous roots. Question ids never change; every changed answer is re-derived independently. If questions are rewritten in place again, update `REWRITTEN_AT` in `clinic.js` so the mistake log does not show choices saved against the old wording. `scripts/challenge-rules.mjs` (run by the content audit) enforces the fields, and `scripts/test-challenge-hints.mjs` keeps a minimum indirect count per course. Design: `docs/superpowers/specs/2026-12-01-indirect-challenge-design.md`.

### Course stress-check and rollback

- Added `scripts/audit-course-content.mjs` to check all four embedded banks for unique IDs, valid answer schemas, distinct multiple-choice options, valid course strands, solution feedback, and inline JavaScript syntax; it also exercises the new fraction and equilibrium sliders.
- Current bank sizes: MHF4U 337; MCV4U 361; MDM4U 360; MCR3U 266; SCH4U 386; MPT 282 (258 bank + 24 Challenge); LMCA 195 (148 bank + 20 Challenge + 27 written) (re-counted from the code on 2026-12-23). MHF4U/SCH4U counts are across the in-app units; those units map to the official curriculum content strands.
- The baseline commit is preserved on GitHub as `backup/pre-study-upgrade-20261014` and locally as a branch with the same name. Restore it if a published update needs to be rolled back.

These are design opportunities; a recommendation in this note does not mean the feature is already implemented. No feature should be presented as guaranteeing a pass or higher grade.

## Services and privacy direction

- Existing preferred stack: GitHub for source/deployment workflow and Firebase for authentication and course data. Follow the repository's established architecture before proposing another provider.
- Use the LogicManse MathTest GA4 web stream for `mathtest.logicmanse.ca`. The site currently has measurement ID `G-287BL8NXV3` in `analytics.js`; course Firebase config uses project ID `mathtest-logicmanse`. These are distinct identifiers: verify the web stream's site URL and that its Measurement ID belongs to the intended GA4 property. If the owner wants Analytics surfaced in Firebase, verify/link that same GA4 property under Firebase project settings → Integrations. Do not describe the link as confirmed based on code alone.
- Google Analytics is for basic product improvement only. Keep advertising and cross-site advertising features off; use fixed, privacy-conscious event data; never send student names, emails, answers, or scores. Avoid “anonymous” claims because Analytics may collect browser/device details and approximate location. Keep URLs and event parameters free of student information.
- Administrators see student progress through the Admin > Analytics card (class overview, feature use, named roster), built from students' own Firestore records through read-only admin rules, never from Google Analytics. Keep the privacy page in step with what administrators can see, keep admin access read-only, and keep GA events limited to the fixed allow-list in `analytics.js`. Details: `docs/ADMIN-ANALYTICS.md`.
- Desmos is optional; disclose that opening a calculator sends the browser to Desmos, and preserve a non-Desmos route through lessons/practice.
- If an AI tutor or teacher-facing AI marking/drafting feature is added, make it opt-in, disclose what content is sent at the point of use, omit student identity, and use a server-side integration. Avoid claims that prompts are never retained.
- Keep student account and work data protected by Firebase rules and never commit secrets or private student data.
