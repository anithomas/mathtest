/* MHF4U interactive models (zeros and multiplicity, holes and asymptotes, radians, exponential and log inverses, secant
   slopes, Ferris wheel) and unit concept maps. Self-contained (plain SVG + DOM, no dependencies); the course page loads
   this with a dynamic import and calls mountAll(root) after rendering the Study Hub. More graphs live in the Tools tab. */
import { addPlay } from "../motion.js";

/* ---------------- Ferris wheel: when is the rider above a height? ---------------- */
const fmt = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toFixed(d);
function ferrisModel(el){
  el.innerHTML = `
    <p>A Ferris wheel 20 m across, with its lowest point 2 m above the ground: h(t) = −10 cos(<span class="fr"><span>2π</span><span>P</span></span>t) + 12. Choose a height and the time for one turn, and see when the rider is above that height.</p>
    <div class="mdl-controls two">
      <label>Height of interest: <output id="fw-h-o">17</output> m<input id="fw-h" type="range" min="2.5" max="21.5" step="0.5" value="17"></label>
      <label>Time for one turn, P: <output id="fw-p-o">40</output> s<input id="fw-p" type="range" min="20" max="80" step="4" value="40"></label>
    </div>
    <svg id="fw-svg" viewBox="0 0 380 240" role="img" aria-labelledby="fw-t" class="mdl-svg"><title id="fw-t">Height of the rider over two turns, with the times above the chosen height shaded</title></svg>
    <div class="mdl-readout" id="fw-read" aria-live="polite"></div>`;
  const hS = el.querySelector("#fw-h"), pS = el.querySelector("#fw-p");
  function draw(){
    const H = +hS.value, P = +pS.value, T = 2 * P, X = t => 36 + t / T * 325, Y = h => 210 - h * 9;
    el.querySelector("#fw-h-o").textContent = H; el.querySelector("#fw-p-o").textContent = P;
    const h = t => -10 * Math.cos(2 * Math.PI * t / P) + 12;
    let d = ""; for (let i = 0; i <= 240; i++){ const t = i / 240 * T; d += (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(h(t)).toFixed(1); }
    const th = Math.acos((12 - H) / 10), t1 = th * P / (2 * Math.PI), t2 = P - t1;
    let ticks = ""; for (let v = 0; v <= 22; v += 4) ticks += `<text x="14" y="${Y(v) + 4}" class="mdl-lbl">${v}</text><line x1="36" y1="${Y(v)}" x2="361" y2="${Y(v)}" class="mdl-grid"/>`;
    for (let k = 0; k <= 4; k++) ticks += `<text x="${X(k * T / 4) - 6}" y="226" class="mdl-lbl">${k * T / 4}</text>`;
    const bands = [0, P].map(o => `<rect x="${X(o + t1)}" y="8" width="${X(o + t2) - X(o + t1)}" height="202" class="mdl-band"/>`).join("");
    el.querySelector("#fw-svg").innerHTML = `<title>Height of the rider over two turns, with the times above the chosen height shaded</title>${ticks}${bands}
      <path d="M36 8V210H361" class="mdl-axis"/><text x="336" y="200" class="mdl-lbl">t (s)</text><text x="42" y="16" class="mdl-lbl b">h (m)</text>
      <line x1="36" y1="${Y(H)}" x2="361" y2="${Y(H)}" class="mdl-guide strong"/>
      <path d="${d}" class="mdl-curve main"/>
      <circle cx="${X(t1)}" cy="${Y(H)}" r="5" class="mdl-dot now"/><circle cx="${X(t2)}" cy="${Y(H)}" r="5" class="mdl-dot now"/>`;
    const above = t2 - t1;
    el.querySelector("#fw-read").innerHTML = `cos(<span class="fr"><span>2π</span><span>${P}</span></span>t) = <span class="fr"><span>12 − ${H}</span><span>10</span></span> = ${fmt((12 - H) / 10, 2).replace("-", "−")}, so in the first turn the rider is at ${H} m at <b>t ≈ ${fmt(t1)} s</b> and <b>t ≈ ${fmt(t2)} s</b>.<br>Above ${H} m for <b>${fmt(above)} s</b> of every ${P} s turn (${Math.round(100 * above / P)}%), shaded.<br>🔍 The two times are symmetric about the top of the ride (t = ${fmt(P / 2)} s): the second time is P minus the first. Add ${P} s for each later turn.`;
  }
  [hS, pS].forEach(c => c.addEventListener("input", draw));
  draw();
}
const num = v => String(+fmt(v, 2) + 0).replace("-", "−");
const minus = v => v < 0 ? "+ " + num(-v) : "− " + num(v);           // the sign inside (x − r)
const slider = (id, label, min, max, step, val) => `<label>${label} <output id="${id}-o">${num(val)}</output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const frac = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;

// A plotting frame: maps [x0, x1] × [y0, y1] to an SVG viewBox and draws a path that breaks where the curve leaves the frame.
function frame(x0, x1, y0, y1, W = 360, H = 260, pad = 24){
  const X = x => pad + (x - x0) * (W - 2 * pad) / (x1 - x0), Y = y => H - pad - (y - y0) * (H - 2 * pad) / (y1 - y0);
  const path = (f, a = x0, b = x1, n = 400) => {
    let d = "", pen = false, px = 0, py = NaN;
    for (let i = 0; i <= n; i++){
      const x = a + i / n * (b - a), y = f(x), inside = y >= y0 && y <= y1;
      if (inside){
        // start or finish exactly on the frame's edge, so steep curves don't stop short of it
        if (!pen && isFinite(py)){ const e = py > y1 ? y1 : y0, u = (e - py) / (y - py); d += "M" + X(px + u * (x - px)).toFixed(1) + " " + Y(e).toFixed(1) + "L" + X(x).toFixed(1) + " " + Y(y).toFixed(1); }
        else d += (pen ? "L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1);
        pen = true;
      } else {
        if (pen && isFinite(y)){ const e = y > y1 ? y1 : y0, u = (e - py) / (y - py); d += "L" + X(px + u * (x - px)).toFixed(1) + " " + Y(e).toFixed(1); }
        pen = false;
      }
      px = x; py = y;
    }
    return d;
  };
  let grid = "", labels = "";
  const sx = (x1 - x0) > 12 ? 2 : 1, sy = (y1 - y0) > 12 ? 4 : 2;
  for (let x = Math.ceil(x0); x <= x1; x++) if (x % sx === 0){ grid += `<line x1="${X(x)}" y1="${pad}" x2="${X(x)}" y2="${H - pad}" class="mdl-grid"/>`; if (x) labels += `<text x="${X(x)}" y="${Y(0) + 13}" text-anchor="middle" class="mdl-lbl">${num(x)}</text>`; }
  for (let y = Math.ceil(y0); y <= y1; y++) if (y % sy === 0){ grid += `<line x1="${pad}" y1="${Y(y)}" x2="${W - pad}" y2="${Y(y)}" class="mdl-grid"/>`; if (y) labels += `<text x="${X(0) - 5}" y="${Y(y) + 4}" text-anchor="end" class="mdl-lbl">${num(y)}</text>`; }
  const axes = `<path d="M${X(0)} ${pad}V${H - pad}M${pad} ${Y(0)}H${W - pad}" class="mdl-axis"/>` + labels;
  return { X, Y, path, grid, axes, W, H, pad };
}
const svgBox = (id, title, H = 260) => `<svg id="${id}" viewBox="0 0 360 ${H}" role="img" aria-label="${title}" class="mdl-svg"></svg>`;

/* ---------------- Zeros and multiplicity ---------------- */
function zerosModel(el){
  const mult = (id, v) => `<select id="${id}" class="field">${[1, 2, 3].map(n => `<option value="${n}" ${n === v ? "selected" : ""}>${n}</option>`).join("")}</select>`;
  el.innerHTML = `
    <p>Build <b>f(x) = a(x − p)<sup>m</sup>(x − q)<sup>n</sup></b>. Change the zeros and their multiplicities, and predict the shape before you look.</p>
    <div class="mdl-controls two">
      ${slider("zm-p", "First zero p", -4, 4, 1, -2)}
      <label>Multiplicity m ${mult("zm-m", 1)}</label>
      ${slider("zm-q", "Second zero q", -4, 4, 1, 1)}
      <label>Multiplicity n ${mult("zm-n", 2)}</label>
      <label>Leading coefficient a <select id="zm-a" class="field"><option value="1">positive (1)</option><option value="-1">negative (−1)</option></select></label>
    </div>
    ${svgBox("zm-svg", "Graph of the polynomial with its zeros marked")}
    <div class="mdl-readout" id="zm-read" aria-live="polite"></div>`;
  const g = id => el.querySelector(id);
  function draw(){
    const p = +g("#zm-p").value, q = +g("#zm-q").value, m = +g("#zm-m").value, n = +g("#zm-n").value, a = +g("#zm-a").value;
    g("#zm-p-o").textContent = num(p); g("#zm-q-o").textContent = num(q);
    const f = x => a * (x - p) ** m * (x - q) ** n, deg = m + n;
    // scale y so the bump between the zeros stays in view; the curve's shape is what matters here
    let peak = 1; for (let i = 0; i <= 80; i++) peak = Math.max(peak, Math.abs(f(p + (q - p) * i / 80)));
    peak = Math.max(peak, Math.abs(f(0)));
    const k = 6 / Math.max(6, peak * 1.15), fr = frame(-6, 6, -8, 8);
    const same = p === q, zeros = same ? [[p, m + n]] : [[p, m], [q, n]];
    const say = k => k === 1 ? "crosses straight through" : k % 2 ? "crosses, but flattens out first" : "touches and turns back";
    const fac = (r, e) => (r === 0 ? "x" : `(x ${minus(r)})`) + (e > 1 ? `<sup>${e}</sup>` : "");
    g("#zm-svg").innerHTML = `${fr.grid}<path d="M${fr.X(0)} ${fr.pad}V${fr.H - fr.pad}M${fr.pad} ${fr.Y(0)}H${fr.W - fr.pad}" class="mdl-axis"/>
      <path d="${fr.path(x => k * f(x))}" class="mdl-curve main"/>
      ${zeros.map(([z, e]) => `<circle cx="${fr.X(z)}" cy="${fr.Y(0)}" r="5" class="mdl-dot now"/><text x="${fr.X(z)}" y="${fr.Y(0) + 20}" text-anchor="middle" class="mdl-lbl b">${num(z)}</text>`).join("")}`;
    const ends = deg % 2 ? (a > 0 ? "falls to the left and rises to the right (Q3 to Q1)" : "rises to the left and falls to the right (Q2 to Q4)") : (a > 0 ? "rises at both ends (Q2 to Q1)" : "falls at both ends (Q3 to Q4)");
    g("#zm-read").innerHTML = `f(x) = ${a < 0 ? "−" : ""}${same ? fac(p, deg) : fac(p, m) + fac(q, n)} has <b>degree ${deg}</b>.<br>` +
      zeros.map(([z, e]) => `At x = ${num(z)} (multiplicity ${e}) the graph <b>${say(e)}</b>.`).join("<br>") +
      `<br>End behaviour: ${ends}. y-intercept: ${num(f(0))}.<br>🔍 ${same ? `Both factors are the same, so the multiplicities add: ${m} + ${n} = ${deg}.` : "Odd multiplicity: the sign changes. Even multiplicity: the sign stays the same."} The height is scaled to fit; the zeros and shape are exact.`;
  }
  el.querySelectorAll("input,select").forEach(c => c.addEventListener("input", draw));
  draw();
}

/* ---------------- Hole or vertical asymptote? ---------------- */
function holeModel(el){
  el.innerHTML = `
    <p>In <b>f(x) = ${frac("(x − n)(x − 1)", "(x − d)(x + 2)")}</b>, slide the top zero n and the bottom zero d. What happens when a top factor matches a bottom factor?</p>
    <div class="mdl-controls two">
      ${slider("ho-n", "Top zero n", -4, 4, 1, 3)}
      ${slider("ho-d", "Bottom zero d", -4, 4, 1, 1)}
    </div>
    ${svgBox("ho-svg", "Graph of the rational function with its holes and asymptotes")}
    <div class="mdl-readout" id="ho-read" aria-live="polite"></div>`;
  const g = id => el.querySelector(id);
  function draw(){
    const n = +g("#ho-n").value, d = +g("#ho-d").value;
    g("#ho-n-o").textContent = num(n); g("#ho-d-o").textContent = num(d);
    const top = [n, 1], bot = [d, -2], holes = [];
    for (const z of [...bot]){ const i = top.indexOf(z); if (i >= 0){ top.splice(i, 1); bot.splice(bot.indexOf(z), 1); holes.push(z); } }
    const s = x => top.reduce((v, z) => v * (x - z), 1) / bot.reduce((v, z) => v * (x - z), 1);
    const vas = [...new Set(bot)], holePts = [...new Set(holes)].filter(z => !vas.includes(z)).map(z => [z, s(z)]);
    const fr = frame(-7, 7, -8, 8), cuts = [-7, ...vas.slice().sort((a, b) => a - b), 7];
    let curve = ""; for (let i = 0; i + 1 < cuts.length; i++) curve += fr.path(s, cuts[i] + (i ? 1e-4 : 0), cuts[i + 1] - (i + 2 < cuts.length ? 1e-4 : 0), 300);
    g("#ho-svg").innerHTML = `${fr.grid}${fr.axes}
      <line x1="${fr.pad}" y1="${fr.Y(1)}" x2="${fr.W - fr.pad}" y2="${fr.Y(1)}" class="mdl-guide"/>
      ${vas.map(v => `<line x1="${fr.X(v)}" y1="${fr.pad}" x2="${fr.X(v)}" y2="${fr.H - fr.pad}" class="mdl-guide strong"/>`).join("")}
      <path d="${curve}" class="mdl-curve main"/>
      ${holePts.filter(([, y]) => Math.abs(y) <= 8).map(([x, y]) => `<circle cx="${fr.X(x)}" cy="${fr.Y(y)}" r="5" fill="var(--card)" stroke="var(--coral)" stroke-width="2.5"/>`).join("")}`;
    const f = z => z === 0 ? "x" : `(x ${minus(z)})`, prod = a => a.length ? a.map(f).join("") : "1";
    g("#ho-read").innerHTML = `f(x) = ${frac(f(n) + f(1), f(d) + f(-2))}${holes.length ? ` simplifies to ${bot.length ? frac(prod(top), prod(bot)) : prod(top)}` : ": nothing cancels"}.<br>` +
      (holePts.length ? holePts.map(([x, y]) => `<b>Hole</b> at (${num(x)}, ${num(y)}): the factor ${f(x)} cancels, and the y-value comes from the simplified function.`).join("<br>") + "<br>" : "") +
      (vas.length ? `<b>Vertical asymptote${vas.length > 1 ? "s" : ""}</b>: ${vas.map(v => "x = " + num(v)).join(" and ")}, because ${vas.length > 1 ? "those factors stay" : "that factor stays"} on the bottom.` : "No vertical asymptote: every bottom factor cancelled.") +
      `<br><b>Horizontal asymptote</b>: y = 1${bot.length ? "" : " is the line itself"} (equal degrees, leading coefficients 1 and 1).` +
      (holes.length === 0 ? "<br>🔍 Set d = 1 or n = d to make a factor cancel." : "<br>🔍 The restriction x ≠ " + holes.map(num).join(", ") + " still belongs to f, even after cancelling.");
  }
  el.querySelectorAll("input").forEach(c => c.addEventListener("input", draw));
  draw();
}

/* ---------------- Radian: arc length ---------------- */
function radianModel(el){
  el.innerHTML = `
    <p>One radian is the angle whose arc is as long as the radius. Open the angle and count how many radii fit along the arc.</p>
    <div class="mdl-controls two">
      ${slider("ra-t", "Angle (degrees)", 5, 360, 5, 60)}
      ${slider("ra-r", "Radius (cm)", 1, 12, 1, 6)}
    </div>
    ${svgBox("ra-svg", "Circle with the chosen angle and its arc, marked off in radius lengths", 240)}
    <div class="mdl-readout" id="ra-read" aria-live="polite"></div>`;
  const g = id => el.querySelector(id), gcd = (a, b) => b ? gcd(b, a % b) : a;
  function draw(){
    const deg = +g("#ra-t").value, r = +g("#ra-r").value, th = deg * Math.PI / 180;
    g("#ra-t-o").textContent = deg + "°"; g("#ra-r-o").textContent = r;
    const cx = 180, cy = 120, R = 40 + r * 5, P = a => [cx + R * Math.cos(a), cy - R * Math.sin(a)];
    const arc = (a, b) => { const [x1, y1] = P(a), [x2, y2] = P(b); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 ${b - a > Math.PI ? 1 : 0} 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
    const [ex, ey] = P(th), full = deg === 360;
    let ticks = ""; for (let k = 1; k <= Math.floor(th + 1e-9); k++){ const [x, y] = P(k), u = (R + 9) / R, v = (R - 7) / R; ticks += `<line x1="${cx + (x - cx) * v}" y1="${cy + (y - cy) * v}" x2="${cx + (x - cx) * u}" y2="${cy + (y - cy) * u}" class="mdl-axis"/><text x="${cx + (x - cx) * (R + 18) / R}" y="${cy + (y - cy) * (R + 18) / R + 4}" text-anchor="middle" class="mdl-lbl b">${k}</text>`; }
    g("#ra-svg").innerHTML = `<circle cx="${cx}" cy="${cy}" r="${R}" class="mdl-guide" fill="none"/>
      <path d="M${cx} ${cy}L${cx + R} ${cy}M${cx} ${cy}L${ex.toFixed(1)} ${ey.toFixed(1)}" class="mdl-axis"/>
      <path d="${full ? arc(0, Math.PI) + arc(Math.PI, 2 * Math.PI) : arc(0, th)}" class="mdl-curve main"/>${ticks}
      <text x="${cx + R / 2}" y="${cy + 16}" text-anchor="middle" class="mdl-lbl">r = ${r}</text>`;
    const c = gcd(deg, 180), a = deg / c, b = 180 / c, top = a === 1 ? "π" : a + "π", ex2 = b === 1 ? top : frac(top, b);
    g("#ra-read").innerHTML = `θ = ${deg} × ${frac("π", 180)} = <b>${ex2}</b> ≈ ${fmt(th, 3)} rad, so ${fmt(th, 2)} radii fit along the arc.<br>` +
      `<b>Arc length</b> a = rθ = ${r} × ${fmt(th, 3)} ≈ <b>${fmt(r * th, 2)} cm</b>.<br>🔍 Changing the radius changes the arc length, but not the number of radians. A full turn is always 2π ≈ 6.28 radii.`;
  }
  el.querySelectorAll("input").forEach(c => c.addEventListener("input", draw));
  draw();
}

/* ---------------- Exponential and logarithm as inverses ---------------- */
function loginvModel(el){
  el.innerHTML = `
    <p>Move a point along <b>y = b<sup>x</sup></b> and watch its mirror image on <b>y = log<sub>b</sub> x</b>. The coordinates swap.</p>
    <div class="mdl-controls two">
      <label>Base b <select id="lo-b" class="field"><option>2</option><option>3</option><option>4</option><option value="0.5">0.5</option></select></label>
      ${slider("lo-x", "Exponent x", -3, 3, 0.5, 2)}
    </div>
    ${svgBox("lo-svg", "The exponential curve, the logarithm curve and the mirror line y = x", 330)}
    <div class="mdl-readout" id="lo-read" aria-live="polite"></div>`;
  const g = id => el.querySelector(id);
  function draw(){
    const b = +g("#lo-b").value, x = +g("#lo-x").value, y = b ** x;
    g("#lo-x-o").textContent = num(x);
    const fr = frame(-4, 9, -4, 9, 360, 330, 16), show = y <= 9;
    g("#lo-svg").innerHTML = `${fr.grid}${fr.axes}<path d="${fr.path(t => t)}" class="mdl-guide"/>
      <path d="${fr.path(t => b ** t)}" class="mdl-curve main"/><path d="${fr.path(t => t > 0 ? Math.log(t) / Math.log(b) : NaN, 1e-4, 9, 900)}" class="mdl-curve cool"/>
      ${show ? `<line x1="${fr.X(x)}" y1="${fr.Y(y)}" x2="${fr.X(y)}" y2="${fr.Y(x)}" class="mdl-guide strong"/><circle cx="${fr.X(x)}" cy="${fr.Y(y)}" r="5" class="mdl-dot now"/><circle cx="${fr.X(y)}" cy="${fr.Y(x)}" r="5" class="mdl-dot now"/>` : ""}`;
    const Y = num(Math.round(y * 1000) / 1000), ap = Math.abs(y * 100 - Math.round(y * 100)) < 1e-9 ? "=" : "≈";
    g("#lo-read").innerHTML = `Exponential (solid): ${num(b)}<sup>${num(x)}</sup> ${ap} <b>${Y}</b>, so (${num(x)}, ${Y}) is on y = ${num(b)}<sup>x</sup>.<br>` +
      `Logarithm (dashed): log<sub>${num(b)}</sub> ${Y} ${ap} <b>${num(x)}</b>, so (${Y}, ${num(x)}) is on y = log<sub>${num(b)}</sub> x.<br>` +
      (show ? "" : "This point is above the top of the graph, but the swap still works.<br>") +
      `🔍 The exponential never reaches y = 0, so the logarithm never reaches x = 0. That is why you can't take the log of 0 or a negative number.`;
  }
  el.querySelectorAll("input,select").forEach(c => c.addEventListener("input", draw));
  draw();
}

/* ---------------- Secant to tangent ---------------- */
const CURVES = {
  sq: ["f(x) = x²", x => x * x, [-1, 5, -4, 20]],
  exp: ["f(x) = 2ˣ", x => 2 ** x, [-1, 5, -4, 20]],
  ball: ["h(t) = −5t² + 20t", x => -5 * x * x + 20 * x, [-1, 5, -4, 24]],
};
function secantModel(el){
  el.innerHTML = `
    <p>The dashed line joins two points on the curve. Shrink the gap h and watch its slope settle toward the instantaneous rate of change.</p>
    <div class="lenrow" role="group" aria-label="Function">${Object.entries(CURVES).map(([k, c], i) => `<button class="lenbtn ${i ? "" : "sel"}" data-curve="${k}">${c[0]}</button>`).join("")}</div>
    <div class="mdl-controls two">
      ${slider("se-a", "Point x = a", 0, 3, 0.5, 1)}
      <label>Gap h <output id="se-h-o"></output><input id="se-h" type="range" min="0" max="6" step="1" value="0"></label>
    </div>
    ${svgBox("se-svg", "Curve with a secant line through two points")}
    <div class="mdl-readout" id="se-read" aria-live="polite"></div>`;
  const HS = [2, 1, 0.5, 0.1, 0.01, 0.001, 0.0001];
  let key = "sq"; const g = id => el.querySelector(id);
  function draw(){
    const [name, f, [x0, x1, y0, y1]] = CURVES[key], a = +g("#se-a").value, i = +g("#se-h").value, h = HS[i], m = (f(a + h) - f(a)) / h;
    g("#se-a-o").textContent = num(a); g("#se-h-o").textContent = h;
    g("#se-h").setAttribute("aria-valuetext", "h = " + h);
    const fr = frame(x0, x1, y0, y1), L = x => f(a) + m * (x - a);
    g("#se-svg").innerHTML = `${fr.grid}${fr.axes}<path d="${fr.path(L)}" class="mdl-curve cool"/><path d="${fr.path(f)}" class="mdl-curve main"/>
      <circle cx="${fr.X(a)}" cy="${fr.Y(f(a))}" r="5" class="mdl-dot now"/>${f(a + h) <= y1 && h >= 0.1 ? `<circle cx="${fr.X(a + h)}" cy="${fr.Y(f(a + h))}" r="5" class="mdl-dot now"/>` : ""}`;
    const v = key === "ball" ? "h" : "f", u = key === "ball" ? " m/s" : "";
    g("#se-read").innerHTML = `Secant slope = ${frac(`${v}(${num(a)} + ${h}) − ${v}(${num(a)})`, h)} ≈ <b>${fmt(m, 4).replace("-", "−")}${u}</b><br>` +
      `<b>So far:</b> ${HS.slice(0, i + 1).map(q => `h = ${q}: ${fmt((f(a + q) - f(a)) / q, 4).replace("-", "−")}`).join(" · ")}<br>` +
      (i < 3 ? "🔍 Keep shrinking h. A long interval gives an average rate, not the rate at one moment." : `🔍 The slopes settle near <b>${fmt((f(a + 1e-5) - f(a - 1e-5)) / 2e-5, 2).replace("-", "−")}${u}</b>: that is the estimate of the instantaneous rate at x = ${num(a)}.`);
  }
  el.querySelectorAll("[data-curve]").forEach(b => b.addEventListener("click", () => { key = b.dataset.curve; el.querySelectorAll("[data-curve]").forEach(x => x.classList.toggle("sel", x === b)); draw(); }));
  el.querySelectorAll("input").forEach(c => c.addEventListener("input", draw));
  draw();
}
const MODELS = { zeros: zerosModel, hole: holeModel, radian: radianModel, loginv: loginvModel, secant: secantModel, ferris: ferrisModel };

// nodes: [id, label (\n for a second line), column 0–2, row, lessonId]; edges: [from, to, label]
const MAPS = {
  u1: { n: [["deg", "Degree &\nend behaviour", 0, 0, "u1-1"], ["zer", "Zeros &\nmultiplicity", 1, 0, "u1-2"], ["eo", "Even & odd\nsymmetry", 2, 0, "u1-3"], ["fd", "Finite\ndifferences", 0, 1, "u1-4"], ["rem", "Division &\nRemainder Thm", 1, 1, "u1-5"], ["fac", "Factor\nTheorem", 2, 1, "u1-6"], ["sol", "Equations &\ninequalities", 1, 2, "u1-8"], ["fam", "Families of\npolynomials", 2, 2, "u1-7"], ["wp", "Word problems\nbox · profit", 0, 2, "u1-9"]],
        e: [["deg", "zer", "sketch with"], ["zer", "eo", "symmetry"], ["deg", "fd", "degree from"], ["rem", "fac", "remainder 0"], ["fac", "zer", "finds"], ["rem", "sol", "factor to solve"], ["fac", "fam", "same zeros, any a"], ["sol", "wp", "apply"]] },
  u2: { n: [["rec", "Reciprocal\ny = 1/f(x)", 0, 0, "u2-1"], ["rat", "Rational\n(ax + b)/(cx + d)", 1, 0, "u2-2"], ["hol", "Holes &\nasymptotes", 2, 0, "u2-3"], ["eq", "Rational\nequations", 0, 1, "u2-5"], ["inq", "Rational\ninequalities", 1, 1, "u2-6"], ["beh", "Rates near\nasymptotes", 2, 1, "u2-4"], ["wp", "Word problems\ncost · mixtures", 0, 2, "u2-7"]],
        e: [["rec", "rat", "generalize"], ["rat", "hol", "factor first"], ["hol", "beh", "near a VA"], ["rat", "eq", "set equal"], ["eq", "inq", "sign chart"], ["hol", "inq", "critical values"], ["eq", "wp", "apply"]] },
  u3: { n: [["rad", "Radians\narc length", 0, 0, "u3-1"], ["uc", "Unit circle\n& CAST", 1, 0, "u3-2"], ["gr", "Sine, cosine\n& tangent graphs", 2, 0, "u3-3"], ["mod", "Periodic\nmodels", 0, 1, "u3-6"], ["tr", "Transformations\na, k, d, c", 1, 1, "u3-5"], ["rc", "csc · sec · cot", 2, 1, "u3-4"], ["id", "Identities\n& proofs", 0, 2, "u3-7"], ["cmp", "Compound &\ndouble angle", 1, 2, "u3-8"], ["sol", "Trig\nequations", 2, 2, "u3-9"], ["use", "Using a model\nwhen is h = ?", 2, 3, "u3-10"]],
        e: [["rad", "uc", "measure"], ["uc", "gr", "unwrap"], ["gr", "rc", "reciprocals"], ["gr", "tr", "a, k, d, c"], ["tr", "mod", "fit data"], ["uc", "id", "Pythagorean"], ["id", "cmp", "build on"], ["cmp", "sol", "use in"], ["sol", "use", "in context"]] },
  u4: { n: [["ex", "Exponential\nfunctions", 0, 0, "u4-1"], ["lg", "Logarithms", 1, 0, "u4-2"], ["lgr", "Log graphs", 2, 0, "u4-3"], ["se", "Exponential\nequations", 0, 1, "u4-5"], ["law", "Laws of\nlogarithms", 1, 1, "u4-4"], ["sl", "Log\nequations", 2, 1, "u4-6"], ["app", "Applications\ndecay · pH · dB", 1, 2, "u4-7"], ["fit", "Model from\ntwo points", 0, 2, "u4-8"]],
        e: [["ex", "lg", "inverse"], ["lg", "lgr", "graph"], ["lg", "law", "rules"], ["law", "se", "take log"], ["law", "sl", "combine"], ["se", "app", "solve for t"], ["sl", "app", "log scales"], ["se", "fit", "find b"]] },
  u5: { n: [["arc", "Average rate\nof change", 0, 0, "u5-1"], ["irc", "Instantaneous\nrate", 1, 0, "u5-2"], ["rd", "Rates from\ngraphs", 2, 0, "u5-3"], ["cb", "Combining\nfunctions", 0, 1, "u5-4"], ["cmp", "Composition\nf(g(x))", 1, 1, "u5-5"], ["inv", "Inverse\nfunctions", 2, 1, "u5-6"], ["tr", "Transforming\nany f", 0, 2, "u5-7"], ["mdl", "Choosing\na model", 1, 2, "u5-8"], ["grw", "Comparing\ngrowth", 2, 2, "u5-9"]],
        e: [["arc", "irc", "shrink interval"], ["irc", "rd", "tangent slope"], ["cb", "cmp", "f(g(x))"], ["cmp", "inv", "undo"], ["cb", "tr", "any f"], ["tr", "mdl", "fit"], ["arc", "cb", ""], ["mdl", "grw", "how fast?"]] },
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

// Sliders sit inside labels that also hold their live value; give each one a plain, steady name for screen readers.
function nameControls(el){
  el.querySelectorAll("label input,label select").forEach(c => {
    if (c.hasAttribute("aria-label")) return;
    const copy = c.closest("label").cloneNode(true); copy.querySelectorAll("output,input,select").forEach(x => x.remove());
    const name = copy.textContent.replace(/\s+/g, " ").replace(/\s*:\s*/, " ").trim();
    if (name) c.setAttribute("aria-label", name);
  });
}
export function mountAll(root){
  root.querySelectorAll("[data-model]").forEach(el => { if (!el.dataset.mounted && MODELS[el.dataset.model]){ el.dataset.mounted = "1"; MODELS[el.dataset.model](el); nameControls(el); addPlay(el); } });
  root.querySelectorAll("[data-cmap]").forEach(el => { if (!el.dataset.mounted){ el.dataset.mounted = "1"; conceptMap(el); } });
}
