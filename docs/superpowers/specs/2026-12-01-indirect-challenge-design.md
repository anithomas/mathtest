# Indirect Challenge questions (SCH4U, MHF4U, MCR3U)

Date: 2026-12-01 · Status: awaiting approval

## Intent
Rachel found the Challenge tier too direct: many questions are multi-step but name the method ("What is the percent yield?", "Name this compound"). A+ and exam questions make the student decide which idea applies. The goal is higher real scores and a course that is worth paying for, not just harder questions. A student who can't start a question learns nothing and quits.

## Approach (chosen: C)
Considered: (A) rewrite every Challenge question indirect, uniform but frustrating when stuck; (B) add a separate indirect set, nothing breaks but doubles the content and leaves old ones easy; **(C) rewrite in place with a way to learn the skill.** C chosen by the owner.

## What changes
1. **Question wording.** Rewrite Challenge questions (`h2:1`) where indirectness trains a real exam skill: the method is not named, data or a scenario is given and the student decides what applies, or a hidden step is needed (limiting reagent, buffer region, unit change, domain restriction). Pure recall or one clean procedure stays direct. Target about 60% of each course's Challenge set; the rest stay as they are.
2. **Ids and answers.** Question ids stay the same so saved history, missed-question counts and Admin Analytics keep working. The answer may change only if the rewritten question is a different question; every changed answer is re-derived by script (sympy / arithmetic) before commit.
3. **"What to notice" line (`n`).** New optional string, shown first in the worked solution: how to spot which idea applies. Required on every rewritten question.
4. **Staged hints.** `h` may be a string (as now) or an array of up to 3: topic, then method, then first step. The 💡 button reveals one more each press. Rewritten questions use arrays.
5. **Weekly agent and audit.** The weekly question agent's brief says new Challenge questions must be indirect with `n` and staged `h`. `scripts/audit-course-content.mjs` checks `n` on any `h2:1` question that has it flagged `ind:1`, and that `h` arrays have 1–3 non-empty strings. Existing direct questions stay valid.
6. **Docs.** Add the schema fields to the content docs; note in `docs/CONTENT-LOG.md`.

## Rollout
SCH4U pilot (75 Challenge, about 45 rewritten) -> owner reviews live -> MHF4U (71) and MCR3U (57) the same way. Each course is its own commit and merge to main.

## Goals / non-goals / anti-goals
- Goal: questions resemble Ontario exam Thinking/Application items; stuck students are still helped.
- Non-goal: changing standard (non-Challenge) tiers, the scoring model or quiz formats.
- Anti-goal: a Challenge tier that is hard because it is vague. Every question must have exactly one defensible answer and a worked solution.

## Calibration
After release, Admin -> Analytics "most-missed questions" shows rewritten questions that are too hard; the weekly review can soften or add hints to them.

## Left to the builder
Exact wording of each rewrite; which questions stay direct; hint wording; layout of the `n` line (reuse the existing `.explain` styles).
