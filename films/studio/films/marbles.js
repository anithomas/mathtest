// MPT · Probability of two events. 5 red and 3 blue marbles, two drawn and kept: P(both blue) = 3/8 × 2/7 = 6/56 = 3/28.
export const meta = { title: 'Draw two marbles and keep them', course: 'MPT', tail: 2.4 };

export const script = [
  { id: 'ask', say: 'Eight marbles: five red, three blue. You take two without looking, and you keep them. What is the chance that both are blue?', show: '8 marbles: 5 red, 3 blue. You take 2 without looking, and you keep them. What is the chance that both are blue?' },
  { id: 'first', say: 'First draw: three of the eight are blue. Three eighths.', show: 'First draw: 3 of the 8 are blue. 3/8.' },
  { id: 'take', say: 'Say you get one. It stays out.', gap: .7 },
  { id: 'slip', say: 'It is easy to use three eighths again. But look at what is left.', show: 'It is easy to use 3/8 again. But look at what is left.', gap: .6 },
  { id: 'left', say: 'Seven marbles, and only two are blue. So the second chance is two sevenths.', show: '7 marbles, and only 2 are blue. So the second chance is 2/7.', gap: .6 },
  { id: 'mult', say: 'Both must happen, so multiply. Six over fifty-six, which is three over twenty-eight. About eleven percent.', show: 'Both must happen, so multiply. 6/56, which is 3/28. About 11%.', gap: .7 },
  { id: 'rule', say: 'If you keep the first one, count again before the second.' },
];

export const beats = (at, end) => ({ end, drop: i => .15 + i * .13, red: at('ask', .14), blue: at('ask', .22), both: at('ask', .82), first: at('first'), f1: at('first', .6), take: at('take', .1), slip: at('slip'), again: at('slip', .3), look: at('slip', .72), left: at('left'), twoB: at('left', .35), f2: at('left', .75), mult: at('mult'), m2: at('mult', .4), m3: at('mult', .62), pct: at('mult', .85), rule: at('rule'), second: at('mult', .06), poster: at('mult', .99) });

export const sounds = B => [...Array.from({ length: 8 }, (_, i) => ['click', B.drop(i) + .3, .2 + (i % 3) * .05]), ['pop', B.f1, .24], ['whoosh-short', B.take + .1, .2], ['click', B.take + .95, .35], ['error', B.again + .1, .12], ['click-soft', B.look, .4],
  ['pop', B.f2, .24], ['whoosh-short', B.second, .2], ['click', B.second + .9, .35], ['pop', B.m2, .2], ['chime', B.m3 + .1, .24], ['click-soft', B.rule + .1, .4]];

export function build(K, B) {
  const { THREE, ramp, mix, mix3 } = K, C = K.COLORS, r = .46;
  const reds = [0, 2, 3, 5, 7], blues = [1, 4, 6], spot = i => [((i % 4) - 1.5) * 1.22 - 1.9, .4, (i < 4 ? -.62 : .62)];
  // a wooden tray with eight hollows
  const shape = new THREE.Shape(), w = 2.65, h = 1.4, q = .35;
  shape.moveTo(-w + q, -h).lineTo(w - q, -h).quadraticCurveTo(w, -h, w, -h + q).lineTo(w, h - q).quadraticCurveTo(w, h, w - q, h).lineTo(-w + q, h).quadraticCurveTo(-w, h, -w, h - q).lineTo(-w, -h + q).quadraticCurveTo(-w, -h, -w + q, -h);
  for (let i = 0; i < 8; i++) { const [x, , z] = spot(i), p = new THREE.Path(); p.absarc(x + 1.9, -z, .43, 0, Math.PI * 2, true); shape.holes.push(p); }
  const tg = new THREE.ExtrudeGeometry(shape, { depth: .3, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 32 }); tg.rotateX(-Math.PI / 2);
  const tray = K.mesh(tg, K.mat(C.wood, { roughness: .6, clearcoat: .15 })); tray.position.set(-1.9, .05, 0);
  const under = K.rounded(5.2, 2.7, .05, .3, '#8f6238', { roughness: .8 }); under.position.set(-1.9, 0, 0);
  const saucer = K.group(K.disc(1.45, C.white, .08), (() => { const m = K.mesh(new THREE.TorusGeometry(1.42, .05, 12, 72), K.mat(C.white)); m.rotation.x = Math.PI / 2; m.position.y = .09; return m; })()); saucer.position.set(3.1, 0, .1);
  const marble = blue => { const g = K.group(K.mesh(new THREE.SphereGeometry(r, 48, 32), K.mat(blue ? '#2563c9' : '#d8432b', { roughness: .08, clearcoat: 1, clearcoatRoughness: .05 })));
    const band = K.mesh(new THREE.TorusGeometry(r * .985, .022, 10, 64), K.mat('#ffffff', { roughness: .2 }), { cast: false }); band.rotation.set(1.1, .5, 0); if (blue) g.add(band); return g; };
  const all = Array.from({ length: 8 }, (_, i) => marble(blues.includes(i))); K.scene.add(tray, under, saucer, ...all);
  const halo = blues.map(() => { const m = K.mesh(new THREE.TorusGeometry(.56, .045, 12, 64), K.mat(C.gold), { cast: false }); m.rotation.x = Math.PI / 2; K.scene.add(m); return m; });

  K.say('Take 2 and keep them', { y: 9, t0: .5, t1: B.both - .1, size: 50, cls: 'head' }); K.say('Chance that both are blue?', { y: 9, t0: B.both, t1: B.first - .1, size: 50, cls: 'head' });
  K.say('5 red', { x: 27, y: 80, t0: B.red, t1: B.first, size: 42, color: '#b93e27' }); K.say('3 blue', { x: 41, y: 80, t0: B.blue, t1: B.first, size: 42, color: '#1e4f9e' });
  const E = { y: 13, size: 50 };
  K.say('1st', { ...E, x: 25, t0: B.first, t1: B.mult, size: 34 }); K.say(K.frac(3, 8), { ...E, x: 32, t0: B.f1, t1: B.mult, size: 54 });
  K.say('2nd', { ...E, x: 57, t0: B.slip, t1: B.mult, size: 34 }); K.say(`${K.frac(3, 8)} ?`, { ...E, x: 65.5, t0: B.again, t1: B.look + .5, size: 54, color: '#b93e27' });
  K.say(K.frac(2, 7), { ...E, x: 64, t0: B.f2, t1: B.mult, size: 54, color: '#1f6f4a' });
  K.say('7 left', { x: 27, y: 80, t0: B.left, t1: B.mult, size: 42 }); K.say('2 blue', { x: 41, y: 80, t0: B.twoB, t1: B.mult, size: 42, color: '#1e4f9e' });
  const L = { y: 13, t1: B.rule - .1, size: 52 };
  K.say(`${K.frac(3, 8)} × ${K.frac(2, 7)}`, { ...L, x: 26, t0: B.mult + .1 }); K.say(`= ${K.frac(6, 56)}`, { ...L, x: 44, t0: B.m2 }); K.say(`= ${K.frac(3, 28)}`, { ...L, x: 58, t0: B.m3 }); K.say('≈ <b>11%</b>', { ...L, x: 73, t0: B.pct });
  K.say('Keeping it? <b>Count again.</b>', { y: 10, t0: B.rule, size: 52, cls: 'head' });
  const cam = K.cameraPath([[0, [0, 7.8, 9.4], [0, .15, -.15]], [B.look - .2, [-.5, 7.2, 8.6], [-.5, .15, -.2], 1.3], [B.mult - .2, [0, 7.8, 9.4], [0, .15, -.15], 1.3]]);
  K.light([.3, 0, 0], 6);
  const go = [[1, B.take, [2.6, .54, .25]], [6, B.second, [3.62, .54, -.05]]];
  return t => {
    all.forEach((m, i) => {
      const u = K.clamp((t - B.drop(i)) / .42), fall = u < .7 ? 1 - (u / .7) ** 2 : .1 * Math.sin(Math.PI * (u - .7) / .3), s = spot(i); let p = [s[0], s[1] + fall * 4.5, s[2]]; m.visible = t > B.drop(i);
      const g = go.find(a => a[0] === i); if (g) { const v = ramp(t, g[1], .95); p = mix3(p, g[2], v); p[1] += Math.sin(Math.PI * v) * 1.7; m.rotation.z = -v * 5; }
      m.position.set(...p);
    });
    halo.forEach((h, k) => { const i = blues[k], s = spot(i), a = ramp(t, B.first + .3 + k * .15, .3, 'back') * (1 - ramp(t, B.take - .25, .2)), b = i === 1 ? 0 : ramp(t, B.twoB + (k - 1) * .2, .3, 'back') * (1 - ramp(t, B.mult - .2, .2)), v = Math.max(a, b); h.visible = v > .01; h.scale.setScalar(Math.max(.001, v)); h.position.set(s[0], .42, s[2]); });
    cam(t);
  };
}
