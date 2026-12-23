// Reads the lessons and worked examples of one course out of its own page or course.js.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const COURSES = ['LMCA', 'MPT', 'MDM4U', 'MCR3U', 'MHF4U', 'MCV4U', 'SCH4U'];

export function load(course) {
  const window = {}, kit = path.join(ROOT, course, 'course.js');
  if (fs.existsSync(kit)) { vm.runInNewContext(fs.readFileSync(kit, 'utf8'), { window }); return window.PREP; }
  const page = fs.readFileSync(path.join(ROOT, course, 'index.html'), 'utf8');
  const script = [...page.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(x => x.includes(`${course}.LESSONS`));
  // The page script goes on to touch the page itself, which does not exist here; the content is set before that.
  const context = vm.createContext({ window, document: {}, console: { log() {}, error() {}, warn() {} } });
  let stopped; try { vm.runInContext(script, context); } catch (e) { stopped = e; }
  let found; try { found = vm.runInContext(course, context); } catch { found = window[course]; }
  if (!found?.LESSONS?.length || !found?.WORKED?.length) throw stopped || new Error(`${course}: no lessons found`);
  return found;
}

/** Everything the tutor reads, in order. `at` says which line of the lesson on the page is being read. */
export function parts(course) {
  const { LESSONS, WORKED } = load(course), out = [];
  for (const l of LESSONS) out.push({ id: `l-${l.id}`, title: l.t, lines: [
    ['big', l.big], ...l.how.map((s, i) => [`how${i}`, s]), ['ex', l.ex.p, 'Here is an example. '], ...l.ex.s.map((s, i) => [`ex${i}`, s]), ['watch', l.watch, 'Watch out. '],
  ] });
  WORKED.forEach((w, n) => out.push({ id: `w-${n}`, title: w.t, lines: [
    ['p', w.p], ...w.s.map((s, i) => [`s${i}`, s]), ['m', w.m, 'A common mistake. '], ...(w.tip ? [['tip', w.tip, 'Test tip. ']] : []),
  ] }));
  return out;
}
