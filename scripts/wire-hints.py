"""One-off patch: staged hints and the "What to notice" box in a course page (uses /hints.js).
usage: python scripts/wire-hints.py SCH4U/index.html MHF4U/index.html MCR3U/index.html
Every anchor must match exactly once or the script stops without writing that file."""
import sys

FALLBACK = (
    '<script src="/hints.js"></script>\n'
    '<script>window.LMHints = window.LMHints || { list: function (q) { return q && typeof q.h === "string" && q.h ? [q.h] : Array.isArray(q && q.h) ? q.h.filter(function (x) { return typeof x === "string" && x; }) : []; }, '
    'canMore: function (q, n) { return (n | 0) < window.LMHints.list(q).length; }, '
    'boxHtml: function (q, n, M) { var l = window.LMHints.list(q); return (n | 0) > 0 && l.length ? \'<div class="explain hintbox"><b>\\u{1F4A1} Hint</b><br><span class="m">\' + M(l.slice(0, n).join(" ")) + "</span></div>" : ""; }, '
    'noticeHtml: function () { return ""; } };</script>'
)

for path in sys.argv[1:]:
    s = open(path, encoding='utf-8', newline='').read()
    crlf = '\r\n' in s
    s = s.replace('\r\n', '\n')

    def rep(a, b):
        global s
        assert s.count(a) == 1, (path, a[:70], s.count(a))
        s = s.replace(a, b)

    # 1. load the helper (after the inline LMUsage fallback line)
    lines = s.split('\n')
    idx = [i for i, l in enumerate(lines) if 'window.LMUsage = window.LMUsage ||' in l]
    assert len(idx) == 1, (path, 'LMUsage fallback', len(idx))
    lines.insert(idx[0] + 1, FALLBACK)
    s = '\n'.join(lines)

    # 2. hint state is a count
    rep('hint: false, chk: {}', 'hint: 0, chk: {}')
    # 3. button: offered while more hints remain
    rep('q.h && !answered ? `<button class="toolbtn" id="tool-hint" title="Show a hint">',
        'LMHints.canMore(q, item.hint | 0) && !answered ? `<button class="toolbtn" id="tool-hint" title="${item.hint ? "Show another hint" : "Show a hint"}">')
    # 4. hint box
    rep('${item.hint && !answered ? `<div class="explain hintbox"><b>💡 Hint</b><br><span class="m">${M(q.h)}</span></div><div class="spacer"></div>` : ""}',
        '${(item.hint | 0) > 0 && !answered && LMHints.list(q).length ? LMHints.boxHtml(q, item.hint | 0, M) + `<div class="spacer"></div>` : ""}')
    # 5. click reveals one more hint
    rep('item.hint = true;', 'item.hint = Math.min(LMHints.list(q).length, (item.hint | 0) + 1);')
    # 6-8. What to notice: practice solution, review solution, missed-question card
    rep('const steps = `<ol class="steps">', 'const steps = LMHints.noticeHtml(q, M) + `<ol class="steps">')
    rep('<summary>Worked solution</summary><ol class="steps">', '<summary>Worked solution</summary>${LMHints.noticeHtml(q, M)}<ol class="steps">')
    rep('back: "<b>Answer:</b> " + ans + (q.s ?', 'back: "<b>Answer:</b> " + ans + (q.n ? "<br><b>What to notice:</b> " + q.n : "") + (q.s ?')
    # 9. style
    i = s.index('.explain.hintbox{')
    j = s.index('}', i) + 1
    s = s[:j] + '\n.explain.notice{background:var(--coral-tint);border:1px solid var(--line);margin:0 0 8px}' + s[j:]

    open(path, 'w', encoding='utf-8', newline='').write(s.replace('\n', '\r\n') if crlf else s)
    print('wired', path)
