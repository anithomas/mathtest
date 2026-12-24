// MDM4U · Conditional probability. 1000 people, 1% ill, test right 90% of the time: 9 true and 99 false positives,
// so a positive result means ill for 9 of 108, about 8%.
export const meta = { title: 'You test positive. Are you ill?', course: 'MDM4U', tail: 2.6 };

export const script = [
  { id: 'ask', say: 'One person in a hundred is ill. A test is right ninety percent of the time.', show: '1 person in 100 is ill. A test is right 90% of the time.' },
  { id: 'you', say: 'Your test is positive. Is there a ninety percent chance that you are ill?', show: 'Your test is positive. Is there a 90% chance that you are ill?' },
  { id: 'count', say: 'Let’s count one thousand people.', show: 'Let’s count 1000 people.', gap: .7 },
  { id: 'ill', say: 'Ten of them are ill. The test finds nine.', show: '10 of them are ill. The test finds 9.', gap: .8 },
  { id: 'well', say: 'The other nine hundred and ninety are well. But the test is wrong for ten percent of them. That is ninety-nine false alarms.', show: 'The other 990 are well. But the test is wrong for 10% of them. That is 99 false alarms.', gap: .8 },
  { id: 'pos', say: 'You are somewhere in this group: everyone who tested positive. One hundred and eight people, and only nine are ill.', show: 'You are somewhere in this group: everyone who tested positive. 108 people, and only 9 are ill.' },
  { id: 'ans', say: 'Nine out of one hundred and eight is about eight percent, not ninety.', show: '9 out of 108 is about 8%, not 90%.', gap: .8 },
  { id: 'rule', say: 'Given a positive test means: divide by everyone who tested positive.', show: '“Given a positive test” means: divide by everyone who tested positive.' },
];

export const COUNT = { all: 1000, ill: 10, truePos: 9, falsePos: 99 };

export const beats = (at, end) => ({ end, ask: at('ask'), right: at('ask', .52), you: at('you'), q90: at('you', .5), count: at('count') - .3, ill: at('ill'), finds: at('ill', .62), well: at('well'),
  wrong: at('well', .46), alarms: at('well', .78), pos: at('pos'), n108: at('pos', .52), nine: at('pos', .8), ans: at('ans'), pct: at('ans', .5), rule: at('rule'), poster: at('ans', .95) });

export const sounds = B => [
  ['pop', B.ask + .1, .22], ['ping', B.you + .15, .14], ['whoosh', B.count + .1, .22], ['pop', B.ill + .15, .26], ['whoosh-short', B.finds + .1, .2],
  ['click-soft', B.wrong + .1, .5], ['whoosh', B.alarms - .2, .22], ['whoosh-cinematic', B.pos - .6, .1], ['pop', B.n108 + .1, .24], ['pop', B.nine + .1, .28], ['chime', B.pct + .1, .24], ['click-soft', B.rule + .1, .4],
];

export function build(K, B) {
  const { THREE, ramp, mix, rand } = K, C = K.COLORS, N = COUNT.all;
  const you = K.piece(C.blue, '?'); K.scene.add(you);
  const crowd = new THREE.InstancedMesh(K.pieceGeometry(10), K.mat('#ffffff', { clearcoat: 0 }), N);
  crowd.castShadow = crowd.receiveShadow = true; crowd.frustumCulled = false; K.scene.add(crowd);
  const mat = K.rounded(8.4, 6.2, .06, .3, C.white, { roughness: .7 }); mat.position.set(0, 0, 13.2); K.scene.add(mat);

  // who is who: ill people and false alarms are scattered evenly through the crowd
  const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => rand(a + 3) - rand(b + 3)), role = new Array(N).fill('well'), place = new Array(N).fill(0);
  order.slice(0, 10).forEach((p, k) => { role[p] = k < 9 ? 'tp' : 'fn'; place[p] = k; });
  order.slice(10, 109).forEach((p, k) => { role[p] = 'fp'; place[p] = k; });
  const S = .52, home = i => [((i % 50) - 24.5) * .5, 0, (Math.floor(i / 50) - 9.5) * .62];
  const target = i => { const k = role[i] === 'tp' ? place[i] : 9 + place[i], c = Math.floor(k / 9), r = k % 9; return [(c - 5.5) * .64, .09, 13.2 + (r - 4) * .62]; };
  const base = new THREE.Color('#9fb1c6'), illC = new THREE.Color(C.coral), fpC = new THREE.Color(C.gold), c = new THREE.Color(), m4 = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), V = new THREE.Vector3();

  K.say('1 in 100 is ill', { x: 71, y: 34, t0: B.ask, t1: B.count, size: 50 });
  K.say('The test is right <b>90%</b> of the time', { x: 71, y: 46, t0: B.right, t1: B.count, size: 34 });
  K.say('POSITIVE', { x: 31.5, y: 32, t0: B.you, t1: B.count, size: 34, cls: 'tag coral' });
  K.say('90% chance you’re ill?', { x: 71, y: 60, t0: B.q90, t1: B.count, size: 44, color: '#b93e27' });
  K.say('1000 people', { y: 11, t0: B.count + .3, t1: B.ill, size: 58, cls: 'head' });
  K.say('10 are ill', { x: 33, y: 11, t0: B.ill, t1: B.well - .1, size: 52, color: '#b93e27' });
  K.say('9 test positive', { x: 65, y: 11, t0: B.finds, t1: B.well - .1, size: 52, cls: 'card', color: '#b93e27' });
  K.say('990 are well', { x: 24, y: 11, t0: B.well, t1: B.pos - .2, size: 52 });
  K.say('10% wrong → 99 false alarms', { x: 66, y: 11, t0: B.wrong, t1: B.pos - .2, size: 40, cls: 'card', color: '#8a5a00' });
  K.say('Everyone who tested positive', { y: 8.5, t0: B.pos, t1: B.ans, size: 46, cls: 'head' });
  K.say('108 people', { x: 89.5, y: 44, t0: B.n108, t1: B.ans, size: 38 });
  K.say('9 ill', { x: 14, y: 44, t0: B.nine, size: 44, cls: 'tag coral' }); K.say('99 well', { x: 86, y: 44, t0: B.ans + .1, size: 44, cls: 'tag gold' });
  K.say(`${K.frac('9', '9 + 99')} = ${K.frac('9', '108')} ≈ <b>8%</b>`, { y: 11, t0: B.ans, t1: B.rule - .1, size: 46 });
  K.say('“Given positive” → divide by <b>all the positives</b>', { y: 10, t0: B.rule, size: 42, cls: 'head' });

  const cam = K.cameraPath([[0, [1.6, 2.3, 9 + 100], [1.6, 1.0, 100]], [B.count, [0, 17, 27], [0, 0, 1.2], .01], [B.finds - .9, [0, 21.5, 33.5], [0, 0, 4.7], 1.3], [B.pos - .3, [0, 13.6, 21.9], [0, .55, 13.45], 1.8]]);
  return t => {
    const intro = t < B.count; you.visible = intro; you.position.set(0, 0, 100); you.scale.setScalar(Math.max(.001, ramp(t, .15, .5, 'back')));
    crowd.visible = mat.visible = !intro;
    if (intro) K.light([0, .5, 100], 4); else { const u = ramp(t, B.pos - .3, 1.8); K.light([0, 0, mix(3, 13, u)], mix(17, 7, u)); }
    const show = ramp(t, B.finds - .5, .6, 'back'); mat.scale.setScalar(Math.max(.001, show));
    if (!intro) for (let i = 0; i < N; i++) {
      const h = home(i), r = role[i], tp = r === 'tp', fp = r === 'fp', ill = tp || r === 'fn';
      const pop = ramp(t, B.count + .15 + (Math.floor(i / 50) + Math.abs(i % 50 - 24.5) * .3) * .022, .4, 'back');
      let s = S * pop, x = h[0], y = 0, z = h[2], u = 0;
      if (ill) { c.copy(base).lerp(illC, ramp(t, B.ill + .1, .35)); s *= mix(1, 1.35, ramp(t, B.ill + .1, .35, 'back')); if (tp) u = ramp(t, B.finds + place[i] * .05, .9); }
      else if (fp) { c.copy(base).lerp(fpC, ramp(t, B.wrong + place[i] * .004, .35)); u = ramp(t, B.alarms - .5 + place[i] * .008, 1.1); }
      else c.copy(base);
      if (u > 0) { const g = target(i); x = mix(x, g[0], u); y = mix(0, g[1], u) + Math.sin(Math.PI * u) * 1.6; z = mix(z, g[2], u); if (tp) s = mix(s, S, u); }
      m4.compose(P.set(x, y, z), Q, V.setScalar(Math.max(.001, s))); crowd.setMatrixAt(i, m4); crowd.setColorAt(i, c);
    }
    crowd.instanceMatrix.needsUpdate = true; if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
    cam(t);
  };
}
