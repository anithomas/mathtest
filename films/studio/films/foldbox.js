// MCV4U · Optimization. A 12 cm square of card, corner cuts of x: V = x(12 − 2x)². V′ = 12(x − 2)(x − 6), so x = 2, V = 128 cm³.
export const meta = { title: 'Which box holds the most?', course: 'MCV4U', tail: 2.4 };
export const volume = x => x * (12 - 2 * x) ** 2;

export const script = [
  { id: 'ask', say: 'Take a square of card, twelve centimetres wide. Cut a square from each corner, and fold up the sides.', show: 'Take a square of card, 12 cm wide. Cut a square from each corner, and fold up the sides.', gap: .7 },
  { id: 'how', say: 'How big should the cuts be, so the box holds the most?' },
  { id: 'one', say: 'Cut one centimetre: wide, but shallow. It holds one hundred.', show: 'Cut 1 cm: wide, but shallow. It holds 100 cubic centimetres.' },
  { id: 'four', say: 'Cut four: deep, but narrow. It holds only sixty-four.', show: 'Cut 4 cm: deep, but narrow. It holds only 64.' },
  { id: 'sweep', say: 'So the best cut is somewhere in between. Let the cut grow, and plot the volume.', gap: 1.6 },
  { id: 'top', say: 'At the top of the curve the slope is zero. So take the derivative, and solve for zero. The cut is two centimetres.', show: 'At the top of the curve the slope is zero. So take the derivative, and solve for zero. The cut is 2 cm.', gap: .5 },
  { id: 'best', say: 'That box holds one hundred and twenty-eight cubic centimetres. No other cut from this card holds more.', show: 'That box holds 128 cubic centimetres. No other cut from this card holds more.' },
];

export const beats = (at, end) => ({ end, wide: at('ask', .2), cut: at('ask', .48), fold: at('ask', .82), how: at('how'), one: at('one'), v1: at('one', .75), four: at('four'), v4: at('four', .72), sweep: at('sweep', .5), sweepEnd: at('sweep', 1) + 1.4, top: at('top'), flat: at('top', .18), der: at('top', .42), two: at('top', .8), best: at('best'), poster: at('best', .9) });

export const sounds = B => [['pop', .35, .24], ['click', B.cut + .1, .35], ['click', B.cut + .25, .32], ['click', B.cut + .4, .35], ['click', B.cut + .55, .32], ['whoosh', B.fold + .2, .2], ['whoosh-short', B.one + .1, .16], ['pop', B.v1, .22], ['whoosh-short', B.four + .1, .16], ['pop', B.v4, .22],
  ['whoosh-cinematic', B.sweep, .09], ['click-soft', B.flat, .4], ['pop', B.der, .2], ['pop', B.two + .1, .24], ['chime', B.best + .2, .26]];

export function build(K, B) {
  const { THREE, ramp, mix } = K, C = K.COLORS, U = .3, TH = .05;
  const card = K.mat('#e9b872', { roughness: .8, clearcoat: 0 }), inner = K.mat('#f4d3a1', { roughness: .8, clearcoat: 0 });
  const unit = m => K.mesh(new THREE.BoxGeometry(1, 1, 1), m), root = K.group(), base = unit(inner); root.add(base);
  const flaps = [0, 1, 2, 3].map(i => { const side = K.group(), hinge = K.group(), f = unit(card); hinge.add(f); side.add(hinge); side.rotation.y = i * Math.PI / 2; root.add(side); return { hinge, f }; });
  const corners = [0, 1, 2, 3].map(() => { const m = unit(K.mat(C.coral, { roughness: .7, clearcoat: 0 })); root.add(m); return m; });
  root.position.set(-2.1, .03, 0); K.scene.add(root);

  // the graph: V against x, drawn as the cut grows
  const GX = x => 60 + x * 66, GY = v => 300 - v * 1.95, pts = (a, b) => { let s = ''; for (let i = 0; i <= 80; i++) { const x = mix(a, b, i / 80); s += `${i ? 'L' : 'M'}${GX(x).toFixed(1)} ${GY(volume(x)).toFixed(1)}`; } return s; };
  const graph = K.say(`<svg width="500" height="362" viewBox="0 0 500 362" style="display:block;font:700 20px Inter" fill="#0b1f3a">
    <path d="M60 20V300H480" fill="none" stroke="#0b1f3a" stroke-width="3"/>${[1, 2, 3, 4, 5, 6].map(x => `<path d="M${GX(x)} 300v7" stroke="#0b1f3a" stroke-width="2"/><text x="${GX(x)}" y="328" text-anchor="middle">${x}</text>`).join('')}
    ${[64, 128].map(v => `<path d="M60 ${GY(v)}H470" stroke="#0b1f3a" stroke-opacity=".18" stroke-width="2"/><text x="50" y="${GY(v) + 7}" text-anchor="end">${v}</text>`).join('')}
    <text x="270" y="354" text-anchor="middle" font-size="18" fill="#334155">cut x (cm)</text><text x="70" y="30" font-size="18" fill="#334155">volume V (cm³)</text>
    <path class="c" fill="none" stroke="#1f6f4a" stroke-width="6" stroke-linecap="round"/><path class="s" d="M${GX(2) - 90} ${GY(128)}H${GX(2) + 90}" stroke="#e2583e" stroke-width="5"/><circle class="d" r="10" fill="#e2583e" stroke="#fff" stroke-width="3"/></svg>`, { x: 76, y: 47, t0: B.sweep - .5, cls: 'card' });
  const curve = graph.el.querySelector('.c'), dot = graph.el.querySelector('.d'), tan = graph.el.querySelector('.s');
  const cutAt = t => { let x = 1; x = mix(x, 4, ramp(t, B.four, .9)); x = mix(x, .25, ramp(t, B.sweep - .7, .7)); x = mix(x, 5.6, ramp(t, B.sweep, B.sweepEnd - B.sweep, 'lin')); return mix(x, 2, ramp(t, B.top, 1.0)); };

  K.say('12 cm', { x: 33.5, y: 78, t0: B.wide, t1: B.cut, size: 46 });
  K.say('Which cut holds the most?', { y: 10, t0: B.how, t1: B.one - .1, size: 52, cls: 'head' });
  K.say('cut 1 cm', { x: 76, y: 34, t0: B.one, t1: B.four - .1, size: 44 }); K.say('10 × 10 × 1 = <b>100 cm³</b>', { x: 76, y: 47, t0: B.v1, t1: B.four - .1, size: 42 });
  K.say('cut 4 cm', { x: 76, y: 34, t0: B.four, t1: B.sweep - .6, size: 44 }); K.say('4 × 4 × 4 = <em>64 cm³</em>', { x: 76, y: 47, t0: B.v4, t1: B.sweep - .6, size: 42 });
  K.say('V = x(12 − 2x)²', { x: 32, y: 11, t0: B.sweep - .3, t1: B.der - .1, size: 46 });
  K.say('V′ = 12(x − 2)(x − 6) = 0', { x: 32, y: 11, t0: B.der, t1: B.best - .1, size: 42 }); K.say('x = <b>2 cm</b>', { x: 32, y: 21, t0: B.two, t1: B.best - .1, size: 46 });
  K.say('Best cut: 2 cm, <b>V = 8 × 8 × 2 = 128 cm³</b>', { y: 9.5, t0: B.best, size: 44, cls: 'head' });
  const cam = K.cameraPath([[0, [0, 6.4, 7.6], [-.9, .15, 0]], [B.how, [0, 5.6, 8.4], [0, .55, 0], 1.3]]);
  K.light([-1.8, 0, 0], 4.6);
  return t => {
    const x = Math.max(.01, cutAt(t)) * U, L = 12 * U, w = L - 2 * x, inn = ramp(t, .1, .55, 'back'), cut = ramp(t, B.cut, .8), fold = ramp(t, B.fold, 1.1, 'io') * Math.PI / 2;
    root.scale.setScalar(Math.max(.001, inn)); base.scale.set(w, TH, w); base.position.y = TH / 2;
    for (const { hinge, f } of flaps) { hinge.position.set(0, TH / 2, w / 2); hinge.rotation.x = -fold; f.scale.set(w - (fold > .01 ? .004 : 0), TH, x); f.position.set(0, 0, x / 2); }
    corners.forEach((m, i) => { const sx = i % 2 ? 1 : -1, sz = i < 2 ? 1 : -1, o = L / 2 - x / 2 + cut * .55, off = ramp(t, B.fold, .6); m.visible = off < .98 && t < B.how; m.scale.set(x * .985 * (1 - off), TH, x * .985 * (1 - off)); m.position.set(sx * o, TH / 2 + Math.sin(Math.PI * cut) * .2, sz * o); m.material.color.set(cut > .02 ? C.coral : '#e9b872'); });
    const now = cutAt(t), seen = Math.min(5.6, mix(.25, 5.6, ramp(t, B.sweep, B.sweepEnd - B.sweep, 'lin')));
    if (t > B.sweep - .6) { curve.setAttribute('d', pts(.25, Math.max(.26, seen))); dot.setAttribute('cx', GX(now)); dot.setAttribute('cy', GY(volume(now))); tan.style.opacity = ramp(t, Math.max(B.flat, B.top + .9), .3); }
    cam(t);
  };
}
