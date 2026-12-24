// MHF4U · Radians. One radius laid along the rim turns the wheel 1 radian, about 57.3 degrees, on any wheel.
// A half turn takes 3.14 radii, so 180° = π radians and a full turn is 2π.
export const meta = { title: 'What one radian looks like', course: 'MHF4U', tail: 2.4 };

export const script = [
  { id: 'ask', say: 'Why would anyone measure a turn with the number three point one four?', show: 'Why would anyone measure a turn with the number 3.14?' },
  { id: 'rad', say: 'Take a wheel. Cut a strap as long as its radius.', gap: .5 },
  { id: 'lay', say: 'Now lay that strap along the rim. The angle it covers is one radian. About fifty-seven degrees.', show: 'Now lay that strap along the rim. The angle it covers is 1 radian. About 57 degrees.', gap: .7 },
  { id: 'half', say: 'Two straps. Three straps. And a little more, point one four of a strap, reaches exactly half way round.', show: '2 straps. 3 straps. And a little more, 0.14 of a strap, reaches exactly half way round.', gap: .6 },
  { id: 'pi', say: 'So half a turn, one hundred and eighty degrees, is pi radians.', show: 'So half a turn, 180°, is π radians.', gap: .6 },
  { id: 'size', say: 'Does a bigger wheel change that? No. Its strap is longer too, so the angle is the same.', show: 'Does a bigger wheel change that? No. Its strap is longer too, so the angle is the same.', gap: .6 },
  { id: 'rule', say: 'Radians count how many radii fit along the arc.' },
];

export const beats = (at, end) => ({ end, q: at('ask', .6), rad: at('rad'), strap: at('rad', .5), lay: at('lay', .05), one: at('lay', .52), deg: at('lay', .74), two: at('half', .02), three: at('half', .18), bit: at('half', .5), half: at('half', .85), pi: at('pi'), eq: at('pi', .5), size: at('size'), grow: at('size', .06), same: at('size', .72), rule: at('rule'), poster: at('pi', .98) });

export const sounds = B => [['pop', .35, .26], ['click-soft', B.strap + .1, .45], ['whoosh-short', B.lay + .2, .2], ['click', B.lay + 1.1, .32], ['pop', B.one, .24], ['whoosh-short', B.two, .17], ['click', B.two + .6, .3], ['whoosh', B.three, .15], ['click', B.three + .6, .3], ['whoosh-short', B.bit, .17], ['click', B.bit + .5, .3],
  ['chime', B.eq + .1, .24], ['whoosh', B.grow + .3, .2], ['pop', B.same, .24], ['click-soft', B.rule + .1, .4]];

export function build(K, B) {
  const { THREE, ramp, mix, clamp } = K, C = K.COLORS, R = 1.55, Y = 1.95, PI = Math.PI, W = .5;
  const wheel = r => { // a wooden wheel facing the camera, centred on the origin
    const g = K.group(), wood = K.mat(C.wood, { roughness: .6, clearcoat: .15 }), dark = K.mat('#a8713c', { roughness: .65 });
    const face = K.mesh(new THREE.CylinderGeometry(r - .07, r - .07, .22, 96), wood); face.rotation.x = PI / 2; g.add(face);
    const tyre = K.mesh(new THREE.TorusGeometry(r - .07, .07, 16, 128), dark); g.add(tyre);
    const hub = K.mesh(new THREE.CylinderGeometry(.13, .13, .34, 32), K.mat(C.navy)); hub.rotation.x = PI / 2; g.add(hub); return g;
  };
  // a strap: straight when bend = 0, wrapped on a rim of radius r when bend = 1; from angle a0 for an arc of n radii
  const straps = [C.coral, C.blue, C.green, C.gold].map(c => { const g = new THREE.BufferGeometry(), N = 48; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 4 * 3), 3)); const ix = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; ix.push(a, b, a + 4, b, b + 4, a + 4); } ix.push(0, 2, 1, 0, 3, 2, N * 4, N * 4 + 1, N * 4 + 2, N * 4, N * 4 + 2, N * 4 + 3); g.setIndex(ix);
    const m = K.mesh(g, K.mat(c, { side: THREE.DoubleSide, flatShading: true, roughness: .6 })); m.frustumCulled = false; K.scene.add(m); return m; });
  const point = (s, r, a0, bend, start) => { const wrap = [Math.cos(a0 + s) * r, Math.sin(a0 + s) * r, -Math.sin(a0 + s), Math.cos(a0 + s)], flat = [start[0] + s * r, start[1], 1, 0]; return { x: mix(flat[0], wrap[0], bend), y: mix(flat[1], wrap[1], bend), n: [mix(0, Math.cos(a0 + s), bend), mix(1, Math.sin(a0 + s), bend)] }; };
  function shape(m, { r, a0, n, bend, start = [0, 0], c = [0, Y] }) {
    const p = m.geometry.attributes.position, N = 48; let q = 0;
    for (let i = 0; i <= N; i++) { const e = point(n * i / N, r + .02, a0, bend, start), l = Math.hypot(...e.n) || 1, nx = e.n[0] / l, ny = e.n[1] / l; for (const [o, z] of [[0, -W / 2], [0, W / 2], [.09, W / 2], [.09, -W / 2]]) p.setXYZ(q++, c[0] + e.x + nx * o, c[1] + e.y + ny * o, z); }
    p.needsUpdate = true; m.geometry.computeVertexNormals();
  }
  const w1 = wheel(R), w2 = wheel(R * 1.5); K.scene.add(w1, w2);
  const wedge = (r, a) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, 0, a, false); s.lineTo(0, 0); return new THREE.ShapeGeometry(s, 40); };
  const tint = new THREE.MeshBasicMaterial({ color: C.coral, transparent: true, opacity: .42, depthWrite: false }), one = new THREE.Mesh(wedge(R - .14, 1), tint), one2 = new THREE.Mesh(wedge(R * 1.5 - .14, 1), tint.clone()), half = new THREE.Mesh(wedge(R - .14, PI), new THREE.MeshBasicMaterial({ color: '#d8f3e4', transparent: true, opacity: .6, depthWrite: false }));
  K.scene.add(one, one2, half);
  const spoke = r => { const m = K.bar([0, 0, .16], [r, 0, .16], C.navy, .035); return K.group(m); }, s0 = spoke(R), s1 = spoke(R), s20 = spoke(R * 1.5), s21 = spoke(R * 1.5); K.scene.add(s0, s1, s20, s21);

  K.say('Why 3.14?', { y: 11, t0: B.q, t1: B.rad, size: 58, cls: 'head' });
  K.say('radius', { x: 74, y: 40, t0: B.strap, t1: B.lay + .1, size: 44, color: '#b93e27' });
  K.say('1 radian', { y: 11, t0: B.one, t1: B.two, size: 58, cls: 'head', color: '#b93e27' }); K.say('≈ 57.3°', { x: 74, y: 40, t0: B.deg, t1: B.two, size: 46 });
  K.say('2', { x: 42, y: 11, t0: B.two + .1, t1: B.half - .1, size: 58, cls: 'head' }); K.say('3', { x: 50, y: 11, t0: B.three + .1, t1: B.half - .1, size: 58, cls: 'head' }); K.say('+ 0.14…', { x: 62, y: 11, t0: B.bit, t1: B.half - .1, size: 48, cls: 'head' });
  K.say('3.14… radii = half a turn', { y: 11, t0: B.half, t1: B.eq - .1, size: 50, cls: 'head' });
  K.say('180° = <b>π radians</b>', { y: 11, t0: B.eq, t1: B.size - .1, size: 60, cls: 'head' });
  K.say('Bigger wheel, bigger radian?', { y: 9.5, t0: B.size, t1: B.same - .1, size: 48, cls: 'head' }); K.say('Same angle: <b>1 radian</b>', { y: 9.5, t0: B.same, t1: B.rule - .1, size: 52, cls: 'head' });
  K.say(`radians = ${K.frac('arc length', 'radius')}`, { y: 11, t0: B.rule, size: 48, cls: 'card' });
  const cam = K.cameraPath([[0, [1.4, 2.7, 11], [.35, 2.15, 0]], [B.size, [1.8, 3.3, 15.4], [1.1, 2.95, 0], 1.4]]);
  K.light([.6, 1.5, 0], 6.5);
  return t => {
    const inn = ramp(t, .1, .6, 'back'), big = ramp(t, B.grow, .9), n1 = big * -2.1, n2 = 3.05, cy2 = R * 1.5 + .4;
    w1.position.set(n1, Y, 0); w1.scale.setScalar(Math.max(.001, inn)); w1.rotation.z = (1 - inn) * 3; w2.position.set(n2, cy2 + (1 - big) * .2, 0); w2.visible = big > .01; w2.scale.setScalar(Math.max(.001, big));
    const c = [n1, Y], rest = ramp(t, B.grow - .1, .4), lay = ramp(t, B.lay, 1.1), st = ramp(t, B.strap - .1, .6);
    // strap 1 is measured on the radius, then wraps the rim from angle 0
    straps[0].visible = st > .01; shape(straps[0], { r: R, a0: 0, n: Math.max(.01, st), bend: lay, start: [0, mix(0, .5, Math.sin(PI * lay))], c });
    straps[0].position.z = mix(.42, 0, lay); straps[0].scale.z = mix(.45, 1, lay);
    [[1, B.two, 1], [2, B.three, 1], [3, B.bit, PI - 3]].forEach(([i, t0, n]) => { const u = ramp(t, t0, .65); straps[i].visible = u > .01 && rest < .99; shape(straps[i], { r: R + (1 - u) * .7, a0: i + (1 - u) * .25, n: n * (R / (R + (1 - u) * .7)), bend: 1, c }); });
    if (rest > 0) [1, 2, 3].forEach(i => { straps[i].visible = rest < .5; });
    s0.position.set(n1, Y, 0); s0.visible = t > B.strap - .1; s1.position.set(n1, Y, 0); s1.visible = lay > .97; s1.rotation.z = t < B.half || rest > .5 ? 1 : mix(1, PI, ramp(t, B.half, .6)); s0.children[0].material.opacity = 1;
    one.position.set(n1, Y, .17); one.visible = lay > .97 && (t < B.half || rest > .5); half.position.set(n1, Y, .172); const h = ramp(t, B.half, .6); half.visible = h > .4 && rest < .5; half.material.opacity = .6 * h;
    const s2 = ramp(t, B.grow + 1.1, 1.0); if (big > .5) { straps[1].visible = s2 > .01; shape(straps[1], { r: R * 1.5, a0: 0, n: Math.max(.01, s2), bend: 1, c: [n2, cy2] }); }
    for (const [o, a] of [[s20, 0], [s21, 1]]) { o.position.set(n2, cy2, 0); o.rotation.z = a; o.visible = s2 > (a ? .97 : .01); } one2.position.set(n2, cy2, .17); one2.visible = s2 > .97;
    cam(t);
  };
}
