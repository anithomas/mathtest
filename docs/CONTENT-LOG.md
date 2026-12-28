# Weekly content log

## 2026-12-28 (MPT and LMCA weekly questions, +10)
Every computed answer was solved again from the wording in a separate Python script with exact fractions. The pedagogy question was reviewed by hand. None dropped.

**MPT** (`w261228m01`–`m05`)
- m01 (Algebra): where a line crosses the x-axis
- m02 (Data & Probability): Venn diagram, students who do neither
- m03 (Spatial Sense): interior angle of a regular octagon
- m04 (Financial Literacy): credit card balance after interest and payment
- m05 (Pedagogy): misconception about what the equal sign means

**LMCA** (`w261228l01`–`l05`)
- l01 (Number Sense): identical packs using greatest common factor
- l02 (Measurement): square with same perimeter as rectangle
- l03 (Patterning & Algebra): gift card inequality, whole packs only
- l04 (Data Management): circle graph percents to student count
- l05 (Commercial & Financial): percent saved, buy 3 get 1

Totals now: MPT 287 (263 bank), LMCA 200 (153 bank).

## 2026-12-28 (weekly content refresh, +28 questions)
Each unit gets one indirect Challenge question and one standard Thinking question. Every numeric and multiple-choice answer was recomputed in a separate Python script from the wording alone.

**MHF4U** (`w261228h01`–`h10`)
- h01 (u1): P(1) + P(2) from quotient and remainder
- h02 (u1): other zeros after non-monic factor
- h03 (u2): maximum of reciprocal of quadratic
- h04 (u2): average cost below $8, smallest quantity
- h05 (u3): intersections of tan x and 2 sin x
- h06 (u3): sum of solutions of csc x = −2
- h07 (u4): y-intercept after log graph x-intercept
- h08 (u4): time to reach $6000, semi-annual compounding
- h09 (u5): combined average rate over two intervals
- h10 (u5): find a from secant slope of x cubed

**MCR3U** (`w261228f01`–`f08`)
- f01 (u1): largest rectangle under a line
- f02 (u1): f(3) from vertex and stretch factor
- f03 (u2): moon distance from period, rational exponent
- f04 (u2): yearly percent loss from car value
- f05 (u3): number of terms of 3+5+7+… summing to 168
- f06 (u3): two geometric means between 4 and 108
- f07 (u4): altitude of triangle from ASA data
- f08 (u4): quadrant III angle from cosine −0.4

**SCH4U** (`w261228c01`–`c10`)
- c01 (u1): alkene giving a single HBr product
- c02 (u1): ethene mass from ethanol, 80% yield
- c03 (u2): BF3 versus ClF3 shape and polarity
- c04 (u2): p electrons in ground-state chlorine
- c05 (u3): first-order concentration after 150 s
- c06 (u3): energy to vaporize water by Hess
- c07 (u4): pH after mixing Ba(OH)2 with HCl
- c08 (u4): pH of NaCN from Ka of HCN
- c09 (u5): anode metal from E° cell value
- c10 (u5): average oxidation number of carbon in ethanol

Bank sizes now: MHF4U 347 (105 Challenge), MCR3U 274 (84 Challenge), SCH4U 396 (109 Challenge).

## 2026-12-23 (narrated 3D films with sound)
New film kit in `films/studio/` (HyperFrames, three.js, Kokoro voice): real objects, a spoken explanation, sound effects and captions. No paid services.
- **MPT**: `cone` (volume, s-3), `marbles` (two events without putting back, d-4). **LMCA**: `pizza` (1/3 or 1/4, n-1; replaces the silent `fractions` film in the lesson), `cylinder` (across is not the radius, m-6).
- **MHF4U**: `radian` (3.1). **MCR3U**: `halves` (3.5). **MCV4U**: `foldbox` (4.6). **SCH4U**: `equilibrium` (4.1). **MDM4U**: `choose` (1.4) and `given` (2.6), already live with the course.
- **Listen to the tutor in every lesson and worked example**: 396 recordings, about 9 h 54 min, in all seven courses (LMCA 38, MPT 44, MCR3U 48, MDM4U 67, MHF4U 63, MCV4U 67, SCH4U 69). Same voice as the films; the line being read is highlighted. Kit: `narration/`.
- **One tutor's voice everywhere**: the ten new films and the 19 older chalkboard and animated films (LMCA 5, MPT 2, MCR3U 1, MCV4U 2, MHF4U 1, SCH4U 8) are now narrated by the same male voice, with captions. The older films' pictures are unchanged; they wait where the tutor needs longer (`films/narrate/`).
- The lesson player takes `vid: { f, snd: 1, alt, desc }`: sound on and English captions from `<f>.vtt`. `cap: 0` leaves captions off at first, for films with their own words on screen. Nothing autoplays.

## 2026-12-23 (LMCA matched to Lakehead's published scope)
- Lakehead's page and slides set the test at a Grade 6/7 level, so Grade 7 is the ceiling.
- **Rewritten in place, were above Grade 7**: `NS08`, `w261223l02` (multiplying and dividing negatives), `PA14`, `MX13`, `MX14` (expanding brackets), and the Mistake Clinic card `mx-distribute-negative`, now "Multiplying a whole group" (same id). Lessons n-6 and a-4 changed to match. Exponent laws, slope, sphere and pyramid formulas left the reference sheets.
- **Added, on Lakehead's list or in Grade 7 but missing**: lessons n-7 (direct or inverse), m-6 (cylinders) and a-5 (picture patterns, squares and graphs), questions `w261223s01`–`s09`, written questions `WN6` and `WM6`, one worked example. LMCA 184→195.
- **Interactives and film**: two models, "More people, less time" (n-7) and "Unrolling a can" (m-6), and a chalkboard film, `workers`, in n-7.
- **Answer check**: all 292 items (questions, lesson checks, guided steps, clinic redos, written questions and examples) are confirmed in `scripts/answer-checks/LMCA.json`: the computed answers were solved again from the wording in a separate Python script, the rest read line by line. No marked answer was wrong. Fixed on the way: a false note on `MX17`, a false note on `MX20`, and two wrong choices with the same value in `NS10`, `MX19` and `MX20`.
- Wording now separates the grades a graduate teaches (kindergarten to Grade 6) from the level of the test.

## 2026-12-23 (new course: MDM4U Mathematics of Data Management)
New course with 360 original questions (ids `d101`–`d660`, first digit = unit): per unit 14 Knowledge, 16 Application, 7 Thinking, 4 written Communication and 19 indirect Challenge. All 431 marked answers (questions, lesson checks, guided steps, redo questions) were solved again from the wording alone in a separate Python script, by direct enumeration where possible, and the 91 model answers and worked examples were read and their results recomputed. The record is `scripts/answer-checks/MDM4U.json`. Problems caught before release: a coin question whose z-score fell exactly between two table values (now 100 flips), an impossible correlation (r above 1), a wrong mean, and an explanation that said "the first" although options are shuffled.

## 2026-12-23 (every course to the chemistry standard)
- **MPT and LMCA**: new study content in `MPT/course.js` and `LMCA/course.js` (see `docs/PREP-KIT.md`). MPT: 32 lessons, 12 worked examples, 7 guided problems, 51 formula cards, 44 terms, 24 Challenge questions, hints on all 258 bank questions. LMCA: 24 lessons, 10 worked examples, 5 guided problems, 40 formula cards, 41 terms, 20 Challenge questions, 25 written questions, hints on all 139 bank questions.
- **MHF4U**: 5 worked examples (15→20), 21 glossary terms (25→46), 5 new models. **MCR3U**: 4 worked examples (12→16), 12 glossary terms (35→47), 2 new models; all 7 models now also appear inside lessons; film `compress` in lesson 1.3.
- **Fixes**: SCH4U calculators failed to open; written-answer checklists showed raw markup; small numeric answers were rounded to 0.01 in reviews; `s315` accepted 0 as correct; `m210` and `w261101c25` repeated another question's wording; MCR3U u3-7 quoted 1.004^120 as 1.614586 (it is 1.614528; the final answer was already right).
- Arithmetic written in the MPT and LMCA text is recomputed by `scripts/test-prep-kit.mjs`.

## 2026-12-23 (MCV4U second batch, to chemistry's depth per unit)
MCV4U 307→361 (ids `c161`–`c670`, last two digits 61–70), Challenge 72→114, all indirect. Per unit: seven Challenge questions, one written Communication question and one or two short questions. Also lessons 1.7 and 3.7, five worked examples, six formula cards and one Mistake Clinic card (parallel or perpendicular to a plane). All 255 numeric answers in the course were recomputed in sympy and match.

## 2026-12-23 (new course: MCV4U Calculus and Vectors)
New course with 307 original questions (ids `c101`–`c651`, first digit = unit): per unit about 14 Knowledge, 16 Application, 7 Thinking, 3 written Communication and 12 indirect Challenge questions. All 210 numeric answers were recomputed from the question wording in a separate sympy script and matched the page data. Problems caught before release: a wrong answer key (c523), two lines that did not meet (c610) and two plane questions with inconsistent numbers (c645, c649).

## 2026-12-23 (fresh MPT and LMCA questions)
MPT 228→258, LMCA 114→139. Original questions only. Every wrong choice has a `dx` note (why it is tempting). Computed answers were recomputed separately in Python with exact fractions and matched to the marked choice; conceptual and pedagogy items were reviewed by hand. LMCA items are written to be done without a calculator.
- **Count fix**: the ten `X01`–`X10` questions in each of these two courses are added in the page's module script, which the audit did not read, so they were live but uncounted (earlier entries say 218 and 104). `scripts/audit-course-content.mjs` now reads them, and the displayed counts include them.

**MPT** (`w261223m01`–`m30`)
- Number: m01–m05
- Algebra: m06–m10
- Spatial Sense: m11–m15
- Data & Probability: m16–m20
- Financial Literacy: m21–m24
- Pedagogy: m25–m30

**LMCA** (`w261223l01`–`l25`)
- Number Sense & Numeration: l01–l05
- Measurement: l06–l10
- Patterning & Algebra: l11–l15
- Data Management & Probability: l16–l20
- Commercial & Financial Math: l21–l25

## 2026-12-21 (weekly content refresh)
MHF4U 327→337, MCR3U 258→266, SCH4U 376→386. One indirect Challenge (`h2:1`, `ind:1`) and one Application question per unit. All numeric answers independently recomputed in Python (sympy) and checked against the page data; several first-draft questions were swapped out before shipping because they duplicated existing ones.

**MHF4U** (`w261221h01`–`h10`)
- h01 (u1): cubic with two intercepts, find f(0)
- h02 (u1): count distinct x-intercepts of factored polynomial
- h03 (u2): x-intercept from asymptote and a point
- h04 (u2): solve 1/x + 1/(x+2) = 3/4
- h05 (u3): second time sinusoidal height equals 2.5
- h06 (u3): rim speed of wheel at 120 rpm
- h07 (u4): intersection of sum of logs with y = 3
- h08 (u4): quadratic in 3^x, reject negative
- h09 (u5): point through reflection, stretch, shift
- h10 (u5): zeros of f(2x − 4) from zeros of f

**MCR3U** (`w261221f01`–`f08`)
- f01 (u1): reflected restricted parabola, reject extra root
- f02 (u1): simplify f(a + 1) − f(a)
- f03 (u2): decay percent remaining after 25 hours
- f04 (u2): simplify ratio of powers of 3
- f05 (u3): 5th term from geometric series sum
- f06 (u3): recursive sequence t_n = 3t_{n−1} − 2
- f07 (u4): sum of two ambiguous-case side lengths
- f08 (u4): distance between hikers, cosine law

**SCH4U** (`w261221c01`–`c10`)
- c01 (u1): identify alcohol from dehydration and oxidation clues
- c02 (u1): reactants forming propyl ethanoate
- c03 (u2): nitrate ion average N−O bond order
- c04 (u2): count sigma bonds in but-1-en-3-yne
- c05 (u3): rate from reaction orders by description
- c06 (u3): ethanol combustion from enthalpies of formation
- c07 (u4): Ksp of Mg(OH)2 from pH
- c08 (u4): pH of benzoic acid solution
- c09 (u5): oxygen mass from copper electrolysis
- c10 (u5): spontaneous redox reaction from potentials

## 2026-12-14 (weekly content refresh)
MHF4U 317→327, MCR3U 250→258, SCH4U 366→376. One indirect Challenge (`h2:1`, `ind:1`) and one Knowledge question per unit. All numeric answers independently recomputed in Python (sympy) and checked against the page data; none dropped.

**MHF4U** (`w261214h01`–`h10`)
- h01 (u1): extend a finite-difference table to f(6)
- h02 (u1): identify the odd function
- h03 (u2): k values giving exactly one asymptote
- h04 (u2): asymptotes of a linear rational function
- h05 (u3): sum of x where 2cos²x − cos x = 1
- h06 (u3): sin(11π/6) times cos(5π/3)
- h07 (u4): intersection of 2^(x+1)+2^x with 3^x
- h08 (u4): solve 5^x = 40 with logarithms
- h09 (u5): point on transformed graph using 180° symmetry
- h10 (u5): evaluate composite g(f(3)) with radical

**MCR3U** (`w261214f01`–`f08`)
- f01 (u1): parabola minimum from two equal outputs
- f02 (u1): range of a downward parabola
- f03 (u2): culture count halfway between two readings
- f04 (u2): properties of y = 3(0.5)^x
- f05 (u3): geometric series sum from t2 and t5
- f06 (u3): sum of first 20 arithmetic terms
- f07 (u4): distance between cars from depression angles
- f08 (u4): obtuse angle from sin θ = 0.6

**SCH4U** (`w261214c01`–`c10`)
- c01 (u1): ester hydrolysing to a secondary alcohol
- c02 (u1): IUPAC name of branched pentanol
- c03 (u2): cis versus trans dichloroethene boiling point
- c04 (u2): molecular shape of PCl3
- c05 (u3): methanol mass from calorimetry with heat loss
- c06 (u3): units of a second-order rate constant
- c07 (u4): buffer pH after adding HCl
- c08 (u4): hydroxide concentration from pH 9.40
- c09 (u5): identify salt from electrolysis observations
- c10 (u5): oxidation number of iodine in iodate


## 2026-12-10 (interactives and films on the hardest topics)
Picked where students most often go wrong, one or two additions per course, kept light (plain SVG and native sliders, no new libraries; films are silent ~400 KB MP4s that never autoplay).
- **SCH4U**: "Buffer vs water" model (lesson 4.10 and the Interactive models list), exact charge-balance pH; chalkboard film on Q vs K (lesson 4.8, `media/qk`).
- **MHF4U**: Ferris-wheel model, when is the rider above a height (lesson 3.10, and the Study Hub now has an Interactive models section); chalkboard film on log(ab) = log a + log b (lesson 4.4, `media/logs`). MHF4U lessons now support `vid` and `model`, like SCH4U.
- **MPT**: "Scale a rectangle" slider (Spatial Sense) showing perimeter × k and area × k²; chalkboard film "double the sides, double the area?" (`media/area`).
- **LMCA**: "Up, then down by the same percent" slider (Number Sense, after the percent film).
- The audit script now tests the MPT and LMCA sliders and the SCH4U buffer pH.

## 2026-12-10 (new Grade 12 lessons)
Eleven new lessons, each with a worked example, a "watch out" note and a check question, added to the 8-week and 4-week plans and to the unit concept maps. All numbers recomputed by hand and in a calculator.
- **SCH4U** (41→47): 1.10 physical properties of organic compounds; 4.8 the reaction quotient Q; 4.9 acidic, basic and neutral salts; 4.10 buffers; 4.11 predicting precipitates (Q vs K_sp, common-ion effect); 5.7 corrosion and its prevention. The Unit 5 concept map's corrosion box now opens 5.7.
- **MHF4U** (38→43): 1.9 polynomial word problems (box, revenue, profit); 2.7 rational word problems (average cost, mixtures, work rates); 3.10 using a sinusoidal model ("when does it happen?"); 4.8 an exponential model from two data points; 5.9 comparing how function families grow.

## 2026-12-09 (chalkboard lesson films)
Seven short silent chalkboard films (1280×720, 30 fps, 23–36 s), each with a poster and a text description, using the SCH4U lesson-video pattern (no autoplay, `preload="none"`). Each writes a common mistake in a pupil's hand, wipes it, and writes the correct idea in the same place, then shows the evidence on a second board. Source and render script in `films/chalk/` (engine from the Lemo-Opuscar Chalkboard style, MIT).
- SCH4U 2.12: how sodium and chlorine become ions (`SCH4U/media/ions-chalk.*`).
- MPT Study Hub → Number → Fractions: multiplying by a number less than 1 (`MPT/media/multiply.*`). MPT gained the `lessonVid` helper and `.lm-vid` styles.
- LMCA Study Hub: comparing 1/3 and 1/4, +50% then −50%, working backwards, an outlier and the mean, markup vs margin (`LMCA/media/*`). LMCA gained the same helper and styles.
## 2026-12-07 (weekly content refresh)
MHF4U 307→317, MCR3U 242→250, SCH4U 356→366. One indirect Challenge (`h2:1`, `ind:1`) and one Thinking question per unit. All numeric answers independently recomputed in Python and checked against the page data.

**MHF4U** (`w261207h01`–`h10`)
- h01 (u1): integers where polynomial is non-positive
- h02 (u1): cubic from zero orders, find f(0)
- h03 (u2): rational inequality integers, excluded restriction
- h04 (u2): intercept plus asymptote after cancelling hole
- h05 (u3): sinusoid from maximum and minimum, find f(0)
- h06 (u3): cos θ from csc θ in quadrant III
- h07 (u4): intersection of exponentials, different bases
- h08 (u4): half-life from 60% remaining
- h09 (u5): combined transformation of a given point
- h10 (u5): intercepts after horizontal compression and shift

**MCR3U** (`w261207f01`–`f08`)
- f01 (u1): parabola coefficient from maximum value
- f02 (u1): transformed point on y = 2f(x−3)+1
- f03 (u2): exponential function from two values
- f04 (u2): bacteria tripling every four hours
- f05 (u3): geometric three numbers, given sum, product
- f06 (u3): present value, semi-annual compounding
- f07 (u4): side length from area and acute angle
- f08 (u4): sine law on triangular plot

**SCH4U** (`w261207c01`–`c10`)
- c01 (u1): ethanol needed for target ester yield
- c02 (u1): hydrogen needed for diene saturation
- c03 (u2): lowest vapour pressure among similar-mass liquids
- c04 (u2): unpaired electrons in Fe3+
- c05 (u3): final temperature, cold pack dissolving
- c06 (u3): average formation rate from stoichiometry
- c07 (u4): pH at ammonia–HCl equivalence point
- c08 (u4): Kb from pH of weak base
- c09 (u5): identify anode metal from cell potential
- c10 (u5): H+ coefficient balancing permanganate-oxalate

## 2026-12-02 (indirect Challenge rewrites)
Existing Challenge questions rewritten in place (same ids) to be indirect, with "What to notice" and staged hints: SCH4U 39/89, MHF4U 39/85, MCR3U 28/68. Changed numeric answers re-derived by script. Question counts unchanged. The weekly agent now writes its new Challenge questions the same way.

## 2026-11-16 (weekly content refresh)
MHF4U 287→297, MCR3U 226→234, SCH4U 336→346. One Challenge (`h2:1`) and one Knowledge question per unit. All numeric answers independently recomputed (sympy/Python) and checked against the page data.

**MHF4U** (`w261116h01`–`h10`)
- h01 (u1): geometric-progression roots, find k
- h02 (u1): identify a factor with factor theorem
- h03 (u2): boat upstream/downstream rational equation
- h04 (u2): vertical asymptotes after factoring denominator
- h05 (u3): cos(A + B) from quadrant-restricted ratios
- h06 (u3): exact value of tan(2π/3)
- h07 (u4): mixed-base logarithm equation, base 4 and 2
- h08 (u4): bacteria doubling over three periods
- h09 (u5): even/odd parts h and k evaluated
- h10 (u5): product of functions evaluated at x = 2

**MCR3U** (`w261116f01`–`f08`)
- f01 (u1): line tangent to parabola via discriminant
- f02 (u1): evaluating a quadratic at x = −2
- f03 (u2): solving 2^(x+3) + 2^x = 72
- f04 (u2): growth versus decay for 5(0.8)^x
- f05 (u3): sum of multiples of 7 between 100–500
- f06 (u3): seventh term, negative-ratio geometric sequence
- f07 (u4): ambiguous case, larger triangle side c
- f08 (u4): wheelchair ramp angle of inclination

**SCH4U** (`w261116c01`–`c10`)
- c01 (u1): esterification with limiting reagent, percent yield
- c02 (u1): IUPAC name of branched pentane
- c03 (u2): photoelectric effect, maximum electron speed
- c04 (u2): identify element from [Ar] configuration
- c05 (u3): Hess's law hydrogenation, mass for 500 kJ
- c06 (u3): meaning of the activated complex
- c07 (u4): K_eq from initial moles and one equilibrium concentration
- c08 (u4): effect of temperature on endothermic K_eq
- c09 (u5): nickel electroplating time (Faraday enrichment)
- c10 (u5): identifying the reducing agent

## 2026-11-02 (Unit 2 renumbering, concept map and lesson animations)
**SCH4U (Unit 2 reordered, concept map extended, +6 animations)**

Students had not started SCH4U, so the four atomic-theory lessons were moved to the front of Unit 2 and every lesson
id renumbered (old to new): 2.8 to 2.1, 2.9 to 2.2, 2.10 to 2.3, 2.11 to 2.4, 2.1 to 2.5, 2.2 to 2.6, 2.3 to 2.7,
2.4 to 2.8, 2.5 to 2.9, 2.6 to 2.10, 2.7 to 2.11. The 8-week plan and the Week 2 daily plan were updated to match.
Anyone who had saved lesson checkmarks or notes against the old ids would lose them; none exist yet.

- Unit 2 concept map: 13 boxes (atomic theory, light and photons, Bohr model, quantum numbers added) over five rows;
  the diagram height now follows the lowest row.
- Six short silent animations, rendered with Remotion (source in `remotion/`, output in `SCH4U/media/`), each with a
  poster image, player controls and a text description: gold-foil scattering (2.1), photoelectric effect (2.2),
  Bohr hydrogen transitions and spectrum (2.3), orbital probability clouds (2.4), addition and condensation
  polymerisation (1.7), collision theory (3.5).
- Fixed raw `{ }` markup showing in some Cheatsheet and plan text (found on 2026-11-02, already merged in #10).

## 2026-11-02 (Unit 2 gap fix)
**SCH4U (+4 lessons, +13 questions, +2 worked examples, +5 formula entries, +9 glossary terms)**

Gap found by Ani: Unit 2 had no atomic theory or quantum mechanics (only electron configurations), although the
Nelson *Chemistry 12* text devotes Chapter 3 to it. Added original lessons 2.8 to 2.11 (ids `u2-8` to `u2-11`, kept
at the end of the unit so existing saved progress and notes were untouched; renumbered to 2.1 to 2.4 on the same day,
see the entry above):
atomic theory from Dalton to Rutherford; light, photons and the photoelectric effect; the Bohr model and line
spectra; quantum numbers and the wave-mechanical model.

- w261102u2q01 to q13 (u2): Rutherford/Thomson evidence, photon energy and wavelength, photoelectric effect, hydrogen
  transitions (E, highest-energy line), shell capacity, allowed quantum-number sets, Challenge count of electrons with
  n = 3 and m_l = +1, a Communication item on the Bohr model and its limits
- Worked examples: hydrogen n = 3 to 2 photon (red line); allowed quantum-number sets
- Formulas: c = lambda f, E = hf, Bohr energy levels, quantum-number rules, orbital and electron capacity
- Glossary: quantum, photon, photoelectric effect, line spectrum, ground/excited state, quantum number, orbital,
  Heisenberg uncertainty principle, wave-particle duality
- Study plan: weeks 2 to 4 rebalanced (daily Week 2 plan updated); every lesson id still appears exactly once

## 2026-11-02
**MHF4U (+10)**
- w261102h01 (u1, Challenge): remainder mod a quadratic from two remainders
- w261102h02 (u1): cubic with double zero through point
- w261102h03 (u2, Challenge): counting integers satisfying a rational inequality
- w261102h04 (u2): oblique asymptote of a rational function
- w261102h05 (u3, Challenge): number of solutions of cos 2x = cos x
- w261102h06 (u3): exact cosine of 5π/12 by compound angle
- w261102h07 (u4, Challenge): exponential equation with unmatched bases
- w261102h08 (u4): combining logarithms with power and quotient laws
- w261102h09 (u5, Challenge): integer domain of a composite radical
- w261102h10 (u5): inverse function value of a rational function

**MCR3U (+8)**
- w261102f01 (u1, Challenge): x-intercept distance from vertex and point
- w261102f02 (u1): time in air for thrown ball
- w261102f03 (u2, Challenge): exponential growth midpoint from two data points
- w261102f04 (u2): solving 4^x = 32 using common bases
- w261102f05 (u3, Challenge): infinite geometric series with two ratios
- w261102f06 (u3): geometric sequence term from two terms
- w261102f07 (u4, Challenge): ambiguous case, obtuse triangle side
- w261102f08 (u4): largest angle by cosine law

**SCH4U (+10)**
- w261102c01 (u1, Challenge): hydrogen mass to hydrogenate an alkyne
- w261102c02 (u1): identify a secondary alcohol
- w261102c03 (u2, Challenge): counting sigma bonds in enyne
- w261102c04 (u2): highest melting point among ionic solids
- w261102c05 (u3, Challenge): heat from propane combustion via formation enthalpies
- w261102c06 (u3): rate constant from initial-rate data
- w261102c07 (u4, Challenge): iodide concentration to start PbI2 precipitating
- w261102c08 (u4): pH from hydroxide concentration
- w261102c09 (u5, Challenge): silver plated from zinc consumed in cell
- w261102c10 (u5): standard hydrogen electrode cell potential and anode

## 2026-11-01
**SCH4U (+30 questions, +5 worked examples, +6 formula entries, +21 glossary terms)**

Source: Ani's Nelson *Chemistry 12* reference text (`SCH4U · GRADE 12 UNIVERSITY CHEMISTRY - Nelson book.pdf`),
used to find real gaps against the site's existing 5-strand coverage. No text was copied verbatim — every
question, example, formula note and definition below is original wording and original numbers, checked against
the textbook's own end-of-chapter "Key Terms" lists and worked derivations for accuracy and scope, and
independently recomputed.

- w261101c01 (u1): classify an alkyl halide as primary/secondary/tertiary
- w261101c02 (u1): mass of H₂O from ethane combustion
- w261101c03 (u1): identify condensation polymerization from nylon's monomers
- w261101c04 (u1, Challenge): symmetry-based isomer count for monochlorobutane
- w261101c05 (u1): H atom count in a C₆ alkyne
- w261101c06 (u1, Communication): ester vs. carboxylic-acid dimer boiling-point explanation
- w261101c07 (u2): period-3 atomic radius ordering
- w261101c08 (u2): total valence electrons for SO₂'s Lewis structure
- w261101c09 (u2): hybridization of the central atom in CO₂
- w261101c10 (u2, Challenge): total lone pairs in SF₆
- w261101c11 (u2): identify the most ionic bond by ΔEN
- w261101c12 (u2, Communication): SiO₂ network solid vs. CO₂(s) molecular solid melting points
- w261101c13 (u3): half-life from a first-order rate constant
- w261101c14 (u3): two-step Hess's law for C(s) + ½O₂(g) → CO(g)
- w261101c15 (u3): Arrhenius equation — effect of raising temperature on k
- w261101c16 (u3): whether a catalyst changes Kₑq
- w261101c17 (u3): ΔT from q = mcΔT
- w261101c18 (u3, Communication): average (secant) vs. instantaneous (tangent) rate
- w261101c19 (u4): Kₑq from equilibrium concentrations
- w261101c20 (u4): pH after diluting a strong acid
- w261101c21 (u4, Challenge, enrichment): buffer pH from the Ka expression
- w261101c22 (u4): Le Chatelier temperature shift for an exothermic equilibrium
- w261101c23 (u4): conjugate base of HSO₄⁻
- w261101c24 (u4, Communication): HCO₃⁻ as an amphoteric species
- w261101c25 (u5): oxidation number of Cr in Cr₂O₇²⁻
- w261101c26 (u5): mass of Al deposited by Faraday's law
- w261101c27 (u5): E°cell for a Co/Sn voltaic cell
- w261101c28 (u5): voltaic-cell cathode sign and power requirement
- w261101c29 (u5): electrolytic-cell electrode polarity
- w261101c30 (u5, Communication, enrichment): sacrificial zinc anodes on a ship's hull

New worked examples (1 per unit): polymer/monomer identification (u1), hybridization and bond type in BF₃ (u2),
first-order half-life (u3), common-ion effect on PbCl₂ solubility (u4), cathodic protection of a pipeline (u5).

New formula-sheet entries: empirical formula from combustion data (u1); half-life and the Arrhenius equation
(u3); the common-ion effect (u4, enrichment); corrosion and cathodic protection (u5, enrichment).

New glossary terms (21): alkyl group, carbonyl group, aliphatic hydrocarbon, hybridization, sigma bond, pi bond,
covalent network solid, crystal lattice, chemical kinetics, elementary step, rate-determining step, order of
reaction, half-life, heterogeneous catalyst, common-ion effect, buffer solution, galvanic cell, corrosion,
cathodic protection, fuel cell, electroplating.

## 2026-10-30
**MHF4U (+10)**
- w261030h01 (u1, Challenge): remainder from factors with unknown coefficients
- w261030h02 (u1): leading coefficient from constant third differences
- w261030h03 (u2, Challenge): rational equation with extraneous root
- w261030h04 (u2): locating a hole in a rational graph
- w261030h05 (u3, Challenge): sum of solutions to quadratic-in-sine equation
- w261030h06 (u3): arc length from degree central angle
- w261030h07 (u4, Challenge): exponential equation in quadratic form
- w261030h08 (u4): product law of logarithms evaluation
- w261030h09 (u5, Challenge): equating two composite functions
- w261030h10 (u5): inverse of a linear function

**MCR3U (+8)**
- w261030f01 (u1, Challenge): image point under combined transformations
- w261030f02 (u1): discriminant giving exactly one root
- w261030f03 (u2, Challenge): radioactive decay found from fraction remaining
- w261030f04 (u2): evaluating a negative rational exponent
- w261030f05 (u3, Challenge): interest earned on monthly annuity deposits
- w261030f06 (u3): arithmetic sequence term from two terms
- w261030f07 (u4, Challenge): bearing after two-leg boat journey
- w261030f08 (u4): sine law for a missing side

**SCH4U (+10)**
- w261030c01 (u1, Challenge): empirical and molecular formula from combustion
- w261030c02 (u1): IUPAC name of a branched alcohol
- w261030c03 (u2, Challenge): total lone pairs in ICl4− ion
- w261030c04 (u2): highest boiling point by intermolecular forces
- w261030c05 (u3, Challenge): combining Hess's law steps, energy for mass
- w261030c06 (u3): rate change from rate law orders
- w261030c07 (u4, Challenge): common-ion effect on CaF2 solubility
- w261030c08 (u4): pH of a strong dibasic hydroxide
- w261030c09 (u5, Challenge): series electrolytic cells, copper mass deposited
- w261030c10 (u5): spontaneity from standard reduction potentials

## 2026-11-03: SCH4U Mistake Clinic

Driven by the kinds of errors students make on graded organic-chemistry and atomic-theory unit tests. All content is generic misconception patterns; no student names, grades or work are in the repository.

- **Mistake Clinic (+24 cards):** each card shows a typical wrong answer, why it fails, the fix and a one-question redo. Cards reopen if a tagged practice question is missed. Progress syncs through the existing `sch4u/{uid}` document.
- **Lessons (+3):** 1.8 Naming and drawing organic structures, 1.9 Reaction types and mechanisms, 2.12 Ions, isoelectronic species and electron configurations. Appended so saved progress is unaffected.
- **Questions (+51, 326 total):** `w261103mx01` to `w261103mx51`, all tagged to a card, with answer-specific "why that answer is tempting" notes and rubrics for written items.
- **Interactive:** quantum-number checker, orbital shapes and an "is this set allowed?" drill in lesson 2.4 and the Models section.
- **Plan:** 8-week plan rebalanced to include the new lessons; new formula-sheet rules and test-day strategies.

## 2026-11-03: Mistake Clinic in every course (shared module)

- `/clinic.js` is now the single implementation. SCH4U was moved onto it, and the clinic was added to MHF4U, MCR3U, MPT and LMCA. See `docs/MISTAKE-CLINIC.md`.
- **New self-learning behaviour (all courses):** every miss is logged with the option chosen, repeated slips become "Your focus", fixed cards come back for spaced review, and *Smart review* builds a quiz from the student's own mistakes.
- **MHF4U (+16 cards, +32 questions `w261103mx01-32`):** end behaviour, remainder-theorem sign, multiplicity, polynomial inequalities, hole vs asymptote, horizontal asymptotes, extraneous roots, rational inequalities, radians and arc length, CAST, proofs, phase shift, log laws, log domain, composition order, average rate of change.
- **MCR3U (+17 cards, +34 questions):** function notation, shift direction, vertex sign, completing the square, discriminant, inverses, rational restrictions, radicals, exponent laws, rational exponents, growth factor, common bases, nth term, geometric sums, annuity periods, ambiguous case, cosine law.
- **MPT (+14 cards, +28 questions `MX01-28`) and LMCA (+12 cards, +24 questions `MX01-24`):** fractions, decimals, percent change, order of operations, signed numbers, distributing negatives, equations, median, independent probability, area and perimeter, area conversion, discounts and tax, unit rates, ratio sharing, markup vs margin.
- Question counts re-counted from the code: MHF4U 277, MCR3U 218, MPT 218, LMCA 104 (SCH4U 326 unchanged).

## 2026-11-09: Weekly content refresh (+28 questions)

MHF4U 277→287, MCR3U 218→226, SCH4U 326→336. Each unit gets one Challenge (`h2:1`) and one Thinking question. All numeric answers independently recomputed.

**MHF4U** (`w261109h01`–`h10`)
- h01 (u1): integer solutions of a cubic inequality
- h02 (u1): find f(3) from y-intercept
- h03 (u2): rational function from asymptotes and point
- h04 (u2): two pipes filling a tank
- h05 (u3): tide depth sinusoid, hours above threshold
- h06 (u3): tan 2θ from sin θ, quadrant II
- h07 (u4): equal value of two compounding investments
- h08 (u4): decibel difference from intensity ratio
- h09 (u5): image point under combined transformations
- h10 (u5): even and odd function values combined

**MCR3U** (`w261109f01`–`f08`)
- f01 (u1): maximum fenced area beside a river
- f02 (u1): reading f(2x − 6) + 1 transformations
- f03 (u2): when halving and doubling cultures match
- f04 (u2): range of a reflected exponential
- f05 (u3): arithmetic series from t4 and S10
- f06 (u3): total distance of a bouncing ball
- f07 (u4): quadrilateral side using sine then cosine law
- f08 (u4): cosine law, side from SAS

**SCH4U** (`w261109c01`–`c10`)
- c01 (u1): alcohol oxidation mass with percent yield
- c02 (u1): which alkene has cis/trans isomers
- c03 (u2): Balmer 5→2 transition wavelength
- c04 (u2): identifying the polar molecule
- c05 (u3): first-order time via three half-lives
- c06 (u3): final temperature mixing hot, cold water
- c07 (u4): pH after strong acid/base excess
- c08 (u4): ICE table for N2O4 dissociation quadratic
- c09 (u5): count cells above 1.00 V
- c10 (u5): changes during a Zn/Cu voltaic cell

## 2026-11-23 (weekly content refresh)
MHF4U 297→307, MCR3U 234→242, SCH4U 346→356. One Challenge (`h2:1`) and one Application question per unit. All numeric answers independently recomputed (Python) and checked against the page data.

**MHF4U** (`w261123h01`–`h10`)
- h01 (u1): sum of squares of cubic's roots
- h02 (u1): storage box dimensions from volume
- h03 (u2): sum of roots, rational equation
- h04 (u2): school trip cost per student
- h05 (u3): sin x + cos x = 1 extraneous roots
- h06 (u3): choosing buoy cosine model
- h07 (u4): quadratic in log base 2
- h08 (u4): monthly compounding time to $5000
- h09 (u5): recover g from composition g∘f
- h10 (u5): bike-share average rate of change

**MCR3U** (`w261123f01`–`f08`)
- f01 (u1): distance between parabola-line intersections
- f02 (u1): inverse of Celsius-Fahrenheit conversion
- f03 (u2): intersection of 4^x and 32(1/2)^x
- f04 (u2): machine depreciation by systematic trial
- f05 (u3): t10 from sum formula S_n
- f06 (u3): total salary with 3% raises
- f07 (u4): tower height from two elevations
- f08 (u4): distance between ships using bearings

**SCH4U** (`w261123c01`–`c10`)
- c01 (u1): identify alkene from bromine addition
- c02 (u1): final product, excess permanganate oxidation
- c03 (u2): ionizing hydrogen from n = 2
- c04 (u2): MgO versus NaCl melting point
- c05 (u3): percent heat transferred to calorimeter water
- c06 (u3): NO2 formation rate from stoichiometry
- c07 (u4): pH partway through acetic acid titration
- c08 (u4): K for halved equilibrium equation
- c09 (u5): mass of HNO3 reduced by copper
- c10 (u5): electrons transferred when aluminum reacts
