/* MDM4U interactive models and unit concept maps.
   Self-contained (plain SVG + DOM, no dependencies). The course page loads this with a dynamic import and calls
   mountAll(root) after rendering the Study Hub; every model is keyboard-operable through native form controls. */
import { addPlay } from "../motion.js";

const NS = "http://www.w3.org/2000/svg";
const fmt = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d);
const sup = s => s.replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/_\{([^}]*)\}/g, "<sub>$1</sub>");
const sci = v => { if (v === 0) return "0"; const e = Math.floor(Math.log10(Math.abs(v))); const m = v / 10 ** e; return e >= -2 && e <= 3 ? v.toPrecision(3) : `${m.toFixed(2)} × 10<sup>${e}</sup>`; };
const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const r3 = v => (Math.round(v * 1000) / 1000).toFixed(3).replace("-", "−");
const num = (v, d = 2) => String(Math.round(v * 10 ** d) / 10 ** d).replace("-", "−");

/* ---------------- the mathematics (tested by scripts/audit-course-content.mjs) ---------------- */
export function choose(n, r){ if (r < 0 || r > n) return 0; let c = 1; for (let i = 1; i <= r; i++) c = c * (n - r + i) / i; return Math.round(c); }
export const binomP = (n, p, k) => choose(n, k) * p ** k * (1 - p) ** (n - k);
export const hyperP = (N, a, n, k) => choose(a, k) * choose(N - a, n - k) / choose(N, n);
export function Phi(z){ // area under the standard normal curve to the left of z (Simpson's rule)
  const n = 400, x = Math.max(-8, Math.min(8, z)), h = x / n, g = t => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI);
  let s = 0; for (let i = 0; i <= n; i++) s += g(i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
  return 0.5 + s * h / 3;
}
export function regression(pts){
  const n = pts.length, S = f => pts.reduce((t, p) => t + f(p), 0), sx = S(p => p[0]), sy = S(p => p[1]);
  const top = n * S(p => p[0] * p[1]) - sx * sy, dx = n * S(p => p[0] ** 2) - sx ** 2, dy = n * S(p => p[1] ** 2) - sy ** 2;
  const b = top / dx; return { a: sy / n - b * sx / n, b, r: dy ? top / Math.sqrt(dx * dy) : 0 };
}
export function centre(vals){ const v = [...vals].sort((a, b) => a - b), m = v.length >> 1; return { mean: v.reduce((a, b) => a + b, 0) / v.length, median: v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2 }; }
export function interval(yes, n){ const p = yes / n, e = 1.96 * Math.sqrt(p * (1 - p) / n); return [p - e, p + e]; }
export function random(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------------- shared drawing ---------------- */
const slider = (key, label, min, max, step, value, play) => `<label>${label} <output data-o="${key}"></output><input type="range" data-k="${key}" aria-label="${label.replace(/<[^>]+>/g, "").replace(/\s*=\s*$/, "")}" min="${min}" max="${max}" step="${step}" value="${value}"${play ? " data-play" : ""}></label>`;
function shell(el, intro, controls, viewBox, alt, extra = ""){
  el.innerHTML = `<p>${intro}</p><div class="mdl-controls${controls.length > 1 ? " two" : ""}">${controls.join("")}</div>${extra}
    <svg viewBox="${viewBox}" role="img" aria-label="${alt}" class="mdl-svg" data-s></svg><div class="mdl-readout" data-r aria-live="polite"></div>`;
  const q = s => el.querySelector(s);
  return { q, val: k => +q(`[data-k="${k}"]`).value, out: (k, t) => { q(`[data-o="${k}"]`).textContent = t; }, svg: h => { q("[data-s]").innerHTML = h; }, read: h => { q("[data-r]").innerHTML = h; }, on: draw => { el.querySelectorAll("[data-k]").forEach(x => x.addEventListener("input", draw)); draw(); } };
}

/* ---------------- Pascal's triangle: every entry is a combination ---------------- */
function pascalModel(el){
  const m = shell(el, "Move along the triangle. Every entry is the sum of the two above it, and it also counts selections.", [slider("n", "Row n =", 1, 8, 1, 5), slider("r", "Entry r =", 0, 8, 1, 2, true)], "0 0 380 262", "Pascal's triangle with one entry and its two parents marked");
  const X = (n, r) => 190 + (r - n / 2) * 41, Y = n => 20 + n * 28;
  m.on(() => {
    const n = m.val("n"), s = m.q('[data-k="r"]'); s.max = n; const r = Math.min(n, +s.value), c = choose(n, r);
    m.out("n", n); m.out("r", r);
    let h = "";
    for (const [pn, pr] of [[n - 1, r - 1], [n - 1, r]]) if (pr >= 0 && pr <= pn) h += `<line x1="${X(pn, pr)}" y1="${Y(pn)}" x2="${X(n, r)}" y2="${Y(n)}" stroke="var(--teal)" stroke-width="3"/>`;
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= i; j++){
      const now = i === n && j === r, parent = i === n - 1 && (j === r || j === r - 1);
      h += `<g><circle cx="${X(i, j)}" cy="${Y(i)}" r="13" fill="${now ? "var(--coral)" : parent ? "var(--teal-tint)" : "var(--card)"}" stroke="${now ? "var(--coral)" : parent ? "var(--teal)" : "var(--line)"}" stroke-width="${now || parent ? 2.5 : 1}"/><text x="${X(i, j)}" y="${Y(i) + 4}" text-anchor="middle" class="mdl-lbl${now || parent || i === n ? " b" : ""}"${now ? ' style="fill:#fff"' : ""}>${choose(i, j)}</text></g>`;
    }
    m.svg(h);
    const items = "ABCDEFGH".slice(0, n).split(""), sets = [];
    (function pick(from, got){ if (got.length === r) return sets.push(got || "none"); for (let i = from; i < n; i++) pick(i + 1, got + items[i]); })(0, "");
    m.read(`C(${n}, ${r}) = <b>${c}</b>${r > 0 && r < n ? ` = ${choose(n - 1, r - 1)} + ${choose(n - 1, r)}, the two entries above it` : ", at the edge of the triangle"}.<br>Choosing ${r} of the letters ${items.join(", ")}: ${sets.slice(0, 12).join(", ")}${sets.length > 12 ? ", …" : ""}.<br>🔍 Row ${n} adds to 2<sup>${n}</sup> = ${2 ** n}. Rows and entries are counted from 0.`);
  });
}

/* ---------------- Law of large numbers: roll a die many times ---------------- */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const dieSvg = (v, x, y, s, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * .18}" fill="${v === 6 ? "var(--coral)" : "var(--card)"}" stroke="var(--ink)" stroke-width="1.6"/>${PIPS[v].map(([a, b]) => `<circle cx="${a * s * .26}" cy="${b * s * .26}" r="${s * .085}" fill="${v === 6 ? "#fff" : "var(--ink)"}"/>`).join("")}</g>`;
export function rolls(seed, n){ const f = random(seed); return Array.from({ length: n }, () => 1 + Math.floor(f() * 6)); }
function llnModel(el){
  let seed = 11, list = rolls(seed, 600);
  const m = shell(el, "Roll a fair die again and again and follow the share of sixes. Press Play, then try a new set of rolls.", [slider("n", "Number of rolls =", 1, 600, 1, 12, true)], "0 0 380 250", "Dice, and a graph of the share of sixes against the number of rolls", `<button type="button" class="btn soft" data-new style="margin-top:8px;min-height:44px">🎲 New rolls</button>`);
  const X = k => 40 + k / 600 * 328, Y = p => 226 - Math.min(p, .6) / .6 * 150;
  const draw = () => {
    const n = m.val("n"), last = list.slice(Math.max(0, n - 7), n), six = list.slice(0, n).filter(v => v === 6).length, p = six / n;
    m.out("n", n);
    let d = "", c = 0; for (let i = 0; i < n; i++){ if (list[i] === 6) c++; d += (i ? "L" : "M") + X(i + 1).toFixed(1) + " " + Y(c / (i + 1)).toFixed(1); }
    m.svg(`${last.map((v, i) => dieSvg(v, 366 - (last.length - i) * 48 + 20, 34, i === last.length - 1 ? 40 : 32, (n - last.length + i) * 37 % 24 - 12)).join("")}
      <path d="M40 76V226H368" class="mdl-axis"/>${[0, .2, .4, .6].map(v => `<text x="34" y="${Y(v) + 4}" text-anchor="end" class="mdl-lbl">${v}</text>`).join("")}${[200, 400, 600].map(v => `<text x="${X(v)}" y="241" text-anchor="middle" class="mdl-lbl">${v}</text>`).join("")}
      <line x1="40" y1="${Y(1 / 6)}" x2="368" y2="${Y(1 / 6)}" class="mdl-guide strong"/><text x="366" y="${Y(1 / 6) + 14}" text-anchor="end" class="mdl-lbl b">1/6 ≈ 0.167</text>
      <path d="${d}" class="mdl-curve" stroke="var(--teal)" style="stroke-width:2.2"/><circle cx="${X(n)}" cy="${Y(p)}" r="5" class="mdl-dot now"/>`);
    m.read(`<b>${six}</b> sixes in <b>${n}</b> rolls: experimental probability <b>${r3(p)}</b>. Theoretical: 0.167.<br>${n < 60 ? "With so few rolls, the share jumps around a lot." : n < 300 ? "The share is settling down." : "The share now stays close to 1/6."}<br>🔍 The die never makes up for a run without sixes. New rolls simply outnumber the old ones.`);
  };
  m.q("[data-new]").addEventListener("click", () => { seed += 1; list = rolls(seed, 600); draw(); });
  m.on(draw);
}

/* ---------------- 100 people: A, B, both, and "given" ---------------- */
export function venn(a, b, both){ const lo = Math.max(0, a + b - 100), hi = Math.min(a, b), x = Math.max(lo, Math.min(hi, both)); return { both: x, or: a + b - x, given: a ? x / a : 0, indep: Math.abs(x / 100 - a * b / 1e4) < 1e-9 }; }
function vennModel(el){
  const m = shell(el, "Here are 100 people. Some play a sport (A), some play music (B), and some do both. Change the overlap and watch \"or\" and \"given\".", [slider("a", "Sport, A =", 10, 80, 5, 50), slider("b", "Music, B =", 10, 80, 5, 40), slider("o", "Both =", 0, 80, 1, 20, true)], "0 0 380 236", "One hundred people, marked by whether they play a sport, music, both or neither", `<label class="mdl-check" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" data-g> Show only the people in A ("given A")</label>`);
  const draw = () => {
    const a = m.val("a"), b = m.val("b"), s = m.q('[data-k="o"]'); s.min = Math.max(0, a + b - 100); s.max = Math.min(a, b);
    const v = venn(a, b, +s.value), given = m.q("[data-g]").checked, only = a - v.both;
    m.out("a", a); m.out("b", b); m.out("o", v.both);
    let h = "";
    for (let i = 0; i < 100; i++){ // A only, both, B only, neither, filled column by column
      const k = i < only ? "a" : i < a ? "ab" : i < v.or ? "b" : "n", x = 22 + Math.floor(i / 5) * 17.6, y = 26 + (i % 5) * 34, dim = given && k !== "a" && k !== "ab";
      const col = { a: "var(--teal)", ab: "var(--coral)", b: "var(--gold)", n: "var(--line)" }[k];
      h += `<g opacity="${dim ? .12 : 1}"><circle cx="${x}" cy="${y - 7}" r="4.6" fill="${col}"/><path d="M${x - 6.5} ${y + 12}V${y + 4}a6.5 6.5 0 0 1 13 0V${y + 12}z" fill="${col}"/>${k === "ab" ? `<path d="M${x - 3} ${y + 6}h6M${x} ${y + 3}v6" stroke="#fff" stroke-width="1.6"/>` : k === "b" ? `<circle cx="${x}" cy="${y + 6}" r="2" fill="#fff"/>` : ""}</g>`;
    }
    const key = [["var(--teal)", `A only ${only}`], ["var(--coral)", `both (+) ${v.both}`], ["var(--gold)", `B only (•) ${b - v.both}`], ["var(--line)", `neither ${100 - v.or}`]];
    m.svg(h + key.map(([c, t], i) => `<circle cx="${20 + i * 92}" cy="212" r="6" fill="${c}"/><text x="${30 + i * 92}" y="216" class="mdl-lbl b">${t}</text>`).join(""));
    m.read(`P(A or B) = ${num(a / 100)} + ${num(b / 100)} − ${num(v.both / 100)} = <b>${num(v.or / 100)}</b>.<br>P(B | A) = ${v.both} of the ${a} people in A = <b>${r3(v.given)}</b>. Without that information, P(B) = ${num(b / 100)}.<br>${v.both === 0 ? "Nobody does both: A and B are <b>mutually exclusive</b>." : v.indep ? "The two values are equal: here A and B are <b>independent</b>." : v.given > b / 100 ? "Knowing A makes B <b>more</b> likely, so they are dependent." : "Knowing A makes B <b>less</b> likely, so they are dependent."}<br>🔍 "Given A" changes the denominator from 100 to ${a}.`);
  };
  m.q("[data-g]").addEventListener("change", draw); m.on(draw);
}

/* ---------------- histogram helper for the discrete models ---------------- */
function bars(P, lit, top, marks = []){
  const n = P.length, w = Math.min(40, 330 / n), x0 = 34 + (330 - n * w) / 2, max = Math.max(...P, ...marks, .05), Y = p => 196 - p / max * (190 - top);
  const every = n > 13 ? 2 : 1;
  return `<path d="M34 ${top}V196H368" class="mdl-axis"/><text x="30" y="${top + 8}" text-anchor="end" class="mdl-lbl">${max.toFixed(2)}</text>` + P.map((p, k) => `<rect x="${x0 + k * w + 1}" y="${Y(p)}" width="${w - 2}" height="${196 - Y(p)}" fill="${lit(k) ? "var(--coral)" : "var(--teal)"}" fill-opacity="${lit(k) ? .95 : .45}"/>${lit(k) ? `<rect x="${x0 + k * w + 1}" y="198" width="${w - 2}" height="3" fill="var(--coral)"/>` : ""}${marks.length ? `<line x1="${x0 + k * w + 1}" x2="${x0 + (k + 1) * w - 1}" y1="${Y(marks[k] || 0)}" y2="${Y(marks[k] || 0)}" stroke="var(--ink)" stroke-width="2.4"/>` : ""}${k % every ? "" : `<text x="${x0 + (k + .5) * w}" y="214" text-anchor="middle" class="mdl-lbl">${k}</text>`}`).join("");
}

/* ---------------- Binomial histogram ---------------- */
function binomModel(el){
  const m = shell(el, "A player takes n free throws and scores each one with probability p. How likely is each number of scores?", [slider("n", "Shots n =", 2, 20, 1, 10), slider("p", "p =", 0.05, 0.95, 0.05, 0.6, true), slider("k", "Scores k =", 0, 20, 1, 7)], "0 0 380 236", "Binomial histogram with the bars from k upward marked");
  m.on(() => {
    const n = m.val("n"), p = m.val("p"), s = m.q('[data-k="k"]'); s.max = n; const k = Math.min(n, +s.value), P = Array.from({ length: n + 1 }, (_, i) => binomP(n, p, i));
    m.out("n", n); m.out("p", p.toFixed(2)); m.out("k", k);
    const w = Math.min(40, 330 / (n + 1)), mx = 34 + (330 - (n + 1) * w) / 2 + (n * p + .5) * w;
    m.svg(bars(P, i => i >= k, 14) + `<path d="M${mx} 219l-6 10h12z" fill="var(--gold)" stroke="var(--ink)"/><text x="${mx + 10}" y="230" class="mdl-lbl b">E(X)</text>`);
    m.read(`P(X = ${k}) = C(${n}, ${k}) × ${p.toFixed(2)}<sup>${k}</sup> × ${(1 - p).toFixed(2)}<sup>${n - k}</sup> = <b>${binomP(n, p, k).toFixed(4)}</b>.<br>P(X ≥ ${k}), the marked bars: <b>${P.slice(k).reduce((a, b) => a + b, 0).toFixed(4)}</b>. E(X) = np = <b>${num(n * p)}</b>.<br>🔍 The histogram balances at E(X). It is symmetric when p = 0.5 and gets a tail when p is near 0 or 1.`);
  });
}

/* ---------------- Marbles without replacement ---------------- */
function hyperModel(el){
  const m = shell(el, "Reach into the bag and take a handful of marbles without putting any back. Compare with putting each one back.", [slider("N", "Marbles in the bag =", 10, 60, 5, 15, true), slider("n", "Handful =", 2, 6, 1, 5)], "0 0 380 330", "Bag of marbles above a histogram of the number of red marbles in the handful");
  m.on(() => {
    const N = m.val("N"), n = m.val("n"), a = Math.round(N * .4), P = Array.from({ length: n + 1 }, (_, k) => hyperP(N, a, n, k)), B = P.map((_, k) => binomP(n, a / N, k));
    m.out("N", N); m.out("n", n);
    const f = random(N * 7), order = Array.from({ length: N }, (_, i) => i).sort(() => f() - .5), per = 20;
    const dots = order.map((id, i) => { const x = 28 + (i % per) * 17.2, y = 22 + Math.floor(i / per) * 20; return id < a ? `<circle cx="${x}" cy="${y}" r="7" fill="var(--coral)"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" fill-opacity=".8"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="var(--card)" stroke="var(--teal)" stroke-width="2"/>`; }).join("");
    m.svg(`<rect x="12" y="8" width="356" height="${Math.ceil(N / per) * 20 + 8}" rx="12" fill="var(--teal-tint)" stroke="var(--line)"/>${dots}<g transform="translate(0 92)">${bars(P, () => false, 14, B)}<text x="368" y="230" text-anchor="end" class="mdl-lbl b">red marbles in the handful</text></g>`);
    const gap = Math.max(...P.map((p, k) => Math.abs(p - B[k])));
    m.read(`${a} red (solid) of ${N}. Bars: without replacement (hypergeometric). Black lines: with replacement (binomial, p = 0.4).<br>P(2 red) = <b>${P[2].toFixed(4)}</b> without replacement and <b>${B[2].toFixed(4)}</b> with it. The largest gap is ${gap.toFixed(3)}.<br>E(X) = ${n} × ${a}/${N} = <b>${num(n * a / N)}</b> both ways.<br>🔍 In a small bag every draw changes the odds. In a large one the two answers almost agree.`);
  });
}

/* ---------------- Mean as a balance point, median as the middle ---------------- */
export const PAY = [38, 42, 45, 45, 48, 52];
function centreModel(el){
  const m = shell(el, "Six workers earn between $38 000 and $52 000. Change the pay of the seventh person, the owner, and watch the mean and the median.", [slider("x", "Owner’s pay (thousands) =", 40, 200, 2, 50, true)], "0 0 380 190", "Dot plot on a beam that balances at the mean, with the median marked");
  m.on(() => {
    const x = m.val("x"), all = [...PAY, x], c = centre(all), X = v => 24 + (v - 30) / 175 * 340, seen = {};
    m.out("x", `$${x} 000`);
    const coin = v => { const k = Math.round(v / 3); seen[k] = (seen[k] || 0) + 1; return 112 - (seen[k] - 1) * 15; };
    m.svg(`<rect x="18" y="120" width="350" height="6" rx="3" fill="var(--ink-soft)"/>${[40, 80, 120, 160, 200].filter(v => Math.abs(X(v) - X(c.mean)) > 26).map(v => `<text x="${X(v)}" y="142" text-anchor="middle" class="mdl-lbl">${v}</text>`).join("")}
      ${PAY.map(v => `<circle cx="${X(v)}" cy="${coin(v)}" r="7" fill="var(--teal)" stroke="#fff"/>`).join("")}<circle cx="${X(x)}" cy="${coin(x)}" r="8" class="mdl-dot now"/>
      <path d="M${X(c.mean)} 127l-13 24h26z" fill="var(--gold)" stroke="var(--ink)"/><text x="${X(c.mean) + 18}" y="164" class="mdl-lbl b">mean ${num(c.mean, 1)}</text>
      <line x1="${X(c.median)}" y1="30" x2="${X(c.median)}" y2="120" class="mdl-guide strong"/><text x="${X(c.median)}" y="22" text-anchor="middle" class="mdl-lbl b">median ${num(c.median, 1)}</text>`);
    const below = all.filter(v => v < c.mean).length;
    m.read(`Mean: <b>$${Math.round(c.mean * 1000).toLocaleString("en-CA").replace(/,/g, " ")}</b>. Median: <b>$${Math.round(c.median * 1000).toLocaleString("en-CA").replace(/,/g, " ")}</b>. ${below} of the 7 people earn less than the mean.<br>${c.mean - c.median > 5 ? "One value pulls the mean away. The median still describes a typical worker." : "With no extreme value, the mean and the median are close."}<br>🔍 The beam balances at the mean, so a far value has a strong pull. The median only counts how many are on each side.`);
  });
}

/* ---------------- Normal curve: shade an area ---------------- */
function normalModel(el){
  const m = shell(el, "Heights in a group are normal with mean 170 cm. Change the spread and the two limits, and read the shaded area.", [slider("s", "σ (cm) =", 4, 12, 1, 8), slider("a", "From (cm) =", 140, 200, 1, 162), slider("b", "To (cm) =", 140, 200, 1, 178, true)], "0 0 380 236", "Normal curve with the area between two heights shaded");
  m.on(() => {
    const s = m.val("s"), lo = Math.min(m.val("a"), m.val("b")), hi = Math.max(m.val("a"), m.val("b")), za = (lo - 170) / s, zb = (hi - 170) / s, area = Phi(zb) - Phi(za);
    m.out("s", s); m.out("a", m.val("a")); m.out("b", m.val("b"));
    const X = v => 20 + (v - 138) / 64 * 340, top = 1 / (4 * Math.sqrt(2 * Math.PI)), Y = v => 186 - Math.exp(-((v - 170) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)) / top * 164;
    const path = (p, q) => { let d = ""; for (let i = 0; i <= 120; i++){ const v = p + (q - p) * i / 120; d += (i ? "L" : "M") + X(v).toFixed(1) + " " + Y(v).toFixed(1); } return d; };
    const person = (v, h) => `<circle cx="${X(v)}" cy="${228 - h}" r="3.4" fill="var(--ink)"/><path d="M${X(v)} ${232 - h}V${230}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>`;
    m.svg(`${[-3, -2, -1, 0, 1, 2, 3].filter(k => Math.abs(k * s) <= 31).map(k => `<line x1="${X(170 + k * s)}" y1="${Y(170 + k * s)}" x2="${X(170 + k * s)}" y2="186" class="mdl-guide"/><text x="${X(170 + k * s)}" y="200" text-anchor="middle" class="mdl-lbl">${k === 0 ? "μ" : `${k < 0 ? "−" : "+"}${Math.abs(k) === 1 ? "" : Math.abs(k)}σ`}</text>`).join("")}
      <path d="${path(lo, hi)}L${X(hi)} 186L${X(lo)} 186Z" class="mdl-tail"/><path d="${path(138, 202)}" class="mdl-curve main"/><path d="M20 186H360" class="mdl-axis"/>
      <line x1="${X(lo)}" y1="${Y(lo)}" x2="${X(lo)}" y2="186" stroke="var(--coral)" stroke-width="2"/><line x1="${X(hi)}" y1="${Y(hi)}" x2="${X(hi)}" y2="186" stroke="var(--coral)" stroke-width="2"/>${person(lo, 14 + (lo - 140) / 7)}${person(hi, 14 + (hi - 140) / 7)}`);
    m.read(`z = (${lo} − 170) ÷ ${s} = <b>${num(za)}</b> and z = (${hi} − 170) ÷ ${s} = <b>${num(zb)}</b>.<br>Area between: ${Phi(zb).toFixed(4)} − ${Phi(za).toFixed(4)} = <b>${area.toFixed(4)}</b>, about ${num(area * 100, 1)}% of the group.<br>${lo === hi ? "With equal limits the area is 0: one exact height has probability 0." : `🔍 Within 1, 2 and 3 standard deviations you find about 68%, 95% and 99.7%. Here 1σ is ${170 - s} to ${170 + s} cm.`}`);
  });
}

/* ---------------- Confidence intervals: 40 polls of the same town ---------------- */
export function polls(seed, count, n, p = 0.55){ const f = random(seed); return Array.from({ length: count }, () => { let y = 0; for (let i = 0; i < n; i++) if (f() < p) y++; return interval(y, n); }); }
function ciModel(el){
  let seed = 5, cache = {};
  const m = shell(el, "In this town exactly 55% support a new pool, but the pollsters do not know that. Each poll asks n people and draws a 95% confidence interval.", [slider("k", "Polls taken =", 1, 40, 1, 1, true), `<label>People in each poll<select data-n aria-label="People in each poll"><option>100</option><option selected>400</option><option>1600</option></select></label>`], "0 0 380 262", "Confidence intervals from many polls, with the true value as a vertical line", `<button type="button" class="btn soft" data-new style="margin-top:8px;min-height:44px">📋 New polls</button>`);
  const draw = () => {
    const k = m.val("k"), n = +m.q("[data-n]").value, key = seed + ":" + n, all = cache[key] = cache[key] || polls(seed, 40, n), X = p => 14 + (p - .35) / .4 * 352, hit = i => i[0] <= .55 && i[1] >= .55;
    m.out("k", k);
    const seenN = all.slice(0, k), hits = seenN.filter(hit).length, last = seenN[k - 1];
    m.svg(`<line x1="${X(.55)}" y1="8" x2="${X(.55)}" y2="238" stroke="var(--ink)" stroke-width="2"/><text x="${X(.55) + 5}" y="16" class="mdl-lbl b">true value 55%</text>${[.4, .5, .6, .7].map(v => `<text x="${X(v)}" y="254" text-anchor="middle" class="mdl-lbl">${Math.round(v * 100)}%</text>`).join("")}<path d="M14 240H366" class="mdl-axis"/>
      ${seenN.map((v, i) => { const y = 26 + i * 5.3, ok = hit(v); return `<line x1="${X(v[0])}" y1="${y}" x2="${X(v[1])}" y2="${y}" stroke="${ok ? "var(--teal)" : "var(--coral)"}" stroke-width="${i === k - 1 ? 4 : 2.4}"/>${ok ? "" : `<text x="${X(v[1]) + 5}" y="${y + 4}" class="mdl-lbl b">✗</text>`}`; }).join("")}`);
    m.read(`Latest poll: ${num((last[0] + last[1]) * 50, 1)}% ± ${num((last[1] - last[0]) * 50, 1)} points, so ${num(last[0] * 100, 1)}% to ${num(last[1] * 100, 1)}%. ${hit(last) ? "It contains 55%." : "It <b>misses</b> 55%."}<br><b>${hits} of ${k}</b> interval${k === 1 ? "" : "s"} contain${k === 1 && hits === 1 ? "s" : ""} the true value. In the long run, about 19 of 20 do.<br>🔍 Four times as many people makes each interval half as wide, but the share that contains 55% stays near 95%.`);
  };
  m.q("[data-n]").addEventListener("change", draw);
  m.q("[data-new]").addEventListener("click", () => { seed += 1; cache = {}; draw(); });
  m.on(draw);
}

/* ---------------- Line of best fit: drag one point ---------------- */
export const STUDY = [[1, 55], [2, 58], [3, 64], [4, 66], [5, 73], [6, 75]];
function regressModel(el){
  const m = shell(el, "Hours studied and test marks for seven students. Move the last student and watch the line, the residuals and r.", [slider("x", "Last student’s hours =", 1, 9, 0.5, 8), slider("y", "Last student’s mark =", 20, 100, 1, 86, true)], "0 0 380 262", "Scatter plot with line of best fit and residuals");
  const X = x => 40 + x / 10 * 326, Y = y => 232 - (y - 10) / 95 * 218;
  m.on(() => {
    const p = [m.val("x"), m.val("y")], pts = [...STUDY, p], g = regression(pts), h = x => g.a + g.b * x, res = p[1] - h(p[0]);
    m.out("x", p[0]); m.out("y", p[1]);
    m.svg(`<path d="M40 10V232H368" class="mdl-axis"/>${[2, 4, 6, 8].map(v => `<text x="${X(v)}" y="246" text-anchor="middle" class="mdl-lbl">${v}</text>`).join("")}${[20, 40, 60, 80, 100].map(v => `<text x="34" y="${Y(v) + 4}" text-anchor="end" class="mdl-lbl">${v}</text>`).join("")}<text x="368" y="258" text-anchor="end" class="mdl-lbl b">hours studied</text><text x="46" y="18" class="mdl-lbl b">mark</text>
      ${pts.map(v => `<line x1="${X(v[0])}" y1="${Y(v[1])}" x2="${X(v[0])}" y2="${Y(h(v[0]))}" class="mdl-guide strong"/>`).join("")}<line x1="${X(0)}" y1="${Y(h(0))}" x2="${X(10)}" y2="${Y(h(10))}" stroke="var(--teal)" stroke-width="3"/>
      ${STUDY.map(v => `<circle cx="${X(v[0])}" cy="${Y(v[1])}" r="5.5" fill="var(--ink)"/>`).join("")}<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" class="mdl-dot now"/>`);
    const s = Math.abs(g.r) > .67 ? "strong" : Math.abs(g.r) >= .33 ? "moderate" : "weak";
    m.read(`ŷ = ${num(g.a, 1)} ${g.b < 0 ? "−" : "+"} ${num(Math.abs(g.b))}x. r = <b>${num(g.r)}</b> (${s}${g.r > 0.005 ? ", positive" : g.r < -0.005 ? ", negative" : ""}), r² = ${num(g.r ** 2)}.<br>Residual of the last student: ${p[1]} − ${num(h(p[0]), 1)} = <b>${num(res, 1)}</b>.<br>🔍 A point far to the right has the most power to turn the line. Try hours = 8 and mark = 20.`);
  });
}

/* ---------------- unit concept maps ---------------- */
// nodes: [id, label (\n for a second line), column 0–2, row, lessonId]; edges: [from, to, label]
const MAPS = {
  u1: { n: [["mul", "Counting\nprinciples", 0, 0, "u1-1"], ["fac", "Factorials &\npermutations", 1, 0, "u1-2"], ["rep", "Repeats and\nrestrictions", 2, 0, "u1-3"], ["com", "Combinations", 1, 1, "u1-4"], ["cas", "Cases and\n\"at least\"", 0, 2, "u1-5"], ["pas", "Pascal’s\ntriangle", 2, 1, "u1-6"], ["how", "Which\nmethod?", 1, 2, "u1-7"]],
        e: [["mul", "fac", "no repeats"], ["fac", "rep", "divide"], ["fac", "com", "÷ r!"], ["com", "pas", "C(n, r)"], ["com", "cas", "add cases"], ["com", "how", "order?"]] },
  u2: { n: [["the", "Theoretical\nprobability", 0, 0, "u2-1"], ["exp", "Experimental\n& long runs", 1, 0, "u2-2"], ["cmp", "Complements\nand odds", 0, 1, "u2-3"], ["or", "\"Or\": Venn\ndiagrams", 1, 1, "u2-4"], ["and", "\"And\":\nindependent?", 2, 1, "u2-5"], ["giv", "Conditional\nprobability", 2, 2, "u2-6"], ["cnt", "Using\ncounting", 0, 2, "u2-7"]],
        e: [["the", "exp", "many trials"], ["the", "cmp", "1 − P(A)"], ["the", "or", "overlap"], ["or", "and", ""], ["and", "giv", "dependent"], ["cmp", "cnt", "at least one"]] },
  u3: { n: [["rv", "Random\nvariables", 0, 0, "u3-1"], ["ev", "Expected\nvalue", 1, 0, "u3-2"], ["fair", "Fair games", 2, 0, "u3-3"], ["bin", "Binomial", 0, 1, "u3-4"], ["np", "np and\n\"at least\"", 1, 1, "u3-5"], ["hyp", "Hyper-\ngeometric", 0, 2, "u3-6"], ["wh", "Which\ndistribution?", 1, 2, "u3-7"]],
        e: [["rv", "ev", "average"], ["ev", "fair", "gain = 0"], ["rv", "bin", "same p"], ["bin", "np", ""], ["ev", "np", "E(X) = np"], ["bin", "hyp", "not replaced"], ["hyp", "wh", ""]] },
  u4: { n: [["typ", "Types of\ndata", 0, 0, "u4-1"], ["sam", "Sampling", 1, 0, "u4-2"], ["bia", "Bias", 2, 0, "u4-3"], ["exp", "Surveys &\nexperiments", 2, 1, "u4-4"], ["gra", "Graphs and\nshape", 0, 1, "u4-5"], ["cen", "Measures of\ncentre", 0, 2, "u4-6"], ["box", "Quartiles &\nbox plots", 1, 2, "u4-7"], ["sd", "Standard\ndeviation", 2, 2, "u4-8"]],
        e: [["typ", "sam", "collect"], ["sam", "bia", "pitfalls"], ["bia", "exp", "design"], ["typ", "gra", "picture"], ["gra", "cen", "typical?"], ["cen", "box", "median"], ["box", "sd", "spread"]] },
  u5: { n: [["are", "Area is\nprobability", 0, 0, "u5-1"], ["nor", "Normal curve\n68-95-99.7", 1, 0, "u5-2"], ["z", "z-scores", 2, 0, "u5-3"], ["tab", "Areas from\nthe table", 2, 1, "u5-4"], ["per", "Percentiles\n& cut-offs", 1, 1, "u5-5"], ["app", "Normal for\nbinomial", 2, 2, "u5-6"], ["ci", "Margin of\nerror", 0, 2, "u5-7"]],
        e: [["are", "nor", "bell shape"], ["nor", "z", "one ruler"], ["z", "tab", "look up"], ["tab", "per", "backwards"], ["tab", "app", "large n"], ["per", "ci", "± 1.96"]] },
  u6: { n: [["sca", "Scatter\nplots", 0, 0, "u6-1"], ["r", "Correlation\ncoefficient", 1, 0, "u6-2"], ["lin", "Line of\nbest fit", 0, 1, "u6-3"], ["res", "Residuals &\noutliers", 1, 1, "u6-4"], ["cau", "Correlation or\ncause?", 2, 0, "u6-5"], ["med", "Statistics in\nthe media", 2, 1, "u6-6"], ["inv", "Your\ninvestigation", 1, 2, "u6-7"]],
        e: [["sca", "r", "strength"], ["sca", "lin", "trend"], ["lin", "res", "misses"], ["r", "cau", "why?"], ["cau", "med", "claims"], ["res", "inv", "analyse"], ["med", "inv", "critique"]] }
};
function conceptMap(el){
  const map = MAPS[el.dataset.cmap]; if (!map) return;
  const W = 112, H = 46, pos = {};
  map.n.forEach(([id, , c, r]) => pos[id] = [8 + c * 168 + W / 2, 14 + r * 86 + H / 2]);
  const edge = ([a, b, lbl]) => {
    const [x1, y1] = pos[a], [x2, y2] = pos[b], dx = x2 - x1, dy = y2 - y1;
    const t = Math.min(Math.abs(dx) > 1 ? (W / 2 + 4) / Math.abs(dx) : 1, Math.abs(dy) > 1 ? (H / 2 + 4) / Math.abs(dy) : 1);
    const sx = x1 + dx * t, sy = y1 + dy * t, ex = x2 - dx * t, ey = y2 - dy * t;
    return `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" class="cm-edge" marker-end="url(#cm-ah-${el.dataset.cmap})"/>` + (lbl ? `<text x="${(sx + ex) / 2}" y="${(sy + ey) / 2 - 4}" text-anchor="middle" class="cm-elbl">${lbl}</text>` : "");
  };
  const node = ([id, label, , , lesson]) => {
    const [x, y] = pos[id], lines = label.split("\n");
    return `<g class="cm-node" tabindex="0" role="button" data-cm-lesson="${lesson}" aria-label="${lines.join(" ")}: open lesson">
      <rect x="${x - W / 2}" y="${y - H / 2}" width="${W}" height="${H}" rx="10"/>
      ${lines.map((t, i) => `<text x="${x}" y="${y + (i - (lines.length - 1) / 2) * 15 + 4}" text-anchor="middle" class="${i ? "cm-sub" : "cm-main"}">${t}</text>`).join("")}</g>`;
  };
  el.innerHTML = `<svg viewBox="0 0 464 ${Math.max(...map.n.map(n => n[3])) * 86 + 100}" role="group" aria-label="Concept map: select a box to open its lesson" class="cm-svg">
    <defs><marker id="cm-ah-${el.dataset.cmap}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="cm-ah"/></marker></defs>
    ${map.e.map(edge).join("")}${map.n.map(node).join("")}</svg>
    <p class="note">🗺 How the ideas in this unit connect. Select any box to jump to its lesson.</p>`;
  el.querySelectorAll("[data-cm-lesson]").forEach(g => {
    const open = () => el.dispatchEvent(new CustomEvent("lm-open-lesson", { bubbles: true, detail: g.dataset.cmLesson }));
    g.addEventListener("click", open);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); open(); } });
  });
}

const MODELS = { pascal: pascalModel, lln: llnModel, venn: vennModel, binom: binomModel, hyper: hyperModel, centre: centreModel, normal: normalModel, ci: ciModel, regress: regressModel };

export function mountAll(root){
  root.querySelectorAll("[data-model]").forEach(el => { if (!el.dataset.mounted && MODELS[el.dataset.model]){ el.dataset.mounted = "1"; MODELS[el.dataset.model](el); addPlay(el); } });
  root.querySelectorAll("[data-cmap]").forEach(el => { if (!el.dataset.mounted){ el.dataset.mounted = "1"; conceptMap(el); } });
}
