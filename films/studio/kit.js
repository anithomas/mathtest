// Stage, objects and timing for the studio films. Everything drawn is a function of film time t, so frames can be
// rendered in any order. Units: 1 world unit is about the width of one playing piece.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const COLORS = { navy: '#0b1f3a', blue: '#2f6db3', green: '#1f6f4a', mint: '#8fd1ae', coral: '#e2583e', gold: '#eaa928', plum: '#7a55a8', white: '#ffffff', grey: '#aab6c4', wood: '#d9a066', slate: '#334155' };

/* ---------- timing ---------- */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, u) => a + (b - a) * u;
export const EASE = {
  out: u => 1 - Math.pow(1 - u, 4),
  io: u => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  in: u => u * u * u,
  back: u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2),
  lin: u => u,
};
// 0 before t0, 1 after t0 + dur, eased between
export const ramp = (t, t0, dur, ease = 'io') => EASE[ease](clamp((t - t0) / dur));
export const mix3 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
// a seeded 0..1 value, the same on every render
export const rand = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export function createKit(root, W, H) {
  /* ---------- renderer, light ---------- */
  const canvas = root.querySelector('#gl'), layer = root.querySelector('#words');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, W / H, .1, 200);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  const sun = new THREE.DirectionalLight('#fff3e0', 2.5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#ffffff', '#cfd9e4', .55));
  // the light follows the subject so its shadow map stays sharp
  function light(center = [0, 0, 0], reach = 6) {
    sun.target.position.set(...center); sun.position.set(center[0] - reach * .75, center[1] + reach * 1.7, center[2] + reach * .95);
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: .1, far: reach * 5 }); sun.shadow.camera.updateProjectionMatrix();
  }
  light();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: '#0b1f3a', opacity: .24 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  /* ---------- materials and geometry ---------- */
  const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .35, clearcoatRoughness: .35, ...o });
  const glass = (color = '#bcd9ee', opacity = .22) => new THREE.MeshPhysicalMaterial({ color, roughness: .08, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.2 });
  function mesh(geo, material, { cast = true, receive = true } = {}) { const m = new THREE.Mesh(geo, material); m.castShadow = cast; m.receiveShadow = receive; return m; }
  function group(...kids) { const g = new THREE.Group(); if (kids.length) g.add(...kids); return g; }
  function wordTexture(text, { w = 512, h = 512, size = 300, color = '#fff', bg = null, font = '700 SIZEpx Inter' } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font.replace('SIZE', size); x.fillText(text, w / 2, h / 2 + size * .04);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }

  /* ---------- objects ---------- */
  // a turned wooden playing piece, feet at y = 0, 1.62 tall
  function pieceGeometry(seg = 40) {
    const p = [[0, 0], [.42, 0], [.45, .03], [.45, .1], [.41, .15], [.34, .2], [.3, .4], [.235, .82], [.2, .98], [.24, 1.02], [.24, 1.07], [.14, 1.1], [0, 1.1]].map(a => new THREE.Vector2(...a));
    const head = new THREE.SphereGeometry(.28, seg, Math.round(seg * .6)); head.translate(0, 1.34, 0);
    const body = new THREE.LatheGeometry(p, seg);
    return mergeGeometries([body.toNonIndexed(), head.toNonIndexed()]);
  }
  function piece(color, letter) {
    const g = group(mesh(pieceGeometry(), mat(color)));
    if (letter) {
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(.235, .315, .46, 24, 1, true, -.8, 1.6), new THREE.MeshStandardMaterial({ map: wordTexture(letter, { size: 330 }), transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
      badge.position.y = .6; badge.scale.setScalar(1.035); g.add(badge);
    }
    return g;
  }
  // a flat round mat with a coloured rim
  function disc(r, color, h = .06) {
    const g = group(mesh(new THREE.CylinderGeometry(r, r, h, 72), mat(color, { roughness: .6 })));
    g.children[0].position.y = h / 2; return g;
  }
  function box(w, h, d, color, o) { const m = mesh(new THREE.BoxGeometry(w, h, d), mat(color, o)); m.position.y = h / 2; return group(m); }
  function rounded(w, d, h, r, color, o) {
    const s = new THREE.Shape(), x = w / 2, y = d / 2;
    s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
    const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 12 });
    geo.rotateX(-Math.PI / 2); return group(mesh(geo, mat(color, o)));
  }
  // a straight bar between two points, for dimension lines
  function bar(a, b, color, r = .03) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(new THREE.CylinderGeometry(r, r, 1, 12), mat(color), { cast: false });
    m.position.copy(A).lerp(B, .5); m.scale.y = A.distanceTo(B); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m;
  }
  function fade(obj, a) {
    obj.visible = a > .004;
    obj.traverse(m => { if (!m.material) return; for (const k of [].concat(m.material)) { if (k.userData.base == null) { k.userData.base = k.opacity; k.userData.tr = k.transparent; } k.opacity = k.userData.base * a; const tr = k.userData.tr || a < .999; if (k.transparent !== tr) { k.transparent = tr; k.needsUpdate = true; } } });
  }

  /* ---------- words on screen ---------- */
  const words = [];
  // html at x, y (percent of the frame) from t0 to t1. at: 'c' centre, 'l' left edge, 'r' right edge
  function say(html, { x = 50, y = 14, t0 = 0, t1 = 1e9, size = 54, color = COLORS.navy, at = 'c', cls = '', follow = null } = {}) {
    const el = document.createElement('div'); el.className = 'w ' + cls; el.innerHTML = html;
    Object.assign(el.style, { left: x + '%', top: y + '%', fontSize: size + 'px', color, textAlign: { c: 'center', l: 'left', r: 'right' }[at] });
    layer.appendChild(el); const item = { el, t0, t1, at, follow }; words.push(item); return item;
  }
  const v3 = new THREE.Vector3();
  function drawWords(t) {
    for (const w of words) {
      const a = Math.min(ramp(t, w.t0, .28, 'out'), 1 - ramp(t, w.t1 - .2, .2, 'lin'));
      w.el.style.opacity = a.toFixed(3); w.el.style.visibility = a < .005 ? 'hidden' : 'visible';
      if (a < .005) continue;
      const pop = mix(.82, 1, ramp(t, w.t0, .4, 'back')), ax = { c: -50, l: 0, r: -100 }[w.at];
      if (w.follow) { v3.set(...w.follow(t)).project(camera); w.el.style.left = (v3.x * 50 + 50) + '%'; w.el.style.top = (50 - v3.y * 50) + '%'; }
      w.el.style.transform = `translate(${ax}%, -50%) scale(${pop.toFixed(4)})`; w.el.style.filter = a < .98 ? `blur(${((1 - a) * 5).toFixed(2)}px)` : 'none';
    }
  }
  const frac = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;

  /* ---------- camera: keys [t, position, look-at, seconds the move takes] ---------- */
  function cameraPath(keys) {
    return t => {
      let p = keys[0][1], l = keys[0][2];
      for (let i = 1; i < keys.length; i++) { const u = ramp(t, keys[i][0], keys[i][3] ?? 1.2); if (u <= 0) break; p = mix3(p, keys[i][1], u); l = mix3(l, keys[i][2], u); }
      camera.position.set(...p); camera.lookAt(...l); camera.updateMatrixWorld();
    };
  }
  return { THREE, COLORS, clamp, mix, mix3, ramp, rand, scene, camera, renderer, light, mat, glass, mesh, group, piece, pieceGeometry, disc, box, rounded, bar, fade, wordTexture, say, frac, cameraPath,
    draw(t) { drawWords(t); renderer.render(scene, camera); } };
}
