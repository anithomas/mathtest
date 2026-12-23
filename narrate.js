/* The tutor's voice for lessons and worked examples. Adds a "Listen" button to every lesson ([data-lid]) and worked
   example (.worked) whose recording is in /<COURSE>/media/voice/. The line being read is highlighted, and in a worked
   example each step appears as the tutor reaches it. Nothing plays until the student presses the button.
   Recordings and their timings are made by narration/build.mjs. */
(() => {
  const course = location.pathname.split("/")[1], base = `/${course}/media/voice/`;
  if (!/^[A-Z0-9]+$/.test(course) || typeof fetch !== "function") return;
  const SPEEDS = [1, 1.25, 1.5, 0.8], audio = new Audio();
  let index = null, now = null, line = "", speed = 1, asked = false; // now: the id being read, such as l-n-2 or w-3
  audio.preload = "none";
  try { speed = SPEEDS.find(s => s === Number(localStorage.getItem("lm-voice-speed"))) || 1; } catch { /* storage can be off */ }

  const style = document.createElement("style");
  style.textContent = `.nr{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0 12px}.nr button{min-height:44px;padding:8px 16px}.nr [hidden]{display:none!important}
.nr-t{font-size:.85rem;opacity:.8;font-variant-numeric:tabular-nums}
.nr-on{background:#fff3c4;color:#1b2430;border-radius:6px;box-shadow:0 0 0 5px #fff3c4}@media (forced-colors:active){.nr-on{outline:2px solid Highlight}}`;
  document.head.append(style);

  const idOf = box => {
    if (box.dataset.lid) return `l-${box.dataset.lid}`;
    const b = box.querySelector("[data-wn],[data-wr]"); // a worked example is known by the number on its buttons
    return b ? `w-${b.dataset.wn ?? b.dataset.wr}` : "";
  };
  const boxes = () => [...document.querySelectorAll("[data-lid],.worked")];
  const boxFor = id => boxes().find(b => idOf(b) === id);
  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  /* The part of the page that holds a line, by its name in the timings: big, how0, ex, ex1, watch; p, s0, m, tip */
  function element(box, id, at) {
    const n = Number(at.replace(/\D/g, "")), step = (list, i) => list?.querySelectorAll(":scope > li")[i];
    if (id[0] === "l") {
      const body = box.querySelector(".body"), example = body?.querySelector(":scope > .example");
      if (at === "big") return body?.querySelector(":scope > .big");
      if (at.startsWith("how")) return step(body?.querySelector(":scope > ol.steps"), n);
      if (at === "ex") return example?.querySelector("p.m");
      if (at.startsWith("ex")) return step(example?.querySelector("ol.steps"), n);
      return body?.querySelector(":scope > .explain.bad");
    }
    if (at === "p") return box.querySelector(":scope > p.m");
    if (at === "m") return box.querySelector(".explain.bad");
    if (at === "tip") return box.querySelector(".explain.good");
    return step(box.querySelector("ol.steps"), n);
  }

  function mark() {
    document.querySelectorAll(".nr-on").forEach(e => e.classList.remove("nr-on"));
    const box = now && boxFor(now);
    if (!box || !line) return;
    let el = element(box, now, line);
    if (!el && now[0] === "w") { // the tutor has reached a step the student has not opened yet
      const next = box.querySelector("[data-wn]");
      if (next) { next.click(); return; } // the page redraws the card, and the observer calls mark() again
    }
    if (!el) return;
    el.classList.add("nr-on");
    const r = el.getBoundingClientRect(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (r.bottom > innerHeight - 90 || r.top < 70) el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }

  function label() {
    for (const bar of document.querySelectorAll(".nr")) {
      const mine = bar.dataset.id === now, on = mine && !audio.paused, play = bar.firstElementChild, dur = index[bar.dataset.id].dur;
      const text = on ? "⏸ Pause the tutor" : mine && audio.currentTime > 0 && !audio.ended ? "▶ Carry on listening" : "🔊 Listen to the tutor";
      if (play.textContent !== text) play.textContent = text;
      bar.children[1].hidden = !mine;
      bar.children[2].textContent = `${speed}× speed`; bar.children[2].hidden = !mine;
      const time = mine ? `${clock(audio.currentTime)} / ${clock(dur)}` : clock(dur);
      if (bar.children[3].textContent !== time) bar.children[3].textContent = time;
    }
  }

  function stop() { audio.pause(); line = ""; mark(); label(); }
  function start(id, from) {
    if (now !== id) { now = id; line = ""; audio.src = `${base}${id}.m4a?v=${index[id].v}`; }
    else if (from === 0) { audio.currentTime = 0; line = ""; }
    document.querySelectorAll("video").forEach(v => v.pause());
    audio.defaultPlaybackRate = audio.playbackRate = speed;
    audio.play().catch(e => { if (e.name !== "AbortError") { const bar = boxFor(id)?.querySelector(".nr"); if (bar) bar.children[3].textContent = "The recording didn't load. Check your connection and try again."; } });
  }

  function tick() {
    if (!now) return;
    const box = boxFor(now), seen = box && (box.querySelector(".nr")?.offsetParent ?? null) !== null;
    if (!audio.paused && !seen) return stop(); // the lesson was closed, or the student left the page's section
    let at = "";
    for (const [name, t] of index[now].cues) if (t <= audio.currentTime + 0.05) at = name;
    if (!audio.paused && at !== line) { line = at; mark(); }
    label();
  }
  audio.addEventListener("timeupdate", tick);
  audio.addEventListener("play", label);
  audio.addEventListener("pause", label);
  audio.addEventListener("ended", () => { line = ""; mark(); audio.currentTime = 0; label(); });
  document.addEventListener("play", e => { if (e.target instanceof HTMLVideoElement && !audio.paused) stop(); }, true);

  function button(text, cls, click) {
    const b = document.createElement("button");
    b.type = "button"; b.className = `btn ${cls}`; b.textContent = text;
    b.addEventListener("click", e => { e.stopPropagation(); click(); });
    return b;
  }
  function addBars() {
    let added = false;
    for (const box of boxes()) {
      const id = idOf(box);
      if (!index[id] || box.querySelector(".nr")) continue;
      const bar = document.createElement("div"), time = document.createElement("span");
      bar.className = "nr"; bar.dataset.id = id; time.className = "nr-t";
      bar.append(
        button("", "soft", () => (now === id && !audio.paused ? audio.pause() : start(id))),
        button("↺ Start again", "ghost", () => start(id, 0)),
        button("", "ghost", () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; audio.playbackRate = speed; try { localStorage.setItem("lm-voice-speed", speed); } catch { /* not saved */ } label(); }),
        time);
      if (box.dataset.lid) box.querySelector(".body")?.prepend(bar); else box.querySelector(":scope > p.m")?.before(bar);
      added = true;
    }
    if (added) { label(); if (now && !audio.paused) mark(); }
  }

  let due = 0;
  new MutationObserver(() => {
    if (due) return;
    due = requestAnimationFrame(async () => {
      due = 0;
      if (!index) {
        if (asked || !document.querySelector("[data-lid],.worked")) return;
        asked = true;
        try { const r = await fetch(`${base}cues.json`); if (!r.ok) return; index = await r.json(); } catch { asked = false; return; }
      }
      addBars();
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
