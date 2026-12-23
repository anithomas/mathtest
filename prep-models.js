/* Interactive models and concept maps for the test-prep courses (MPT, LMCA). Plain SVG + DOM, no dependencies.
   prep-kit.js loads this with a dynamic import and calls mountAll(root, maps) after rendering the Study Hub.
   The maths lives in small exported functions so scripts/test-prep-kit.mjs can check it without a browser. */
import { addPlay } from "./motion.js";

const r2 = v => Math.round(v * 100) / 100;
const num = v => String(r2(v)).replace("-", "−");
const money = v => "$" + (Number.isInteger(r2(v)) ? r2(v) : r2(v).toFixed(2));
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

/* ---------------- maths ---------------- */
export function addFractions(a, b, c, d) {
  const den = b * d / gcd(b, d), n1 = a * den / b, n2 = c * den / d, n = n1 + n2, g = gcd(n, den);
  return { den, n1, n2, n, sn: n / g, sd: den / g };
}
export function centre(values) {
  const s = values.slice().sort((x, y) => x - y), k = s.length, mid = k >> 1;
  return { mean: s.reduce((x, y) => x + y, 0) / k, median: k % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, sorted: s };
}
export function salePrice(price, off, tax) { const sale = price * (1 - off / 100); return { sale, final: sale * (1 + tax / 100), wrong: price * (1 - off / 100 + tax / 100) }; }
export function markupMargin(cost, price) { const profit = price - cost; return { profit, markup: 100 * profit / cost, margin: 100 * profit / price }; }
export function boxArea(l, w, h, lid) { return 2 * (l * h + w * h) + l * w * (lid ? 2 : 1); }

export function crew(people, hours, now) { const work = people * hours; return { work, time: work / now, direct: hours * now / people }; }
export function can(r, h) { const base = 3.14 * r * r, side = 2 * 3.14 * r * h; return { base, side, volume: base * h, area: side + 2 * base }; }

/* ---------------- helpers ---------------- */
let uid = 0;
const slider = (id, label, min, max, step, v, un, play) => `<label>${label}: <output data-o="${id}">${num(v)}</output>${un || ""}<input data-i="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"${play ? " data-play" : ""}></label>`;
/* Builds controls + svg + readout, then calls draw(values, svg, readout) now and on every change. */
function model(el, { intro, controls, view, title, draw, extra }) {
  const id = "pm" + (++uid);
  el.innerHTML = `<p>${intro}</p><div class="mdl-controls two">${controls}</div>${extra || ""}
    ${view ? `<svg viewBox="0 0 ${view[0]} ${view[1]}" role="img" aria-labelledby="${id}" class="mdl-svg"></svg>` : ""}<div class="mdl-readout" aria-live="polite"></div>`;
  const svg = el.querySelector("svg"), out = el.querySelector(".mdl-readout"), inputs = [...el.querySelectorAll("[data-i]")];
  const run = () => {
    const v = {}; inputs.forEach(i => { v[i.dataset.i] = i.type === "checkbox" ? i.checked : +i.value; });
    const res = draw(v);
    inputs.forEach(i => { const o = el.querySelector(`[data-o="${i.dataset.i}"]`); if (o) o.textContent = num(res.v && res.v[i.dataset.i] !== undefined ? res.v[i.dataset.i] : v[i.dataset.i]); });
    if (svg) svg.innerHTML = `<title id="${id}">${res.title || title}</title>` + res.svg;
    out.innerHTML = res.text;
  };
  inputs.forEach(i => i.addEventListener("input", run)); run();
  return run;
}
const T = (x, y, s, c = "mdl-lbl", a = "middle") => `<text x="${r2(x)}" y="${r2(y)}" text-anchor="${a}" class="${c}">${s}</text>`;
const L = (x1, y1, x2, y2, c = "mdl-axis") => `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" class="${c}"/>`;

/* ---------------- 1. integers on a number line ---------------- */
function numline(el) {
  model(el, {
    intro: "Start at the first number. Adding a positive moves right, adding a negative moves left. <b>Subtracting does the opposite.</b>",
    controls: slider("a", "Start", -8, 8, 1, -3) + slider("b", "Second number", -6, 6, 1, -5) + `<label class="mdl-check"><input data-i="sub" type="checkbox" checked> Subtract the second number</label>`, view: [380, 120],
    draw: ({ a, b, sub }) => {
      const end = sub ? a - b : a + b, X = v => 190 + v * 12.4, p = n => (n < 0 ? `(${num(n)})` : n);
      let g = L(10, 80, 370, 80); for (let i = -14; i <= 14; i++) g += L(X(i), 75, X(i), 85) + (i % 2 ? "" : T(X(i), 100, num(i), i ? "mdl-lbl" : "mdl-lbl b"));
      const mid = (X(a) + X(end)) / 2, dir = Math.sign(end - a);
      if (dir) g += `<path d="M${X(a)} 74Q${mid} 18 ${X(end)} 70" class="mdl-curve main"/><path d="M${X(end)} 73l${-dir * 9} -7l${dir * 2} 9z" style="fill:var(--coral)"/>` + T(mid, 24, (dir > 0 ? "right " : "left ") + Math.abs(end - a), "mdl-lbl b");
      g += `<circle cx="${X(a)}" cy="80" r="5" class="mdl-dot gold"/><circle cx="${X(end)}" cy="80" r="6" class="mdl-dot now"/>`;
      return { svg: g, title: `Number line: from ${a} to ${end}`, text: `${num(a)} ${sub ? "−" : "+"} ${p(b)} = <b>${num(end)}</b>.${sub ? ` Subtracting ${num(b)} is the same as adding ${num(-b)}: ${num(a)} + ${p(-b)} = ${num(end)}.` : ""}<br>🔍 The slip to avoid: reading −3 − (−5) as −8. Two minus signs side by side turn into a plus.` };
    } });
}
/* ---------------- 2. adding fractions ---------------- */
function fracadd(el) {
  const bar = (y, n, d, lab, cls) => { const w = 300 / d; let g = ""; for (let i = 0; i < d; i++) g += `<rect x="${40 + i * w}" y="${y}" width="${w}" height="24" style="fill:${i < n ? `var(--${cls})` : "var(--card)"};fill-opacity:.65;stroke:var(--ink-soft)"/>`; return g + T(34, y + 17, lab, "mdl-lbl b", "end"); };
  model(el, {
    intro: "Pieces must be the same size before you can count them together. Watch both bars get re-cut into the common denominator.",
    controls: slider("a", "Top of first fraction", 1, 5, 1, 1) + slider("b", "Bottom of first fraction", 2, 6, 1, 2) + slider("c", "Top of second fraction", 1, 5, 1, 1) + slider("d", "Bottom of second fraction", 2, 6, 1, 3, "", true), view: [380, 200],
    draw: ({ a, b, c, d }) => {
      a = Math.min(a, b); c = Math.min(c, d); const f = addFractions(a, b, c, d), whole = f.n > f.den;
      let g = bar(8, a, b, `${a}/${b}`, "teal") + bar(38, c, d, `${c}/${d}`, "gold") + T(190, 82, "cut into equal pieces ↓") + bar(92, f.n1, f.den, `${f.n1}/${f.den}`, "teal") + bar(122, f.n2, f.den, `${f.n2}/${f.den}`, "gold");
      const w = 300 / f.den; for (let i = 0; i < f.den; i++) g += `<rect x="${40 + i * w}" y="164" width="${w}" height="24" style="fill:${i < Math.min(f.n1, f.den) ? "var(--teal)" : i < f.n ? "var(--gold)" : "var(--card)"};fill-opacity:.65;stroke:var(--ink-soft)"/>`;
      g += T(34, 181, "sum", "mdl-lbl b", "end") + (whole ? T(356, 181, "+", "mdl-lbl b") : "");
      return { v: { a, c }, svg: g, title: `${a}/${b} plus ${c}/${d} shown as bars`, text: `${a}/${b} + ${c}/${d} = ${f.n1}/${f.den} + ${f.n2}/${f.den} = <b>${f.n}/${f.den}</b>${f.sd !== f.den ? ` = <b>${f.sn}${f.sd === 1 ? "" : "/" + f.sd}</b>` : ""}${whole ? ` (more than one whole: the bar is full and ${f.n - f.den}/${f.den} is left over)` : ""}.<br>🔍 Adding tops and bottoms would give ${a + c}/${b + d} ≈ ${num((a + c) / (b + d))}, but the real sum is about ${num(f.n / f.den)}.` };
    } });
}
/* ---------------- 3. straight lines ---------------- */
function line(el) {
  model(el, {
    intro: "A taxi, a phone plan, a growing pattern: they all look like y = mx + b. Change the rate m and the starting value b.",
    controls: slider("m", "Slope m", -3, 3, 0.5, 2) + slider("b", "y-intercept b", -4, 4, 1, 1), view: [300, 260],
    draw: ({ m, b }) => {
      const X = x => 150 + x * 22, Y = y => 130 - y * 20; let g = "";
      for (let i = -6; i <= 6; i++) g += L(X(i), 10, X(i), 250, "mdl-grid") + L(18, Y(i), 282, Y(i), "mdl-grid") + (i && i % 2 === 0 ? T(X(i), Y(0) + 13, num(i)) + T(X(0) - 9, Y(i) + 4, num(i)) : "");
      g += L(18, Y(0), 282, Y(0)) + L(X(0), 10, X(0), 250);
      const lim = [-6, 6].concat(m ? [(-6 - b) / m, (6 - b) / m] : []).filter(x => x >= -6 && x <= 6 && Math.abs(m * x + b) <= 6.0001).sort((p, q) => p - q), x1 = lim[0], x2 = lim[lim.length - 1];
      g += L(X(x1), Y(m * x1 + b), X(x2), Y(m * x2 + b), "mdl-curve main");
      if (m && Math.abs(b + m) <= 6) g += `<path d="M${X(0)} ${Y(b)}H${X(1)}V${Y(b + m)}" class="mdl-curve ghost"/>`;
      g += `<circle cx="${X(0)}" cy="${Y(b)}" r="6" class="mdl-dot now"/>`;
      const eq = `y = ${m === 0 ? "" : m === 1 ? "x" : m === -1 ? "−x" : num(m) + "x"}${m === 0 ? num(b) : b ? (b > 0 ? " + " : " − ") + Math.abs(b) : ""}`;
      return { svg: g, title: `Graph of ${eq}`, text: `<b>${eq}</b>. The line crosses the y-axis at <b>${num(b)}</b>. Each step of 1 to the right ${m > 0 ? `goes up ${num(m)}` : m < 0 ? `goes down ${num(-m)}` : "stays level"}.<br>Table: ${[0, 1, 2, 3].map(x => `(${x}, ${num(m * x + b)})`).join("  ")}<br>🔍 In a table, the slope is how much y changes for each 1 in x, and b is the value at x = 0.` };
    } });
}
/* ---------------- 4. mean and median ---------------- */
function centreModel(el) {
  model(el, {
    intro: "Four quiz scores stay at 5, 6, 6 and 7. Drag the fifth score away and see which average follows it.",
    controls: slider("x", "Fifth score", 0, 20, 1, 6), view: [380, 130],
    draw: ({ x }) => {
      const d = [5, 6, 6, 7, x], c = centre(d), X = v => 25 + v * 16.5, seen = {}; let g = L(20, 90, 365, 90);
      for (let i = 0; i <= 20; i += 2) g += L(X(i), 87, X(i), 93) + T(X(i), 106, i);
      d.forEach((v, i) => { seen[v] = (seen[v] || 0) + 1; g += `<circle cx="${X(v)}" cy="${90 - seen[v] * 14}" r="6" class="mdl-dot ${i === 4 ? "now" : "gold"}"/>`; });
      g += `<path d="M${X(c.mean)} 110l-6 11h12z" style="fill:var(--coral)"/>` + L(X(c.median), 24, X(c.median), 90, "mdl-guide strong") + T(X(c.median), 18, "median", "mdl-lbl b") + T(X(c.mean) + 10, 121, "mean", "mdl-lbl b", "start");
      return { svg: g, title: `Dot plot with mean ${num(c.mean)} and median ${num(c.median)}`, text: `In order: ${c.sorted.join(", ")}. Mean = ${c.sorted.reduce((p, q) => p + q, 0)} ÷ 5 = <b>${num(c.mean)}</b>. Median = middle value = <b>${num(c.median)}</b>.<br>🔍 The mean is the balance point, so one far-away value pulls it. The median only cares about the order.` };
    } });
}
/* ---------------- 5. theoretical vs experimental probability ---------------- */
function chance(el) {
  const counts = [0, 0, 0, 0, 0, 0]; let target = 1;
  el.innerHTML = `<p>A fair die should land on each number ${`1/6`} of the time. Roll a few times, then a few hundred, and compare.</p>
    <div class="lenrow"><button class="lenbtn" data-r="1">Roll 1</button><button class="lenbtn" data-r="10">Roll 10</button><button class="lenbtn" data-r="100">Roll 100</button><button class="lenbtn" data-r="0">Reset</button></div>
    <svg viewBox="0 0 380 170" role="img" class="mdl-svg"></svg><div class="mdl-readout" aria-live="polite"></div>`;
  const svg = el.querySelector("svg"), out = el.querySelector(".mdl-readout");
  const draw = () => {
    const n = counts.reduce((a, b) => a + b, 0), top = Math.max(0.34, ...counts.map(c => (n ? c / n : 0))), Y = p => 140 - p / top * 115;
    let g = L(30, 140, 370, 140) + L(30, Y(1 / 6), 370, Y(1 / 6), "mdl-guide strong") + T(366, Y(1 / 6) - 5, "1/6 expected", "mdl-lbl b", "end");
    counts.forEach((c, i) => { const p = n ? c / n : 0, x = 44 + i * 54; g += `<rect x="${x}" y="${Y(p)}" width="36" height="${140 - Y(p)}" style="fill:var(--teal);fill-opacity:${i === target - 1 ? .85 : .45}"/>` + T(x + 18, 156, i + 1, "mdl-lbl b") + (c ? T(x + 18, Y(p) - 4, c) : ""); });
    svg.innerHTML = g; svg.setAttribute("aria-label", `Bar graph of ${n} rolls: ${counts.map((c, i) => `${i + 1} came up ${c} times`).join(", ")}`);
    out.innerHTML = n ? `After <b>${n}</b> roll${n === 1 ? "" : "s"}, a 1 came up ${counts[0]} time${counts[0] === 1 ? "" : "s"}: experimental probability ${counts[0]}/${n} ≈ <b>${num(counts[0] / n)}</b>. Theoretical probability: 1/6 ≈ <b>0.17</b>.<br>🔍 The theoretical value never changes. The experimental value usually gets closer to it as you roll more.` : "No rolls yet. Predict how many of 100 rolls will be a 1, then try it.";
  };
  el.querySelectorAll("[data-r]").forEach(b => b.addEventListener("click", () => { const k = +b.dataset.r; if (!k) counts.fill(0); for (let i = 0; i < k; i++) counts[Math.floor(Math.random() * 6)]++; draw(); }));
  draw();
}
/* ---------------- 6. discount, then tax ---------------- */
function discount(el) {
  model(el, {
    intro: "The discount comes off the original price. Then the tax is charged on the <b>sale</b> price.",
    controls: slider("p", "Original price ($)", 20, 200, 10, 80) + slider("d", "Discount", 0, 60, 5, 25, "%", true) + slider("t", "Tax", 0, 15, 1, 13, "%"), view: [380, 130],
    draw: ({ p, d, t }) => {
      const s = salePrice(p, d, t), W = v => v / (p * 1.15) * 270, row = (y, v, l, c) => `<rect x="80" y="${y}" width="${W(v)}" height="24" style="fill:var(--${c});fill-opacity:.7"/>` + T(74, y + 17, l, "mdl-lbl b", "end") + T(86 + W(v), y + 17, money(v), "mdl-lbl", "start");
      return { svg: row(12, p, "original", "sage") + row(50, s.sale, `× ${num(1 - d / 100)}`, "gold") + row(88, s.final, `× ${num(1 + t / 100)}`, "teal"), title: `${money(p)} becomes ${money(s.sale)}, then ${money(s.final)}`,
        text: `${money(p)} × ${num(1 - d / 100)} = <b>${money(s.sale)}</b> sale price. ${money(s.sale)} × ${num(1 + t / 100)} = <b>${money(s.final)}</b> to pay.<br>🔍 Combining the percents in one step (−${d}% + ${t}%) would give ${money(s.wrong)}, which ${Math.abs(s.wrong - s.final) < 0.005 ? "only matches because one of them is 0" : "is wrong: the two percents are of different amounts"}.` };
    } });
}
/* ---------------- 7. Pythagorean theorem ---------------- */
function pythag(el) {
  model(el, {
    intro: "Each square is built on one side of the right triangle. Compare the two smaller areas with the largest one.",
    controls: slider("a", "Leg a", 2, 8, 1, 3) + slider("b", "Leg b", 2, 8, 1, 4), view: [340, 300],
    draw: ({ a, b }) => {
      const c2 = a * a + b * b, c = Math.sqrt(c2), u = Math.min(312 / (2 * a + b), 276 / (a + 2 * b)), x0 = 14 + a * u, y0 = 288 - b * u; // right angle at (x0, y0)
      const A = [x0, y0 - a * u], B = [x0 + b * u, y0], sq = (pts, cl) => `<polygon points="${pts.map(p => p.map(r2).join(",")).join(" ")}" style="fill:var(--${cl});fill-opacity:.4;stroke:var(--ink-soft)"/>`;
      const g = sq([[x0, y0], [x0, y0 - a * u], [x0 - a * u, y0 - a * u], [x0 - a * u, y0]], "teal") + sq([[x0, y0], [x0 + b * u, y0], [x0 + b * u, y0 + b * u], [x0, y0 + b * u]], "gold")
        + sq([A, B, [B[0] + a * u, B[1] - b * u], [A[0] + a * u, A[1] - b * u]], "coral") + `<polygon points="${x0},${y0} ${A} ${B}" style="fill:var(--card);stroke:var(--ink);stroke-width:2.5"/><path d="M${x0} ${y0 - 9}h9v9" class="mdl-axis"/>`
        + T(x0 - a * u / 2, y0 - a * u / 2 + 4, a * a, "mdl-lbl b") + T(x0 + b * u / 2, y0 + b * u / 2 + 4, b * b, "mdl-lbl b") + T((A[0] + B[0] + a * u) / 2, (A[1] + B[1] - b * u) / 2 + 4, c2, "mdl-lbl b");
      return { svg: g, title: `Right triangle with legs ${a} and ${b} and squares on each side`, text: `${a}² + ${b}² = ${a * a} + ${b * b} = <b>${c2}</b>, so the hypotenuse is √${c2} ${Number.isInteger(c) ? "=" : "≈"} <b>${num(c)}</b>.<br>🔍 Add the squares, then take the square root. Adding the legs (${a} + ${b} = ${a + b}) is too long: the slanted side is always shorter than going around.` };
    } });
}
/* ---------------- 8. markup and margin ---------------- */
function markup(el) {
  model(el, {
    intro: "Same sale, same profit, two different percents. Markup compares profit with the <b>cost</b>; margin compares it with the <b>selling price</b>.",
    controls: slider("c", "Cost ($)", 10, 90, 5, 40) + slider("p", "Profit ($)", 5, 60, 5, 10), view: [380, 100],
    draw: ({ c, p }) => {
      const s = c + p, m = markupMargin(c, s), W = v => v / 150 * 300;
      return { svg: `<rect x="60" y="14" width="${W(c)}" height="26" style="fill:var(--sage);fill-opacity:.7"/><rect x="${60 + W(c)}" y="14" width="${W(p)}" height="26" style="fill:var(--coral);fill-opacity:.75"/><rect x="60" y="54" width="${W(s)}" height="26" style="fill:var(--gold);fill-opacity:.6"/>` + T(54, 31, "cost", "mdl-lbl b", "end") + T(54, 71, "price", "mdl-lbl b", "end") + T(60 + W(c) / 2, 31, money(c), "mdl-lbl b") + T(60 + W(c) + W(p) / 2, 31, "+" + money(p).slice(1), "mdl-lbl b") + T(60 + W(s) / 2, 71, money(s), "mdl-lbl b"),
        title: `Cost ${money(c)} plus profit ${money(p)} gives selling price ${money(s)}`, text: `Markup = ${money(p)} ÷ ${money(c)} = <b>${num(m.markup)}%</b> of cost. Margin = ${money(p)} ÷ ${money(s)} = <b>${num(m.margin)}%</b> of the selling price.<br>🔍 Margin is always the smaller percent when there is a profit, because it divides by the bigger number.` };
    } });
}
/* ---------------- 9. surface area with or without a lid ---------------- */
function solid(el) {
  model(el, {
    intro: "Unfold the box and add up the faces. Take the lid off and exactly one face disappears.",
    controls: slider("l", "Length", 2, 8, 1, 6, " cm") + slider("w", "Width", 2, 6, 1, 4, " cm") + slider("h", "Height", 1, 6, 1, 3, " cm") + `<label class="mdl-check"><input data-i="lid" type="checkbox"> The box has a lid</label>`, view: [380, 230],
    draw: ({ l, w, h, lid }) => {
      const u = Math.min(350 / (l + 2 * h + (l + 1)), 210 / (w + 2 * h)), x0 = 12 + h * u, y0 = 10 + h * u;
      const f = (x, y, a, b, t, c) => `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(a * u)}" height="${r2(b * u)}" style="fill:var(--${c});fill-opacity:.5;stroke:var(--ink-soft)"/>` + T(x + a * u / 2, y + b * u / 2 + 4, a * b, "mdl-lbl b");
      const g = f(x0, y0, l, w, "", "teal") + f(x0, y0 - h * u, l, h, "", "gold") + f(x0, y0 + w * u, l, h, "", "gold") + f(x0 - h * u, y0, h, w, "", "sage") + f(x0 + l * u, y0, h, w, "", "sage") + (lid ? f(x0 + (l + h) * u, y0, l, w, "", "coral") : "");
      const sa = boxArea(l, w, h, lid);
      return { svg: g, title: `Net of a ${l} by ${w} by ${h} box ${lid ? "with" : "without"} a lid`, text: `Bottom ${l * w}${lid ? ` + lid ${l * w}` : ""} + front and back 2 × ${l * h} + two ends 2 × ${w * h} = <b>${sa} cm²</b>. Volume = ${l} × ${w} × ${h} = <b>${l * w * h} cm³</b>.<br>🔍 "Open-top" means five faces, not six. The closed box would be ${boxArea(l, w, h, true)} cm², so subtract one ${l} × ${w} face.` };
    } });
}
/* ---------------- 10. working backwards ---------------- */
function backwards(el) {
  model(el, {
    intro: "A number goes through the machine: multiply, then add. To find the start, undo the <b>last</b> step first.",
    controls: slider("k", "Multiply by", 2, 6, 1, 2) + slider("b", "Then add", 1, 12, 1, 5) + slider("s", "Hidden start", 1, 12, 1, 9, "", true), view: [380, 130],
    draw: ({ k, b, s }) => {
      const box = (x, y, t, c) => `<rect x="${x}" y="${y}" width="66" height="32" rx="9" style="fill:var(--${c});fill-opacity:.45;stroke:var(--ink-soft)"/>` + T(x + 33, y + 21, t, "mdl-lbl b"), xs = [10, 157, 304], mid = s * k, end = mid + b;
      const g = box(xs[0], 12, s, "teal") + box(xs[1], 12, mid, "gold") + box(xs[2], 12, end, "coral") + T(116, 22, `× ${k}`, "mdl-lbl b") + T(263, 22, `+ ${b}`, "mdl-lbl b") + T(116, 38, "→") + T(263, 38, "→")
        + box(xs[0], 84, s, "teal") + box(xs[1], 84, mid, "gold") + box(xs[2], 84, end, "coral") + T(116, 94, `÷ ${k}`, "mdl-lbl b") + T(263, 94, `− ${b}`, "mdl-lbl b") + T(116, 110, "←") + T(263, 110, "←");
      return { svg: g, title: `${s} times ${k} plus ${b} is ${end}, and the steps undone`, text: `Forwards: ${s} × ${k} + ${b} = ${end}. Backwards: ${end} − ${b} = ${mid}, then ${mid} ÷ ${k} = <b>${s}</b>. As an equation: ${k}x + ${b} = ${end}, so x = ${s}.<br>🔍 Undoing in the wrong order gives ${end} ÷ ${k} − ${b} = ${num(end / k - b)}, which fails the check.` };
    } });
}
/* ---------------- inverse proportion: the same job shared by more or fewer people ---------------- */
function inverse(el) {
  model(el, {
    intro: "Each square is one hour of work for one person. Change the size of the crew: the <b>number of squares never changes</b>, only how they are shared.",
    controls: slider("p", "Usual crew", 2, 6, 1, 4, " people") + slider("t", "Usual time", 2, 8, 1, 6, " h") + slider("n", "Crew today", 1, 8, 1, 3, " people"), view: [380, 210],
    draw: ({ p, t, n }) => {
      const { work, time, direct } = crew(p, t, n), u = Math.min(300 / Math.max(t, time), 20), hrs = v => num(v) + (r2(v) === 1 ? " hour" : " hours"), about = Number.isInteger(r2(time)) || r2(time) === time ? "=" : "≈";
      const block = (y, rows, len, c, rh) => { let g = ""; for (let i = 0; i < rows; i++) for (let k = 0; k < len; k++) { const w = Math.min(1, len - k); if (w > 1e-9) g += `<rect x="${r2(60 + k * u)}" y="${r2(y + i * rh)}" width="${r2(w * u)}" height="${rh}" style="fill:var(--${c});fill-opacity:.5;stroke:var(--ink-soft);stroke-width:.7"/>`; } return g; };
      const g = T(52, 14 + p * 6.5, p + " ppl", "mdl-lbl b", "end") + block(10, p, t, "gold", 13) + T(66 + t * u, 14 + p * 6.5, num(t) + " h", "mdl-lbl b", "start")
        + T(52, 104 + n * 6, n + " ppl", "mdl-lbl b", "end") + block(100, n, time, "teal", 12) + T(66 + time * u, 104 + n * 6, num(time) + " h", "mdl-lbl b", "start");
      return { svg: g, title: `${p} people for ${t} hours and ${n} people for ${num(time)} hours, both ${work} person-hours`, text: `The job is ${p} × ${t} = <b>${work} person-hours</b>. With ${n} ${n === 1 ? "person" : "people"}: ${work} ÷ ${n} ${about} <b>${hrs(time)}</b>.<br>🔍 ` + (n === p ? "Same crew, same time. Move the last slider." : `Scaling both the same way would give ${hrs(direct)}. That can't be right: ${n > p ? "more people should finish sooner" : "fewer people should take longer"}.`) };
    } });
}
/* ---------------- cylinder: unrolled into a rectangle and two circles ---------------- */
function cylinder(el) {
  model(el, {
    intro: "Unroll the can. The side becomes a rectangle, and its length is the <b>distance around the circle</b>.",
    controls: slider("r", "Radius", 1, 6, 1, 3, " cm") + slider("h", "Height", 2, 12, 1, 10, " cm"), view: [380, 240],
    draw: ({ r, h }) => {
      const { base, side, volume, area } = can(r, h), len = 2 * 3.14 * r, u = Math.min(340 / len, 196 / (h + 4 * r)), w = len * u, H = h * u, R = r * u, x0 = 190 - w / 2, y0 = 8 + 2 * R;
      const circ = cy => `<circle cx="190" cy="${r2(cy)}" r="${r2(R)}" style="fill:var(--gold);fill-opacity:.5;stroke:var(--ink-soft)"/>`;
      const g = `<rect x="${r2(x0)}" y="${r2(y0)}" width="${r2(w)}" height="${r2(H)}" style="fill:var(--teal);fill-opacity:.4;stroke:var(--ink-soft)"/>` + circ(y0 - R) + circ(y0 + H + R) + T(190, y0 + H / 2 + 4, `${num(len)} cm × ${h} cm`, "mdl-lbl b") + T(190, 234, `radius ${r} cm, height ${h} cm`);
      return { svg: g, title: `Net of a cylinder with radius ${r} cm and height ${h} cm`, text: `Using π ≈ 3.14. Side: ${num(len)} × ${h} = ${num(side)} cm². Two circles: 2 × ${num(base)} = ${num(2 * base)} cm². Surface area: <b>${num(area)} cm²</b>. Volume: ${num(base)} × ${h} = <b>${num(volume)} cm³</b>.<br>🔍 Mixing up diameter and radius would give a volume of ${num(can(2 * r, h).volume)} cm³, 4 times too big.` };
    } });
}
/* ---------------- 11. sort assessment examples ---------------- */
const SORT = [
  ["An exit ticket shows half the class mixes up area and perimeter, so the teacher plans a mini-lesson for tomorrow.", 0, "The teacher uses evidence to decide the next teaching step."],
  ["A student checks their solution against success criteria and picks one thing to improve.", 1, "The student is monitoring their own learning."],
  ["A unit test at the end of the fractions unit is used for the report card grade.", 2, "It judges what was achieved at a point in time."],
  ["Before starting integers, the teacher asks what students already know about temperatures below zero.", 0, "Diagnostic evidence gathered before teaching is part of assessment for learning."],
  ["Partners give each other feedback using a checklist the class made together, then revise their work.", 1, "Peer assessment builds the skills of monitoring and adjusting."],
  ["A culminating task in June is evaluated with an achievement chart rubric.", 2, "The task is evaluated and reported."],
  ["While students solve a problem, the teacher listens and asks one group to try a diagram.", 0, "Observation and feedback happen during learning, in time to act on."],
  ["A student sets a goal in a math journal: “label every unit this week.”", 1, "Setting goals and reflecting is assessment as learning."]
];
const SORT_LABEL = ["FOR learning", "AS learning", "OF learning"];
function sort(el) {
  let i = 0, got = 0, pick = null;
  const draw = focus => {
    if (i >= SORT.length) { el.innerHTML = `<div class="mdl-readout" tabindex="-1"><b>${got} of ${SORT.length} sorted correctly.</b> 🔍 Ask who uses the evidence and why: the teacher to plan (for), the student to improve (as), or anyone to judge and report (of).</div><button class="btn soft" data-again style="margin-top:8px">↻ Sort again</button>`; el.querySelector("[data-again]").onclick = () => { i = got = 0; pick = null; draw(true); }; if (focus) el.querySelector("[tabindex]").focus({ preventScroll: true }); return; }
    const [t, a, why] = SORT[i];
    el.innerHTML = `<p class="note">Example ${i + 1} of ${SORT.length}. Which kind of assessment is this?</p><p style="font-weight:600">${t}</p><div class="srt-row">${SORT_LABEL.map((l, k) => `<button class="lenbtn" data-k="${k}" ${pick === null ? "" : "disabled"} style="${pick !== null && k === a ? "border-color:var(--sage);background:var(--sage-tint)" : ""}">${pick !== null && k === a ? "✔ " : pick === k ? "✘ " : ""}${l}</button>`).join("")}</div>
      ${pick === null ? "" : `<div class="mdl-readout" style="margin-top:10px" role="status"><b>${pick === a ? "Yes." : `It is ${SORT_LABEL[a]}.`}</b> ${why}</div><button class="btn primary" data-next style="margin-top:8px;padding:8px 16px">Next →</button>`}`;
    el.querySelectorAll("[data-k]").forEach(b => { b.onclick = () => { pick = +b.dataset.k; if (pick === a) got++; draw(true); }; });
    const n = el.querySelector("[data-next]"); if (n) n.onclick = () => { i++; pick = null; draw(true); };
    if (focus) (n || el.querySelector("[data-k]")).focus({ preventScroll: true });
  };
  draw(false);
}
export const MODELS = { numline, fracadd, line, centre: centreModel, chance, discount, pythag, markup, solid, backwards, sort, inverse, cylinder };

/* ---------------- concept maps (same look as the unit courses) ---------------- */
// map: { n: [[id, "label\nsecond line", column 0–2, row, lessonId]], e: [[from, to, label]] }
function conceptMap(el, map) {
  if (!map) return;
  const W = 112, H = 46, pos = {}, rows = Math.max(...map.n.map(n => n[3])) + 1, mk = "cm-ah-" + (++uid);
  map.n.forEach(([id, , c, r]) => { pos[id] = [8 + c * 168 + W / 2, 14 + r * 86 + H / 2]; });
  const edge = ([a, b, lbl]) => {
    const [x1, y1] = pos[a], [x2, y2] = pos[b], dx = x2 - x1, dy = y2 - y1;
    const t = Math.min(Math.abs(dx) > 1 ? (W / 2 + 4) / Math.abs(dx) : 1, Math.abs(dy) > 1 ? (H / 2 + 4) / Math.abs(dy) : 1);
    const sx = x1 + dx * t, sy = y1 + dy * t, ex = x2 - dx * t, ey = y2 - dy * t;
    return `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" class="cm-edge" marker-end="url(#${mk})"/>` + (lbl ? `<text x="${(sx + ex) / 2}" y="${(sy + ey) / 2 - 4}" text-anchor="middle" class="cm-elbl">${lbl}</text>` : "");
  };
  const node = ([id, label, , , lesson]) => {
    const [x, y] = pos[id], ls = label.split("\n");
    return `<g class="cm-node" tabindex="0" role="button" data-cm-lesson="${lesson}" aria-label="${ls.join(" ")}: open lesson"><rect x="${x - W / 2}" y="${y - H / 2}" width="${W}" height="${H}" rx="10"/>${ls.map((t, i) => `<text x="${x}" y="${y + (i - (ls.length - 1) / 2) * 15 + 4}" text-anchor="middle" class="${i ? "cm-sub" : "cm-main"}">${t}</text>`).join("")}</g>`;
  };
  el.innerHTML = `<svg viewBox="0 0 464 ${rows * 86 + 14}" role="group" aria-label="Concept map: select a box to open its lesson" class="cm-svg"><defs><marker id="${mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="cm-ah"/></marker></defs>${map.e.map(edge).join("")}${map.n.map(node).join("")}</svg>
    <p class="note">🗺 How the ideas in this strand connect. Select any box to jump to its lesson.</p>`;
  el.querySelectorAll("[data-cm-lesson]").forEach(g => {
    const open = () => el.dispatchEvent(new CustomEvent("lm-open-lesson", { bubbles: true, detail: g.dataset.cmLesson }));
    g.addEventListener("click", open);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
}

export function mountAll(root, maps) {
  root.querySelectorAll("[data-model]").forEach(el => { const f = MODELS[el.dataset.model]; if (!el.dataset.mounted && f) { el.dataset.mounted = "1"; f(el); addPlay(el); } });
  root.querySelectorAll("[data-cmap]").forEach(el => { if (!el.dataset.mounted) { el.dataset.mounted = "1"; conceptMap(el, maps[el.dataset.cmap]); } });
}
