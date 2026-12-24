// LMCA · Cylinders. A can 6 cm across and 10 cm high: r = 3, so V = 3.14 × 3 × 3 × 10 = 282.6 cm³.
// Using 6 as the radius gives 1130.4 cm³, four times too big.
export const meta = { title: 'Volume of a can: 6 cm across, 10 cm high', course: 'LMCA', tail: 2.4 };

export const script = [
  { id: 'ask', say: 'This can is six centimetres across, and ten centimetres high. How much does it hold?', show: 'This can is 6 cm across, and 10 cm high. How much does it hold?' },
  { id: 'slip', say: 'A common slip is to use six as the radius. That is a different can: twice as wide, and it holds four times as much.', show: 'A common slip is to use 6 as the radius. That is a different can: twice as wide, and it holds 4 times as much.', gap: .7 },
  { id: 'radius', say: 'Look down from the top. Six goes all the way across. The radius stops at the centre, so it is three.', show: 'Look down from the top. 6 cm goes all the way across. The radius stops at the centre, so it is 3 cm.', gap: .7 },
  { id: 'area', say: 'The circle on the bottom is three point one four, times three, times three. That is twenty-eight point two six square centimetres.', show: 'The circle on the bottom is 3.14 × 3 × 3. That is 28.26 square centimetres.' },
  { id: 'stack', say: 'Now stack that circle ten centimetres high.', show: 'Now stack that circle 10 cm high.', gap: 1.5 },
  { id: 'vol', say: 'The can holds two hundred and eighty-two point six cubic centimetres.', show: 'The can holds 282.6 cubic centimetres.', gap: .7 },
  { id: 'rule', say: 'Halve the distance across first. Then square it.' },
];

export const beats = (at, end) => ({ end, across: at('ask', .22), high: at('ask', .48), slip: at('slip'), ghost: at('slip', .5), four: at('slip', .8), top: at('radius') - .2, all: at('radius', .26), half: at('radius', .56), three: at('radius', .88),
  area: at('area'), a2: at('area', .62), stack: i => at('stack', .15) + i * .34, stk: at('stack'), vol: at('vol'), v2: at('vol', .3), rule: at('rule'), poster: at('vol', .98) });

export const sounds = B => [['pop', .35, .26], ['click-soft', B.across + .1, .45], ['click-soft', B.high + .1, .45], ['whoosh', B.ghost + .1, .2], ['error', B.four, .13], ['whoosh', B.top + .3, .2], ['click-soft', B.all + .1, .45], ['click', B.three, .35],
  ['pop', B.a2 + .05, .24], ...Array.from({ length: 10 }, (_, i) => ['pop', B.stack(i) + .2, .17 + i * .008]), ['whoosh-short', B.vol, .16], ['chime', B.v2 + .1, .26], ['click-soft', B.rule + .1, .4]];

export function build(K, B) {
  const { THREE, ramp, mix } = K, C = K.COLORS, U = .32, R = 3 * U, H = 10 * U, X = 0;
  const metal = K.mat('#dfe5ea', { roughness: .28, metalness: .85, clearcoat: 0 });
  // the can: metal body, paper label, rolled rims
  const lc = document.createElement('canvas'); lc.width = 2048; lc.height = 900; const x = lc.getContext('2d');
  x.fillStyle = C.green; x.fillRect(0, 0, 2048, 900); x.fillStyle = '#f7fafc'; x.fillRect(0, 60, 2048, 26); x.fillRect(0, 814, 2048, 26);
  for (const cx of [512, 1536]) { x.fillStyle = '#eaa928'; x.beginPath(); x.arc(cx, 450, 268, 0, 7); x.fill(); x.fillStyle = C.navy; x.font = '700 150px Merriweather'; x.textAlign = 'center'; x.fillText('SOUP', cx, 500); }
  const map = new THREE.CanvasTexture(lc); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const body = K.mesh(new THREE.CylinderGeometry(R, R, H, 96), metal); body.position.y = H / 2;
  const label = K.mesh(new THREE.CylinderGeometry(R + .012, R + .012, H * .84, 96, 1, true), new THREE.MeshStandardMaterial({ map, roughness: .55 })); label.position.y = H / 2; label.rotation.y = -Math.PI / 2;
  const rims = [.03, H - .03, H * .965].map((y, i) => { const m = K.mesh(new THREE.TorusGeometry(R - (i > 1 ? .12 : 0), .035, 12, 96), metal); m.rotation.x = Math.PI / 2; m.position.y = i > 1 ? H : y; return m; });
  const can = K.group(body, label, ...rims);
  const ghost = K.mesh(new THREE.CylinderGeometry(R * 2, R * 2, H, 96, 1, false), K.glass(C.coral, .3), { cast: false, receive: false }); ghost.position.y = H / 2;
  const ghostRims = [0, H].map(y => { const m = K.mesh(new THREE.TorusGeometry(R * 2, .025, 10, 96), K.mat(C.coral), { cast: false }); m.rotation.x = Math.PI / 2; m.position.y = y + .02; return m; });
  const big = K.group(ghost, ...ghostRims);
  const acrossF = K.group(K.bar([-R, .03, R + .45], [R, .03, R + .45], C.navy), K.bar([-R, .03, R + .25], [-R, .03, R + .65], C.navy), K.bar([R, .03, R + .25], [R, .03, R + .65], C.navy));
  const upF = K.group(K.bar([R + .5, 0, 0], [R + .5, H, 0], C.navy), K.bar([R + .3, .02, 0], [R + .7, .02, 0], C.navy), K.bar([R + .3, H, 0], [R + .7, H, 0], C.navy));
  const ty = H + .07, dia = K.group(K.bar([-R, ty, 0], [R, ty, 0], C.navy, .035)), rad = K.group(K.bar([0, ty + .03, 0], [R, ty + .03, 0], C.coral, .05)), dot = K.mesh(new THREE.SphereGeometry(.075, 20, 14), K.mat(C.coral)); dot.position.set(0, ty + .03, 0); rad.add(dot);
  // ten slices, each 1 cm high
  const slices = Array.from({ length: 10 }, (_, i) => { const m = K.mesh(new THREE.CylinderGeometry(R, R, U * .94, 96), K.mat(i % 2 ? '#2c8a5d' : C.green)); K.scene.add(m); return m; });
  K.scene.add(can, big, acrossF, upF, dia, rad);

  const cm = '<span style="font-size:.62em"> cm</span>';
  K.say(`6${cm}`, { t0: B.across, t1: B.ghost - .1, size: 48, cls: 'card', follow: () => [0, .03, R + 1.25] });
  K.say(`10${cm}`, { t0: B.high, t1: B.ghost - .1, size: 48, cls: 'card', follow: () => [R + 1.4, H / 2, 0] });
  K.say('How much does it hold?', { y: 10, t0: .5, t1: B.slip - .1, size: 52, cls: 'head' });
  K.say('radius = 6 ?', { y: 10, t0: B.slip + .4, t1: B.top, size: 56, color: '#b93e27', cls: 'head' });
  K.say('4 times too big', { x: 82, y: 50, t0: B.four, t1: B.top, size: 38, cls: 'tag coral' });
  K.say(`6${cm} across`, { x: 26, y: 40, t0: B.all, t1: B.area - .1, size: 50 });
  K.say(`radius = 3${cm}`, { x: 75, y: 40, t0: B.three - .35, t1: B.area - .1, size: 50, color: '#b93e27' });
  K.say('circle = 3.14 × 3 × 3', { x: 72, y: 26, t0: B.area + .2, size: 40 }); K.say('= 28.26 cm²', { x: 72, y: 36, t0: B.a2, size: 40 });
  K.say('× 10 high', { x: 72, y: 50, t0: B.stk + .3, size: 40 });
  K.say('Volume = <b>282.6 cm³</b>', { x: 72, y: 63, t0: B.v2, size: 46, cls: 'card' });
  K.say('Across ÷ 2 first. <b>Then square.</b>', { y: 9, t0: B.rule, size: 48, cls: 'head' });

  const cam = K.cameraPath([[0, [2.4, 4.0, 10.6], [.1, 1.55, 0]], [B.slip, [2.4, 4.8, 12.4], [.1, 1.5, 0], 1.4], [B.top, [0, 11.4, .8], [0, 1.6, 0], 1.5], [B.area, [3.9, 5.6, 9.8], [1.75, 1.6, 0], 1.7]]);
  K.light([0, 1, 0], 5);
  return t => {
    const inn = ramp(t, .1, .55, 'back'), hide = ramp(t, B.area + .1, .7), back = ramp(t, B.vol - .1, .7);
    can.scale.setScalar(Math.max(.001, inn)); can.position.y = (hide * (1 - back)) * 6; can.visible = !(hide > .98 && back < .02); if (back > 0) can.position.y = mix(5.5, 0, back);
    const g = ramp(t, B.ghost, .8, 'back') * (1 - ramp(t, B.top - .2, .4)); big.visible = g > .01; big.scale.set(mix(.5, 1, g), 1, mix(.5, 1, g)); K.fade(big, Math.min(1, g));
    acrossF.scale.x = Math.max(.001, ramp(t, B.across, .5)); acrossF.visible = t > B.across && t < B.ghost; upF.scale.y = Math.max(.001, ramp(t, B.high, .5)); upF.visible = t > B.high && t < B.ghost;
    dia.scale.x = Math.max(.001, ramp(t, B.all, .5)); dia.visible = t > B.all && t < B.area + .1; rad.scale.x = Math.max(.001, ramp(t, B.half, .6)); rad.visible = t > B.half && t < B.area + .1;
    slices.forEach((m, i) => { const t0 = i ? B.stack(i) : B.area + .35, u = ramp(t, t0, i ? .32 : .6, 'out'); m.visible = u > .001 && back < .98; m.position.y = U * (i + .5) + (1 - u) * (i ? 2.2 : 0); m.scale.set(i ? 1 : Math.max(.001, u), 1, i ? 1 : Math.max(.001, u)); });
    cam(t);
  };
}
