// Content rules for indirect Challenge questions (see docs/superpowers/specs/2026-12-01-indirect-challenge-design.md).
// Returns a list of problems for one question; an empty list means it is fine.
const nonEmpty = x => typeof x === 'string' && x.trim() !== '';

export function checkChallenge(q) {
  const problems = [];
  if (Array.isArray(q.h)) {
    if (q.h.length < 1 || q.h.length > 3) problems.push('hint list must have 1 to 3 hints');
    if (!q.h.every(nonEmpty)) problems.push('hint list has an empty or non-text hint');
  }
  if ('n' in q && q.n !== undefined && !nonEmpty(q.n)) problems.push('"What to notice" (n) must be non-empty text');
  if (q.ind) {
    if (q.h2 !== 1) problems.push('ind:1 is only for Challenge (h2:1) questions');
    if (!nonEmpty(q.n)) problems.push('ind:1 needs a "What to notice" line (n)');
    if (!Array.isArray(q.h) || q.h.length < 2 || q.h.length > 3) problems.push('ind:1 needs staged hints (h as an array of 2 or 3)');
  }
  return problems;
}
