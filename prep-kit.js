/* LogicManse prep kit: the study features SCH4U, MHF4U and MCR3U have, for the test-prep courses (MPT and LMCA).

   Those two courses keep their questions in BANK (strands, not units) and have their own pass line, so instead of
   copying the unit-course engine into each page, this one module renders, from the course's own data file
   (window.PREP in /<COURSE>/course.js):
     - Study Hub units: goal, concept map, "you can" list, lessons with quick checks, worked examples
     - guided problems checked step by step, interactive models (/prep-models.js)
     - Daily Review: spaced flashcards from formulas, glossary and the student's own missed questions
     - the score-trend chart against the course's pass line
     - staged hints, the Challenge level, "Fix my weak spots"
     - written practice marked by the student out of 3 (only when PREP.WRITTEN exists)
   Field shapes match the unit courses (see docs/PREP-KIT.md). Content strings use the same markup as those courses:
   ^{sup}, _{sub}, {top|bottom}. Content is trusted; anything a student types is escaped.

   Stored on the student's progress document: lessons, missed, cards, reviews, recalled. */
(function (global) {
  "use strict";
  const DAY = 864e5, BOX_DAYS = [0, 1, 3, 7, 14, 30];
  const BOX_COLORS = ["#e76f51", "#d9a441", "#7fa7c9", "#7fa37f", "#0f6b6e", "#0a4f52"];

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function M(s) {
    return String(s)
      .replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>")
      .replace(/_\{([^}]*)\}/g, "<sub>$1</sub>")
      .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
  }
  function plain(s) {
    return String(s).replace(/\^\{([^}]*)\}/g, "^$1").replace(/_\{([^}]*)\}/g, "$1")
      .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, "$1/$2").replace(/<[^>]*>/g, "");
  }

  /* Reads what a student may type for a number: 12, -3, 1,250, $4.50, 35%, 3/4, 2 1/3, 1:4 is not a number. */
  function parseNum(input) {
    const s = String(input).trim().replace(/[−–]/g, "-").replace(/[$%°\u00a0]/g, "").replace(/,(?=\d{3}(\D|$))/g, "").replace(/[a-z²³]+\.?$/i, "").trim();
    let m;
    if ((m = /^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s))) return +m[4] === 0 ? NaN : (m[1] ? -1 : 1) * (+m[2] + +m[3] / +m[4]);
    if ((m = /^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(s))) return +m[2] === 0 ? NaN : +m[1] / +m[2];
    if (/^-?(\d+(\.\d*)?|\.\d+)$/.test(s)) return parseFloat(s);
    if ((m = /^(\d{1,3}(?: \d{3})+)$/.exec(s))) return +s.replace(/ /g, "");
    return NaN;
  }
  const numOk = (step, v) => isFinite(v) && Math.abs(v - step.ans) <= (step.tol || Math.max(0.005, 0.001 * Math.abs(step.ans)));

  function mergeCards(a, b) {
    const out = Object.assign({}, a || {});
    Object.entries(b || {}).forEach(([k, v]) => { if (!out[k] || (v.t || 0) > (out[k].t || 0)) out[k] = v; });
    return out;
  }
  /* Same rules as the unit courses: lessons and misses are combined, the newest card record wins, counters never go down. */
  function merge(cloud, local) {
    const c = cloud || {}, l = local || {};
    return {
      lessons: Object.assign({}, l.lessons, c.lessons), missed: Object.assign({}, c.missed, l.missed),
      cards: mergeCards(c.cards, l.cards),
      reviews: Math.max(c.reviews || 0, l.reviews || 0), recalled: Math.max(c.recalled || 0, l.recalled || 0)
    };
  }
  /* Adds hints and Challenge questions to the bank. Runs once, before the page builds any quiz. */
  function extendBank(bank, prep) {
    const have = new Set(bank.map(q => q.id));
    (prep.CHALLENGE || []).forEach(q => { if (!have.has(q.id)) bank.push(Object.assign({ h2: 1, sec: "content" }, q)); });
    const hints = prep.HINTS || {};
    bank.forEach(q => { if (!q.h && hints[q.id]) q.h = hints[q.id]; });
  }

  function create(cfg) {
    // cfg: course, data (PREP), passLine, bank(), store(), persist(), views, go(view,opt), toast(), shuffle(), clinic,
    //      startQuiz(key,diff), finish(attempt), note(ctx), isAdmin(), media, planWeek()
    const P = cfg.data, S = cfg.store, views = cfg.views, CL = cfg.clinic;
    const $ = s => document.querySelector(s);
    const UN = Object.fromEntries(P.UNITS.map(u => [u.id, u]));
    const byStrand = Object.fromEntries(P.UNITS.map(u => [u.s, u]));
    const LESSON = Object.fromEntries(P.LESSONS.map(l => [l.id, l]));
    const no = l => (P.UNITS.findIndex(u => u.id === l.u) + 1) + "." + (P.LESSONS.filter(x => x.u === l.u).indexOf(l) + 1);
    const pass = cfg.passLine;
    const bump = sec => { if (!cfg.isAdmin() && global.LMUsage) global.LMUsage.bump(S(), sec); };
    const track = name => { if (!cfg.isAdmin() && global.lmTrackEvent) global.lmTrackEvent(name); };

    function normalize() {
      const s = S();
      ["lessons", "missed", "cards"].forEach(k => { if (!s[k] || typeof s[k] !== "object") s[k] = {}; });
      s.reviews = s.reviews || 0; s.recalled = s.recalled || 0;
    }
    function fields() { const s = S(); return { lessons: s.lessons || {}, missed: s.missed || {}, cards: s.cards || {}, reviews: s.reviews || 0, recalled: s.recalled || 0 }; }
    /* Called once per answered question when a session ends. */
    function recordAnswer(q, correct) { normalize(); if (correct) delete S().missed[q.id]; else S().missed[q.id] = 1; }

    /* ================= quiz helpers ================= */
    const missedPool = () => { const m = S().missed || {}; return cfg.bank().filter(q => m[q.id]); };
    function weakOption() { const n = missedPool().length; return ["weak", "🎯 Fix my weak spots", n + " missed question" + (n === 1 ? "" : "s") + " waiting. Get each one right to clear it"]; }

    /* ================= Study Hub ================= */
    const openAcc = new Set(), openLesson = new Set(), lessonCheck = {}, workedShown = {};
    function videoHTML(v) {
      const src = cfg.media + v.f;
      return `<figure class="lm-vid"><video controls ${v.snd ? "" : "muted "}playsinline preload="none" poster="${src}.jpg" aria-label="${esc(plain(v.alt))}"><source src="${src}.mp4" type="video/mp4">${v.snd ? `<track kind="captions" srclang="en" label="English" src="${src}.vtt"${v.cap === 0 ? "" : " default"}>` : ""}Your browser can't play this animation. Read the text description below instead.</video>
        <figcaption><b>${v.snd ? "🔊 Watch and listen:" : "🎬 Watch:"}</b> ${M(v.alt)}</figcaption>
        <details class="lm-vid-desc"><summary>Text description of the animation</summary><p class="m">${M(v.desc)}</p></details></figure>`;
    }
    function lessonHTML(l) {
      const c = lessonCheck[l.id], done = !!S().lessons[l.id];
      return `<div class="acc sub ${openLesson.has(l.id) ? "open" : ""}" data-lid="${l.id}"><button aria-expanded="${openLesson.has(l.id)}"><span>${done ? "✔ " : ""}${no(l)} · ${M(l.t)}</span><span class="chev">›</span></button><div class="body">
        <p class="big">${M(l.big)}</p>
        ${l.vid ? videoHTML(l.vid) : ""}
        <h4>How to do it</h4><ol class="steps">${l.how.map(s => `<li class="m">${M(s)}</li>`).join("")}</ol>
        <div class="example"><h4 style="margin-top:0">Example</h4><p class="m" style="font-weight:600">${M(l.ex.p)}</p><ol class="steps">${l.ex.s.map(s => `<li class="m">${M(s)}</li>`).join("")}</ol></div>
        ${l.model ? `<div class="mdlbox" style="margin:10px 0"><h4 style="margin-top:0">🔬 Try it</h4><div data-model="${l.model}"></div></div>` : ""}
        <div class="explain bad"><b>⚠️ Watch out.</b> <span class="m">${M(l.watch)}</span></div>
        ${CL.blockHTML(l.id, l.mx)}
        <div class="qcheck"><h4 style="margin-top:0">Quick check</h4><p class="m">${M(l.check.p)}</p><div class="opts" style="margin-top:8px">${l.check.o.map((o, i) => {
          let cls = "opt"; if (c !== undefined) { if (i === l.check.a) cls += " correct"; else if (i === c) cls += " wrong"; }
          return `<button class="${cls}" data-lc="${l.id}" data-i="${i}" ${c !== undefined ? "disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="m">${M(o)}</span></button>`; }).join("")}</div>
          ${c !== undefined ? `<div class="explain ${c === l.check.a ? "good" : "bad"}"><b>${c === l.check.a ? "Nailed it! ✔" : "Not quite."}</b> <span class="m">${M(l.check.why)}</span></div><button class="btn soft" data-lcr="${l.id}" style="margin-top:8px;padding:7px 14px">Try again</button>` : ""}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button class="btn ${done ? "soft" : "primary"}" data-ldone="${l.id}" style="padding:9px 16px">${done ? "✔ Done (tap to undo)" : "Mark lesson as done"}</button>
          <button class="btn ghost" data-lnote="${l.id}" style="padding:9px 16px">📝 Note</button>
        </div>
      </div></div>`;
    }
    function workedHTML(w, i) {
      const n = workedShown[i] || 0, done = n >= w.s.length;
      return `<div class="worked"><p style="font-weight:700;color:var(--teal-deep)">${w.w ? "🧩 " : ""}${M(w.t)}</p><p class="m" style="margin-top:4px">${M(w.p)}</p>
        <ol class="steps">${w.s.slice(0, n).map(s => `<li class="m">${M(s)}</li>`).join("")}</ol>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${done ? "" : `<button class="btn primary" data-wn="${i}" style="padding:7px 14px">Show step ${n + 1} of ${w.s.length}</button><button class="btn soft" data-wa="${i}" style="padding:7px 14px">Show all</button>`}${n ? `<button class="btn soft" data-wr="${i}" style="padding:7px 14px">Hide steps</button>` : ""}</div>
        ${done ? `<div class="explain bad"><b>Common mistakes.</b> <span class="m">${M(w.m)}</span></div><div class="explain good"><b>Test tip.</b> <span class="m">${M(w.tip)}</span></div>` : ""}</div>`;
    }
    /* notes: the page's own quick-notes HTML for the strand (films, sliders, links), kept at the end of the unit. */
    function unitSection(u, notes) {
      const ls = P.LESSONS.filter(l => l.u === u.id), ws = P.WORKED.map((w, i) => [w, i]).filter(([w]) => w.u === u.id), wr = (P.WRITTEN || []).filter(q => q.strand === u.s);
      return { id: u.id, title: `${u.ic} ${esc(u.s)}`, body: () => `<p style="font-size:.92rem;margin-top:4px">${M(u.goal)}</p>
        <div class="cmap" data-cmap="${u.id}"></div>
        <h4>By the end you can…</h4><ul>${u.can.map(c => `<li class="m">${M(c)}</li>`).join("")}</ul>
        <h4>Lessons <span class="note">(${ls.filter(l => S().lessons[l.id]).length} of ${ls.length} done)</span></h4>${ls.map(lessonHTML).join("")}
        <h4>Worked examples</h4>${ws.map(([w, i]) => workedHTML(w, i)).join("")}
        ${notes ? `<details class="mx-block" data-notes="${u.id}" ${openAcc.has("notes:" + u.id) ? "open" : ""}><summary>📌 Quick notes and links</summary><div style="padding:0 14px 14px">${notes}</div></details>` : ""}
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-uq="${u.id}">Quiz me on ${esc(u.s)} →</button><button class="btn ghost" data-uq="${u.id}" data-uqdiff="4">🔥 Challenge questions</button>${wr.length ? `<button class="btn ghost" data-written="${u.id}">✍️ Written practice</button>` : ""}</div>` };
    }
    function sections(notesFor) {
      return P.UNITS.map(u => unitSection(u, notesFor(u.s))).concat([
        { id: "guided", title: "🧩 Guided problems: solve it step by step", body: guidedHTML },
        { id: "models", title: "🔬 Interactive models", body: () => `<p style="font-size:.9rem">Change one thing and watch what happens. Predict first, then move the slider. Each model ends with a 🔍 note on the idea questions test most.</p>
          <div class="lenrow">${P.MODELS.map(([k, l]) => `<button class="lenbtn ${modelSel === k ? "sel" : ""}" data-msel="${k}">${l}</button>`).join("")}</div>
          <div data-model="${modelSel}" style="margin-top:12px"></div>` }]);
    }
    function sectionHTML(s) { return `<div class="acc ${openAcc.has(s.id) ? "open" : ""}" data-sec="${s.id}"><button aria-expanded="${openAcc.has(s.id)}"><span>${s.title}</span><span class="chev">›</span></button><div class="body">${s.body()}</div></div>`; }
    function planLessons(i) {
      const w = P.PLAN8[i]; if (!w || !w.length) return "";
      return `<li class="note">Lessons: ${w.map(id => (S().lessons[id] ? "✔ " : "") + no(LESSON[id])).join(", ")}</li>`;
    }
    function open(opt) {
      const l = opt && opt.lesson && LESSON[opt.lesson]; if (l) { openAcc.add(l.u); openLesson.add(l.id); }
      if (opt && opt.sec) openAcc.add(opt.sec);
    }
    function scrollTo(opt) {
      const el = opt && views.querySelector(opt.lesson ? `[data-lid="${opt.lesson}"]` : opt.sec ? `[data-sec="${opt.sec}"]` : null);
      if (el) setTimeout(() => el.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
    }
    function refresh() { const y = global.scrollY; cfg.renderStudy(); global.scrollTo(0, y); }
    const on = (sel, fn) => views.querySelectorAll(sel).forEach(b => { b.onclick = () => fn(b); });
    /* Wires everything the kit renders in the Study Hub. The page wires its own sections. */
    function wireStudy() {
      views.querySelectorAll(".acc[data-sec] > button, .acc.sub > button").forEach(b => b.addEventListener("click", () => {
        const acc = b.parentElement, set = acc.dataset.sec ? openAcc : openLesson, id = acc.dataset.sec || acc.dataset.lid, isOpen = acc.classList.contains("open");
        b.setAttribute("aria-expanded", isOpen); if (isOpen) set.add(id); else set.delete(id);
        if (isOpen) mountModels();
      }));
      views.querySelectorAll("details[data-notes]").forEach(d => { d.ontoggle = () => { const k = "notes:" + d.dataset.notes; if (d.open) openAcc.add(k); else openAcc.delete(k); }; });
      on("[data-lc]", b => { lessonCheck[b.dataset.lc] = +b.dataset.i; refresh(); });
      on("[data-lcr]", b => { delete lessonCheck[b.dataset.lcr]; refresh(); });
      on("[data-ldone]", b => { const id = b.dataset.ldone, was = !!S().lessons[id]; S().lessons[id] = !was; cfg.persist(); refresh(); if (!was) cfg.toast("Lesson done ✔ +20 XP"); });
      on("[data-lnote]", b => { const l = LESSON[b.dataset.lnote]; cfg.note({ qid: "lesson-" + l.id, strand: UN[l.u].s, qtext: "Lesson " + no(l) + ": " + plain(l.t) }); });
      on("[data-wn]", b => { const i = +b.dataset.wn; workedShown[i] = (workedShown[i] || 0) + 1; refresh(); });
      on("[data-wa]", b => { workedShown[+b.dataset.wa] = P.WORKED[+b.dataset.wa].s.length; refresh(); });
      on("[data-wr]", b => { workedShown[+b.dataset.wr] = 0; refresh(); });
      on("[data-msel]", b => { modelSel = b.dataset.msel; refresh(); });
      wireLinks(); wireGuided(); mountModels();
    }
    function wireLinks() {
      on("[data-uq]", b => cfg.startQuiz(UN[b.dataset.uq].s, b.dataset.uqdiff || "any"));
      on("[data-written]", b => startWritten("practice", b.dataset.written));
      views.querySelectorAll("[data-lesson]").forEach(a => { a.onclick = e => { e.preventDefault(); cfg.go("study", { lesson: a.dataset.lesson }); }; });
    }

    /* ================= guided problems ================= */
    let guidedSel = null; const guided = {};
    const guidedNow = () => { const g = P.GUIDED.find(x => x.id === guidedSel) || P.GUIDED[0]; return [g, guided[g.id] || (guided[g.id] = { step: 0, wrong: 0, miss: 0, vals: [] })]; };
    function guidedHTML() {
      const [g, st] = guidedNow(), fin = st.step >= g.steps.length;
      return `<p style="font-size:.9rem">Most marks are lost on <b>method</b>, not final answers. Work each step yourself; the app checks every value, so you find out exactly where an error happens. Type fractions as 3/4.</p>
        <div class="lenrow">${P.GUIDED.map(x => `<button class="lenbtn ${x.id === g.id ? "sel" : ""}" data-gsel="${x.id}">${guided[x.id] && guided[x.id].step >= x.steps.length ? "✔ " : ""}${UN[x.u].ic} ${M(x.t)}</button>`).join("")}</div>
        <div class="card" style="padding:14px;margin-top:12px">
          <div class="qtext m">${M(g.p)}</div>
          ${g.steps.map((s, i) => i < st.step
            ? `<div class="gd-step done"><b>Step ${i + 1} ✔</b> <span class="m">${M(s.q)}</span><div class="why m">→ <b class="mono">${s.un === "$" ? "$" : ""}${esc(st.vals[i].replace(/^\$/, ""))}</b>${s.un && s.un !== "$" ? " " + esc(s.un) : ""} · ${M(s.why)}</div></div>`
            : i === st.step
            ? `<div class="gd-step cur"><b>Step ${i + 1} of ${g.steps.length}</b> <span class="m">${M(s.q)}</span>
                <div class="gd-row">${s.un === "$" ? "<span>$</span>" : ""}<input id="gd-in" class="field mono" autocomplete="off" aria-label="Answer for step ${i + 1}" style="width:150px">${s.un && s.un !== "$" ? `<span>${esc(s.un)}</span>` : ""}<button class="btn primary" id="gd-check">Check</button>${st.wrong >= 2 ? `<button class="btn ghost" id="gd-show">Show me</button>` : ""}</div>
                <p class="note hidden" id="gd-err" role="alert">I couldn't read that number. Try forms like 12, 2.5 or 3/4.</p>
                ${st.wrong ? `<div class="explain bad" style="margin-top:8px" role="status"><b>Not yet${st.wrong >= 2 ? " (try once more or select Show me)" : ""}.</b> <span class="m">💡 ${M(s.h)}</span></div>` : ""}</div>`
            : `<div class="gd-step" style="opacity:.45"><b>Step ${i + 1}</b> 🔒</div>`).join("")}
          ${fin ? `<div class="explain good celebrate"><b>Solved! 🎉</b> ${st.miss ? `You needed help on ${st.miss} step${st.miss === 1 ? "" : "s"}. Redo it tomorrow from memory to lock it in.` : "Every step right on the first go."}</div>
            <div class="gd-row"><button class="btn soft" id="gd-reset">↻ Try again</button><button class="btn primary" data-uq="${g.u}" data-uqdiff="4">🔥 Challenge questions on ${esc(UN[g.u].s)} →</button></div>` : ""}
        </div>`;
    }
    function wireGuided() {
      const [g, st] = guidedNow(), inp = $("#gd-in");
      on("[data-gsel]", b => { guidedSel = b.dataset.gsel; refresh(); });
      const focus = val => { const n = $("#gd-in"); if (n) { if (val !== undefined) n.value = val; n.focus({ preventScroll: true }); } };
      const advance = (val, missed) => {
        st.vals[st.step] = val; st.step++; st.wrong = 0; if (missed) st.miss++;
        if (st.step === g.steps.length) { bump("guided"); track("guided_completed"); cfg.persist(); }
        refresh(); focus();
      };
      if (inp) {
        const s = g.steps[st.step];
        const check = () => {
          const raw = inp.value.trim(), v = parseNum(raw); if (!raw) return;
          if (!isFinite(v)) { $("#gd-err").classList.remove("hidden"); return; } // unreadable is not a wrong answer
          if (numOk(s, v)) advance(raw, st.wrong > 0); else { st.wrong++; refresh(); focus(raw); }
        };
        $("#gd-check").onclick = check;
        inp.onkeydown = e => { if (e.key === "Enter") check(); };
        if ($("#gd-show")) $("#gd-show").onclick = () => advance(s.show || String(s.ans), true);
      }
      if ($("#gd-reset")) $("#gd-reset").onclick = () => { delete guided[g.id]; refresh(); };
    }

    /* ================= interactive models and concept maps ================= */
    let modelSel = P.MODELS[0][0], modelsMod = null, modelBumpAt = 0;
    function mountModels() {
      const visible = Array.from(views.querySelectorAll("[data-model]")).some(el => el.offsetParent);
      if (visible && Date.now() - modelBumpAt > 60000) { modelBumpAt = Date.now(); bump("model"); cfg.persist(); }
      if (!views.querySelector("[data-model],[data-cmap]")) return;
      (modelsMod = modelsMod || import("/prep-models.js"))
        .then(m => m.mountAll(views, P.MAPS))
        .catch(() => { modelsMod = null; views.querySelectorAll("[data-model],[data-cmap]").forEach(el => { if (!el.dataset.mounted) el.innerHTML = `<p class="note">This interactive model couldn't load. Check your connection and reopen this section.</p>`; }); });
    }

    /* ================= Daily Review ================= */
    let cardSel = { deck: "all", unit: "any" }, cardRun = null;
    function cardDeck() {
      const cards = [];
      // ids come from the text, not the position, so adding a formula later never moves a student's saved progress
      P.FORMULAS.forEach(f => cards.push({ id: "f:" + f[0] + ":" + plain(f[1]).slice(0, 40), deck: "formulas", u: f[0], kind: "📐 Formula or fact", front: f[1], back: f[2] }));
      P.GLOSSARY.forEach(g => cards.push({ id: "g:" + plain(g[0]).slice(0, 40), deck: "glossary", u: g[2] || null, kind: "📖 Term", front: g[0], back: g[1] }));
      missedPool().forEach(q => cards.push({ id: "q:" + q.id, deck: "missed", u: byStrand[q.strand] ? byStrand[q.strand].id : null, kind: "🔁 Missed question", front: esc(q.q),
        back: "<b>Answer:</b> " + esc(q.opts[q.ans]) + (q.n ? "<br><b>What to notice:</b> " + esc(q.n) : "") + "<br>" + esc(q.exp) }));
      return cards;
    }
    function cardStatus() {
      normalize();
      const now = Date.now(), rec = S().cards, all = cardDeck();
      const mine = all.filter(c => (cardSel.deck === "all" || c.deck === cardSel.deck) && (cardSel.unit === "any" || c.u === cardSel.unit));
      const boxes = [0, 0, 0, 0, 0, 0]; mine.forEach(c => { if (rec[c.id]) boxes[rec[c.id].b]++; });
      const isDue = c => rec[c.id] && rec[c.id].d <= now;
      return { mine, due: mine.filter(isDue), fresh: mine.filter(c => !rec[c.id]), boxes, dueAll: all.filter(isDue).length };
    }
    function renderCards() {
      if (cardRun && cardRun.i < cardRun.q.length) return renderCardFace();
      const st = cardStatus(), learned = st.boxes.slice(3).reduce((x, y) => x + y, 0), tracked = st.boxes.reduce((x, y) => x + y, 0), todo = st.due.length + st.fresh.length;
      const chip = (k, v, l, cur) => `<button class="lenbtn ${cur === v ? "sel" : ""}" aria-pressed="${cur === v}" data-${k}="${v}">${l}</button>`;
      views.innerHTML = `
      <div class="viewhead"><h2>🃏 Daily Review</h2><p>Short, spaced flashcard sessions. Cards you recall come back later and later; cards you miss come back soon. Five minutes is plenty.</p></div>
      <div class="card">
        <div class="lenrow">${[["all", "All cards"], ["formulas", "📐 Formulas & facts"], ["glossary", "📖 Glossary"], ["missed", "🔁 My missed questions"]].map(([v, l]) => chip("deck", v, l, cardSel.deck)).join("")}</div>
        <div class="lenrow" style="margin-top:8px">${chip("cu", "any", "Any strand", cardSel.unit)}${P.UNITS.map(u => chip("cu", u.id, u.ic + " " + esc(u.short || u.s), cardSel.unit)).join("")}</div>
        <div class="spacer"></div>
        <div class="statrow" style="justify-content:flex-start">
          <div class="stat"><div class="v">${st.due.length}</div><div class="l">due now</div></div>
          <div class="stat"><div class="v">${st.fresh.length}</div><div class="l">new</div></div>
          <div class="stat"><div class="v">${learned}</div><div class="l">well learned</div></div>
          <div class="stat"><div class="v">${S().reviews}</div><div class="l">reviews done</div></div>
        </div>
        <h4 style="margin-top:14px">Memory strength of this deck</h4>
        <div class="boxbar" role="img" aria-label="${st.boxes.map((n, i) => n + " cards in box " + i).join(", ")}">${tracked ? st.boxes.map((n, i) => n ? `<span style="width:${100 * n / tracked}%;background:${BOX_COLORS[i]}"></span>` : "").join("") : ""}</div>
        <div class="boxlegend">${["Again", "1 day", "3 days", "1 week", "2 weeks", "1 month"].map((l, i) => `<span><i style="background:${BOX_COLORS[i]}"></i>${l}: ${st.boxes[i]}</span>`).join("")}</div>
        ${st.mine.length ? "" : `<p class="note" style="margin-top:10px">${cardSel.deck === "missed" ? "No missed questions here yet. Questions you get wrong in quizzes land here automatically." : "No cards match this filter."}</p>`}
        <div class="spacer"></div>
        <button class="btn primary" id="fc-start" ${todo ? "" : "disabled"}>${todo ? [st.due.length ? `Review ${Math.min(st.due.length, 20)} due card${st.due.length === 1 ? "" : "s"}` : "", st.fresh.length ? `${Math.min(st.fresh.length, 10)} new` : ""].filter(Boolean).join(" + ") + " →" : "All caught up for today ✔"}</button>
      </div>`;
      on("[data-deck]", b => { cardSel.deck = b.dataset.deck; renderCards(); });
      on("[data-cu]", b => { cardSel.unit = b.dataset.cu; renderCards(); });
      $("#fc-start").onclick = () => {
        track("review_started");
        cardRun = { q: cfg.shuffle(st.due).slice(0, 20).concat(cfg.shuffle(st.fresh).slice(0, 10)), i: 0, flipped: false, got: 0 };
        renderCardFace();
      };
    }
    function renderCardFace() {
      const run = cardRun, c = run.q[run.i];
      views.innerHTML = `
      <div class="viewhead"><h2>🃏 Daily Review</h2><p>Card ${run.i + 1} of ${run.q.length} · say or write the answer before you flip.</p></div>
      <div class="fc-wrap">
        <div class="fc ${run.flipped ? "flipped" : ""}" id="fc">
          <div class="fc-face front" aria-hidden="${run.flipped}"><span class="kind">${c.kind}${c.u ? " · " + esc(UN[c.u].s) : ""}</span><div class="big m">${M(c.front)}</div><span class="note">What's the ${c.deck === "formulas" ? "formula or rule" : c.deck === "glossary" ? "meaning" : "answer"}?</span></div>
          <div class="fc-face back" aria-hidden="${!run.flipped}"><span class="kind">Answer</span><div class="ans m">${M(c.back)}</div></div>
        </div>
        <div class="fc-actions">${run.flipped
          ? `<button class="btn soft" data-rate="0">↺ Again <span class="note">(1)</span></button><button class="btn ghost" data-rate="1">≈ Almost <span class="note">(2)</span></button><button class="btn primary" data-rate="2">✔ Got it <span class="note" style="color:inherit">(3)</span></button>`
          : `<button class="btn primary" id="fc-flip">Show answer <span class="note" style="color:inherit">(space)</span></button>`}
          <button class="btn soft" id="fc-stop">Finish</button></div>
      </div>`;
      const fc = $("#fc"); fc.style.minHeight = Math.max(230, ...Array.from(fc.children).map(x => x.scrollHeight)) + "px";
      const flip = () => { run.flipped = true; renderCardFace(); };
      const rate = r => {
        const s = S(), rec = s.cards[c.id] || { b: 0 }, now = Date.now();
        const b = r === 2 ? Math.min(rec.b + 1, 5) : r === 1 ? Math.max(rec.b, 1) : 0;
        s.cards[c.id] = { b, d: now + (r === 0 ? 0 : BOX_DAYS[b] * DAY - 36e5), t: now };
        s.reviews++; if (r === 2) { run.got++; s.recalled++; }
        if (r === 0) run.q.push(c); // missed cards come back at the end of this session
        run.i++; run.flipped = false; cfg.persist();
        if (run.i >= run.q.length) finishCards(); else renderCardFace();
      };
      if ($("#fc-flip")) $("#fc-flip").onclick = flip;
      on("[data-rate]", b => rate(+b.dataset.rate));
      $("#fc-stop").onclick = finishCards;
      document.onkeydown = e => {
        if (!cardRun || !$("#fc") || e.target.closest("input,textarea,select")) return;
        if (!run.flipped && (e.key === " " || e.key === "Enter") && !e.target.closest("button")) { e.preventDefault(); flip(); }
        else if (run.flipped && ["1", "2", "3"].includes(e.key)) rate(+e.key - 1);
      };
    }
    function finishCards() {
      const run = cardRun; cardRun = null; document.onkeydown = null;
      if (run && run.i) cfg.toast(`Review done: ${run.got} recalled ✔ · +${run.got * 2} XP`);
      renderCards();
    }

    /* ================= score trend ================= */
    function trendHTML() {
      const att = S().attempts.slice(-20), n = att.length;
      if (n < 3) return `<div class="card breakdown trend"><h3 style="margin-bottom:6px">📈 Score trend</h3><div class="emptystate">After 3 sessions your score trend appears here, plotted against the ${pass}% pass line.</div></div><div class="spacer"></div>`;
      const W = 420, H = 210, L = 34, R = 74, T = 10, B = 22, X = i => L + i * (W - L - R - 46) / (n - 1), Y = p => T + (100 - p) * (H - T - B) / 100;
      const bands = [[pass + 10, 100, "#0f6b6e", "comfortable"], [pass, pass + 10, "#7fa37f", "passing"], [pass - 15, pass, "#d9a441", "close"]];
      const avg = att.map((_, i) => { const w = att.slice(Math.max(0, i - 4), i + 1); return w.reduce((x, a) => x + a.pct, 0) / w.length; }), cur = avg[n - 1];
      const weak = P.UNITS.map(u => { let c = 0, t = 0; S().attempts.slice(-15).forEach(a => { const v = (a.strands || {})[u.s]; if (v) { c += v.c; t += v.t; } }); return { u, t, p: t ? Math.round(100 * c / t) : null }; }).filter(x => x.t >= 4).sort((a, b) => a.p - b.p)[0];
      const msg = cur >= pass + 10 ? `Your recent average is <b>${Math.round(cur)}%</b>, comfortably above the ${pass}% line. Keep it there with 🔥 Challenge questions.`
        : cur >= pass ? `Your recent average is <b>${Math.round(cur)}%</b>, above the ${pass}% line. A little more cushion makes test day calmer.`
        : `Your recent average is <b>${Math.round(cur)}%</b>. The line is ${pass}%, so you have about <b>${Math.ceil(pass - cur)} points</b> to go. One strand at a time is the quickest way there.`;
      return `<div class="card breakdown trend"><h3 style="margin-bottom:6px">📈 Score trend <span class="note">(last ${n} sessions)</span></h3>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Score trend: recent average ${Math.round(cur)} percent over ${n} sessions, pass line ${pass} percent">
          ${bands.map(([a, b, c, l]) => `<rect x="${L}" y="${Y(b)}" width="${W - L - R}" height="${Y(a) - Y(b)}" fill="${c}" class="tr-band" style="fill-opacity:.2"/><text x="${W - R + 6}" y="${(Y(a) + Y(b)) / 2 + 4}" class="tr-lbl">${l}</text>`).join("")}
          <path d="M${L} ${Y(pass)}H${W - R}" class="tr-proj"/>
          ${[0, 50, pass, 100].map(p => `<text x="${L - 6}" y="${Y(p) + 4}" text-anchor="end" class="tr-lbl">${p}</text>`).join("")}
          <path d="M${L} ${T}V${H - B}H${W - R}" fill="none" stroke="currentColor" stroke-opacity=".35"/>
          ${att.map((a, i) => `<circle cx="${X(i)}" cy="${Y(a.pct)}" r="${a.kind === "mock" ? 5.5 : 3.5}" class="${a.kind === "mock" ? "tr-m" : "tr-q"}"><title>${esc(a.label)}: ${a.pct}%</title></circle>`).join("")}
          <path d="${avg.map((p, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p).toFixed(1)).join(" ")}" class="tr-avg"/>
          <text x="${L}" y="${H - 6}" class="tr-lbl">older</text><text x="${W - R}" y="${H - 6}" text-anchor="end" class="tr-lbl">latest</text>
        </svg>
        <p class="note">● quiz &nbsp; <span style="color:var(--coral)">●</span> full or mini test &nbsp; solid line: 5-session average &nbsp; dashed: pass line</p>
        <p style="font-size:.92rem;margin-top:8px">${msg}</p>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">${weak && weak.p < 90 ? `<button class="btn primary" data-uq="${weak.u.id}">Practise ${weak.u.ic} ${esc(weak.u.s)} (${weak.p}%) →</button>` : ""}<button class="btn ghost" data-kgo="cards">🃏 Daily review</button></div>
      </div><div class="spacer"></div>`;
    }
    function lessonProgressHTML() {
      return `<div class="card breakdown"><h3 style="margin-bottom:6px">📖 Lessons completed <span class="note">(${lessonsDone()} of ${P.LESSONS.length})</span></h3>
        ${P.UNITS.map(u => { const ls = P.LESSONS.filter(l => l.u === u.id), d = ls.filter(l => S().lessons[l.id]).length, p = Math.round(100 * d / ls.length);
          return `<div class="bar-row"><span>${u.ic} ${esc(u.s)} (${d}/${ls.length})</span><div class="bar-track"><div class="bar-fill" style="width:${p}%"></div></div><span class="bar-pct">${p}%</span></div>`; }).join("")}</div><div class="spacer"></div>`;
    }
    function wireProgress() { wireLinks(); on("[data-kgo]", b => cfg.go(b.dataset.kgo)); }

    /* ================= home ================= */
    const lessonsDone = () => P.LESSONS.filter(l => (S().lessons || {})[l.id]).length;
    function homeWeekHTML(title, text) {
      const wk = cfg.planWeek(), ids = wk !== null && wk >= 0 ? P.PLAN8[wk] : null;
      const next = ids && ids.length ? ids.map(id => LESSON[id]) : P.LESSONS.filter(l => !S().lessons[l.id]).slice(0, 3);
      if (!next.length) return "";
      return `<div class="card thisweek"><h3>${ids && ids.length ? "🗓 This week: " + esc(title) : "📖 Next lessons"}</h3>${ids && ids.length ? `<p class="note" style="margin:4px 0 8px">${esc(text)}</p>` : ""}
        <div class="linkrow">${next.map(l => `<a href="#" data-lesson="${l.id}">${S().lessons[l.id] ? "✔ " : ""}${no(l)} ${M(l.t)}</a>`).join("")}</div></div>`;
    }
    function homeCardHTML() {
      const n = cardStatus().dueAll;
      return `<div class="card homecard c-study" data-go="cards"><h3>🃏 Daily Review</h3><p>${n ? `<b>${n} card${n === 1 ? "" : "s"} due today.</b> ` : ""}Spaced flashcards for every formula, key term and question you've missed. Five minutes a day.</p><div class="go">Start reviewing →</div></div>`;
    }

    /* ================= cheatsheet additions ================= */
    function cheatHTML() {
      return `<div class="card cheat-card"><h3>📋 Rules and facts by strand</h3><p class="note">The same set as your Daily Review cards.</p>${P.UNITS.map(u => `<h4 class="fsh">${u.ic} ${esc(u.s)}</h4><div class="tablewrap"><table class="ftable">${P.FORMULAS.filter(f => f[0] === u.id).map(f => `<tr><td>${M(f[1])}</td><td class="m">${M(f[2])}</td></tr>`).join("")}</table></div>`).join("")}</div>
      <div class="card cheat-card"><h3>🧭 Test-day strategies</h3><div class="factgrid">${P.STRATEGIES.map(s => `<div class="fact">${M(s)}</div>`).join("")}</div></div>
      <div class="card cheat-card"><h3>📖 Glossary</h3><div class="factgrid">${P.GLOSSARY.map(g => `<div class="fact"><b>${M(g[0])}</b><br><span class="m">${M(g[1])}</span></div>`).join("")}</div></div>`;
    }

    /* ================= written practice: the student marks each answer out of 3 ================= */
    const W3 = 3, SIM_MIN = 120;
    const wKey = () => cfg.draftKey();
    let written = null; // { mode, ids, i, ans[], marks[][], phase: "write" | "mark", started, used }
    const wq = id => P.WRITTEN.find(q => q.id === id);
    function saveDraft() { try { if (written) localStorage.setItem(wKey(), JSON.stringify(written)); else localStorage.removeItem(wKey()); } catch (e) { /* storage full or off: the session still works in memory */ } }
    function loadDraft() {
      if (written) return written;
      try { const d = JSON.parse(localStorage.getItem(wKey()) || "null"); if (d && Array.isArray(d.ids) && d.ids.length && d.ids.every(wq) && Array.isArray(d.ans) && Array.isArray(d.marks)) written = d; } catch (e) { /* unreadable draft: start fresh */ }
      return written;
    }
    function pickWritten(pool, n, key) {
      const s = S(), seen = new Set(s.seen[key] || []); let un = pool.filter(q => !seen.has(q.id));
      if (un.length < n) { s.seen[key] = []; un = cfg.shuffle(un).concat(cfg.shuffle(pool.filter(q => seen.has(q.id)))); } else un = cfg.shuffle(un);
      const got = un.slice(0, n); s.seen[key] = (s.seen[key] || []).concat(got.map(q => q.id)); return got;
    }
    function startWritten(mode, unitId) {
      const sim = mode === "sim"; let qs = [];
      if (sim) P.UNITS.forEach(u => { qs = qs.concat(pickWritten(P.WRITTEN.filter(q => q.strand === u.s), 3, "written-" + u.id)); });
      else qs = unitId && UN[unitId] ? pickWritten(P.WRITTEN.filter(q => q.strand === UN[unitId].s), 3, "written-" + unitId) : cfg.shuffle(P.UNITS).slice(0, 3).map(u => pickWritten(P.WRITTEN.filter(q => q.strand === u.s), 1, "written-" + u.id)[0]);
      if (sim) qs = cfg.shuffle(qs);
      written = { mode, ids: qs.map(q => q.id), i: 0, ans: qs.map(() => ""), marks: qs.map(() => []), phase: "write", started: Date.now(), used: 0 };
      bump("challenge"); cfg.persist(); saveDraft(); renderWritten();
    }
    const usedSec = () => written.phase === "write" || written.mode !== "sim" ? Math.floor((Date.now() - written.started) / 1000) : written.used;
    function writtenIntroHTML() {
      const d = loadDraft();
      return `<div class="card"><h3 style="margin-bottom:8px">✍️ Written practice <span class="note">(like the real assessment)</span></h3>
        <p style="font-size:.93rem">The real assessment is written, so this is the closest rehearsal here. Solve on paper or type your work, then compare it with a full solution and a second strategy, and give yourself up to 3 marks. No calculator and no hints.</p>
        ${d ? `<div class="explain good" style="margin-top:10px"><b>You have a set in progress.</b> ${d.mode === "sim" ? "Written simulation" : "Written practice"}, question ${d.i + 1} of ${d.ids.length}.<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="wr-resume">Continue</button><button class="btn soft" id="wr-drop">Start over instead</button></div></div>`
          : `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn coral" id="wr-sim">Written simulation · 15 questions · 45 marks</button><button class="btn ghost" id="wr-prac">Short written practice · 3 questions</button></div>
        <p class="note" style="margin-top:10px">The simulation shows a 2-hour clock and keeps solutions hidden until you finish writing. You can leave and come back on this device. The short practice shows each solution right away.</p>`}</div>`;
    }
    function wireWrittenIntro() {
      const b = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
      b("#wr-sim", () => startWritten("sim")); b("#wr-prac", () => startWritten("practice"));
      b("#wr-resume", renderWritten); b("#wr-drop", () => { written = null; saveDraft(); cfg.go("mock"); });
    }
    function renderWritten() {
      const w = written, q = wq(w.ids[w.i]), sim = w.mode === "sim", last = w.i === w.ids.length - 1, marking = w.phase === "mark";
      const got = w.marks[w.i].filter(Boolean).length, answered = w.ans.filter(a => a.trim()).length;
      const clock = () => { const s = usedSec(), left = SIM_MIN * 60 - s, f = v => Math.floor(v / 3600) + ":" + String(Math.floor(v % 3600 / 60)).padStart(2, "0") + ":" + String(v % 60).padStart(2, "0"); return sim ? (left >= 0 ? "⏱ " + f(left) + " left" : "⏱ " + f(-left) + " over 2 h") : "⏱ " + f(s); };
      views.innerHTML = `
      <div class="qtop"><div class="qmeta"><span class="pill teal">${byStrand[q.strand].ic} ${esc(q.strand)}</span><span class="pill gold">✍️ 3 marks</span><span class="note mono">${w.i + 1} / ${w.ids.length}</span></div><span class="timerchip" id="wr-clock">${clock()}</span></div>
      <div class="qprog">${w.ids.map((_, k) => `<span class="qdot${k === w.i ? " cur" : marking ? " done" : w.ans[k].trim() ? " done" : ""}"></span>`).join("")}</div>
      <div class="card" style="margin-top:14px">
        <div class="qtext m">${M(q.q)}</div>
        <label for="wr-in" class="note">Your working. If you solved it on paper, note your answer here.</label>
        <textarea id="wr-in" class="field" rows="6" style="width:100%;margin-top:6px" ${marking ? "disabled" : ""}>${esc(w.ans[w.i])}</textarea>
        ${marking ? `
        <div class="explain good"><b>Full solution</b><ol class="steps">${q.s.map(x => `<li class="m">${M(x)}</li>`).join("")}</ol><p style="margin-top:6px"><b>Answer:</b> <span class="m">${M(q.a)}</span></p></div>
        <div class="explain notice" style="margin-top:10px"><b>🔁 A second strategy</b><br><span class="m">${M(q.alt)}</span></div>
        <fieldset class="wr-marks"><legend>Mark your work (${got} of ${W3})</legend>${q.chk.map((c, k) => `<label class="chk"><input type="checkbox" data-wm="${k}" ${w.marks[w.i][k] ? "checked" : ""}> <span class="m">${M(c)}</span></label>`).join("")}</fieldset>` : ""}
        <div class="qactions"><button class="btn soft" id="wr-exit">Save &amp; exit</button><span>
          ${w.i > 0 ? `<button class="btn ghost" id="wr-back">← Back</button>` : ""}
          ${!sim && !marking ? `<button class="btn primary" id="wr-show">Show the solution</button>` : last ? `<button class="btn primary" id="wr-end">${marking ? "Finish and see my mark" : "Finish writing"}</button>` : `<button class="btn primary" id="wr-next">Next →</button>`}</span></div>
        ${sim && !marking && last ? `<p class="note" id="wr-left" style="margin-top:8px">${answered} of ${w.ids.length} have something written. You can still go back.</p>` : ""}
      </div>`;
      clearInterval(global.__wt);
      global.__wt = setInterval(() => { const t = $("#wr-clock"); if (t) t.textContent = clock(); else clearInterval(global.__wt); }, 1000);
      const inp = $("#wr-in");
      inp.oninput = () => { w.ans[w.i] = inp.value; saveDraft(); };
      const move = d => { w.i += d; if (!sim) w.phase = w.marks[w.i].seen || w.marks[w.i].length ? "mark" : "write"; saveDraft(); renderWritten(); global.scrollTo({ top: 0 }); };
      const b = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
      b("#wr-next", () => move(1)); b("#wr-back", () => move(-1));
      b("#wr-show", () => { w.phase = "mark"; w.marks[w.i] = [false, false, false]; saveDraft(); renderWritten(); });
      b("#wr-exit", () => { saveDraft(); clearInterval(global.__wt); cfg.go("mock"); cfg.toast("Saved on this device. Continue any time."); });
      b("#wr-end", () => {
        if (!marking) { w.used = usedSec(); w.phase = "mark"; w.i = 0; saveDraft(); renderWritten(); global.scrollTo({ top: 0 }); cfg.toast("Pencils down. Now mark each answer."); }
        else finishWritten();
      });
      views.querySelectorAll("[data-wm]").forEach(c => { c.onchange = () => { w.marks[w.i][+c.dataset.wm] = c.checked; saveDraft(); $(".wr-marks legend").textContent = `Mark your work (${w.marks[w.i].filter(Boolean).length} of ${W3})`; }; });
    }
    function finishWritten() {
      const w = written, sim = w.mode === "sim", strands = {}; let score = 0; clearInterval(global.__wt);
      const rows = w.ids.map((id, k) => { const q = wq(id), g = w.marks[k].filter(Boolean).length; strands[q.strand] = strands[q.strand] || { c: 0, t: 0 }; strands[q.strand].c += g; strands[q.strand].t += W3; score += g; return { q, g }; });
      const total = w.ids.length * W3, pct = Math.round(100 * score / total), need = Math.ceil(total * pass / 100);
      const attempt = { t: Date.now(), kind: sim ? "mock" : "quiz", label: sim ? "Written simulation" : "Written practice", score, total, qn: w.ids.length, pct, dur: sim ? w.used : usedSec(), strands };
      written = null; saveDraft(); cfg.finish(attempt);
      const weak = rows.filter(r => r.g < W3);
      views.innerHTML = `<div class="viewhead"><h2>${attempt.label} complete</h2><p>You gave yourself <b>${score} of ${total} marks</b> (${pct}%).</p></div>
        <div class="card"><div class="passline ${score >= need ? "pass" : "keep"}">${score >= need ? "✔ At or above the " + pass + "% line" : `The ${pass}% line is ${need} of ${total} marks`}</div>
        <div style="margin-top:12px">${rows.map((r, k) => `<div class="attempt-row"><span class="m">${k + 1}. ${M(r.q.t)}<br><span class="when">${esc(r.q.strand)}</span></span><span class="score ${r.g === W3 ? "good" : r.g ? "mid" : "low"}">${r.g}/${W3}</span></div>`).join("")}</div>
        <p style="font-size:.92rem;margin-top:12px">${weak.length ? "Redo the ones under 3 marks from memory in a day or two. Most lost marks are missing steps or units, and those are quick to win back." : "Full marks on every question. Try a set from another strand next."}</p>
        <p class="note" style="margin-top:6px">You marked this yourself against a checklist, so treat it as a guide. The real assessment is marked by Lakehead with its own scheme.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn primary" data-kgo="mock">Another set</button><button class="btn ghost" data-kgo="home">Back home</button></div></div>`;
      on("[data-kgo]", b => cfg.go(b.dataset.kgo)); global.scrollTo({ top: 0 });
    }

    views.addEventListener("lm-open-lesson", e => cfg.go("study", { lesson: e.detail }));
    normalize();
    return { lessonLabel: id => no(LESSON[id]), normalize, fields, recordAnswer, missedPool, weakOption, sections, sectionHTML, planLessons, open, scrollTo, wireStudy, renderCards, trendHTML, lessonProgressHTML, wireProgress, wireLinks, homeWeekHTML, homeCardHTML, cheatHTML, lessonsDone, writtenIntroHTML, wireWrittenIntro };
  }

  const api = { create, extendBank, merge, mergeCards, parseNum, numOk, plain, M };
  global.LMPrep = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
