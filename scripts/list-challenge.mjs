// Lists a course's Challenge (h2:1) questions so they can be reviewed and rewritten.
// Usage: node scripts/list-challenge.mjs SCH4U [unit-id]
import fs from 'node:fs';
import vm from 'node:vm';

const [course, onlyUnit] = process.argv.slice(2);
if (!['SCH4U', 'MHF4U', 'MCR3U', 'MDM4U', 'MCV4U'].includes(course)) { console.error('usage: node scripts/list-challenge.mjs SCH4U|MHF4U|MCR3U|MDM4U|MCV4U [unit-id]'); process.exit(1); }
const html = fs.readFileSync(`${course}/index.html`, 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const source = blocks.find(b => b.includes(`var ${course}`));
const context = { module: { exports: {} }, console, globalThis: null };
context.globalThis = context;
vm.runInNewContext(`${source}\nglobalThis.__data = ${course};`, context, { timeout: 5000 });
const data = context.__data;
const unitName = Object.fromEntries((data.UNITS || []).map(u => [u.id, u.name]));
const rows = data.Q.filter(q => q.h2 === 1 && (!onlyUnit || q.u === onlyUnit)).sort((a, b) => String(a.u).localeCompare(String(b.u)));
let current = null, rewritten = 0;
for (const q of rows) {
  if (q.u !== current) { current = q.u; console.log(`\n== ${q.u} ${unitName[q.u] || ''}`); }
  if (q.ind) rewritten++;
  console.log(`${q.ind ? '[IND]' : '     '} ${q.id.padEnd(6)} ${q.t.padEnd(5)} ${q.c} ${String(q.p || '').replace(/\s+/g, ' ').slice(0, 110)}`);
}
console.log(`\n${rows.length} Challenge questions, ${rewritten} already indirect (${Math.round(100 * rewritten / Math.max(1, rows.length))}%)`);
