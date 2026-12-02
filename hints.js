/* LogicManse hints helper: staged hints and the "What to notice" box for Challenge questions.

   A question's `h` is a string (one hint, as before) or an array of up to 3 strings (topic, then method, then first
   step). `n` is an optional "What to notice" line shown at the top of the worked solution. All text passes through
   the course page's markup renderer M. Pure functions only, so they are unit tested in Node. */
(function (global) {
  "use strict";
  const MAX_HINTS = 3;

  function list(q) {
    const h = q && q.h;
    const raw = typeof h === "string" ? [h] : Array.isArray(h) ? h : [];
    return raw.filter(x => typeof x === "string" && x.trim()).map(x => x.trim()).slice(0, MAX_HINTS);
  }

  function canMore(q, shown) {
    return (shown | 0) < list(q).length;
  }

  function boxHtml(q, shown, M) {
    const all = list(q), n = Math.min(shown | 0, all.length);
    if (n <= 0) return "";
    const numbered = all.length > 1;
    const rows = all.slice(0, n).map((x, i) => `<div class="m">${numbered ? (i + 1) + ". " : ""}${M(x)}</div>`).join("");
    return `<div class="explain hintbox"><b>💡 Hint</b>${rows}</div>`;
  }

  function noticeHtml(q, M) {
    const n = q && typeof q.n === "string" ? q.n.trim() : "";
    return n ? `<div class="explain notice"><b>🔎 What to notice</b><br><span class="m">${M(n)}</span></div>` : "";
  }

  const api = { list: list, canMore: canMore, boxHtml: boxHtml, noticeHtml: noticeHtml };
  global.LMHints = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
