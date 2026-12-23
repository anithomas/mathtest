/* Calculus interactive models (limits, tangents, the number e, motion, optimization, dot products, lines and planes) and concept maps. Self-contained SVG + DOM; the course
   page loads this with a dynamic import and calls mountAll(root) after rendering the Study Hub. */
import { addPlay } from "../motion.js";
const fmt = (v, d = 2) => { const r = (Math.round(v * 10 ** d) / 10 ** d).toFixed(d); return (Number(r) === 0 ? (0).toFixed(d) : r).replace("-", "−"); };

/* ---------------- Tangent explorer: the slope of f is the height of f′ ---------------- */
export const CURVES = {
  sq: { l: "f(x) = x²", f: x => x * x, d: x => 2 * x, dl: "f′(x) = 2x", y: [-5, 9] },
  cu: { l: "f(x) = x³ − 3x", f: x => x ** 3 - 3 * x, d: x => 3 * x * x - 3, dl: "f′(x) = 3x² − 3", y: [-6, 8] },
  sin: { l: "f(x) = sin x", f: Math.sin, d: Math.cos, dl: "f′(x) = cos x", y: [-2, 2] },
  exp: { l: "f(x) = eˣ", f: Math.exp, d: Math.exp, dl: "f′(x) = eˣ", y: [-2, 10] }
};
let uid = 0;
function tangentModel(el){
  const n = ++uid;
  el.innerHTML = `
    <p>Move the point. The top graph shows the curve and its tangent. The bottom graph plots the <b>slope</b> of that tangent as a height, and that traces out f′.</p>
    <div class="mdl-controls two">
      <label>Function<select data-c>${Object.entries(CURVES).map(([k, c]) => `<option value="${k}">${c.l}</option>`).join("")}</select></label>
      <label>x = <output data-xo>1.0</output><input data-x type="range" aria-label="x-value" min="-3" max="3" step="0.1" value="1"></label>
    </div>
    <svg viewBox="0 0 380 360" role="img" aria-label="Curve with tangent line above, derivative below" class="mdl-svg" data-s></svg>
    <div class="mdl-readout" data-r aria-live="polite"></div>`;
  const q = s => el.querySelector(s), W = 380, L = 34, R = 366;
  const X = x => L + (x + 3) / 6 * (R - L);
  function panel(top, fn, [lo, hi], cls, id){
    const H = 150, Y = y => top + (hi - y) / (hi - lo) * H;
    let d = "";
    for (let i = 0; i <= 180; i++){ const x = -3 + i / 30; d += (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(Math.max(-99, Math.min(99, fn(x)))).toFixed(1); }
    const ticks = [-3, -2, -1, 1, 2, 3].map(v => `<line x1="${X(v)}" y1="${top}" x2="${X(v)}" y2="${top + H}" class="mdl-grid"/><text x="${X(v)}" y="${Y(0) + 13}" text-anchor="middle" class="mdl-lbl">${String(v).replace("-", "−")}</text>`).join("");
    return { Y, svg: `<clipPath id="${id}"><rect x="${L}" y="${top}" width="${R - L}" height="${H}"/></clipPath>${ticks}<path d="M${L} ${Y(0)}H${R}M${X(0)} ${top}V${top + H}" class="mdl-axis"/><g clip-path="url(#${id})"><path d="${d}" class="mdl-curve ${cls}"/></g>` };
  }
  function draw(){
    const c = CURVES[q("[data-c]").value], x = +q("[data-x]").value, y = c.f(x), m = c.d(x);
    q("[data-xo]").textContent = fmt(x, 1);
    const a = panel(14, c.f, c.y, "main", `tg-a${n}`), b = panel(196, c.d, c.y, "cool", `tg-b${n}`);
    q("[data-s]").innerHTML = `${a.svg}<g clip-path="url(#tg-a${n})"><line x1="${X(x - 6)}" y1="${a.Y(y - 6 * m)}" x2="${X(x + 6)}" y2="${a.Y(y + 6 * m)}" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(x)}" cy="${a.Y(y)}" r="5" class="mdl-dot now"/></g>
      ${b.svg}<g clip-path="url(#tg-b${n})"><line x1="${X(x)}" y1="${b.Y(0)}" x2="${X(x)}" y2="${b.Y(m)}" class="mdl-guide strong"/><circle cx="${X(x)}" cy="${b.Y(m)}" r="5" class="mdl-dot now"/></g>
      <text x="${W - 14}" y="26" text-anchor="end" class="mdl-lbl b">f</text><text x="${W - 14}" y="208" text-anchor="end" class="mdl-lbl b">f′</text>`;
    q("[data-r]").innerHTML = `${c.l}, ${c.dl}<br>At x = ${fmt(x, 1)}: height f(x) = <b>${fmt(y)}</b>, slope f′(x) = <b>${fmt(m)}</b>, so f is ${Math.abs(m) < 0.005 ? "<b>flat</b> here" : m > 0 ? "<b>rising</b>" : "<b>falling</b>"}.<br>🔍 Where the top curve has a flat tangent, the bottom curve crosses the axis.`;
  }
  q("[data-c]").addEventListener("change", draw); q("[data-x]").addEventListener("input", draw);
  draw();
}

/* ---------------- Box optimizer: cut corners from a 20 cm square ---------------- */
export const boxV = x => x * (20 - 2 * x) ** 2;
export const boxD = x => (20 - 2 * x) * (20 - 6 * x);
function boxModel(el){
  el.innerHTML = `
    <p>Cut a square of side x from each corner of a 20 cm by 20 cm sheet and fold up the sides: V(x) = x(20 − 2x)². Find the cut that gives the largest volume.</p>
    <div class="mdl-controls"><label>Cut size x = <output data-xo></output> cm<input data-x type="range" aria-label="Cut size x in centimetres" min="0.5" max="9.5" step="0.1" value="1.5"></label></div>
    <svg viewBox="0 0 380 210" role="img" aria-label="Sheet with cut corners, and the graph of volume against cut size" class="mdl-svg" data-s></svg>
    <div class="mdl-readout" data-r aria-live="polite"></div>`;
  const q = s => el.querySelector(s), X = x => 170 + x / 10 * 195, Y = v => 180 - v / 640 * 165;
  function draw(){
    const x = +q("[data-x]").value, v = boxV(x), m = boxD(x), k = 6.5, S = 20 * k, c = x * k, x0 = 12, y0 = 36;
    q("[data-xo]").textContent = fmt(x, 1);
    let d = ""; for (let i = 0; i <= 100; i++) d += (i ? "L" : "M") + X(i / 10).toFixed(1) + " " + Y(boxV(i / 10)).toFixed(1);
    const corner = (a, b) => `<rect x="${a}" y="${b}" width="${c}" height="${c}" fill="var(--coral)" fill-opacity=".35" stroke="var(--coral)"/>`;
    const dx = 1.6;
    q("[data-s]").innerHTML = `<rect x="${x0}" y="${y0}" width="${S}" height="${S}" fill="var(--teal-tint)" stroke="var(--teal)"/>
      ${corner(x0, y0)}${corner(x0 + S - c, y0)}${corner(x0, y0 + S - c)}${corner(x0 + S - c, y0 + S - c)}
      <rect x="${x0 + c}" y="${y0 + c}" width="${S - 2 * c}" height="${S - 2 * c}" fill="none" stroke="var(--teal)" stroke-dasharray="4 3"/>
      <text x="${x0}" y="${y0 + S + 16}" class="mdl-lbl">base ${fmt(20 - 2 * x, 1)} cm, height ${fmt(x, 1)} cm</text>
      <path d="M170 10V180H368" class="mdl-axis"/>${[2, 4, 6, 8, 10].map(t => `<text x="${X(t)}" y="195" text-anchor="middle" class="mdl-lbl">${t}</text>`).join("")}
      <text x="368" y="207" text-anchor="end" class="mdl-lbl">x (cm)</text><text x="176" y="16" class="mdl-lbl b">V (cm³)</text>
      <path d="${d}" class="mdl-curve main"/><line x1="${X(x - dx)}" y1="${Y(v - dx * m)}" x2="${X(x + dx)}" y2="${Y(v + dx * m)}" stroke="var(--ink)" stroke-width="2"/>
      <circle cx="${X(x)}" cy="${Y(v)}" r="5" class="mdl-dot now"/>`;
    const near = Math.abs(x - 10 / 3) < 0.06;
    q("[data-r]").innerHTML = `V = <b>${fmt(v, 1)} cm³</b>, slope V′(x) = <b>${fmt(m, 1)}</b>. ${near ? "The tangent is almost flat: you are at the maximum. Calculus gives x = 10/3 ≈ 3.33 cm exactly." : m > 0 ? "The slope is positive, so a larger cut gives more volume." : "The slope is negative, so the cut is already too big."}<br>🔍 V′(x) = (20 − 2x)(20 − 6x). The other zero, x = 10, is the end of the domain: no base is left.`;
  }
  q("[data-x]").addEventListener("input", draw);
  draw();
}
/* ---------------- Limit explorer: walk toward a hole, a jump or an asymptote ---------------- */
export const LIMITS = {
  hole: { l: "Hole: f(x) = (x² − 4)/(x − 2)", a: 2, f: x => (x * x - 4) / (x - 2), at: null, x: [-1, 5], y: [-1, 8], v: "Both sides approach 4, so the limit is <b>4</b>, even though f(2) is not defined." },
  dot: { l: "Moved point: f(x) = x + 1, but f(2) = 6", a: 2, f: x => x + 1, at: 6, x: [-1, 5], y: [-1, 8], v: "Both sides approach 3, so the limit is <b>3</b>. The value f(2) = 6 does not matter." },
  jump: { l: "Jump: x + 1 before 2, x + 3 from 2 on", a: 2, f: x => x < 2 ? x + 1 : x + 3, at: 5, x: [-1, 5], y: [-1, 8], v: "The left side approaches 3 and the right side approaches 5. They disagree, so the limit <b>does not exist</b>." },
  asym: { l: "Asymptote: f(x) = 1/(x − 2)²", a: 2, f: x => 1 / (x - 2) ** 2, at: null, x: [-1, 5], y: [-1, 8], v: "Both sides grow without bound, so there is <b>no finite limit</b>. We write lim f(x) = ∞ to describe how it fails." }
};
function limitModel(el){
  const n = ++uid;
  el.innerHTML = `
    <p>Bring both points closer to x = 2 and watch the two heights. The limit asks where the heights are heading, not what happens at 2.</p>
    <div class="mdl-controls two">
      <label>Graph<select data-c>${Object.entries(LIMITS).map(([k, c]) => `<option value="${k}">${c.l}</option>`).join("")}</select></label>
      <label>Distance from 2: <output data-xo></output><input data-x type="range" aria-label="Distance from 2" min="0" max="5" step="1" value="0"></label>
    </div>
    <svg viewBox="0 0 380 230" role="img" aria-label="Graph with one point on each side of x = 2" class="mdl-svg" data-s></svg>
    <div class="mdl-readout" data-r aria-live="polite"></div>`;
  const q = s => el.querySelector(s), STEP = [1, 0.5, 0.2, 0.1, 0.01, 0.001];
  function draw(){
    const c = LIMITS[q("[data-c]").value], h = STEP[+q("[data-x]").value], [x0, x1] = c.x, [y0, y1] = c.y;
    const X = x => 30 + (x - x0) / (x1 - x0) * 336, Y = y => 12 + (y1 - y) / (y1 - y0) * 200;
    const seg = (a, b) => { let d = ""; for (let i = 0; i <= 120; i++){ const x = a + (b - a) * i / 120; d += (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(Math.min(60, c.f(x))).toFixed(1); } return d; };
    const L = c.f(c.a - h), R = c.f(c.a + h), dp = h < 0.1 ? 3 : 2, lo = c.f(c.a - 1e-6), hi = c.f(c.a + 1e-6);
    const open = y => y < 60 ? `<circle cx="${X(c.a)}" cy="${Y(y)}" r="5" fill="var(--card)" stroke="var(--teal)" stroke-width="2"/>` : "";
    q("[data-xo]").textContent = h;
    q("[data-x]").setAttribute("aria-valuetext", `${h} from x = 2`);
    q("[data-s]").innerHTML = `<clipPath id="lm-${n}"><rect x="30" y="12" width="336" height="200"/></clipPath>
      ${[0, 1, 2, 3, 4].map(v => `<line x1="${X(v)}" y1="12" x2="${X(v)}" y2="212" class="mdl-grid"/><text x="${X(v)}" y="${Y(0) + 14}" text-anchor="middle" class="mdl-lbl">${v}</text>`).join("")}
      ${[2, 4, 6].map(v => `<line x1="30" y1="${Y(v)}" x2="366" y2="${Y(v)}" class="mdl-grid"/><text x="${X(0) - 6}" y="${Y(v) + 4}" text-anchor="end" class="mdl-lbl">${v}</text>`).join("")}
      <path d="M30 ${Y(0)}H366M${X(0)} 12V212" class="mdl-axis"/>
      <g clip-path="url(#lm-${n})"><path d="${seg(x0, c.a - 1e-4)}" class="mdl-curve main"/><path d="${seg(c.a + 1e-4, x1)}" class="mdl-curve main"/>
      ${open(lo)}${Math.abs(hi - lo) > .01 ? open(hi) : ""}${c.at === null ? "" : `<circle cx="${X(c.a)}" cy="${Y(c.at)}" r="5" fill="var(--teal)"/>`}
      <circle cx="${X(c.a - h)}" cy="${Y(L)}" r="5" class="mdl-dot now"/><circle cx="${X(c.a + h)}" cy="${Y(R)}" r="5" class="mdl-dot now"/></g>`;
    const show = v => Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en-CA") : fmt(v, dp);
    q("[data-r]").innerHTML = `From the left: f(${fmt(c.a - h, 3)}) = <b>${show(L)}</b>. From the right: f(${fmt(c.a + h, 3)}) = <b>${show(R)}</b>.<br>${h <= 0.01 ? c.v : "Move closer to see what each side is approaching."}`;
  }
  q("[data-c]").addEventListener("change", draw); q("[data-x]").addEventListener("input", draw);
  draw();
}

/* ---------------- Base explorer: why e is special ---------------- */
function baseModel(el){
  const n = ++uid;
  el.innerHTML = `
    <p>Every curve y = bˣ passes through (0, 1). Change the base until the slope there is exactly 1.</p>
    <div class="mdl-controls"><label>Base b = <output data-xo></output><input data-x type="range" aria-label="Base b" min="1.2" max="4" step="0.01" value="2"></label></div>
    <svg viewBox="0 0 380 230" role="img" aria-label="Graph of y = b to the x, its tangent at (0, 1), and its derivative" class="mdl-svg" data-s></svg>
    <div class="mdl-readout" data-r aria-live="polite"></div>`;
  const q = s => el.querySelector(s), X = x => 24 + (x + 2.5) / 5 * 340, Y = y => 212 - (y + 0.5) / 7 * 200;
  const path = f => { let d = ""; for (let i = 0; i <= 100; i++){ const x = -2.5 + i / 20; d += (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(f(x)).toFixed(1); } return d; };
  function draw(){
    const b = +q("[data-x]").value, m = Math.log(b);
    q("[data-xo]").textContent = b.toFixed(2);
    q("[data-s]").innerHTML = `<clipPath id="bs-${n}"><rect x="24" y="8" width="340" height="204"/></clipPath>
      ${[-2, -1, 1, 2].map(v => `<line x1="${X(v)}" y1="8" x2="${X(v)}" y2="212" class="mdl-grid"/><text x="${X(v)}" y="${Y(0) + 13}" text-anchor="middle" class="mdl-lbl">${String(v).replace("-", "−")}</text>`).join("")}
      <path d="M24 ${Y(0)}H364M${X(0)} 8V212" class="mdl-axis"/>
      <g clip-path="url(#bs-${n})"><path d="${path(x => b ** x)}" class="mdl-curve main"/><path d="${path(x => m * b ** x)}" class="mdl-curve cool" stroke-dasharray="6 4"/>
      <line x1="${X(-2.5)}" y1="${Y(1 - 2.5 * m)}" x2="${X(2.5)}" y2="${Y(1 + 2.5 * m)}" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(0)}" cy="${Y(1)}" r="5" class="mdl-dot now"/></g>
      <text x="30" y="22" class="mdl-lbl b">solid: y = bˣ</text><text x="30" y="38" class="mdl-lbl b">dashed: its derivative</text>`;
    q("[data-r]").innerHTML = `Slope at (0, 1): ln ${b.toFixed(2)} = <b>${fmt(m, 3)}</b>. So (bˣ)′ = ${fmt(m, 3)} × bˣ.<br>${Math.abs(b - Math.E) < 0.006 ? "The two curves now lie on top of each other, because this base is almost exactly <b>e ≈ 2.718</b>. For b = e the slope is exactly 1, so eˣ is its own derivative." : m < 1 ? "The derivative is below the curve. Try a larger base." : "The derivative is above the curve. Try a smaller base."}`;
  }
  q("[data-x]").addEventListener("input", draw);
  draw();
}

/* ---------------- Motion explorer: position, velocity, acceleration ---------------- */
export const MOTION = { s: t => t ** 3 - 6 * t * t + 9 * t, v: t => 3 * t * t - 12 * t + 9, a: t => 6 * t - 12 };
export function motionState(t){
  const v = Math.round(MOTION.v(t) * 1e6) / 1e6, a = Math.round(MOTION.a(t) * 1e6) / 1e6;
  if (v === 0) return "at rest for an instant";
  const dir = v > 0 ? "moving forward" : "moving backward";
  return a === 0 ? dir + ", with acceleration 0" : dir + (v * a > 0 ? " and speeding up" : " and slowing down");
}
function motionModel(el){
  el.innerHTML = `
    <p>A cart moves along a track with s(t) = t³ − 6t² + 9t metres. Move time forward and compare the signs of v and a.</p>
    <div class="mdl-controls"><label>Time t = <output data-xo></output> s<input data-x type="range" aria-label="Time t in seconds" min="0" max="4.5" step="0.1" value="0.5"></label></div>
    <svg viewBox="0 0 380 270" role="img" aria-label="Cart on a track above graphs of position and velocity against time" class="mdl-svg" data-s></svg>
    <div class="mdl-readout" data-r aria-live="polite"></div>`;
  const q = s => el.querySelector(s), X = t => 34 + t / 4.5 * 330, P = s => 34 + s / 11 * 320;
  const pane = (top, H, f, lo, hi) => { const Y = y => top + (hi - y) / (hi - lo) * H; let d = ""; for (let i = 0; i <= 90; i++) d += (i ? "L" : "M") + X(i / 20).toFixed(1) + " " + Y(f(i / 20)).toFixed(1); return { Y, d }; };
  const A = pane(74, 78, MOTION.s, 0, 11), B = pane(172, 86, MOTION.v, -4, 12);
  function draw(){
    const t = +q("[data-x]").value, s = MOTION.s(t), v = MOTION.v(t), a = MOTION.a(t), cx = P(s), len = Math.max(-60, Math.min(60, v * 7));
    q("[data-xo]").textContent = t.toFixed(1);
    q("[data-s]").innerHTML = `<path d="M34 46H362" class="mdl-axis"/>${[0, 2, 4, 6, 8, 10].map(k => `<text x="${P(k)}" y="60" text-anchor="middle" class="mdl-lbl">${k}</text>`).join("")}
      <rect x="${cx - 9}" y="32" width="18" height="12" rx="3" fill="var(--teal)"/>${Math.abs(len) > 3 ? `<path d="M${cx} 22H${cx + len}M${cx + len - Math.sign(len) * 6} 17L${cx + len} 22L${cx + len - Math.sign(len) * 6} 27" fill="none" stroke="var(--coral)" stroke-width="2.5"/>` : ""}
      <path d="M34 ${A.Y(0)}H366M34 74V152" class="mdl-axis"/><path d="${A.d}" class="mdl-curve main"/><circle cx="${X(t)}" cy="${A.Y(s)}" r="5" class="mdl-dot now"/><text x="40" y="84" class="mdl-lbl b">s (m)</text>
      <path d="M34 ${B.Y(0)}H366M34 172V258" class="mdl-axis"/><path d="${B.d}" class="mdl-curve cool"/><circle cx="${X(t)}" cy="${B.Y(v)}" r="5" class="mdl-dot now"/><text x="56" y="182" class="mdl-lbl b">v (m/s)</text>
      ${[1, 2, 3, 4].map(k => `<text x="${X(k)}" y="268" text-anchor="middle" class="mdl-lbl">${k}</text>`).join("")}<line x1="${X(t)}" y1="74" x2="${X(t)}" y2="258" class="mdl-guide"/>`;
    q("[data-r]").innerHTML = `s = <b>${fmt(s)} m</b>, v = <b>${fmt(v)} m/s</b>, a = <b>${fmt(a)} m/s²</b>.<br>The cart is <b>${motionState(t)}</b>.<br>🔍 It turns around at t = 1 and t = 3, where v = 0. Same signs of v and a mean speeding up.`;
  }
  q("[data-x]").addEventListener("input", draw);
  draw();
}

/* ---------------- Dot product explorer: angle, dot product and projection ---------------- */
export const dotAt = (len, deg) => 4 * len * Math.cos(deg * Math.PI / 180);
function dotModel(el){
  el.innerHTML = `
    <p>Vector u is fixed with length 4. Turn v and change its length. The shadow of v on the line of u is its projection.</p>
    <div class="mdl-controls two">
      <label>Angle θ = <output data-ao></output>°<input data-a type="range" aria-label="Angle between the vectors in degrees" min="0" max="180" step="5" value="40"></label>
      <label>Length of v = <output data-lo></output><input data-l type="range" aria-label="Length of v" min="1" max="5" step="0.5" value="4"></label>
    </div>
    <svg viewBox="0 0 380 210" role="img" aria-label="Vectors u and v from one point, with the projection of v on u" class="mdl-svg" data-s></svg>
    <div class="mdl-readout" data-r aria-live="polite"></div>`;
  const q = s => el.querySelector(s), K = 32, O = [190, 178];
  const arrow = (x, y, col, w = 3) => { const L = Math.hypot(x, y) || 1, ux = x / L, uy = y / L, ex = O[0] + x, ey = O[1] + y; return `<path d="M${O[0]} ${O[1]}L${ex} ${ey}M${ex - 11 * ux + 6 * uy} ${ey - 11 * uy - 6 * ux}L${ex} ${ey}L${ex - 11 * ux - 6 * uy} ${ey - 11 * uy + 6 * ux}" fill="none" stroke="${col}" stroke-width="${w}"/>`; };
  function draw(){
    const deg = +q("[data-a]").value, len = +q("[data-l]").value, r = deg * Math.PI / 180, vx = len * Math.cos(r) * K, vy = -len * Math.sin(r) * K, d = dotAt(len, deg), pr = len * Math.cos(r);
    q("[data-ao]").textContent = deg; q("[data-lo]").textContent = len;
    q("[data-s]").innerHTML = `<path d="M14 ${O[1]}H366" class="mdl-grid"/><line x1="${O[0] + vx}" y1="${O[1] + vy}" x2="${O[0] + vx}" y2="${O[1]}" class="mdl-guide strong"/>
      <line x1="${O[0]}" y1="${O[1] + 7}" x2="${O[0] + vx}" y2="${O[1] + 7}" stroke="var(--gold)" stroke-width="6"/>
      ${deg ? `<path d="M${O[0] + 26} ${O[1]}A26 26 0 0 0 ${O[0] + 26 * Math.cos(r)} ${O[1] - 26 * Math.sin(r)}" class="mdl-axis" fill="none"/>` : ""}
      ${arrow(4 * K, 0, "var(--teal)")}${arrow(vx, vy, "var(--coral)")}
      <text x="${O[0] + 4 * K + 8}" y="${O[1] + 4}" class="mdl-lbl b">u</text><text x="${O[0] + vx * 1.06}" y="${O[1] + vy * 1.06 - 6}" class="mdl-lbl b" text-anchor="middle">v</text>`;
    q("[data-r]").innerHTML = `u · v = 4 × ${len} × cos ${deg}° = <b>${fmt(d)}</b>. Scalar projection of v on u: <b>${fmt(pr)}</b>.<br>${Math.abs(d) < 1e-9 ? "The dot product is 0, so the vectors are <b>perpendicular</b>." : d > 0 ? "Positive: the vectors point in broadly the <b>same</b> direction (angle under 90°)." : "Negative: the vectors point in broadly <b>opposite</b> directions (angle over 90°)."}`;
  }
  q("[data-a]").addEventListener("input", draw); q("[data-l]").addEventListener("input", draw);
  draw();
}

/* ---------------- Line and plane in space: rotate the view, change the line ---------------- */
export const LINES = {
  one: { l: "r = (0, 0, 3) + t(1, 1, −2)", p: [0, 0, 3], d: [1, 1, -2] },
  par: { l: "r = (0, 0, 3) + t(1, −1, 0)", p: [0, 0, 3], d: [1, -1, 0] },
  in: { l: "r = (1, 1, 0) + t(1, −1, 0)", p: [1, 1, 0], d: [1, -1, 0] },
  nor: { l: "r = (0, 0, 0) + t(1, 1, 2)", p: [0, 0, 0], d: [1, 1, 2] }
};
export const PLANE = { n: [1, 1, 2], k: 2 };
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function meet(line){
  const nd = dot3(PLANE.n, line.d), np = dot3(PLANE.n, line.p);
  if (nd === 0) return { kind: np === PLANE.k ? "in" : "parallel", nd, np };
  const t = (PLANE.k - np) / nd;
  return { kind: "point", nd, np, t, at: line.p.map((v, i) => v + t * line.d[i]) };
}
function spaceModel(el){
  el.innerHTML = `
    <p>The plane is x + y + 2z = 2. Choose a line, then turn the view to see how the two are related.</p>
    <div class="mdl-controls two">
      <label>Line<select data-c>${Object.entries(LINES).map(([k, c]) => `<option value="${k}">${c.l}</option>`).join("")}</select></label>
      <label>Turn the view: <output data-ao></output>°<input data-a type="range" aria-label="Turn the view in degrees" min="0" max="360" step="5" value="235"></label>
    </div>
    <svg viewBox="0 0 380 270" role="img" aria-label="Plane, line and axes in space" class="mdl-svg" data-s></svg>
    <div class="mdl-readout" data-r aria-live="polite"></div>`;
  const q = s => el.querySelector(s), tilt = 0.42;
  function draw(){
    const line = LINES[q("[data-c]").value], deg = +q("[data-a]").value, r = deg * Math.PI / 180, m = meet(line);
    q("[data-ao]").textContent = deg;
    const P = ([x, y, z]) => { const a = x * Math.cos(r) - y * Math.sin(r), b = x * Math.sin(r) + y * Math.cos(r); return [190 + a * 27, 150 - b * 27 * Math.sin(tilt) - z * 27 * Math.cos(tilt)]; };
    const poly = [[-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]].map(([x, y]) => P([x, y, (2 - x - y) / 2]).map(v => v.toFixed(1)).join(",")).join(" ");
    const at = t => line.p.map((v, i) => v + t * line.d[i]), L = Math.hypot(...line.d), A = P(at(-5.5 / L)), B = P(at(5.5 / L));
    const axis = (v, name) => { const a = P([0, 0, 0]), b = P(v), c = P(v.map(k => k * 1.12)); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="mdl-axis"/><text x="${c[0]}" y="${c[1] + 4}" text-anchor="middle" class="mdl-lbl b">${name}</text>`; };
    const n0 = [1 / 3, 1 / 3, 2 / 3], nA = P(n0), nB = P(n0.map((v, i) => v + PLANE.n[i] * 0.7)), H = m.at && P(m.at);
    q("[data-s]").innerHTML = `${axis([3.6, 0, 0], "x")}${axis([0, 3.6, 0], "y")}${axis([0, 0, 3.6], "z")}
      <polygon points="${poly}" fill="var(--teal)" fill-opacity=".18" stroke="var(--teal)"/>
      <line x1="${nA[0]}" y1="${nA[1]}" x2="${nB[0]}" y2="${nB[1]}" stroke="var(--gold)" stroke-width="3"/><text x="${nB[0] + 8}" y="${nB[1]}" class="mdl-lbl b">n</text>
      <line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="var(--coral)" stroke-width="3"/>${H ? `<circle cx="${H[0]}" cy="${H[1]}" r="5" class="mdl-dot now"/>` : ""}`;
    const num = v => String(Math.round(v * 1000) / 1000).replace("-", "−"), fr = v => Number.isInteger(v) ? num(v) : Number.isInteger(+(v * 3).toFixed(6)) ? num(Math.round(v * 3)) + "/3" : num(v);
    q("[data-r]").innerHTML = `n · m = (1, 1, 2) · (${line.d.map(num).join(", ")}) = <b>${num(m.nd)}</b>.<br>` + (m.kind === "point"
      ? `Not 0, so they meet at one point: t = ${fr(m.t)} gives <b>(${m.at.map(fr).join(", ")})</b>.${line.d.join() === PLANE.n.join() ? " The direction equals the normal, so the line is <b>perpendicular</b> to the plane." : ""}`
      : m.kind === "in" ? "It is 0, and the point (1, 1, 0) is on the plane. So the whole line <b>lies in the plane</b>." : "It is 0, but the point (0, 0, 3) is not on the plane (0 + 0 + 6 ≠ 2). So the line is <b>parallel</b> and never meets it.");
  }
  q("[data-c]").addEventListener("change", draw); q("[data-a]").addEventListener("input", draw);
  draw();
}

const MODELS = { limit: limitModel, tangent: tangentModel, base: baseModel, motion: motionModel, box: boxModel, dot: dotModel, space: spaceModel };

// nodes: [id, label (\n for a second line), column 0–2, row, lessonId]; edges: [from, to, label]
const MAPS = {
  u1: { n: [["lim", "What a\nlimit is", 0, 0, "u1-1"], ["sub", "Limit laws &\nsubstitution", 1, 0, "u1-2"], ["zz", "0/0: factor or\nrationalize", 2, 0, "u1-3"], ["one", "One-sided\nlimits", 0, 1, "u1-4"], ["inf", "Limits and\ninfinity", 1, 1, "u1-5"], ["con", "Continuity", 0, 2, "u1-6"], ["unk", "Finding\nconstants", 1, 2, "u1-7"]],
        e: [["lim", "sub", "calculate"], ["sub", "zz", "if 0/0"], ["lim", "one", "each side"], ["sub", "inf", "large x"], ["one", "con", "must agree"], ["con", "unk", "solve"]] },
  u2: { n: [["roc", "Average to\ninstantaneous", 0, 0, "u2-1"], ["fp", "First\nprinciples", 1, 0, "u2-2"], ["gr", "Graph of f′", 2, 0, "u2-3"], ["pow", "Power & sum\nrules", 1, 1, "u2-4"], ["pr", "Product\nrule", 0, 2, "u2-5"], ["qu", "Quotient\nrule", 1, 2, "u2-6"], ["ch", "Chain\nrule", 2, 2, "u2-7"], ["tan", "Tangent &\nnormal lines", 0, 1, "u2-8"]],
        e: [["roc", "fp", "let h → 0"], ["fp", "gr", "new function"], ["fp", "pow", "shortcut"], ["pow", "tan", "slope"], ["pow", "pr", "times"], ["pow", "qu", "divided"], ["pow", "ch", "inside"]] },
  u3: { n: [["e", "e and eˣ", 0, 0, "u3-1"], ["b", "Derivative\nof bˣ", 1, 0, "u3-2"], ["tr", "Sine and\ncosine", 2, 0, "u3-3"], ["mix", "Combining\nthe rules", 1, 1, "u3-4"], ["mod", "Growth, cooling\n& waves", 0, 2, "u3-5"], ["ext", "Extremes", 2, 2, "u3-6"], ["rep", "Tangents &\nrepeats", 2, 1, "u3-7"]],
        e: [["e", "b", "factor ln b"], ["e", "mix", ""], ["b", "mix", "chain rule"], ["tr", "rep", "cycle"], ["tr", "mix", ""], ["mix", "mod", "rates"], ["mix", "ext", "f′ = 0"]] },
  u4: { n: [["mo", "Motion\ns, v, a", 0, 0, "u4-1"], ["inc", "Increasing &\nlocal extremes", 1, 0, "u4-2"], ["abs", "Absolute\nextremes", 2, 0, "u4-3"], ["cc", "Concavity\nand f″", 0, 1, "u4-4"], ["cs", "Curve\nsketching", 1, 1, "u4-5"], ["op", "Optimization", 2, 1, "u4-6"], ["biz", "Business\n& cost", 2, 2, "u4-7"]],
        e: [["mo", "inc", "sign of f′"], ["inc", "abs", "+ endpoints"], ["mo", "cc", "a = s″"], ["inc", "cs", "direction"], ["cc", "cs", "bending"], ["abs", "op", "in context"], ["op", "biz", "marginal"]] },
  u5: { n: [["vec", "What a\nvector is", 0, 0, "u5-1"], ["add", "Adding\nvectors", 1, 0, "u5-2"], ["com", "Components\n2D and 3D", 2, 0, "u5-3"], ["dot", "Dot product", 1, 1, "u5-4"], ["cr", "Cross\nproduct", 2, 1, "u5-5"], ["app", "Forces, work\n& torque", 0, 2, "u5-6"], ["tri", "Properties &\ntriple product", 2, 2, "u5-7"]],
        e: [["vec", "add", "head to tail"], ["add", "com", "numbers"], ["com", "dot", "a number"], ["com", "cr", "a vector"], ["dot", "app", "work"], ["cr", "tri", "volume"]] },
  u6: { n: [["line", "Vector equation\nof a line", 0, 0, "u6-1"], ["sc", "Scalar &\nsymmetric", 1, 0, "u6-2"], ["ll", "Two lines", 2, 0, "u6-3"], ["pl", "Equations\nof a plane", 0, 1, "u6-4"], ["lp", "Line meets\nplane", 1, 1, "u6-5"], ["pp", "Two or three\nplanes", 0, 2, "u6-6"], ["dis", "Distances", 2, 2, "u6-7"]],
        e: [["line", "sc", "rewrite"], ["sc", "ll", "compare"], ["line", "pl", "+ 1 direction"], ["pl", "lp", "substitute"], ["pl", "pp", "normals"], ["lp", "dis", "perpendicular"]] }
};
function conceptMap(el){
  const map = MAPS[el.dataset.cmap]; if (!map) return;
  const W = 112, H = 46, pos = {}, rows = Math.max(...map.n.map(n => n[3])) + 1;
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
  el.innerHTML = `<svg viewBox="0 0 464 ${rows * 86 + 14}" role="group" aria-label="Concept map: select a box to open its lesson" class="cm-svg">
    <defs><marker id="cm-ah-${el.dataset.cmap}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="cm-ah"/></marker></defs>
    ${map.e.map(edge).join("")}${map.n.map(node).join("")}</svg>
    <p class="note">🗺 How the ideas in this unit connect. Select any box to jump to its lesson.</p>`;
  el.querySelectorAll("[data-cm-lesson]").forEach(gEl => {
    const open = () => el.dispatchEvent(new CustomEvent("lm-open-lesson", { bubbles: true, detail: gEl.dataset.cmLesson }));
    gEl.addEventListener("click", open);
    gEl.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); open(); } });
  });
}

export function mountAll(root){
  root.querySelectorAll("[data-model]").forEach(el => { if (!el.dataset.mounted && MODELS[el.dataset.model]){ el.dataset.mounted = "1"; MODELS[el.dataset.model](el); addPlay(el); } });
  root.querySelectorAll("[data-cmap]").forEach(el => { if (!el.dataset.mounted){ el.dataset.mounted = "1"; conceptMap(el); } });
}
