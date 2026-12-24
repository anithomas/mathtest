// MCR3U · Infinite geometric series. 1/2 + 1/4 + 1/8 + … keeps adding forever and still never passes 1.
export const meta = { title: 'Adding forever, but never past 1', course: 'MCR3U', tail: 2.4 };

export const script = [
  { id: 'ask', say: 'Add a half, a quarter, an eighth, and never stop. Does the total grow forever?', show: 'Add 1/2, 1/4, 1/8, and never stop. Does the total grow forever?' },
  { id: 'tray', say: 'Here is a tray that holds exactly one. Start with half a block of chocolate.', show: 'Here is a tray that holds exactly 1. Start with half a block of chocolate.', gap: .5 },
  { id: 'fill', say: 'A quarter fills half of the space that is left. An eighth fills half of what is left after that.', show: '1/4 fills half of the space that is left. 1/8 fills half of what is left after that.', gap: .4 },
  { id: 'more', say: 'Every new piece does the same. It fills half of the gap, and only half.', gap: 1.1 },
  { id: 'never', say: 'So the pieces never run out, but the tray never overflows. The total gets as close to one as you like.', show: 'So the pieces never run out, but the tray never overflows. The total gets as close to 1 as you like.', gap: .6 },
  { id: 'form', say: 'That is the formula: first term, divided by one minus the ratio. A half, over a half, is one.', show: 'That is the formula: first term ÷ (1 − ratio). 1/2 over 1/2 is 1.', gap: .5 },
  { id: 'rule', say: 'It only works when the ratio is between minus one and one.', show: 'It only works when the ratio is between −1 and 1.' },
];

export const beats = (at, end) => { const m = at('more', .1), gap = (at('more', 1) + .8 - m) / 6; return { end, terms: [at('ask', .1), at('ask', .22), at('ask', .34)], dots: at('ask', .46), q: at('ask', .62), tray: at('tray'), p: i => [at('tray', .62), at('fill', .02), at('fill', .5)][i] ?? m + (i - 3) * gap, never: at('never'), one: at('never', .72), form: at('form'), sub: at('form', .62), rule: at('rule'), poster: at('form', .98) }; };

export const sounds = B => [...B.terms.map(t => ['pop', t + .05, .2]), ['error', B.q + .3, .1], ['whoosh', B.tray + .1, .17], ...Array.from({ length: 9 }, (_, i) => [i < 3 ? 'click' : 'click-soft', B.p(i) + .5, .42 - i * .025]), ['chime', B.one, .22], ['pop', B.sub, .22], ['click-soft', B.rule + .1, .4]];

export function build(K, B) {
  const { THREE, ramp, mix } = K, C = K.COLORS, S = 4, N = 9;
  // piece i: x, z of its corner, width, depth; each takes half of the rectangle that is left
  const parts = []; let x = 0, z = 0, w = S, d = S;
  for (let i = 0; i < N; i++) { if (i % 2 === 0) { parts.push([x, z, w / 2, d]); x += w / 2; w /= 2; } else { parts.push([x, z, w, d / 2]); z += d / 2; d /= 2; } }
  const choc = ['#5a321c', '#6b3d22', '#7d4a2b'];
  const blocks = parts.map(([px, pz, pw, pd], i) => {
    const gap = Math.min(.05, pw * .06), g = K.group(), h = .42, body = K.rounded(pw - gap - .06, pd - gap - .06, h * .62, Math.min(.06, pw * .15), choc[i % 3], { roughness: .38, clearcoat: .5 }); g.add(body);
    const cols = Math.max(1, Math.round(pw / .5)), rows = Math.max(1, Math.round(pd / .5)); // squares moulded on top
    if (pw >= .5 && pd >= .5) for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const cw = (pw - gap - .1) / cols, cd = (pd - gap - .1) / rows, t = K.rounded(cw * .74, cd * .74, h * .22, .05, choc[i % 3], { roughness: .34, clearcoat: .6 }); t.position.set((a - (cols - 1) / 2) * cw, h * .68, (b - (rows - 1) / 2) * cd); g.add(t); }
    g.userData = { c: [px + pw / 2 - S / 2, pz + pd / 2 - S / 2], i }; K.scene.add(g); return g;
  });
  const tray = K.group(), wood = C.wood; const base = K.rounded(S + .5, S + .5, .06, .18, '#f3e3cf', { roughness: .7 }); tray.add(base);
  for (const [bw, bd, bx, bz] of [[S + .5, .2, 0, -S / 2 - .15], [S + .5, .2, 0, S / 2 + .15], [.2, S + .1, -S / 2 - .15, 0], [.2, S + .1, S / 2 + .15, 0]]) { const e = K.rounded(bw, bd, .5, .08, wood, { roughness: .6, clearcoat: .15 }); e.position.set(bx, .03, bz); tray.add(e); } K.scene.add(tray);

  const T = { y: 40, size: 58, t1: B.tray - .1 };
  K.say(K.frac(1, 2), { ...T, x: 30, t0: B.terms[0] }); K.say('+', { ...T, x: 37, t0: B.terms[1] }); K.say(K.frac(1, 4), { ...T, x: 44, t0: B.terms[1] }); K.say('+', { ...T, x: 51, t0: B.terms[2] }); K.say(K.frac(1, 8), { ...T, x: 58, t0: B.terms[2] }); K.say('+ …', { ...T, x: 67, t0: B.dots });
  K.say('Grows forever?', { y: 62, t0: B.q, t1: B.tray - .1, size: 54, cls: 'head', color: '#b93e27' });
  K.say('Tray = 1', { x: 77, y: 18, t0: B.tray + .4, t1: B.form - .1, size: 48, cls: 'head' });
  const sums = [[1, 2], [3, 4], [7, 8], [15, 16], [31, 32], [63, 64], [127, 128], [255, 256], [511, 512]];
  sums.forEach(([a, b], i) => K.say(`total ${K.frac(a, b)}`, { x: 77, y: 42, t0: B.p(i) + .45, t1: i < N - 1 ? B.p(i + 1) + .5 : B.never + .2, size: 50 }));
  K.say('always under 1', { x: 77, y: 42, t0: B.never + .25, t1: B.one - .1, size: 46 }); K.say('closer and closer to <b>1</b>', { x: 77, y: 42, t0: B.one, t1: B.form - .1, size: 38 });
  K.say(`S = ${K.frac('a', '1 − r')}`, { x: 77, y: 27, t0: B.form, size: 54 }); K.say(`= ${K.frac(K.frac(1, 2), `1 − ${K.frac(1, 2)}`)} = <b>1</b>`, { x: 77, y: 52, t0: B.sub, size: 40 });
  K.say('only if −1 &lt; r &lt; 1', { x: 77, y: 74, t0: B.rule, size: 38, cls: 'tag green' });
  const cam = K.cameraPath([[0, [2, 8.4, 7.6], [1.75, 0, .1]], [B.p(3) - .4, [1.95, 7.7, 6.6], [1.75, 0, .2], 1.6], [B.form - .2, [2, 8.4, 7.6], [1.75, 0, .1], 1.4]]);
  K.light([.3, 0, 0], 5);
  return t => {
    const u = ramp(t, B.tray, .6, 'back'); tray.visible = u > .01; tray.scale.setScalar(Math.max(.001, u));
    blocks.forEach((g, i) => { const t0 = B.p(i), v = ramp(t, t0, .55, 'io'), [cx, cz] = g.userData.c; g.visible = v > .005; g.position.set(cx + (1 - v) * .5, .1 + (1 - v) * 2.4, cz - (1 - v) * .6); g.rotation.z = (1 - v) * -.35; g.scale.setScalar(mix(.7, 1, v)); });
    cam(t);
  };
}
