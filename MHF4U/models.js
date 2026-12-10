/* MHF4U concept maps. Self-contained (plain SVG + DOM, no dependencies); the course page loads this with a dynamic
   import and calls mountAll(root) after rendering the Study Hub. MHF4U's interactive graphs live in its Tools tab. */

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
const MODELS = { ferris: ferrisModel };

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

export function mountAll(root){
  root.querySelectorAll("[data-model]").forEach(el => { if (!el.dataset.mounted && MODELS[el.dataset.model]){ el.dataset.mounted = "1"; MODELS[el.dataset.model](el); } });
  root.querySelectorAll("[data-cmap]").forEach(el => { if (!el.dataset.mounted){ el.dataset.mounted = "1"; conceptMap(el); } });
}
