// LMCA · Which is bigger, 1/3 or 1/4? Two equal pizzas, one slice of each laid on the other.
export const meta = { title: 'Which slice is bigger, 1/3 or 1/4?', course: 'LMCA', tail: 2.2 };

export const script = [
  { id: 'ask', say: 'Two pizzas, exactly the same size. One is cut into three equal slices. The other is cut into four.', show: 'Two pizzas, exactly the same size. One is cut into 3 equal slices. The other is cut into 4.' },
  { id: 'which', say: 'Which slice is bigger: one third, or one quarter?', show: 'Which slice is bigger: 1/3, or 1/4?', gap: .9 },
  { id: 'slip', say: 'Four is more than three, so it is easy to pick one quarter. Let’s check.', show: '4 is more than 3, so it is easy to pick 1/4. Let’s check.' },
  { id: 'lift', say: 'Take one slice from each, and lay the quarter on top of the third.', show: 'Take one slice from each, and lay the 1/4 on top of the 1/3.', gap: 1.1 },
  { id: 'see', say: 'The third sticks out. One third is bigger.', show: 'The third sticks out. 1/3 is bigger.', gap: .8 },
  { id: 'rule', say: 'Cut the same pizza into more slices, and each slice gets smaller.' },
];

export const beats = (at, end) => ({ end, three: at('ask', .42), four: at('ask', .78), which: at('which'), slip: at('slip'), check: at('slip', .8), lift: at('lift'), lay: at('lift', .62), see: at('see'), big: at('see', .5), rule: at('rule'), poster: at('see', .98) });

export const sounds = B => [['pop', .35, .24], ['pop', .6, .26], ['click', B.three + .1, .35], ['click', B.three + .3, .32], ['click', B.three + .5, .35], ['click', B.four + .05, .32], ['click', B.four + .2, .35], ['click', B.four + .35, .32], ['click', B.four + .5, .35],
  ['error', B.check + .1, .12], ['whoosh', B.lift + .4, .2], ['whoosh-short', B.lay + .3, .2], ['pop', B.lay + 1.05, .3], ['chime', B.big + .1, .26], ['click-soft', B.rule + .1, .4]];

export function build(K, B) {
  const { THREE, ramp, mix, mix3, rand } = K, C = K.COLORS, R = 1.9, TAU = Math.PI * 2;
  const crust = K.mat('#c98a45', { roughness: .75, clearcoat: 0 }), sauce = K.mat('#c23b22', { roughness: .6, clearcoat: .1 }), cheese = K.mat('#f6cf6b', { roughness: .5, clearcoat: .25 }), pep = K.mat('#a62f24', { roughness: .5 }), basil = K.mat('#2c8a5d', { roughness: .6 });
  function sector(r, a, h, bevel) {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, 0, a, false); s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 48 }); g.rotateX(-Math.PI / 2); return g;
  }
  function rim(a) { // the raised crust along the outside edge
    const path = new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, i) => { const u = a * i / 32; return new THREE.Vector3(Math.cos(u) * R, .15, -Math.sin(u) * R); }));
    const g = K.group(K.mesh(new THREE.TubeGeometry(path, 64, .15, 14), crust));
    for (const u of [0, a]) { const e = K.mesh(new THREE.SphereGeometry(.15, 14, 10), crust); e.position.set(Math.cos(u) * R, .15, -Math.sin(u) * R); g.add(e); }
    return g;
  }
  function slice(n, k, seed) {
    const gap = .035, a = TAU / n - gap, g = K.group(K.mesh(sector(R, a, .1, .012), crust), rim(a)), ch = K.mesh(sector(R - .16, a, .05, .02), cheese), sa = K.mesh(sector(R - .1, a, .03, 0), sauce);
    sa.position.y = .1; ch.position.y = .125; g.add(sa, ch);
    const tops = n === 3 ? [[.55, .5], [1.05, .2], [1.1, .78], [1.42, .5]] : [[.6, .5], [1.2, .24], [1.25, .76]];
    tops.forEach(([r, u], i) => { const m = K.mesh(new THREE.CylinderGeometry(.17, .17, .035, 24), pep); m.position.set(Math.cos(a * u) * r, .215, -Math.sin(a * u) * r); g.add(m); });
    for (let i = 0; i < 5; i++) { const r = .5 + rand(seed + i) * 1.0, u = .12 + rand(seed + i + 40) * .76, m = K.mesh(new THREE.SphereGeometry(.05, 10, 8), basil); m.scale.set(1.5, .35, .8); m.rotation.y = rand(seed + i + 9) * 6; m.position.set(Math.cos(a * u) * r, .205, -Math.sin(a * u) * r); g.add(m); }
    g.userData = { mid: (k + .5) * TAU / n, start: k * TAU / n + gap / 2, a }; return g;
  }
  const X = 2.65, pies = [[3, -X], [4, X]].map(([n, x], j) => {
    const plate = K.disc(2.35, C.white, .07); plate.position.set(x, 0, 0); K.scene.add(plate);
    const parts = Array.from({ length: n }, (_, k) => { const s = slice(n, k, 100 * j + 13 * k); K.scene.add(s); return s; }); return { n, x, plate, parts };
  });
  const board = K.disc(2.35, C.white, .07); board.position.set(0, 0, 1.25); K.scene.add(board);
  // the part of the third that the quarter does not cover, 30 degrees
  const extra = K.mesh(sector(R + .15, TAU / 3 - TAU / 4, .02, 0), new THREE.MeshBasicMaterial({ color: C.coral, transparent: true, opacity: .55 }), { cast: false, receive: false }); K.scene.add(extra);

  K.say('Same size pizza', { y: 10, t0: .5, t1: B.which - .1, size: 52, cls: 'head' });
  K.say('3 slices', { x: 27, y: 80, t0: B.three, t1: B.which, size: 44 }); K.say('4 slices', { x: 73, y: 80, t0: B.four, t1: B.which, size: 44 });
  K.say('Which slice is bigger?', { y: 10, t0: B.which, t1: B.lift, size: 52, cls: 'head' });
  K.say(K.frac(1, 3), { x: 27, y: 80, t0: B.which + .1, t1: B.lift, size: 46 }); K.say(K.frac(1, 4), { x: 73, y: 80, t0: B.which + .3, t1: B.slip + .1, size: 46 });
  K.say(`${K.frac(1, 4)} ?`, { x: 73, y: 80, t0: B.slip + .2, t1: B.lift, size: 46, color: '#b93e27' });
  K.say(`Put ${K.frac(1, 4)} on top of ${K.frac(1, 3)}`, { y: 12, t0: B.lift, t1: B.see - .1, size: 46 });
  K.say(`${K.frac(1, 3)} &gt; ${K.frac(1, 4)}`, { y: 13, t0: B.big, t1: B.rule - .1, size: 60, color: '#1f6f4a' });
  K.say('extra', { t0: B.see + .1, t1: B.rule - .1, size: 38, cls: 'tag coral', follow: () => [-2.35, .3, .75] });
  K.say('More slices → <b>smaller</b> slices', { y: 10, t0: B.rule, size: 52, cls: 'head' });
  const cam = K.cameraPath([[0, [0, 10.6, 9.6], [0, 0, .42]], [B.lift, [0, 9.8, 9.6], [0, 0, .5], 1.5], [B.lay, [0, 7.6, 7.6], [0, 0, .95], 1.6], [B.rule, [0, 10.6, 9.6], [0, 0, .42], 1.6]]);
  K.light([0, 0, .5], 6);
  return t => {
    const away = ramp(t, B.lay - .3, .9) * (1 - ramp(t, B.rule + .1, 1));
    pies.forEach((p, j) => {
      const inn = ramp(t, .1 + j * .25, .5, 'back'), cut = ramp(t, j ? B.four : B.three, .5), px = p.x + (j ? 1 : -1) * away * 7;
      p.plate.position.x = px; p.plate.scale.setScalar(Math.max(.001, inn));
      p.parts.forEach((s, k) => {
        const u = s.userData, open = cut * .16; let pos = [px + Math.cos(u.mid) * open, .08, -Math.sin(u.mid) * open], rot = u.start;
        if (k === 0) { const go = ramp(t, j ? B.lay - .5 : B.lift + .25, 1.1) * (1 - ramp(t, B.rule + .1, 1)), up = Math.sin(Math.PI * go) * (j ? 2.2 : 1.4); pos = mix3(pos, [-.2, j ? .4 : .08, 2.3], go); pos[1] += up; rot = mix(rot, .42, go); }
        s.position.set(...pos); s.rotation.y = rot; s.scale.setScalar(Math.max(.001, inn));
      });
    });
    board.scale.setScalar(Math.max(.001, ramp(t, B.lift + .2, .5, 'back') * (1 - ramp(t, B.rule + .3, .5)))); board.visible = t > B.lift + .2 && t < B.rule + .8;
    const e = ramp(t, B.see, .4) * (1 - ramp(t, B.rule - .1, .3)); extra.visible = e > .01; extra.material.opacity = .5 * e; extra.position.set(-.2, .31, 2.3); extra.rotation.y = .42 + TAU / 4;
    cam(t);
  };
}
