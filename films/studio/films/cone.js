// MPT · Volume. A cone with the same base and height as a cylinder holds exactly one third of it.
export const meta = { title: 'How many cones fill the cylinder?', course: 'MPT', tail: 2.2 };

export const script = [
  { id: 'ask', say: 'A cone and a cylinder. The same circle, and the same height. How many cones of water fill the cylinder?', show: 'A cone and a cylinder. The same circle, and the same height. How many cones of water fill the cylinder?' },
  { id: 'guess', say: 'From the side, the cone looks like half. So most people say two. Let’s pour.', show: 'From the side, the cone looks like half. So most people say 2. Let’s pour.' },
  { id: 'one', say: 'One cone. Only a third full.', show: '1 cone. Only a third full.', wait: 1.9, gap: .3 },
  { id: 'two', say: 'Two cones. Still not full.', show: '2 cones. Still not full.', wait: 1.9, gap: .3 },
  { id: 'three', say: 'Three cones, and it is full to the top.', show: '3 cones, and it is full to the top.', wait: 1.9, gap: .7 },
  { id: 'rule', say: 'So a cone is one third of the cylinder around it: one third, times the area of the base, times the height.', show: 'So a cone is one third of the cylinder around it: 1/3 × area of the base × height.' },
  { id: 'pyr', say: 'It works for a pyramid and its prism too.' },
];

export const beats = (at, end) => ({ end, same: at('ask', .28), high: at('ask', .46), how: at('ask', .64), guess: at('guess'), two: at('guess', .6),
  pour: [at('one') - 1.9, at('two') - 1.9, at('three') - 1.9], tell: [at('one'), at('two'), at('three')], rule: at('rule'), form: at('rule', .5), pyr: at('pyr'), poster: at('rule', .99) });

export const sounds = B => [['pop', .3, .24], ['pop', .55, .26], ['click-soft', B.same + .1, .4], ['click-soft', B.high + .1, .4], ['error', B.two + .3, .13],
  ...B.pour.map((t, i) => ['whoosh', t + .1, .16]), ...B.tell.map((t, i) => ['pop', t + .05, .26]), ['chime', B.tell[2] + .9, .24], ['pop', B.form, .22], ['click-soft', B.pyr + .1, .4]];

export function build(K, B) {
  const { THREE, ramp, mix } = K, C = K.COLORS, R = 1.15, H = 2.5, CX = 1.5, TILT = 1.3;
  // how much water a full cone still holds when tipped by a (its surface is level with the lower lip)
  const left = a => {
    if (a <= 0) return 1; const n = 60, lip = Math.cos(a) * H - Math.sin(a) * R; let all = 0, stay = 0;
    for (let i = 0; i < n; i++) { const h = H * (i + .5) / n, r = R * h / H; for (let j = 0; j < 24; j++) for (let k = 0; k < 24; k++) { const x = r * ((j + .5) / 12 - 1), z = r * ((k + .5) / 12 - 1); if (x * x + z * z > r * r) continue; all += r * r; if (Math.cos(a) * h - Math.sin(a) * x < lip) stay += r * r; } }
    return stay / all;
  };
  const LEFT = Array.from({ length: 101 }, (_, i) => left(TILT * i / 100)), leftAt = u => { const i = Math.min(99, Math.floor(u * 100)); return mix(LEFT[i], LEFT[i + 1], u * 100 - i); };
  const surface = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); K.renderer.localClippingEnabled = true;
  const water = () => K.mat('#2f8fd0', { roughness: .12, transparent: true, opacity: .86 });
  const wall = K.mesh(new THREE.CylinderGeometry(R, R, H, 96, 1, true), K.glass(), { cast: false, receive: false }); wall.position.y = H / 2; wall.renderOrder = 3;
  const ringAt = (y, r, w = .028) => { const m = K.mesh(new THREE.TorusGeometry(r, w, 12, 96), K.mat('#8fb3cc', { roughness: .15 }), { cast: false }); m.rotation.x = Math.PI / 2; m.position.y = y; return m; };
  const base = K.mesh(new THREE.CylinderGeometry(R, R, .05, 96), K.mat('#c8dcea', { roughness: .2 })); base.position.y = .025;
  const fill = K.mesh(new THREE.CylinderGeometry(R - .04, R - .04, 1, 96), water(), { cast: false }); fill.renderOrder = 1;
  const marks = [1, 2].map(i => ringAt(H * i / 3, R + .005, .014));
  const cyl = K.group(wall, base, ringAt(H, R), ringAt(.03, R), ...marks, fill); cyl.position.x = CX;
  // the cone stands point down in a wooden holder; its tip is the origin
  const cwall = K.mesh(new THREE.ConeGeometry(R, H, 96, 1, true), K.glass(), { cast: false, receive: false }); cwall.rotation.x = Math.PI; cwall.position.y = H / 2; cwall.renderOrder = 3;
  const wet = water(); wet.clippingPlanes = [surface]; wet.side = THREE.DoubleSide; const cfill = K.mesh(new THREE.ConeGeometry(R - .03, H - .03, 96), wet, { cast: false }); cfill.rotation.x = Math.PI; cfill.position.y = H / 2 + .015; cfill.renderOrder = 1;
  const cone = K.group(cwall, ringAt(H, R), cfill), tip = K.mesh(new THREE.SphereGeometry(.06, 16, 12), K.mat('#8fb3cc')); cone.add(tip);
  const stand = K.group(ringAt(1.25, .64, .055)); stand.children[0].material = K.mat(C.wood);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, l = K.bar([Math.cos(a) * .64, 1.25, Math.sin(a) * .64], [Math.cos(a) * .95, 0, Math.sin(a) * .95], C.wood, .045); l.castShadow = true; stand.add(l); }
  const stream = K.mesh(new THREE.CylinderGeometry(.075, .055, 1, 20), water(), { cast: false });
  // pyramid and prism for the last line
  const sq = new THREE.BoxGeometry(2, H, 2), prism = K.mesh(sq, K.glass(C.mint, .3), { cast: false, receive: false }); prism.position.y = H / 2; const edges = new THREE.LineSegments(new THREE.EdgesGeometry(sq), new THREE.LineBasicMaterial({ color: C.green })); edges.position.y = H / 2;
  const pyr = K.mesh(new THREE.ConeGeometry(Math.SQRT2 * .98, H, 4), K.mat(C.gold, { flatShading: true })); pyr.rotation.y = Math.PI / 4; pyr.position.y = H / 2; const pair = K.group(prism, edges, pyr); pair.position.set(5.2, 0, 0);
  K.scene.add(cyl, cone, stand, stream, pair);

  const HX = -1.75;
  K.say('Same circle', { x: 50, y: 11, t0: B.same, t1: B.high + .1, size: 48, cls: 'head' }); K.say('Same circle, same height', { x: 50, y: 11, t0: B.high + .15, t1: B.how - .05, size: 48, cls: 'head' });
  K.say('How many cones fill it?', { x: 50, y: 11, t0: B.how, t1: B.guess - .05, size: 52, cls: 'head' });
  K.say('2 ?', { x: 50, y: 11, t0: B.two, t1: B.pour[0] + .2, size: 66, color: '#b93e27', cls: 'head' });
  ['1 cone', '2 cones', '3 cones'].forEach((s, i) => K.say(s, { x: 50, y: 11, t0: B.tell[i], t1: i < 2 ? B.pour[i + 1] + .3 : B.rule - .1, size: 56, cls: 'head' }));
  [K.frac(1, 3), K.frac(2, 3), 'full'].forEach((s, i) => K.say(s, { t0: B.tell[i] + .25, t1: i < 2 ? B.tell[i + 1] + .2 : B.rule - .1, size: 38, cls: i > 1 ? 'tag green' : '', follow: () => [CX + R + .5, H * (i + 1) / 3 - (i > 1 ? .05 : 0), 0] }));
  K.say(`Cone = ${K.frac(1, 3)} × base area × height`, { y: 10, t0: B.form, size: 44, cls: 'card' });
  K.say(`pyramid = ${K.frac(1, 3)} of its prism`, { x: 79, y: 27, t0: B.pyr + .2, size: 34 });

  const cam = K.cameraPath([[0, [0, 3.9, 10.4], [0, 1.65, 0]], [B.pour[0] - .5, [0, 4.8, 16], [0, 2.55, 0], 1.2], [B.rule, [0, 3.9, 10.8], [0, 1.75, 0], 1.3], [B.pyr - .3, [1.7, 4.1, 13], [1.7, 1.75, 0], 1.3]]);
  K.light([.6, 1, 0], 6.5);
  return t => {
    const inn = ramp(t, .1, .5, 'back'), inn2 = ramp(t, .35, .5, 'back');
    cone.scale.setScalar(Math.max(.001, inn)); stand.scale.setScalar(Math.max(.001, inn)); cyl.scale.setScalar(Math.max(.001, inn2));
    let lift = 0, tilt = 0, level = 1, filled = 0, flow = 0;
    B.pour.forEach((t0, i) => {
      if (t < t0) return; const next = B.pour[i + 1] ?? 1e9;
      lift = ramp(t, t0, .65) * (1 - ramp(t, t0 + 2.0, .6)); tilt = ramp(t, t0 + .25, 1.6) * (1 - ramp(t, t0 + 1.95, .55));
      const u = ramp(t, t0 + .25, 1.6); level = leftAt(u); filled = (i + 1 - level) / 3; flow = level > .004 && level < .996 ? Math.min(1, (1 - level) * 12, level * 12) : 0;
      if (t > t0 + 2.6 && i < 2) level = ramp(t, t0 + 2.65, .5); // refilled on the stand
    });
    // tip the cone about its rim so the water leaves over the cylinder
    cone.position.set(mix(HX, CX - 2.65, lift), mix(.62, 3.15, lift), 0); cone.rotation.z = -tilt * TILT;
    stand.position.x = HX; 
    fill.visible = filled > .002; fill.scale.y = Math.max(.001, filled * (H - .06)); fill.position.y = .05 + filled * (H - .06) / 2;
    const lipX = cone.position.x + Math.sin(tilt * TILT) * H + Math.cos(tilt * TILT) * R, lipY = cone.position.y + Math.cos(tilt * TILT) * H - Math.sin(tilt * TILT) * R, bottom = .05 + filled * H;
    cfill.visible = level > .004; surface.constant = tilt > .001 ? lipY - .01 : cone.position.y + H * Math.cbrt(level) - .02;
    stream.visible = flow > .02; stream.scale.set(flow, Math.max(.01, lipY - bottom), flow); stream.position.set(lipX + .03, (lipY + bottom) / 2, 0);
    const e = ramp(t, B.pyr - .1, .6, 'back'); pair.visible = e > .01; pair.scale.setScalar(Math.max(.001, e));
    cam(t);
  };
}
