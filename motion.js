/* Motion for interactive models: a Play button that moves a model's slider, so the picture changes over time.
   Every models.js calls addPlay(el) after it draws a model. Nothing moves until the student presses Play; moving any
   control, or leaving the section, stops it. With "reduce motion" on, the button moves one step per press instead.
   It moves the slider marked data-play, or the first one. data-play="off" on a model leaves the button out. */
const SECONDS = 7, REDUCED_STEPS = 8;
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const target = el => el.querySelector("input[type=range][data-play]") || [...el.querySelectorAll("input[type=range]")].find(x => !x.disabled && x.offsetParent !== null) || el.querySelector("input[type=range]");

export function addPlay(el) {
  if (el.dataset.play === "off" || !target(el) || el.querySelector(".mdl-play")) return;
  const b = document.createElement("button");
  b.type = "button"; b.className = "mdl-play btn soft";
  b.style.cssText = "margin-top:10px;min-height:44px";
  let timer = 0, paused = null; // paused: the value to carry on from
  const label = on => { b.textContent = on ? "⏸ Pause" : calm() ? "▶ Next step" : "▶ Play"; };
  const stop = () => { clearInterval(timer); timer = 0; label(false); };
  const set = (s, v) => { s.value = v; s.dispatchEvent(new Event("input", { bubbles: true })); };
  const range = s => { const min = Number(s.min || 0), max = Number(s.max || 100); return { min, max, step: Number(s.step) || 1 }; };
  b.addEventListener("click", () => {
    const s = target(el); if (!s) return;
    if (timer) { stop(); paused = s.value; return; }
    const { min, max, step } = range(s), atEnd = Number(s.value) >= max - step / 2;
    if (calm()) return set(s, atEnd ? min : Math.min(max, Number(s.value) + Math.max(step, (max - min) / REDUCED_STEPS)));
    // whole slider steps, at most 25 a second, so the picture shows only values a student could choose
    const steps = Math.max(1, Math.round((max - min) / step)), jump = Math.max(1, Math.ceil(steps / (SECONDS * 25)));
    let i = !atEnd && paused === s.value ? Math.round((Number(s.value) - min) / step) : 0; // otherwise the whole sweep
    paused = null;
    set(s, min + i * step); label(true);
    timer = setInterval(() => {
      const now = target(el);
      if (!b.isConnected || b.offsetParent === null || !now) return stop();
      i = Math.min(steps, i + jump); set(now, min + i * step);
      if (i >= steps) stop();
    }, Math.min(900, Math.max(40, SECONDS * 1000 / (steps / jump))));
  });
  el.addEventListener("input", e => { if (timer && e.isTrusted) stop(); });
  el.addEventListener("click", e => { if (timer && e.isTrusted && !b.contains(e.target)) stop(); });
  label(false);
  const controls = target(el).closest(".mdl-controls"); if (controls) controls.after(b); else el.append(b);
}
