// זירת הכלוב – MMA 3D  (Three.js)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// ============================================================
//  ROSTER  – original cartoon fighters.
//  `model`: drop a GLB made on Hunyuan 3D into /models with this name
//  and it replaces the built-in body automatically.
//  `modelRotY`: turn the model (radians) if it does not face forward.
// ============================================================
const ROSTER = [
  { id: 'blaze', name: 'בלייז', nick: '"הלהבה"', country: 'ie', skin: 0xc68642, primary: 0xe63946, secondary: 0xffd166,
    hair: 'mohawk', hairColor: 0xff7b00, build: 1.0, power: 1.0, speed: 1.1, hp: 100,
    model: 'models/blaze.glb', modelRotY: 0 },
  { id: 'tank', name: 'טנק', nick: '"הקיר"', country: 'us', skin: 0x8d5524, primary: 0x2a9d8f, secondary: 0x1b263b,
    hair: 'beard', hairColor: 0x222222, build: 1.25, power: 1.2, speed: 0.85, hp: 118,
    model: 'models/tank.glb', modelRotY: 0 },
  { id: 'nova', name: 'נובה', nick: '"הכוכבת"', country: 'jp', skin: 0xf1c27d, primary: 0x7b2ff7, secondary: 0x00f5d4,
    hair: 'ponytail', hairColor: 0xff4fa3, build: 0.9, power: 0.9, speed: 1.25, hp: 92, top: true,
    model: 'models/nova.glb', modelRotY: 0 },
  { id: 'bruno', name: 'ברונו', nick: '"הדוב"', country: 'ca', skin: 0x8b5a2b, primary: 0x1d3557, secondary: 0xf1faee,
    hair: 'bear', hairColor: 0x6b4423, build: 1.12, power: 1.1, speed: 0.95, hp: 106,
    model: 'models/bruno.glb', modelRotY: 0 },
  { id: 'oz', name: 'עוז', nick: '"הלביא"', country: 'il', skin: 0xd8a47f, primary: 0x0038b8, secondary: 0xffffff,
    hair: 'beard', hairColor: 0x1a1a1a, build: 1.02, power: 1.05, speed: 1.05, hp: 102,
    model: 'models/oz.glb', modelRotY: 0 },
];

// ============================================================
//  Country flags (drawn here as SVG: Windows has no flag emoji).
//  All flags use the same 3:2 box so they line up in the UI.
// ============================================================
const starPts = (cx, cy, r, n = 5, inner = 0.4) => Array.from({ length: n * 2 }, (_, i) => {
  const a = (i * Math.PI) / n - Math.PI / 2, rr = i % 2 ? r * inner : r;
  return `${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`;
}).join(' ');
const tri3 = (a, b, c) => `<rect width="20" height="40" fill="${a}"/><rect x="20" width="20" height="40" fill="${b}"/><rect x="40" width="20" height="40" fill="${c}"/>`;
const UNION_JACK = `<svg width="30" height="20" viewBox="0 0 60 40" preserveAspectRatio="none"><rect width="60" height="40" fill="#012169"/>
  <path d="M0,0L60,40M60,0L0,40" stroke="#fff" stroke-width="8"/><path d="M0,0L60,40M60,0L0,40" stroke="#c8102e" stroke-width="2.6"/>
  <path d="M30,0V40M0,20H60" stroke="#fff" stroke-width="12"/><path d="M30,0V40M0,20H60" stroke="#c8102e" stroke-width="7"/></svg>`;
const FLAGS = {
  il: { he: 'ישראל', body: `<rect width="60" height="40" fill="#fff"/><rect y="4" width="60" height="6" fill="#0038b8"/><rect y="30" width="60" height="6" fill="#0038b8"/>
    <g fill="none" stroke="#0038b8" stroke-width="1.7"><polygon points="30,12.6 36.4,23.7 23.6,23.7"/><polygon points="30,27.4 36.4,16.3 23.6,16.3"/></g>` },
  ie: { he: 'אירלנד', body: tri3('#169b62', '#fff', '#ff883e') },
  us: { he: 'ארה"ב', body: `<rect width="60" height="40" fill="#fff"/>${Array.from({ length: 7 }, (_, i) => `<rect y="${(i * 2 * 40 / 13).toFixed(2)}" width="60" height="${(40 / 13).toFixed(2)}" fill="#b22234"/>`).join('')}
    <rect width="26" height="21.5" fill="#3c3b6e"/>${[0, 1, 2, 3, 4].map((r) => Array.from({ length: r % 2 ? 4 : 5 }, (_, c) => `<circle cx="${3 + c * 5 + (r % 2) * 2.5}" cy="${(2.6 + r * 4.1).toFixed(1)}" r="1.05" fill="#fff"/>`).join('')).join('')}` },
  jp: { he: 'יפן', body: `<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="12" fill="#bc002d"/>` },
  ca: { he: 'קנדה', body: `<rect width="60" height="40" fill="#fff"/><rect width="15" height="40" fill="#d52b1e"/><rect x="45" width="15" height="40" fill="#d52b1e"/>
    <path fill="#d52b1e" d="M30,7.5L32.2,11.6L35.2,10.4L34.3,16.4L38.2,13.3L39.1,15.2L42.2,14.6L41.1,18.3L43,19.3L37,24.2L38,26.4L31.1,25.4L31.6,31.5H28.4L28.9,25.4L22,26.4L23,24.2L17,19.3L18.9,18.3L17.8,14.6L20.9,15.2L21.8,13.3L25.7,16.4L24.8,10.4L27.8,11.6Z"/>` },
  br: { he: 'ברזיל', body: `<rect width="60" height="40" fill="#009c3b"/><polygon points="30,4 56,20 30,36 4,20" fill="#ffdf00"/><circle cx="30" cy="20" r="8.5" fill="#002776"/>
    <path d="M21.7,18.2Q30,15.6 38.3,21.9" stroke="#fff" stroke-width="1.6" fill="none"/>` },
  mx: { he: 'מקסיקו', body: `${tri3('#006847', '#fff', '#ce1126')}<circle cx="30" cy="19.5" r="4.2" fill="#8c5a2b"/><path d="M24.5,21Q30,29 35.5,21" stroke="#2e7d32" stroke-width="1.6" fill="none"/>` },
  ng: { he: 'ניגריה', body: tri3('#008751', '#fff', '#008751') },
  au: { he: 'אוסטרליה', body: `<rect width="60" height="40" fill="#012169"/>${UNION_JACK}<polygon points="${starPts(15, 30.5, 4.4, 7, 0.45)}" fill="#fff"/>
    ${[[45, 33, 2.4], [38.5, 18, 2.4], [45, 7, 2.4], [51.5, 15.5, 2.4], [47.6, 22, 1.4]].map(([x, y, r]) => `<polygon points="${starPts(x, y, r, r > 2 ? 7 : 5, 0.45)}" fill="#fff"/>`).join('')}` },
};
const flagSVG = (code) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" preserveAspectRatio="none">${FLAGS[code]?.body || '<rect width="60" height="40" fill="#555"/>'}</svg>`;
const flagHTML = (code, cls = 'flag') => code && FLAGS[code] ? `<span class="${cls}" title="${FLAGS[code].he}">${flagSVG(code)}</span>` : '';
const countryName = (code) => FLAGS[code]?.he || '';
window.MMA_FLAGS = { FLAGS, flagSVG };   // for debugging in the console

const ROUND_TIME = 60, ROUNDS_TO_WIN = 2, ARENA_R = 6.9;

// ============================================================
//  Helpers / materials
// ============================================================
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const turnToward = (cur, tgt, max) => { const d = angDiff(tgt, cur); return cur + clamp(d, -max, max); };

const TOON = (() => {
  const d = new Uint8Array([95, 95, 95, 255, 180, 180, 180, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const matCache = new Map();
const toon = (c) => { if (!matCache.has(c)) matCache.set(c, new THREE.MeshToonMaterial({ color: c, gradientMap: TOON })); return matCache.get(c); };
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x0d0d12, side: THREE.BackSide });

function part(geo, color, parent, x = 0, y = 0, z = 0, outline = 0.06) {
  const m = new THREE.Mesh(geo, toon(color));
  m.position.set(x, y, z); m.castShadow = true; m.userData.proc = true;
  parent.add(m);
  if (outline) { const o = new THREE.Mesh(geo, OUTLINE); o.scale.setScalar(1 + outline); o.userData.proc = true; m.add(o); }
  return m;
}

// ============================================================
//  Poses  (joint: [x, y, z] euler, y: body height offset)
// ============================================================
const JOINTS = ['hips', 'torso', 'head', 'lSh', 'lEl', 'rSh', 'rEl', 'lHip', 'lKnee', 'rHip', 'rKnee'];
const GUARD = {
  torso: [0.12, -0.28, 0], head: [-0.06, 0.28, 0],
  lSh: [-1.0, 0, -0.2], lEl: [-1.95, 0, 0], rSh: [-0.75, 0, 0.25], rEl: [-2.25, 0, 0],
  lHip: [-0.38, 0, 0.06], lKnee: [0.5, 0, 0], rHip: [0.28, 0, -0.06], rKnee: [0.38, 0, 0], y: -0.06,
};
const P = (over) => Object.assign({}, GUARD, over);
const POSES = {
  guard: GUARD,
  // punches turn the hips first, then the shoulders; the head counter-turns to keep eyes on the target
  jabWind: P({ lSh: [-1.2, 0, -0.1], lEl: [-1.6, 0, 0], hips: [0, 0.06, 0], torso: [0.14, -0.08, 0] }),
  jabHit: P({ lSh: [-1.62, 0, -0.02], lEl: [-0.05, 0, 0], hips: [0.03, -0.18, 0], torso: [0.18, -0.42, 0], head: [-0.05, 0.5, 0],
    rSh: [-0.85, 0, 0.3], rEl: [-2.3, 0, 0] }),
  crossWind: P({ rSh: [-0.9, 0, 0.3], rEl: [-2.0, 0, 0], hips: [0, -0.16, 0], torso: [0.1, -0.32, 0], head: [-0.06, 0.4, 0] }),
  crossHit: P({ rSh: [-1.62, 0, 0.02], rEl: [-0.05, 0, 0], hips: [0.05, 0.34, 0], torso: [0.24, 0.36, 0], head: [-0.05, -0.62, 0],
    lSh: [-1.2, 0, -0.32], lEl: [-2.25, 0, 0], rHip: [0.45, 0, -0.05], rKnee: [0.32, 0, 0], y: -0.09 }),
  kickWind: P({ rHip: [-0.75, 0, -0.3], rKnee: [1.75, 0, 0], hips: [0, 0.22, 0.04], torso: [-0.1, 0.16, 0], head: [0, -0.3, 0],
    lSh: [-0.9, 0, -0.45], rSh: [-0.6, 0, 0.5], y: 0.02 }),
  kickHit: P({ rHip: [-1.45, 0, -0.3], rKnee: [0.1, 0, 0], hips: [-0.12, 0.5, 0.12], torso: [-0.28, 0.28, 0], head: [0.3, -0.72, 0],
    lKnee: [0.3, 0, 0], lHip: [-0.1, 0, 0], lSh: [-0.65, 0, -0.75], lEl: [-1.5, 0, 0], rSh: [-0.4, 0, 0.7], rEl: [-1.6, 0, 0] }),
  specWind: P({ rSh: [-0.3, 0, 0.55], rEl: [-1.4, 0, 0], hips: [0, -0.2, 0], torso: [0.0, -0.55, 0], lHip: [-1.0, 0, 0], lKnee: [1.3, 0, 0], y: -0.14 }),
  specHit: P({ rSh: [-1.66, 0, 0], rEl: [-0.02, 0, 0], lSh: [-0.4, 0, -0.5], lEl: [-0.4, 0, 0], hips: [0.1, 0.3, 0], torso: [0.3, 0.3, 0], head: [-0.25, -0.55, 0],
    lHip: [-0.3, 0, 0], lKnee: [0.8, 0, 0], rHip: [0.8, 0, 0], rKnee: [0.7, 0, 0], y: 0.4 }),
  block: P({ lSh: [-1.4, 0, -0.42], lEl: [-2.4, 0, 0], rSh: [-1.4, 0, 0.42], rEl: [-2.4, 0, 0], torso: [0.32, 0, 0], head: [0.28, 0, 0], y: -0.1 }),
  // hit reactions: straight to the face, hook to the side of the head, kick to the body
  hitHead: P({ hips: [-0.08, 0, 0], torso: [-0.38, 0.12, 0], head: [-0.55, 0.22, 0.12], lSh: [-0.7, 0, -0.4], rSh: [-0.6, 0, 0.45],
    lEl: [-1.5, 0, 0], rEl: [-1.4, 0, 0], y: -0.03 }),
  hitHook: P({ torso: [-0.12, 0.42, 0.14], head: [-0.22, 0.75, 0.25], lSh: [-0.8, 0, -0.45], rSh: [-0.5, 0, 0.55],
    lEl: [-1.6, 0, 0], rEl: [-1.3, 0, 0], y: -0.06 }),
  hitBody: P({ hips: [-0.15, -0.1, 0], torso: [0.5, -0.18, 0.12], head: [0.22, 0.1, 0], lSh: [-0.35, 0, -0.2], rSh: [-0.4, 0, 0.25],
    lEl: [-1.7, 0, 0], rEl: [-1.7, 0, 0], lHip: [-0.55, 0, 0.06], lKnee: [0.85, 0, 0], rHip: [0.15, 0, -0.06], rKnee: [0.7, 0, 0], y: -0.17 }),
  ko: { lSh: [-0.4, 0, 1.0], rSh: [-0.4, 0, -1.0], lEl: [-0.2, 0, 0], rEl: [-0.2, 0, 0], head: [-0.35, 0.5, 0], torso: [-0.1, 0, 0],
    lHip: [-0.5, 0, 0.25], rHip: [-0.1, 0, -0.25], lKnee: [0.9, 0, 0], rKnee: [0.45, 0, 0], y: 0 },
  win: { lSh: [-2.95, 0, -0.35], rSh: [-2.95, 0, 0.35], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0], torso: [-0.15, 0, 0], head: [-0.35, 0, 0],
    lHip: [0, 0, 0.12], rHip: [0, 0, -0.12], y: 0 },
};

// joints are driven by damped springs (overshoot = follow-through); elbows and knees only bend one way
const ZERO3 = [0, 0, 0];
const JOINT_LIMIT = { lEl: [-2.7, 0.02], rEl: [-2.7, 0.02], lKnee: [-0.02, 2.5], rKnee: [-0.02, 2.5] };
const DAMPING = { idle: 0.78, block: 0.8, dash: 0.75, hitstun: 0.42, ko: 0.5, win: 0.6 };

// st/act/rec = startup / active / recovery seconds
const MOVES = {
  jab:     { st: 0.07, act: 0.08, rec: 0.15, dmg: 4,  range: 1.2,  stam: 6,  stun: 0.22, push: 1.5, lunge: 0.18, wind: 'jabWind',   hit: 'jabHit',   h: 1.62 },
  cross:   { st: 0.13, act: 0.08, rec: 0.24, dmg: 8,  range: 1.25, stam: 11, stun: 0.32, push: 2.5, lunge: 0.28, wind: 'crossWind', hit: 'crossHit', h: 1.62 },
  kick:    { st: 0.2,  act: 0.1,  rec: 0.34, dmg: 12, range: 1.5,  stam: 16, stun: 0.45, push: 3.5, lunge: 0.2,  wind: 'kickWind',  hit: 'kickHit',  h: 1.05 },
  special: { st: 0.3,  act: 0.13, rec: 0.45, dmg: 22, range: 1.8,  stam: 0,  stun: 0.8,  push: 8,   lunge: 1.3,  wind: 'specWind',  hit: 'specHit',  h: 1.6 },
};

// ============================================================
//  Auto-rig: turns a static T-pose mesh (as Hunyuan exports it)
//  into a SkinnedMesh with hips / spine / head / arms / legs bones.
//  `obj` must already be normalised: feet at y=0, centred on x/z.
// ============================================================
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function autoRig(obj) {
  obj.updateMatrixWorld(true);
  const parts = [];
  obj.traverse((o) => {
    if (o.isMesh) {
      // a skinned mesh is used in its bind pose; its own skin data is replaced below
      const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
      parts.push({ g, mat: o.material });
    }
  });
  if (!parts.length) return null;
  // ---- landmarks ----
  let H = 0, maxAX = 0;
  for (const { g } of parts) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { H = Math.max(H, p.getY(i)); maxAX = Math.max(maxAX, Math.abs(p.getX(i))); } }
  if (maxAX < 0.3 * H) return null;                                       // arms not spread: not a T/A pose
  const nb = 60, bw = maxAX / nb, minY = new Float32Array(nb).fill(1e9), maxY = new Float32Array(nb).fill(-1e9);
  let crotch = H;
  for (const { g } of parts) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), b = Math.min(nb - 1, Math.floor(Math.abs(x) / bw));
      minY[b] = Math.min(minY[b], y); maxY[b] = Math.max(maxY[b], y);
      if (Math.abs(x) < 0.02 * H && y > 0.05 * H) crotch = Math.min(crotch, y);
    }
  }
  crotch = clamp(crotch, 0.18 * H, 0.55 * H);
  let armB = -1;
  for (let b = 0; b < nb; b++) if (b * bw > 0.1 * H && minY[b] > crotch + 0.12 * H) { armB = b; break; }
  if (armB < 0) return null;
  const sb = Math.min(nb - 1, armB + 2);
  const armY = (minY[sb] + maxY[sb]) / 2, armR = (maxY[sb] - minY[sb]) / 2 + 0.03 * H;
  const shX = armB * bw - 0.035 * H;
  const neckY = maxY[sb] + 0.01 * H;
  let legX = 0, legN = 0;
  for (const { g } of parts) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < crotch * 0.5) { legX += Math.abs(p.getX(i)); legN++; } }
  legX = (legN ? legX / legN : 0.1 * H) * 0.7;
  const hipY = crotch + 0.03 * H, kneeY = crotch * 0.52, waistY = crotch + 0.16 * H;
  // arm direction per side (tip of hand)
  const tip = { l: new THREE.Vector3(), r: new THREE.Vector3() };
  for (const { g } of parts) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) {
    const x = p.getX(i); if (x > tip.l.x) tip.l.set(x, p.getY(i), p.getZ(i)); if (x < tip.r.x) tip.r.set(x, p.getY(i), p.getZ(i)); } }

  // ---- bones ----
  const mk = (name, parent, wx, wy, wz) => {
    const b = new THREE.Bone(); b.name = name; b.userData.w = new THREE.Vector3(wx, wy, wz);
    if (parent) { parent.add(b); b.position.copy(b.userData.w).sub(parent.userData.w); } else b.position.copy(b.userData.w);
    return b;
  };
  const B = {};
  B.hips = mk('hips', null, 0, hipY, 0);
  B.spine = mk('spine', B.hips, 0, waistY, 0);
  B.head = mk('head', B.spine, 0, neckY, 0);
  const arm = {};
  for (const [s, sg] of [['l', 1], ['r', -1]]) {
    const sh = new THREE.Vector3(sg * shX, armY, 0);
    const dir = tip[s].clone().sub(sh); dir.z = 0; const len = dir.length(); dir.normalize();
    // Where the arm suddenly gets thicker is the wrist (glove / fist); the elbow is halfway to it.
    // A fixed ratio put the elbow at the glove on cartoon models, leaving a stiff, short arm.
    const NB = 24, rad = new Float32Array(NB), rel0 = new THREE.Vector3();
    for (const { g } of parts) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) {
      if ((p.getX(i) >= 0) !== (sg > 0)) continue;
      rel0.fromBufferAttribute(p, i).sub(sh); const t = rel0.dot(dir); if (t <= 0 || t >= len) continue;
      const perp = Math.sqrt(Math.max(0, rel0.lengthSq() - t * t)); if (perp > 0.26 * H) continue;
      const b = Math.min(NB - 1, Math.floor((t / len) * NB)); rad[b] = Math.max(rad[b], perp);
    } }
    let elbowF = 0.48, thin = Infinity, wristT = Infinity, gloveR = 0;
    for (let b = Math.floor(NB * 0.15); b < Math.floor(NB * 0.85); b++) {
      if (rad[b] > 0 && rad[b] > 1.45 * thin && b > NB * 0.3) {
        elbowF = clamp((b / NB) * 0.52, 0.22, 0.48); wristT = (b / NB) * len;
        for (let k = b; k < NB; k++) gloveR = Math.max(gloveR, rad[k]);
        break;
      }
      if (rad[b] > 0) thin = Math.min(thin, rad[b]);
    }
    const el = sh.clone().addScaledVector(dir, len * elbowF);
    B[s + 'Sh'] = mk(s + 'Sh', B.spine, sh.x, sh.y, sh.z);
    B[s + 'El'] = mk(s + 'El', B[s + 'Sh'], el.x, el.y, el.z);
    B[s + 'Hip'] = mk(s + 'Hip', B.hips, sg * legX, hipY, 0);
    B[s + 'Knee'] = mk(s + 'Knee', B[s + 'Hip'], sg * legX, kneeY, 0);
    // C maps the procedural rig's "hanging" arm (0,-1,0) onto this model's rest arm direction
    arm[s] = { sh, dir, len, el: len * elbowF, wristT, gloveR, C: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir) };
  }
  const order = ['hips', 'spine', 'head', 'lSh', 'lEl', 'rSh', 'rEl', 'lHip', 'lKnee', 'rHip', 'rKnee'];
  const bones = order.map((n) => B[n]); const idx = Object.fromEntries(order.map((n, i) => [n, i]));
  const skeleton = new THREE.Skeleton(bones);

  // ---- weights (max 2 influences) ----
  const group = new THREE.Group(); group.add(B.hips);
  group.updateMatrixWorld(true);
  const v = new THREE.Vector3(), rel = new THREE.Vector3();
  for (const { g, mat } of parts) {
    const p = g.attributes.position, n = p.count;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(p, i);
      let a = 'hips', b = 'hips', w = 0;                                   // result = a*(1-w) + b*w
      const s = v.x >= 0 ? 'l' : 'r', A = arm[s];
      rel.copy(v).sub(A.sh); const t = rel.dot(A.dir), perp = Math.sqrt(Math.max(0, rel.lengthSq() - t * t));
      const lim = t > A.wristT - 0.02 * H ? Math.max(armR + 0.06 * H, A.gloveR + 0.02 * H) : armR + 0.06 * H;
      const armW = smooth(-0.05 * H, 0.03 * H, t) * (perp < lim && v.y > crotch + 0.08 * H ? 1 : 0);
      const eb = Math.min(0.04 * H, A.el * 0.4);                           // elbow blend half-width
      if (armW > 0 && t > A.el - eb) {                                     // forearm / hand
        a = s + 'Sh'; b = s + 'El'; w = smooth(A.el - eb, A.el + eb, t);
      } else if (armW > 0) {                                               // upper arm blending into chest
        a = 'spine'; b = s + 'Sh'; w = armW;
      } else if (v.y < hipY + 0.02 * H && Math.abs(v.x) > 0.015 * H) {      // legs
        if (v.y < kneeY + 0.05 * H) { a = s + 'Hip'; b = s + 'Knee'; w = smooth(kneeY + 0.05 * H, kneeY - 0.05 * H, v.y); }
        else { a = 'hips'; b = s + 'Hip'; w = smooth(hipY + 0.02 * H, hipY - 0.08 * H, v.y); }
      } else if (v.y > neckY - 0.03 * H) { a = 'spine'; b = 'head'; w = smooth(neckY - 0.03 * H, neckY + 0.04 * H, v.y); }
      else { a = 'hips'; b = 'spine'; w = smooth(crotch + 0.04 * H, waistY + 0.04 * H, v.y); }
      si[i * 4] = idx[a]; si[i * 4 + 1] = idx[b]; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w;
    }
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(g, mat);
    m.castShadow = true; m.frustumCulled = false;
    group.add(m); m.bind(skeleton);
  }
  return { group, B, arm, H };
}

// ============================================================
//  Retarget onto a model that already has a humanoid skeleton
//  (Miora / Tripo rig: Hip, Spine02, Head, L_Upperarm, L_Forearm,
//  L_Thigh, L_Calf …  — Mixamo-style names work too).
//  Works in world space, so the bones' own axis conventions don't matter.
// ============================================================
const BONE_NAMES = {
  hips: [/^hip$/i, /hips$/i, /pelvis$/i],
  torso: [/spine0?2$/i, /spine2$/i, /chest$/i, /spine0?1$/i, /spine$/i],
  head: [/head$/i],
  Sh: [/upper_?arm$/i, /(left|right)arm$/i, /_arm$/i],
  El: [/fore_?arm$/i, /lowerarm$/i],
  Hip: [/thigh$/i, /upleg$/i, /upperleg$/i],
  Knee: [/calf$/i, /(left|right)leg$/i, /lowerleg$/i, /shin$/i],
};
function findBone(bones, pats, side) {
  for (const p of pats) {
    const hits = bones.filter((b) => p.test(b.name.replace(/twist.*$/i, 'TWIST')) && !/twist/i.test(b.name));
    if (!hits.length) continue;
    if (!side) return hits[0];
    // pick the bone on the requested side of the body by its rest position (+X is the character's left)
    const want = side === 'l' ? 1 : -1;
    const byName = hits.filter((b) => (side === 'l' ? /(^|[^a-z])(l|left)([^a-z]|$)|left/i : /(^|[^a-z])(r|right)([^a-z]|$)|right/i).test(b.name));
    const pool = byName.length ? byName : hits;
    return pool.slice().sort((a, b) => want * (b.userData.restX - a.userData.restX))[0];
  }
  return null;
}
function buildRetarget(obj, root) {
  let skinned = null;
  obj.traverse((o) => { if (o.isSkinnedMesh && !skinned) skinned = o; });
  if (!skinned) return null;
  const bones = skinned.skeleton.bones;
  obj.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  for (const b of bones) b.userData.restX = b.getWorldPosition(v).x - root.getWorldPosition(new THREE.Vector3()).x;
  const map = {
    hips: findBone(bones, BONE_NAMES.hips), torso: findBone(bones, BONE_NAMES.torso), head: findBone(bones, BONE_NAMES.head),
  };
  for (const s of ['l', 'r']) for (const k of ['Sh', 'El', 'Hip', 'Knee']) map[s + k] = findBone(bones, BONE_NAMES[k], s);
  if (!map.hips || !map.lSh || !map.lEl || !map.rSh || !map.rEl || !map.lHip || !map.rHip) return null;
  const rootInv = root.getWorldQuaternion(new THREE.Quaternion()).invert();
  const relQ = (o) => rootInv.clone().multiply(o.getWorldQuaternion(new THREE.Quaternion()));
  const relP = (o) => root.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
  // sanity check: each arm chain must stay on its own side of the body and point outwards
  // (an auto-rigger sometimes crosses the arms; such a skeleton tears the mesh when animated)
  for (const s of ['l', 'r']) {
    const sg = s === 'l' ? 1 : -1, sh = relP(map[s + 'Sh']), el = relP(map[s + 'El']);
    if (sg * el.x < sg * sh.x || sg * sh.x < -0.05) { console.warn('skeleton arms look crossed – using built-in rig instead'); return null; }
  }
  const down = new THREE.Vector3(0, -1, 0);
  const T = {};               // procedural-rig orientation that matches the model's rest pose
  // The rest skeleton is rarely a straight T-pose: auto-riggers often leave the elbows bent
  // 20–70°. The forearm / shin therefore gets its own rest direction (the parent's frame bent
  // onto it); assuming a straight limb added that rest bend on top of every pose and folded
  // the elbow into the biceps.
  const endOf = (b, pats) => {
    let hit = null;
    if (b) b.traverse((c) => { if (!hit && c !== b && c.isBone && pats.some((p) => p.test(c.name)) && !/twist/i.test(c.name)) hit = c; });
    return hit;
  };
  for (const s of ['l', 'r']) {
    const arm = relP(map[s + 'El']).sub(relP(map[s + 'Sh'])).normalize();
    T[s + 'Sh'] = new THREE.Quaternion().setFromUnitVectors(down, arm);
    const hand = endOf(map[s + 'El'], [/hand$/i, /wrist$/i]);
    if (hand) {
      const fore = relP(hand).sub(relP(map[s + 'El'])).normalize();
      T[s + 'El'] = new THREE.Quaternion().setFromUnitVectors(arm, fore).multiply(T[s + 'Sh']);
    }
    const kneeB = map[s + 'Knee'] || map[s + 'Hip'].children[0];
    const leg = relP(kneeB).sub(relP(map[s + 'Hip'])).normalize();
    T[s + 'Hip'] = new THREE.Quaternion().setFromUnitVectors(down, leg);
    const foot = map[s + 'Knee'] && endOf(map[s + 'Knee'], [/foot$/i, /ankle$/i]);
    if (foot) {
      const shin = relP(foot).sub(relP(map[s + 'Knee'])).normalize();
      T[s + 'Knee'] = new THREE.Quaternion().setFromUnitVectors(leg, shin).multiply(T[s + 'Hip']);
    }
  }
  // in-between bones, driven as blends of their neighbours: lower spine, neck base, collarbones
  const below = (child, stop) => { let p = child.parent, last = null; while (p && p !== stop) { last = p; p = p.parent; } return p === stop ? last : null; };
  const tp = map.torso && map.torso.parent;
  map.spine1 = tp && tp !== map.hips && isAncestor(map.hips, tp) ? tp : null;
  map.neck = map.head && map.torso ? below(map.head, map.torso) : null;
  for (const s of ['l', 'r']) {
    const p = map[s + 'Sh'].parent;
    map[s + 'Clav'] = map.torso && p && p !== map.torso && isAncestor(map.torso, p) ? p : null;
    map[s + 'Foot'] = findBone(bones, [/foot$/i, /ankle$/i], s);
  }
  const rest = {};
  for (const k in map) if (map[k]) rest[k] = relQ(map[k]);
  obj.traverse((o) => { if (o.isSkinnedMesh) weldSeamWeights(o); });
  if (map.head) obj.traverse((o) => { if (o.isSkinnedMesh) pinHairToHead(o, map.head); });
  return { map, rest, T, root };
}
// A texture seam is a row of duplicated vertices that sit in the same spot with different UVs.
// Auto-riggers weight each copy separately, so the copies drift apart when the body bends and
// the seam opens into dark cracks. Give every copy the same (merged) weights.
function weldSeamWeights(mesh) {
  const g = mesh.geometry;
  if (g.userData.seamsWelded) return;
  g.userData.seamsWelded = true;
  const P = g.attributes.position, J = g.attributes.skinIndex, W = g.attributes.skinWeight;
  g.computeBoundingBox();
  const s = g.boundingBox.getSize(new THREE.Vector3()), eps = Math.max(s.x, s.y, s.z) * 1e-5 || 1e-5;
  const groups = new Map();
  for (let i = 0; i < P.count; i++) {
    const k = Math.round(P.getX(i) / eps) + ',' + Math.round(P.getY(i) / eps) + ',' + Math.round(P.getZ(i) / eps);
    const grp = groups.get(k);
    if (grp) grp.push(i); else groups.set(k, [i]);
  }
  let welded = 0;
  const acc = new Map();
  for (const grp of groups.values()) {
    if (grp.length < 2) continue;
    acc.clear();
    for (const i of grp) for (let c = 0; c < 4; c++) {
      const w = W.getComponent(i, c);
      if (w > 0) { const j = J.getComponent(i, c); acc.set(j, (acc.get(j) || 0) + w); }
    }
    const top = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = top.reduce((t, e) => t + e[1], 0) || 1;
    for (const i of grp) for (let c = 0; c < 4; c++) {
      J.setComponent(i, c, top[c] ? top[c][0] : 0);
      W.setComponent(i, c, top[c] ? top[c][1] / sum : 0);
    }
    welded++;
  }
  J.needsUpdate = W.needsUpdate = true;
  if (welded) console.info('welded skin weights on', welded, 'seam points');
}
function isAncestor(a, b) { for (let p = b.parent; p; p = p.parent) if (p === a) return true; return false; }
// Auto-riggers often let hair share weights between the head and the shoulders/arms,
// which tears it into long spikes as soon as the arms move. Hand those weights to the head.
function pinHairToHead(mesh, headBone) {
  const g = mesh.geometry;
  if (g.userData.hairPinned) return;
  const bones = mesh.skeleton.bones, head = bones.indexOf(headBone);
  if (head < 0) return;
  const isArm = bones.map((b) => /clavicle|shoulder|arm|hand|finger|thumb|index|middle|ring|pinky/i.test(b.name));
  const J = g.attributes.skinIndex, W = g.attributes.skinWeight, P = g.attributes.position;
  // head joint in the mesh's bind space; everything clearly above it belongs to the head (hair, ears…)
  g.computeBoundingBox();
  const H = g.boundingBox.max.y - g.boundingBox.min.y;
  const headPos = new THREE.Vector3().setFromMatrixPosition(mesh.skeleton.boneInverses[head].clone().invert()).applyMatrix4(mesh.bindMatrix.clone().invert());
  const aboveY = headPos.y + 0.03 * H;
  let fixed = 0;
  for (let i = 0; i < J.count; i++) {
    let hw = 0, armW = 0, slot = -1;
    for (let k = 0; k < 4; k++) {
      const w = W.getComponent(i, k), j = J.getComponent(i, k);
      if (w <= 0) continue;
      if (j === head) { hw += w; slot = k; } else if (isArm[j]) armW += w;
    }
    if (armW <= 0 || (hw < 0.08 && P.getY(i) < aboveY)) continue;
    for (let k = 0; k < 4; k++) {
      const j = J.getComponent(i, k);
      if (!isArm[j] || W.getComponent(i, k) <= 0) continue;
      if (slot < 0) { J.setComponent(i, k, head); slot = k; continue; }
      W.setComponent(i, slot, W.getComponent(i, slot) + W.getComponent(i, k));
      W.setComponent(i, k, 0);
    }
    fixed++;
  }
  J.needsUpdate = W.needsUpdate = true;
  g.userData.hairPinned = true;
  if (fixed) console.info('pinned', fixed, 'hair vertices to the head bone');
}
const RT_JOINTS = ['hips', 'torso', 'head', 'lSh', 'lEl', 'rSh', 'rEl', 'lHip', 'lKnee', 'rHip', 'rKnee'];
// bones are written parent-first, so every bone sees its parent's new rotation
const RT_ORDER = ['hips', 'spine1', 'torso', 'neck', 'head', 'lClav', 'rClav', 'lSh', 'lEl', 'rSh', 'rEl', 'lHip', 'lKnee', 'rHip', 'rKnee'];
const RT_PARENT = { torso: 'hips', head: 'torso', lSh: 'torso', rSh: 'torso', lEl: 'lSh', rEl: 'rSh', lHip: 'hips', rHip: 'hips', lKnee: 'lHip', rKnee: 'rHip' };
const RT_TPOSE = { lEl: 'lSh', rEl: 'rSh', lKnee: 'lHip', rKnee: 'rHip' };   // child segments share the T-pose of their parent
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion();
function applyRetarget(rt, J) {
  // world (body-relative) rotation of every procedural joint
  const W = {}, D = {};
  for (const k of RT_JOINTS) {
    const local = new THREE.Quaternion().setFromEuler(J[k].rotation);
    W[k] = RT_PARENT[k] ? W[RT_PARENT[k]].clone().multiply(local) : local;
    // D = how far this segment turned from the model's rest pose (current * Tpose^-1)
    const tq = rt.T[k] || rt.T[RT_TPOSE[k]] || null;
    D[k] = tq ? W[k].clone().multiply(_qb.copy(tq).invert()) : W[k];
  }
  D.spine1 = new THREE.Quaternion().slerpQuaternions(D.hips, D.torso, 0.45);
  D.neck = new THREE.Quaternion().slerpQuaternions(D.torso, D.head, 0.5);
  D.lClav = new THREE.Quaternion().slerpQuaternions(D.torso, D.lSh, 0.16);   // shoulders shrug / reach a little with the arm
  D.rClav = new THREE.Quaternion().slerpQuaternions(D.torso, D.rSh, 0.16);
  for (const k of RT_ORDER) {
    const bone = rt.map[k]; if (!bone) continue;
    _qa.copy(D[k]).multiply(rt.rest[k]);                       // target rotation relative to the model root
    _qc.identity();
    const chain = []; for (let p = bone.parent; p && p !== rt.root; p = p.parent) chain.push(p);
    for (let i = chain.length - 1; i >= 0; i--) _qc.multiply(chain[i].quaternion);
    bone.quaternion.copy(_qc.invert().multiply(_qa));
  }
}

// ============================================================
//  Feet: two-bone leg IK keeps planted feet on the mat and takes steps
//  when the body moves away from them (no more sliding / floating).
// ============================================================
const _lq = new THREE.Quaternion(), _lq2 = new THREE.Quaternion(), _lq3 = new THREE.Quaternion();
const _lv = new THREE.Vector3(), _lv2 = new THREE.Vector3(), _lt = new THREE.Vector3(), _lpole = new THREE.Vector3();
const _iv = Array.from({ length: 8 }, () => new THREE.Vector3());
const _iq = Array.from({ length: 4 }, () => new THREE.Quaternion());
const UP = new THREE.Vector3(0, 1, 0);
function twoBoneIK(a, b, endLocal, t, pole) {
  const pa = a.getWorldPosition(_iv[0]), pb = b.getWorldPosition(_iv[1]), pc = b.localToWorld(_iv[2].copy(endLocal));
  const lab = pa.distanceTo(pb), lcb = pb.distanceTo(pc);
  const lat = clamp(pa.distanceTo(t), 0.01, lab + lcb - 0.002);
  const ac = _iv[3].subVectors(pc, pa).normalize(), ab = _iv[4].subVectors(pb, pa).normalize();
  const ba = _iv[5].subVectors(pa, pb).normalize(), bc = _iv[6].subVectors(pc, pb).normalize(), at = _iv[7].subVectors(t, pa).normalize();
  const ac_ab_0 = Math.acos(clamp(ac.dot(ab), -1, 1)), ba_bc_0 = Math.acos(clamp(ba.dot(bc), -1, 1)), ac_at_0 = Math.acos(clamp(ac.dot(at), -1, 1));
  const ac_ab_1 = Math.acos(clamp((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat), -1, 1));
  const ba_bc_1 = Math.acos(clamp((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb), -1, 1));
  const axis0 = new THREE.Vector3().crossVectors(ac, ab);
  if (axis0.lengthSq() < 1e-5) axis0.crossVectors(ac, pole);          // straight leg: bend toward the pole
  axis0.normalize();
  const axis1 = new THREE.Vector3().crossVectors(ac, at);
  if (axis1.lengthSq() < 1e-10) axis1.copy(axis0); axis1.normalize();
  const aGi = a.getWorldQuaternion(_iq[0]).invert(), bGi = b.getWorldQuaternion(_iq[1]).invert();
  const r0 = _iq[2].setFromAxisAngle(axis0.clone().applyQuaternion(aGi), ac_ab_1 - ac_ab_0);
  const r2 = _iq[3].setFromAxisAngle(axis1.applyQuaternion(aGi), ac_at_0);
  a.quaternion.multiply(r2).multiply(r0);                              // open the hip angle, then aim the leg at the target
  b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(axis0.applyQuaternion(bGi), ba_bc_1 - ba_bc_0));
  a.updateMatrixWorld(true);
}
// leg description, measured in the model's bind pose
function makeLeg(side, body, root, thigh, calf, foot, ankleWorld) {
  root.updateMatrixWorld(true);
  const end = foot ? foot.getWorldPosition(new THREE.Vector3()) : ankleWorld.clone();
  const tp = thigh.getWorldPosition(new THREE.Vector3()), cp = calf.getWorldPosition(new THREE.Vector3());
  const leg = {
    side, thigh, calf, foot,
    endLocal: calf.worldToLocal(end.clone()),
    ankleH: Math.max(0.02, body.worldToLocal(end.clone()).y),
    len: tp.distanceTo(cp) + cp.distanceTo(end),
    footRestRel: null, footRestLocal: null,
    plant: null, swing: null, cur: new THREE.Vector3(), w: 1,
  };
  if (foot) {
    leg.footRestRel = root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(foot.getWorldQuaternion(new THREE.Quaternion()));
    leg.footRestLocal = foot.quaternion.clone();
  }
  return leg;
}

// ============================================================
//  Fighter
// ============================================================
class Fighter {
  constructor(def, alt = false) {
    this.def = def;
    this.colors = alt ? { p: def.secondary, s: def.primary } : { p: def.primary, s: def.secondary };
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    this.j = {};
    this.buildRig();
    this.pos = this.root.position;
    this.reset(0, 0);
  }

  buildRig() {
    const d = this.def, b = d.build, K = d.skin, Pc = this.colors.p, Sc = this.colors.s;
    const hips = new THREE.Group(); hips.position.y = 1.0; this.body.add(hips); this.j.hips = hips;
    part(new RoundedBoxGeometry(0.64 * b, 0.34, 0.38, 3, 0.09), Pc, hips, 0, -0.03, 0);
    part(new RoundedBoxGeometry(0.66 * b, 0.08, 0.4, 2, 0.03), Sc, hips, 0, 0.13, 0, 0);

    const torso = new THREE.Group(); torso.position.y = 0.12; hips.add(torso); this.j.torso = torso;
    part(new RoundedBoxGeometry(0.74 * b, 0.6, 0.44, 4, 0.15), d.top ? Pc : K, torso, 0, 0.32, 0);
    part(new RoundedBoxGeometry(0.62 * b, 0.32, 0.4, 3, 0.12), K, torso, 0, 0.08, 0.01, 0.03);   // belly
    part(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 12), K, torso, 0, 0.66, 0, 0.04);              // neck

    const head = new THREE.Group(); head.position.y = 0.68; torso.add(head); this.j.head = head;
    const isBear = d.hair === 'bear';
    part(new THREE.SphereGeometry(0.28, 24, 18), K, head, 0, 0.2, 0);
    // face
    const eyeW = new THREE.SphereGeometry(0.06, 12, 10), pupil = new THREE.SphereGeometry(0.032, 10, 8);
    for (const s of [1, -1]) {
      const e = part(eyeW, 0xffffff, head, s * 0.1, 0.25, 0.235, 0.15);
      part(pupil, 0x111111, e, 0, 0, 0.04, 0);
      part(new RoundedBoxGeometry(0.12, 0.03, 0.03, 1, 0.01), isBear ? 0x3b2412 : 0x222222, head, s * 0.1, 0.34, 0.25, 0).rotation.z = s * -0.25;
    }
    part(new THREE.SphereGeometry(0.045, 10, 8), isBear ? 0x222222 : K, head, 0, 0.17, 0.28, 0.1);       // nose
    part(new RoundedBoxGeometry(0.13, 0.03, 0.03, 1, 0.01), 0x5a1a1a, head, 0, 0.08, 0.26, 0);          // mouth
    if (d.hair === 'mohawk') {
      for (let i = 0; i < 5; i++) {
        const sp = part(new THREE.ConeGeometry(0.06, 0.24, 8), d.hairColor, head, 0, 0.44 - Math.abs(i - 1.5) * 0.02, 0.16 - i * 0.1);
        sp.rotation.x = -0.4 + i * 0.25;
      }
    } else if (d.hair === 'beard') {
      part(new THREE.SphereGeometry(0.2, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), d.hairColor, head, 0, 0.17, 0.08, 0.03).scale.set(1.25, 1, 1);
      part(new THREE.SphereGeometry(0.285, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.32), d.hairColor, head, 0, 0.21, -0.01, 0.02);
    } else if (d.hair === 'ponytail') {
      part(new THREE.SphereGeometry(0.295, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), d.hairColor, head, 0, 0.2, -0.01, 0.03);
      const tail = part(new THREE.CapsuleGeometry(0.08, 0.3, 6, 10), d.hairColor, head, 0, 0.28, -0.32);
      tail.rotation.x = 0.7;
      part(new THREE.TorusGeometry(0.06, 0.025, 8, 14), Sc, head, 0, 0.36, -0.24, 0).rotation.x = 1.0;
    } else if (isBear) {
      for (const s of [1, -1]) {
        part(new THREE.SphereGeometry(0.1, 14, 10), d.hairColor, head, s * 0.2, 0.42, -0.02);
        part(new THREE.SphereGeometry(0.055, 10, 8), 0xd9a066, head, s * 0.2, 0.42, 0.05, 0);
      }
      part(new THREE.SphereGeometry(0.13, 14, 10), 0xd9a066, head, 0, 0.13, 0.2, 0.03).scale.set(1.2, 0.8, 0.8);
    }
    // mouthguard-coloured headband for everyone
    part(new THREE.TorusGeometry(0.275, 0.025, 8, 28), Sc, head, 0, 0.3, 0, 0).rotation.x = Math.PI / 2 - 0.12;

    // arms
    for (const [s, sign] of [['l', 1], ['r', -1]]) {
      const sh = new THREE.Group(); sh.position.set(sign * 0.45 * b, 0.53, 0); torso.add(sh); this.j[s + 'Sh'] = sh;
      part(new THREE.SphereGeometry(0.14 * b, 14, 10), d.top ? Pc : K, sh, 0, 0, 0, 0.04);
      part(new THREE.CapsuleGeometry(0.1 * b, 0.2, 6, 12), K, sh, 0, -0.18, 0);
      const el = new THREE.Group(); el.position.y = -0.35; sh.add(el); this.j[s + 'El'] = el;
      part(new THREE.CapsuleGeometry(0.09 * b, 0.18, 6, 12), K, el, 0, -0.14, 0);
      part(new THREE.CylinderGeometry(0.1 * b, 0.1 * b, 0.08, 12), 0xffffff, el, 0, -0.25, 0, 0.03);    // wrap
      const glove = part(new THREE.SphereGeometry(0.15 * Math.sqrt(b), 16, 12), Sc, el, 0, -0.36, 0.01);
      glove.scale.set(1, 1.1, 1.05);
      this.j[s + 'Glove'] = glove;
    }
    // legs
    for (const [s, sign] of [['l', 1], ['r', -1]]) {
      const hp = new THREE.Group(); hp.position.set(sign * 0.17 * b, -0.1, 0); hips.add(hp); this.j[s + 'Hip'] = hp;
      part(new THREE.CapsuleGeometry(0.13 * b, 0.18, 6, 12), Pc, hp, 0, -0.12, 0);                       // shorts leg
      part(new THREE.CapsuleGeometry(0.115 * b, 0.22, 6, 12), K, hp, 0, -0.26, 0);
      const kn = new THREE.Group(); kn.position.y = -0.45; hp.add(kn); this.j[s + 'Knee'] = kn;
      part(new THREE.CapsuleGeometry(0.1 * b, 0.24, 6, 12), K, kn, 0, -0.2, 0);
      part(new THREE.CylinderGeometry(0.105 * b, 0.11 * b, 0.08, 12), Sc, kn, 0, -0.36, 0, 0.03);          // ankle wrap
      part(new RoundedBoxGeometry(0.16 * b, 0.09, 0.3, 2, 0.04), K, kn, 0, -0.44, 0.06);
      this.j[s + 'Foot'] = kn;
    }
    // ground shadow blob (cheap, always visible)
    const blob = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.35, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; this.root.add(blob); this.blob = blob;
  }

  // Replace the built-in body with an imported (Hunyuan) model.
  setModel(src) {
    if (this.modelPivot) { this.body.remove(this.modelPivot); this.modelPivot = null; }
    const obj = SkeletonUtils.clone(src);
    obj.rotation.y = this.def.modelRotY || 0;
    obj.updateMatrixWorld(true);
    let box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const sc = (2.4 * Math.sqrt(this.def.build)) / Math.max(size.y, 1e-3);
    obj.scale.multiplyScalar(sc);
    obj.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(obj);
    const c = box.getCenter(new THREE.Vector3());
    obj.position.x -= c.x; obj.position.z -= c.z; obj.position.y -= box.min.y;
    obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    this.rig = null; this.retarget = null; this.legs = null;
    // 1) model already has a skeleton (rigged on Miora): drive its bones directly
    const holder = new THREE.Group(); holder.add(obj); this.body.add(holder);
    let rt = null;
    try { rt = buildRetarget(obj, holder); } catch (e) { console.warn('retarget failed', e); }
    if (rt) {
      this.retarget = rt; this.modelPivot = holder;
      this.j.hips.traverse((o) => { if (o.userData.proc) o.visible = false; });
      const m = rt.map;
      if (m.lKnee && m.rKnee && m.lFoot && m.rFoot) {
        this.legs = ['l', 'r'].map((s) => makeLeg(s, this.body, this.root, m[s + 'Hip'], m[s + 'Knee'], m[s + 'Foot'], null));
      }
      return;
    }
    this.body.remove(holder); holder.remove(obj);
    // 2) static T-pose mesh: build our own skeleton
    let rig = null;
    try { rig = autoRig(obj); } catch (e) { console.warn('auto-rig failed', e); }
    if (rig) {
      this.rig = rig;
      this.body.add(rig.group);
      this.modelPivot = rig.group;
      this.j.hips.traverse((o) => { if (o.userData.proc) o.visible = false; });
      // this skeleton has no foot bones: the ankle is a point just above the sole, under the knee
      this.root.updateMatrixWorld(true);
      this.legs = ['l', 'r'].map((s) => {
        const kw = rig.B[s + 'Knee'].userData.w;
        return makeLeg(s, this.body, this.root, rig.B[s + 'Hip'], rig.B[s + 'Knee'], null, rig.group.localToWorld(new THREE.Vector3(kw.x, 0.05 * rig.H, 0)));
      });
      return;
    }
    const pivot = new THREE.Group(); const inner = new THREE.Group();
    inner.position.y = -1.0; inner.add(obj); pivot.position.y = 1.0; pivot.add(inner);   // pivot at hip height
    this.body.add(pivot); this.modelPivot = pivot;
    this.j.hips.traverse((o) => { if (o.userData.proc) o.visible = false; });
  }

  reset(x, facing) {
    this.pos.set(x, 0, 0);
    this.facing = facing;
    this.maxHp = this.def.hp; this.hp = this.maxHp; this.trail = this.maxHp;
    this.stamina = 100; this.special = this.special ?? 0;
    this.state = 'idle'; this.timer = 0; this.move = null; this.phase = '';
    this.vel = new THREE.Vector2(); this.kb = new THREE.Vector2();
    this.walkPhase = 0; this.t = Math.random() * 10; this.buffer = null; this.invuln = 0;
    this.combo = 0; this.comboTimer = 0; this.hitDone = false; this.pendingWin = false;
    this.body.position.set(0, 0, 0); this.body.rotation.set(0, 0, 0);
    this.jv = this.jv || {};
    for (const k of JOINTS) { this.j[k].rotation.set(...(GUARD[k] || ZERO3)); (this.jv[k] = this.jv[k] || new THREE.Vector3()).set(0, 0, 0); }
    this.hitKind = 'Head'; this.koV = 0; this.koLanded = false;
    if (this.legs) for (const L of this.legs) { L.plant = null; L.swing = null; L.w = 1; }
    this.root.rotation.y = facing;
  }
  // knock a joint's spring (hit reactions, blocks)
  jolt(name, x, y = 0, z = 0) { const v = this.jv?.[name]; if (v) { v.x += x; v.y += y; v.z += z; } }

  forward() { return new THREE.Vector2(Math.sin(this.facing), Math.cos(this.facing)); }

  canAct() { return this.state === 'idle' || this.state === 'block'; }

  startAttack(name) {
    const m = MOVES[name];
    if (name === 'special') { if (this.special < 100) return false; this.special = 0; }
    const tired = this.stamina < m.stam;
    this.stamina = Math.max(0, this.stamina - m.stam);
    this.state = 'attack'; this.move = m; this.moveName = name; this.phase = 'st'; this.timer = 0; this.hitDone = false;
    this.slow = (tired ? 1.35 : 1) / this.def.speed ** 0.5;
    this.weak = tired ? 0.6 : 1;
    this.game?.sfx.whoosh(name === 'kick' || name === 'special' ? 1 : 0.6);
    return true;
  }

  startDash(dir) {
    if (this.stamina < 12) return;
    this.stamina -= 12;
    const f = this.forward();
    const v = dir.lengthSq() > 0.01 ? dir.clone().normalize() : f.clone().multiplyScalar(-1);
    this.vel.copy(v.multiplyScalar(9.5));
    this.state = 'dash'; this.timer = 0; this.invuln = 0.22;
    this.game?.sfx.whoosh(0.4);
  }

  receive(attacker, m, mult) {
    if (this.state === 'ko' || this.invuln > 0) return 'miss';
    const toAtt = Math.atan2(attacker.pos.x - this.pos.x, attacker.pos.z - this.pos.z);
    const blocking = this.state === 'block' && Math.abs(angDiff(toAtt, this.facing)) < 1.2;
    const dir = new THREE.Vector2(this.pos.x - attacker.pos.x, this.pos.z - attacker.pos.z).normalize();
    let dmg = m.dmg * mult;
    const power = m.dmg / 8;                       // jab ~0.5, cross 1, kick 1.5, special ~2.7
    if (blocking) {
      dmg *= attacker.moveName === 'special' ? 0.4 : 0.12;
      this.stamina = Math.max(0, this.stamina - m.dmg * 1.6);
      this.kb.copy(dir).multiplyScalar(m.push * 0.5);
      this.special = Math.min(100, this.special + m.dmg * 0.8);
      this.hp = Math.max(0, this.hp - dmg);
      // the guard soaks it: arms pushed in, slight rock back
      this.jolt('lSh', 5 * power); this.jolt('rSh', 5 * power); this.jolt('torso', -4 * power); this.jolt('head', -3 * power);
      if (this.stamina <= 0) { this.state = 'hitstun'; this.timer = 0; this.stunTime = 0.6; this.hitKind = 'Head'; }   // guard broken
      if (this.hp <= 0) this.knockout(dir, m);
      return 'block';
    }
    this.hp = Math.max(0, this.hp - dmg);
    this.special = Math.min(100, this.special + m.dmg * 1.3);
    this.kb.copy(dir).multiplyScalar(m.push);
    this.combo = 0;
    const mv = attacker.moveName;
    this.hitKind = mv === 'kick' ? 'Body' : mv === 'cross' ? 'Hook' : 'Head';
    const p = Math.min(power, 2);
    if (this.hitKind === 'Head') { this.jolt('head', -16 * p, 4 * p); this.jolt('torso', -7 * p); this.jolt('hips', -2 * p); }
    else if (this.hitKind === 'Hook') { this.jolt('head', -5 * p, 16 * p, 6 * p); this.jolt('torso', -2 * p, 7 * p); }
    else { this.jolt('torso', 12 * p, -3 * p); this.jolt('head', 7 * p); this.jolt('hips', -4 * p); this.jolt('lKnee', 6 * p); this.jolt('rKnee', 6 * p); }
    if (this.hp <= 0) { this.knockout(dir, m); return 'ko'; }
    this.state = 'hitstun'; this.timer = 0; this.stunTime = m.stun; this.move = null;
    return 'hit';
  }

  knockout(dir, m) {
    this.state = 'ko'; this.timer = 0; this.move = null;
    this.kb.copy(dir).multiplyScalar(4);
    this.koV = 1.0 + (m ? m.push * 0.18 : 0.5);    // starts tipping backwards, gravity does the rest
    this.koLanded = false;
    this.jolt('head', -14); this.jolt('torso', -6);
  }

  update(dt, inp, opp, fighting) {
    this.t += dt; this.timer += dt;
    this.invuln = Math.max(0, this.invuln - dt);
    if ((this.comboTimer -= dt) <= 0) this.combo = 0;

    const desired = Math.atan2(opp.pos.x - this.pos.x, opp.pos.z - this.pos.z);
    if (this.pendingWin && (this.state === 'idle' || this.state === 'block')) { this.state = 'win'; this.pendingWin = false; }
    const st = this.state;
    if (st === 'idle' || st === 'block' || st === 'dash') this.facing = turnToward(this.facing, desired, 7 * dt);

    // stamina regen
    const regen = st === 'block' ? 7 : st === 'idle' ? 17 : 4;
    this.stamina = Math.min(100, this.stamina + regen * dt);

    let target = POSES.guard, rate = 14, move2 = new THREE.Vector2();
    const speed = 2.7 * this.def.speed * (this.stamina < 15 ? 0.7 : 1);

    if (st === 'idle' || st === 'block') {
      if (fighting && inp) {
        const want = inp.special && this.special >= 100 ? 'special' : inp.kick ? 'kick' : inp.cross ? 'cross' : inp.jab ? 'jab' : null;
        if (want) { this.startAttack(want); }
        else if (this.buffer && this.t - this.buffer.t < 0.3) { const b = this.buffer.name; this.buffer = null; this.startAttack(b); }
        else if (inp.dash) { this.startDash(inp.move); }
        else this.state = inp.block ? 'block' : 'idle';
      } else if (!fighting && st === 'block') this.state = 'idle';
      if (this.state === 'idle' || this.state === 'block') {
        const blk = this.state === 'block';
        if (fighting && inp && inp.move.lengthSq() > 0.01) move2.copy(inp.move).normalize().multiplyScalar(blk ? speed * 0.35 : speed);
        this.vel.lerp(move2, 1 - Math.exp(-dt * 14));
        target = blk ? POSES.block : POSES.guard;
      }
    }
    if (this.state === 'attack') {
      const m = this.move, s = this.slow;
      if (inp && (inp.jab || inp.cross || inp.kick)) this.buffer = { name: inp.kick ? 'kick' : inp.cross ? 'cross' : 'jab', t: this.t };
      const f = this.forward();
      if (this.phase === 'st') {
        target = POSES[m.wind]; rate = 22;
        if (this.timer >= m.st * s) { this.phase = 'act'; this.timer = 0; }
        this.vel.lerp(new THREE.Vector2(), 1 - Math.exp(-dt * 12));
      } else if (this.phase === 'act') {
        target = POSES[m.hit]; rate = 34;
        this.vel.copy(f).multiplyScalar(m.lunge / (m.act * s));
        if (!this.hitDone) { this.hitDone = true; this.game?.tryHit(this, opp); }
        if (this.timer >= m.act * s) { this.phase = 'rec'; this.timer = 0; }
      } else {
        target = this.timer < m.rec * s * 0.35 ? POSES[m.hit] : POSES.guard; rate = 12;
        this.vel.lerp(new THREE.Vector2(), 1 - Math.exp(-dt * 16));
        if (this.timer >= m.rec * s) { this.state = 'idle'; this.move = null; }
      }
    } else if (this.state === 'dash') {
      target = POSES.guard;
      this.vel.multiplyScalar(Math.exp(-dt * 6));
      if (this.timer > 0.26) this.state = 'idle';
    } else if (this.state === 'hitstun') {
      target = POSES['hit' + this.hitKind] || POSES.hitHead; rate = 20;
      this.vel.set(0, 0);
      if (this.timer > this.stunTime) this.state = 'idle';
    } else if (this.state === 'ko') {
      target = POSES.ko; rate = 8;
      this.vel.set(0, 0);
    } else if (this.state === 'win') {
      target = POSES.win; rate = 6;
      this.vel.set(0, 0);
      this.facing = turnToward(this.facing, desired + Math.PI * 0.0, 3 * dt);
    }

    // knockback
    this.pos.x += (this.vel.x + this.kb.x) * dt;
    this.pos.z += (this.vel.y + this.kb.y) * dt;
    this.kb.multiplyScalar(Math.exp(-dt * 7));

    // octagon bounds (approximate with circle)
    const r = Math.hypot(this.pos.x, this.pos.z);
    if (r > ARENA_R) { this.pos.x *= ARENA_R / r; this.pos.z *= ARENA_R / r; this.kb.multiplyScalar(0.3); }

    this.animate(dt, target, rate);
  }

  animate(dt, target, rate) {
    const st = this.state;
    const k = 1 - Math.exp(-dt * rate);
    // ---- joints: damped springs toward the target pose ----
    const w = rate * 1.6;
    const zeta = st === 'attack' ? (this.phase === 'act' ? 0.5 : 0.68) : (DAMPING[st] ?? 0.78);
    // lean into the direction of travel (forward / sideways, in the fighter's own frame)
    const fw = this.forward(), spd = this.vel.length();
    const vF = this.vel.x * fw.x + this.vel.y * fw.y, vL = this.vel.x * fw.y - this.vel.y * fw.x;
    const leaning = st === 'idle' || st === 'block' || st === 'dash';
    const leanF = leaning ? clamp(vF * 0.035, -0.2, 0.2) : 0, leanS = leaning ? clamp(vL * 0.03, -0.15, 0.15) : 0;
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (const name of JOINTS) {
      const tr = target[name] || ZERO3, r = this.j[name].rotation, v = this.jv[name];
      let tx = tr[0], ty = tr[1], tz = tr[2];
      if (name === 'hips') { tx += leanF; tz -= leanS; }
      if (name === 'torso' && (st === 'idle' || st === 'block')) tx += Math.sin(this.t * 2.3) * 0.025;   // breathing
      for (let i = 0; i < n; i++) {
        v.x += (w * w * (tx - r.x) - 2 * zeta * w * v.x) * h; r.x += v.x * h;
        v.y += (w * w * (ty - r.y) - 2 * zeta * w * v.y) * h; r.y += v.y * h;
        v.z += (w * w * (tz - r.z) - 2 * zeta * w * v.z) * h; r.z += v.z * h;
      }
      const lim = JOINT_LIMIT[name];
      if (lim) { if (r.x < lim[0]) { r.x = lim[0]; v.x = Math.max(0, v.x); } else if (r.x > lim[1]) { r.x = lim[1]; v.x = Math.min(0, v.x); } }
    }
    // procedural body without planted feet: swing the legs while walking
    if (!this.legs && (st === 'idle' || st === 'block') && spd > 0.3) {
      this.walkPhase += dt * (6 + spd * 2.5);
      const a = Math.min(1, spd / 2.5) * 0.45, s = Math.sin(this.walkPhase);
      this.j.lHip.rotation.x += s * a * 0.5 * k * 3; this.j.rHip.rotation.x -= s * a * 0.5 * k * 3;
      this.j.lKnee.rotation.x += Math.max(0, -s) * a * k * 3; this.j.rKnee.rotation.x += Math.max(0, s) * a * k * 3;
    }
    // springy boxer bounce on the balls of the feet (smaller while moving)
    const bounce = (st === 'idle' || st === 'block') ? (0.5 - 0.5 * Math.cos(this.t * Math.PI * 2 * 1.7)) * 0.045 * (1 - Math.min(1, spd / 3) * 0.6) : 0;
    const ty = (target.y || 0) + bounce;
    this.body.position.y += (ty - this.body.position.y) * Math.min(1, k * 1.5);

    // ---- KO: tip over like a falling body (gravity), land with a thud and a small bounce ----
    if (st === 'ko') {
      let phi = -this.body.rotation.x;
      this.koV += (9.8 / 1.2) * Math.sin(Math.max(phi, 0.06)) * dt;
      phi += this.koV * dt;
      if (phi >= 1.42) {
        phi = 1.42;
        if (this.koV > 0.9) { this.koV = -this.koV * 0.28; if (!this.koLanded) { this.koLanded = true; this.game?.onThud(this); } }
        else this.koV = 0;
      }
      this.body.rotation.x = -phi;
      this.body.position.y = Math.max(0, this.body.position.y) * 0.9;
    } else {
      this.body.rotation.x += (0 - this.body.rotation.x) * (1 - Math.exp(-dt * 10));
    }
    if (st === 'win') this.body.position.y = Math.abs(Math.sin(this.t * 5)) * 0.35;

    this.root.rotation.y = this.facing;

    if (this.retarget) {
      applyRetarget(this.retarget, this.j);
      this.solveLegs(dt);
    } else if (this.rig) {
      // auto-rigged imported model: copy the hidden procedural rig onto its bones
      const { B, arm } = this.rig, J = this.j;
      for (const n of ['hips', 'head', 'lHip', 'lKnee', 'rHip', 'rKnee']) B[n].quaternion.setFromEuler(J[n].rotation);
      B.spine.quaternion.setFromEuler(J.torso.rotation);
      for (const s of ['l', 'r']) {
        const C = arm[s].C, Ci = C.clone().invert();
        const qs = _q1.setFromEuler(J[s + 'Sh'].rotation);
        // shoulder: rotate the model arm from its rest direction to where the procedural arm points
        B[s + 'Sh'].quaternion.copy(qs).multiply(Ci);
        const qe = _q2.setFromEuler(J[s + 'El'].rotation);
        B[s + 'El'].quaternion.copy(C).multiply(qe).multiply(Ci);
      }
      this.solveLegs(dt);
    } else if (this.modelPivot) {
      const T = this.j.torso.rotation, H = this.j.hips.rotation;
      const mv = this.moveName, ph = this.phase, atk = st === 'attack';
      let tilt = 0, lunge = 0;
      if (atk && mv === 'kick' && ph !== 'st') tilt = -0.35;
      if (atk && ph === 'act') lunge = 0.25;
      if (atk && mv === 'special' && ph === 'act') lunge = 0.45;
      const mp = this.modelPivot;
      const kk = 1 - Math.exp(-dt * 18);
      mp.rotation.y += ((T.y * 0.8 + H.y) - mp.rotation.y) * kk;
      mp.rotation.x += ((T.x - 0.12) * 0.8 - mp.rotation.x) * kk;
      mp.rotation.z += (tilt - mp.rotation.z) * kk;
      mp.position.z += (lunge - mp.position.z) * kk;
      const sq = st === 'block' ? 0.94 : 1;
      mp.scale.y += (sq - mp.scale.y) * kk;
    }
  }

  // Feet stay planted on the mat (IK); when the body drifts too far from a foot, that foot takes a quick step.
  // Kicks, jumps and knockouts hand the legs back to the animation.
  solveLegs(dt) {
    const legs = this.legs; if (!legs) return;
    const st = this.state;
    const airborne = st === 'ko' || st === 'win' || (st === 'attack' && this.moveName === 'special');
    this.root.updateMatrixWorld(true);
    const yawQ = _lq.setFromAxisAngle(UP, this.facing);
    const vx = this.vel.x + this.kb.x, vz = this.vel.y + this.kb.y, speed = Math.hypot(vx, vz);
    _lpole.set(0, 0, 1).applyQuaternion(yawQ);                        // knees point forward
    for (const L of legs) {
      const want = airborne || (st === 'attack' && this.moveName === 'kick' && L.side === 'r') ? 0 : 1;
      L.w += (want - L.w) * (1 - Math.exp(-dt * (want > L.w ? 7 : 22)));
      const fk = L.calf.localToWorld(_lv.copy(L.endLocal));          // where the animation puts the ankle
      const gy = L.ankleH;
      if (!L.plant || L.w < 0.35) {
        (L.plant = L.plant || new THREE.Vector3()).set(fk.x, gy, fk.z); L.swing = null; L.cur.copy(L.plant);
      } else if (L.swing) {
        const S = L.swing; S.t = Math.min(1, S.t + dt / S.dur);
        const e = S.t * S.t * (3 - 2 * S.t);
        const toX = fk.x + vx * S.dur * 0.45, toZ = fk.z + vz * S.dur * 0.45;   // land a little ahead of the motion
        L.cur.set(S.from.x + (toX - S.from.x) * e, gy + Math.sin(Math.PI * S.t) * S.h, S.from.z + (toZ - S.from.z) * e);
        if (S.t >= 1) { L.plant.set(toX, gy, toZ); L.swing = null; }
      } else {
        const other = legs[0] === L ? legs[1] : legs[0];
        if (Math.hypot(fk.x - L.plant.x, fk.z - L.plant.z) > L.len * 0.17 && (!other.swing || speed > 3)) {
          L.swing = { from: L.plant.clone(), t: 0, dur: clamp(0.2 - speed * 0.025, 0.09, 0.2), h: L.len * (0.05 + Math.min(speed, 4) * 0.012) };
        }
        L.cur.copy(L.plant);
      }
      if (L.w < 0.01) { if (L.foot) L.foot.quaternion.copy(L.footRestLocal); continue; }
      const t = _lt.copy(fk).lerp(L.cur, L.w);
      // out of reach (e.g. a long back stance): slide the foot in toward the hip instead of letting it float
      const hp = L.thigh.getWorldPosition(_lv2), reach = L.len * 0.985, dy = hp.y - t.y;
      const hx = t.x - hp.x, hz = t.z - hp.z, hd = Math.hypot(hx, hz), maxH = Math.sqrt(Math.max(0, reach * reach - dy * dy));
      if (hd > maxH && hd > 1e-4) { const s = maxH / hd; t.x = hp.x + hx * s; t.z = hp.z + hz * s; }
      twoBoneIK(L.thigh, L.calf, L.endLocal, t, _lpole);
      if (L.foot) {                                                   // sole flat on the mat, toes along the facing
        const flat = L.foot.parent.getWorldQuaternion(_lq2).invert().multiply(_lq3.copy(yawQ).multiply(L.footRestRel));
        L.foot.quaternion.copy(L.footRestLocal).slerp(flat, L.w);
      }
    }
  }

  // world position of a striking limb (for effects)
  strikePoint() {
    const n = this.moveName;
    const o = n === 'kick' ? this.j.rFoot : n === 'jab' ? this.j.lGlove : this.j.rGlove;
    const v = new THREE.Vector3(); o.getWorldPosition(v);
    if (n === 'kick') v.add(new THREE.Vector3(0, -0.44, 0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())));
    return v;
  }
}

// ============================================================
//  Simple AI
// ============================================================
const AI_LEVELS = {
  easy:   { react: 0.6,  aggr: 0.25, block: 0.12, side: 0.06, combo: 0.05 },
  medium: { react: 0.36, aggr: 0.45, block: 0.35, side: 0.2,  combo: 0.25 },
  hard:   { react: 0.16, aggr: 0.75, block: 0.55, side: 0.35, combo: 0.55 },
};
class AI {
  constructor(level) { this.L = AI_LEVELS[level]; this.t = 0; this.cur = this.blank(); this.strafe = 1; this.queue = []; }
  blank() { return { move: new THREE.Vector2(), jab: 0, cross: 0, kick: 0, special: 0, block: 0, dash: 0 }; }
  think(dt, me, opp) {
    const out = this.blank();
    out.move.copy(this.cur.move); out.block = this.cur.block;
    const dx = opp.pos.x - me.pos.x, dz = opp.pos.z - me.pos.z, d = Math.hypot(dx, dz);
    const to = new THREE.Vector2(dx, dz).normalize(), side = new THREE.Vector2(-to.y, to.x).multiplyScalar(this.strafe);
    if (this.queue.length && me.state === 'attack' && me.phase === 'rec') { out[this.queue.shift()] = 1; }
    if ((this.t -= dt) > 0) return out;
    this.t = this.L.react * rand(0.6, 1.4);
    const L = this.L;
    this.cur = this.blank();
    const threat = opp.state === 'attack' && opp.phase === 'st' && d < 2.4;
    if (threat && Math.random() < L.block) { this.cur.block = 1; this.t = 0.45; }
    else if (threat && Math.random() < L.side) { this.cur.move.copy(side); out.dash = Math.random() < 0.5 ? 1 : 0; }
    else if (me.stamina < 18 && d < 3) { this.cur.move.copy(to).multiplyScalar(-1).add(side.clone().multiplyScalar(0.6)); }
    else if (d > 1.55) {
      this.cur.move.copy(to).add(side.clone().multiplyScalar(Math.random() < 0.3 ? 0.7 : 0.1));
      if (d > 4.5 && Math.random() < 0.15) out.dash = 1;
    } else {
      if (me.special >= 100 && Math.random() < 0.5) out.special = 1;
      else if (Math.random() < L.aggr) {
        const r = Math.random();
        const pick = r < 0.42 ? 'jab' : r < 0.74 ? 'cross' : 'kick';
        out[pick] = 1;
        this.queue = [];
        if (Math.random() < L.combo) this.queue.push(pick === 'jab' ? 'cross' : 'jab');
        if (Math.random() < L.combo * 0.5) this.queue.push('kick');
      } else if (Math.random() < 0.5) { this.cur.move.copy(side); if (Math.random() < 0.3) this.strafe *= -1; }
      else this.cur.move.copy(to).multiplyScalar(-0.6);
    }
    out.move.copy(this.cur.move); out.block = this.cur.block;
    return out;
  }
}

// ============================================================
//  Audio (synthesised, no files)
// ============================================================
class Sfx {
  init() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.ctx = new C(); this.master = this.ctx.createGain(); this.master.gain.value = 0.55; this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate; this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = this.noise.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    // crowd bed
    const src = this.ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.6;
    this.crowdGain = this.ctx.createGain(); this.crowdGain.gain.value = 0.05;
    src.connect(f); f.connect(this.crowdGain); this.crowdGain.connect(this.master); src.start();
  }
  burst(freq, dur, vol, type = 'lowpass') {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + dur);
  }
  tone(freq, dur, vol, type = 'sine', slide = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur);
  }
  hit(p) { this.burst(1200 + p * 600, 0.12 + p * 0.08, 0.7 + p * 0.3); this.tone(140, 0.18, 0.8, 'sine', 0.4); }
  block() { this.burst(2500, 0.07, 0.4, 'bandpass'); this.tone(320, 0.08, 0.3, 'triangle', 0.6); }
  whoosh(p) { this.burst(900 + p * 900, 0.14, 0.18 * (0.6 + p), 'bandpass'); }
  thud() { this.tone(70, 0.35, 1.0, 'sine', 0.45); this.burst(260, 0.28, 0.8); }
  bell(n = 1) { for (let i = 0; i < n; i++) setTimeout(() => { this.tone(1180, 1.4, 0.35, 'sine'); this.tone(1770, 1.0, 0.18, 'sine'); this.tone(2950, 0.6, 0.08, 'sine'); }, i * 280); }
  cheer(level) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.crowdGain.gain.cancelScheduledValues(t);
    this.crowdGain.gain.setTargetAtTime(0.05 + level * 0.25, t, 0.05);
    this.crowdGain.gain.setTargetAtTime(0.05, t + 0.6 + level, 0.6);
  }
}

// ============================================================
//  Effects
// ============================================================
class Effects {
  constructor(scene) {
    this.scene = scene; this.parts = []; this.fx = [];
    const g = new THREE.TetrahedronGeometry(0.06);
    for (let i = 0; i < 90; i++) {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
      m.visible = false; scene.add(m); this.parts.push({ m, v: new THREE.Vector3(), life: 0 });
    }
  }
  burst(p, color, n = 14, power = 1) {
    let c = 0;
    for (const q of this.parts) {
      if (q.life > 0) continue;
      q.m.visible = true; q.m.position.copy(p); q.life = rand(0.25, 0.5);
      q.m.material.color.setHex(Math.random() < 0.4 ? 0xffffff : color);
      q.v.set(rand(-1, 1), rand(-0.3, 1.2), rand(-1, 1)).normalize().multiplyScalar(rand(2, 6) * power);
      q.m.scale.setScalar(rand(0.6, 1.6) * power);
      if (++c >= n) break;
    }
    // flash ring
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.16, 24),
      new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.position.copy(p); this.scene.add(ring);
    this.fx.push({ m: ring, life: 0.22, max: 0.22, grow: 9 * power, billboard: true });
  }
  swoosh(f) {
    const m = f.move; const kick = f.moveName === 'kick';
    const geo = new THREE.RingGeometry(0.55, 0.85, 24, 1, kick ? -0.9 : -0.5, kick ? 1.8 : 1.0);
    const mat = new THREE.MeshBasicMaterial({ color: f.moveName === 'special' ? 0xff4fd8 : 0xffffff, transparent: true, opacity: 0.55,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const s = new THREE.Mesh(geo, mat);
    s.position.set(f.pos.x, m.h, f.pos.z);
    s.rotation.order = 'YXZ'; s.rotation.y = f.facing; s.rotation.x = kick ? -Math.PI / 2 + 0.2 : 0;
    if (!kick) { s.rotation.x = -Math.PI / 2; }
    this.scene.add(s); this.fx.push({ m: s, life: 0.16, max: 0.16, grow: 0 });
  }
  update(dt, cam) {
    for (const q of this.parts) {
      if (q.life <= 0) continue;
      q.life -= dt; q.v.y -= 12 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += dt * 10;
      q.m.material.opacity = Math.min(1, q.life * 4);
      if (q.life <= 0 || q.m.position.y < 0) { q.life = 0; q.m.visible = false; }
    }
    this.fx = this.fx.filter((e) => {
      e.life -= dt;
      const a = Math.max(0, e.life / e.max);
      e.m.material.opacity = a * 0.9;
      if (e.grow) e.m.scale.setScalar(1 + (1 - a) * e.grow);
      if (e.billboard) e.m.quaternion.copy(cam.quaternion);
      if (e.life <= 0) { this.scene.remove(e.m); e.m.geometry.dispose(); e.m.material.dispose(); return false; }
      return true;
    });
  }
}

// ============================================================
//  Arena
// ============================================================
function buildArena(scene) {
  const R = 8, apo = R * Math.cos(Math.PI / 8);
  // mat texture
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
  const g = cv.getContext('2d');
  const grd = g.createRadialGradient(512, 512, 100, 512, 512, 520); grd.addColorStop(0, '#2d3142'); grd.addColorStop(1, '#1a1c26');
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 3;
  for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(512, 512, i * 85, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = 'rgba(230,57,70,.85)'; g.beginPath(); g.arc(512, 512, 150, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffd23f'; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#fff'; g.font = '900 64px Segoe UI, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.direction = 'rtl'; g.fillText('זירת', 512, 480); g.fillText('הכלוב', 512, 548);
  g.direction = 'ltr'; g.font = '900 54px Segoe UI, Arial'; g.fillStyle = 'rgba(255,255,255,.12)';
  for (let i = 0; i < 4; i++) { g.save(); g.translate(512, 512); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.fillText('CAGE ARENA', 0, -330); g.restore(); }
  const matTex = new THREE.CanvasTexture(cv); matTex.colorSpace = THREE.SRGBColorSpace; matTex.anisotropy = 8;

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.3, 8, 1), [
    new THREE.MeshLambertMaterial({ color: 0x15161d }), new THREE.MeshLambertMaterial({ map: matTex }), new THREE.MeshLambertMaterial({ color: 0x15161d })]);
  floor.rotation.y = Math.PI / 8; floor.position.y = -0.15; floor.receiveShadow = true; scene.add(floor);
  // the cylinder cap UV is a disk – fine for a round logo
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.6, R + 0.9, 1.0, 8), new THREE.MeshLambertMaterial({ color: 0x0b0b10 }));
  apron.rotation.y = Math.PI / 8; apron.position.y = -0.8; scene.add(apron);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshLambertMaterial({ color: 0x0a0a10 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -1.3; scene.add(ground);

  // fence texture
  const fc = document.createElement('canvas'); fc.width = fc.height = 64; const f = fc.getContext('2d');
  f.strokeStyle = 'rgba(30,30,35,0.95)'; f.lineWidth = 3;
  f.beginPath(); f.moveTo(0, 0); f.lineTo(64, 64); f.moveTo(64, 0); f.lineTo(0, 64); f.stroke();
  const fenceTex = new THREE.CanvasTexture(fc); fenceTex.wrapS = fenceTex.wrapT = THREE.RepeatWrapping;
  const side = 2 * R * Math.sin(Math.PI / 8);
  fenceTex.repeat.set(side * 4, 2.0 * 4);
  const fenceMat = new THREE.MeshBasicMaterial({ map: fenceTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const padMat = toon(0x111111), railMat = toon(0x1a1a1a), redPad = toon(0xc1121f);
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI / 4;
    const pnl = new THREE.Mesh(new THREE.PlaneGeometry(side, 2.0), fenceMat);
    pnl.position.set(Math.sin(a) * apo, 1.0, Math.cos(a) * apo); pnl.rotation.y = a; scene.add(pnl);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(side, 0.12, 0.12), railMat);
    rail.position.set(Math.sin(a) * apo, 2.02, Math.cos(a) * apo); rail.rotation.y = a; scene.add(rail);
    const bot = new THREE.Mesh(new THREE.BoxGeometry(side, 0.3, 0.14), i % 2 ? padMat : redPad);
    bot.position.set(Math.sin(a) * apo, 0.15, Math.cos(a) * apo); bot.rotation.y = a; scene.add(bot);
    const pa = i * Math.PI / 4;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.15, 12), i % 2 ? padMat : redPad);
    post.position.set(Math.sin(pa) * R, 1.05, Math.cos(pa) * R); post.castShadow = true; scene.add(post);
  }

  // crowd
  const rows = 7, per = 90, count = rows * per;
  const cg = new THREE.CapsuleGeometry(0.22, 0.45, 4, 8);
  const crowd = new THREE.InstancedMesh(cg, new THREE.MeshLambertMaterial(), count);
  const base = []; const dummy = new THREE.Object3D(); const col = new THREE.Color();
  const palette = [0x264653, 0x2a9d8f, 0xe9c46a, 0xf4a261, 0xe76f51, 0x8ecae6, 0x6d597a, 0xb56576, 0xdddddd, 0x333344];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    const rad = 11 + r * 1.3, y = -0.6 + r * 0.75;
    for (let i = 0; i < per; i++, n++) {
      const a = (i / per) * Math.PI * 2 + r * 0.05 + rand(-0.01, 0.01);
      base.push({ x: Math.sin(a) * rad, y, z: Math.cos(a) * rad, ph: Math.random() * 6, s: rand(0.9, 1.15) });
      crowd.setColorAt(n, col.setHex(palette[(Math.random() * palette.length) | 0]).multiplyScalar(rand(0.35, 0.7)));
    }
  }
  crowd.instanceColor.needsUpdate = true; scene.add(crowd);
  const tiers = new THREE.Mesh(new THREE.CylinderGeometry(20.5, 20.5, 6, 48, 1, true), new THREE.MeshLambertMaterial({ color: 0x07070b, side: THREE.BackSide }));
  tiers.position.y = 1.5; scene.add(tiers);

  // flag poles around the cage: every fighter's country, repeated all the way round
  const nations = [...new Set(ROSTER.map((d) => d.country).filter((c) => FLAGS[c]))];
  const flags = [], poleMat = toon(0xb8b8c0), SLOTS = 14, FW = 1.5, FH = 1.0;
  const texOf = new Map();
  for (const code of nations) {
    const cv2 = document.createElement('canvas'); cv2.width = 300; cv2.height = 200;
    const tex = new THREE.CanvasTexture(cv2); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const img = new Image();
    img.onload = () => { cv2.getContext('2d').drawImage(img, 0, 0, 300, 200); tex.needsUpdate = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(flagSVG(code));
    texOf.set(code, tex);
  }
  for (let i = 0; nations.length && i < SLOTS; i++) {
    const a = ((i + 0.5) / SLOTS) * Math.PI * 2, pr = 9.3;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 5.2, 8), poleMat);
    pole.position.set(Math.sin(a) * pr, 1.9, Math.cos(a) * pr); scene.add(pole);
    const geo = new THREE.PlaneGeometry(FW, FH, 14, 2); geo.translate(FW / 2, 0, 0);
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: texOf.get(nations[i % nations.length]), side: THREE.DoubleSide }));
    mesh.position.set(pole.position.x, 3.85, pole.position.z);
    mesh.rotation.y = a + Math.PI / 2;            // flat side faces the centre, cloth streams sideways
    scene.add(mesh);
    flags.push({ geo, base: Float32Array.from(geo.attributes.position.array), ph: i * 1.3 });
  }

  return {
    update(t, hype) {
      for (const F of flags) {
        const p = F.geo.attributes.position, b = F.base;
        for (let k = 0; k < p.count; k++) {
          const x = b[k * 3], u = x / FW;
          p.setZ(k, Math.sin(x * 3.4 - t * (3.2 + hype * 2) + F.ph) * 0.13 * u + Math.sin(t * 1.7 + F.ph) * 0.04 * u);
          p.setY(k, b[k * 3 + 1] - u * u * 0.06);
        }
        p.needsUpdate = true; F.geo.computeVertexNormals();
      }
      for (let i = 0; i < count; i++) {
        const b = base[i];
        const jump = Math.max(0, Math.sin(t * (4 + hype * 6) + b.ph)) * (0.04 + hype * 0.35);
        dummy.position.set(b.x, b.y + 0.45 + jump, b.z); dummy.scale.setScalar(b.s); dummy.updateMatrix();
        crowd.setMatrixAt(i, dummy.matrix);
      }
      crowd.instanceMatrix.needsUpdate = true;
    },
  };
}

// ============================================================
//  Input
// ============================================================
const keys = new Set(), pressed = new Set();
addEventListener('keydown', (e) => {
  if (!keys.has(e.code)) pressed.add(e.code);
  keys.add(e.code);
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
const BIND = [
  { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], jab: ['KeyJ'], cross: ['KeyK'], kick: ['KeyL'], block: ['KeyI'], dash: ['Space'], special: ['KeyU'] },
  { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], jab: ['Numpad1', 'Comma'], cross: ['Numpad2', 'Period'],
    kick: ['Numpad3', 'Slash'], block: ['Numpad0', 'Quote'], dash: ['NumpadDecimal', 'Semicolon'], special: ['Numpad5', 'BracketRight'] },
];
const held = (a) => a.some((k) => keys.has(k));
const hit = (a) => a.some((k) => pressed.has(k));

// ---- touch: on-screen joystick + buttons drive player 1 ----
const COARSE = matchMedia('(pointer: coarse)').matches;
const touchStick = { x: 0, y: 0 };
function setTouchMode(on) { document.body.classList.toggle('touch', on); }
setTouchMode(COARSE || /[?&]touch=1/.test(location.search));   // ?touch=1 shows the phone controls on a PC
addEventListener('touchstart', () => setTouchMode(true), { passive: true });
addEventListener('contextmenu', (e) => { if (document.body.classList.contains('touch')) e.preventDefault(); });
function setupTouch(game) {
  const zone = document.getElementById('stickZone'), base = document.getElementById('stick'), knob = document.getElementById('knob');
  let sid = null, cx = 0, cy = 0;
  const release = () => {
    sid = null; base.style.left = base.style.top = ''; base.classList.remove('on');
    knob.style.transform = ''; touchStick.x = touchStick.y = 0;
  };
  zone.addEventListener('pointerdown', (e) => {
    if (sid !== null) return;
    e.preventDefault(); sid = e.pointerId; try { zone.setPointerCapture(sid); } catch { /* not capturable */ }
    cx = e.clientX; cy = e.clientY;                    // floating stick: it appears under the thumb
    base.style.left = cx + 'px'; base.style.top = cy + 'px'; base.classList.add('on');
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== sid) return;
    const R = base.offsetWidth * 0.42;
    let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy);
    if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const on = d > R * 0.25;                            // small dead zone
    touchStick.x = on ? dx / R : 0; touchStick.y = on ? -dy / R : 0;
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(ev, (e) => { if (e.pointerId === sid) release(); });

  const CODE = { jab: 'KeyJ', cross: 'KeyK', kick: 'KeyL', block: 'KeyI', dash: 'Space', special: 'KeyU' };
  for (const btn of document.querySelectorAll('#pad button')) {
    const code = CODE[btn.dataset.a];
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
      if (!keys.has(code)) pressed.add(code);
      keys.add(code); btn.classList.add('down'); game.sfx.init();
    });
    const up = () => { keys.delete(code); btn.classList.remove('down'); };
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(ev, up);
  }
  // tap the clock to pause
  document.getElementById('timer').addEventListener('click', () => {
    if (['fight', 'intro', 'roundEnd'].includes(game.state)) game.togglePause(true);
  });
}
// on phones: go full screen and landscape when a match mode is chosen (Android; iOS ignores it)
function goFullscreen() {
  if (!document.body.classList.contains('touch') || document.fullscreenElement) return;
  const el = document.documentElement;
  const p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;
  if (p) p.then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
}

function readPlayer(i, camRight, camFwd) {
  const b = BIND[i];
  let x = (held(b.right) ? 1 : 0) - (held(b.left) ? 1 : 0), y = (held(b.up) ? 1 : 0) - (held(b.down) ? 1 : 0);
  if (i === 0 && (touchStick.x || touchStick.y)) { x = touchStick.x; y = touchStick.y; }
  const mv = new THREE.Vector2(camRight.x * x + camFwd.x * y, camRight.y * x + camFwd.y * y);
  return { move: mv, jab: hit(b.jab), cross: hit(b.cross), kick: hit(b.kick), special: hit(b.special), dash: hit(b.dash), block: held(b.block) };
}

// ============================================================
//  Game
// ============================================================
class Game {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, COARSE ? 1.5 : 2));   // lighter on phones
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('app').appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07070c);
    this.scene.fog = new THREE.Fog(0x07070c, 16, 34);
    this.camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
    this.camera.position.set(0, 3, 9);

    this.scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x1a1420, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(2, 12, 4); key.castShadow = true;
    key.shadow.mapSize.setScalar(COARSE ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
    key.shadow.bias = -0.0005; this.scene.add(key);
    const rimR = new THREE.SpotLight(0xff3355, 40, 30, 0.5, 0.6, 1.2); rimR.position.set(-9, 8, -6); this.scene.add(rimR);
    const rimB = new THREE.SpotLight(0x3388ff, 40, 30, 0.5, 0.6, 1.2); rimB.position.set(9, 8, -6); this.scene.add(rimB);
    // light rig above the cage
    const rig = new THREE.Mesh(new THREE.TorusGeometry(5, 0.15, 8, 8), toon(0x222222)); rig.rotation.x = Math.PI / 2; rig.position.y = 9; this.scene.add(rig);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4; const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
      l.position.set(Math.sin(a) * 5, 8.8, Math.cos(a) * 5); this.scene.add(l);
    }

    this.arena = buildArena(this.scene);
    this.fx = new Effects(this.scene);
    this.sfx = new Sfx();
    this.loader = new GLTFLoader();
    const draco = new DRACOLoader(); draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    this.loader.setDRACOLoader(draco);
    this.models = {};          // id -> loaded scene
    this.mode = 'cpu'; this.diff = 'medium';
    this.state = 'menu'; this.fighters = []; this.hype = 0; this.timeScale = 1; this.hitStop = 0; this.shake = 0;
    this.camSide = new THREE.Vector2(0, 1);
    this.clock = new THREE.Clock();

    this.ui();
    this.probeModels();
    this.preview([ROSTER[0], ROSTER[1]]);
    const fit = () => {
      this.camera.aspect = innerWidth / innerHeight;
      this.camera.fov = this.camera.aspect < 1 ? 62 : 50;          // portrait phones: widen the view a bit
      this.camera.updateProjectionMatrix(); this.renderer.setSize(innerWidth, innerHeight);
    };
    fit();
    addEventListener('resize', fit);
    setupTouch(this);
    this.renderer.setAnimationLoop(() => this.loop());
  }

  // ---------- models ----------
  async probeModels() {
    const list = ROSTER.filter((d) => d.model);
    let done = 0;
    const msg = () => { this.$('loadMsg').textContent = done < list.length ? `טוען דמויות תלת־ממד… ${done}/${list.length}` : ''; };
    msg();
    await Promise.all(list.map(async (d) => {
      // prefer the version rigged on Miora (<id>_rigged.glb), then the plain Hunyuan model
      try {
        for (const url of [d.model.replace(/\.glb$/i, '_rigged.glb'), d.model]) {
          try {
            const r = await fetch(url, { method: 'HEAD' });
            if (r.ok) { await this.loadModel(d, url); return; }
          } catch { /* try the next file */ }
        }
      } finally { done++; msg(); }
    }));
  }
  loadModel(def, url) {
    return new Promise((res, rej) => this.loader.load(url, (g) => {
      this.models[def.id] = g.scene; this.renderCards();
      for (const f of this.fighters) if (f.def.id === def.id && (!f.modelPivot || url.startsWith('blob:'))) f.setModel(g.scene);
      if (this.state === 'select' || this.state === 'menu') this.preview(this.previewDefs || [ROSTER[0], ROSTER[1]]);
      res(g.scene);
    }, undefined, rej));
  }
  makeFighter(def, alt) {
    const f = new Fighter(def, alt); f.game = this;
    if (this.models[def.id]) f.setModel(this.models[def.id]);
    return f;
  }

  // ---------- UI ----------
  $(id) { return document.getElementById(id); }
  show(id, on = true) { this.$(id).classList.toggle('hidden', !on); }
  ui() {
    const $ = (id) => this.$(id);
    $('bCpu').onclick = () => { this.sfx.init(); goFullscreen(); this.mode = 'cpu'; this.openSelect(); };
    $('b2p').onclick = () => { this.sfx.init(); goFullscreen(); this.mode = '2p'; this.openSelect(); };
    $('bHow').onclick = () => $('how').classList.toggle('hidden');
    for (const b of $('diff').querySelectorAll('button')) b.onclick = () => {
      this.diff = b.dataset.d; for (const x of $('diff').querySelectorAll('button')) x.classList.toggle('on', x === b);
    };
    // opening screen: one waving flag per fighter's country; tapping a flag shows that fighter
    $('flagRow').innerHTML = ROSTER.map((d, i) => `<button class="nation" data-i="${i}" style="--d:${(i * 0.17).toFixed(2)}s">${flagHTML(d.country, 'flag wave')}<span class="nn">${countryName(d.country)}</span></button>`).join('');
    for (const b of $('flagRow').querySelectorAll('.nation')) b.onclick = () => {
      const d = ROSTER[+b.dataset.i];
      for (const x of $('flagRow').querySelectorAll('.nation')) x.classList.toggle('on', x === b);
      this.preview([d]); $('nationMsg').textContent = `${d.name} ${d.nick} – ${countryName(d.country)}`;
    };
    $('bBack').onclick = () => this.toMenu();
    $('bResume').onclick = () => this.togglePause(false);
    $('bQuit').onclick = () => this.toMenu();
    $('bRematch').onclick = () => this.startMatch();
    $('bMenu').onclick = () => this.toMenu();
    $('bGlb').onclick = () => $('glbFile').click();
    $('glbFile').onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      const def = ROSTER[this.cursor ?? 0];
      $('glbMsg').textContent = `טוען את ${file.name} עבור ${def.name}…`;
      try { await this.loadModel(def, URL.createObjectURL(file)); $('glbMsg').textContent = `המודל נטען ל${def.name} ✔`; }
      catch (err) { $('glbMsg').textContent = 'לא הצלחתי לטעון את הקובץ: ' + (err.message || err); }
      e.target.value = '';
    };
    addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        if (this.state === 'fight' || this.state === 'intro' || this.state === 'roundEnd') this.togglePause(true);
        else if (this.state === 'paused') this.togglePause(false);
      }
    });
  }
  renderCards() {
    const box = this.$('cards'); box.innerHTML = '';
    ROSTER.forEach((d, i) => {
      const c = document.createElement('div'); c.className = 'card';
      if (this.pick?.[0] === i || (this.step === 0 && this.cursor === i)) c.classList.add('p1');
      if (this.pick?.[1] === i || (this.step === 1 && this.cursor === i)) c.classList.add('p2');
      const hex = '#' + d.primary.toString(16).padStart(6, '0'), hex2 = '#' + d.secondary.toString(16).padStart(6, '0');
      const bar = (lbl, v) => `<div class="stat"><span>${lbl}</span><i><b style="width:${Math.round(v * 100)}%"></b></i></div>`;
      c.innerHTML = `<div class="sw" style="background:linear-gradient(90deg,${hex},${hex2})"></div>
        <div class="cn">${flagHTML(d.country)}${d.name}</div><div class="nick">${d.nick} · ${countryName(d.country)}</div>
        ${bar('כוח', d.power / 1.25)}${bar('מהירות', d.speed / 1.3)}${bar('חוסן', d.hp / 120)}
        ${this.models[d.id] ? '<div class="glb">מודל 3D</div>' : ''}
        ${this.pick?.[0] === i ? '<div class="tag t1">שחקן 1</div>' : ''}${this.pick?.[1] === i ? `<div class="tag t2">${this.mode === 'cpu' ? 'מחשב' : 'שחקן 2'}</div>` : ''}`;
      c.onmouseenter = () => {
        if (this.cursor === i) return;
        this.cursor = i; this.updatePreviewFromCursor();
        box.querySelectorAll('.card').forEach((el, k) => {
          el.classList.toggle('p1', this.pick?.[0] === k || (this.step === 0 && k === i));
          el.classList.toggle('p2', this.pick?.[1] === k || (this.step === 1 && k === i));
        });
      };
      c.onclick = () => this.choose(i);
      box.appendChild(c);
    });
  }
  openSelect() {
    this.state = 'select'; this.step = 0; this.pick = []; this.cursor = 0;
    this.show('menu', false); this.show('select'); this.show('end', false); this.show('pause', false); this.show('hud', false); this.show('help', false);
    this.updateSelectTitle(); this.renderCards(); this.updatePreviewFromCursor();
  }
  updateSelectTitle() {
    this.$('selTitle').textContent = this.step === 0 ? (this.mode === 'cpu' ? 'בחר את הלוחם שלך' : 'שחקן 1 – בחר לוחם') : (this.mode === 'cpu' ? 'בחר יריב' : 'שחקן 2 – בחר לוחם');
    this.$('selVs').textContent = this.pick.length ? `${ROSTER[this.pick[0]].name} נגד …` : '';
  }
  updatePreviewFromCursor() {
    const a = this.step === 0 ? ROSTER[this.cursor] : ROSTER[this.pick[0]];
    const b = this.step === 0 ? null : ROSTER[this.cursor];
    this.preview(b ? [a, b] : [a]);
  }
  choose(i) {
    this.pick[this.step] = i;
    this.sfx.block();
    if (this.step === 0) { this.step = 1; this.cursor = (i + 1) % ROSTER.length; this.updateSelectTitle(); this.renderCards(); this.updatePreviewFromCursor(); }
    else { this.renderCards(); setTimeout(() => this.startMatch(), 250); }
  }
  toMenu() {
    this.state = 'menu';
    for (const s of ['select', 'end', 'pause', 'hud', 'help']) this.show(s, false);
    this.show('menu'); this.$('center').textContent = '';
    for (const x of this.$('flagRow').querySelectorAll('.nation')) x.classList.remove('on');
    this.$('nationMsg').textContent = '';
    this.preview([ROSTER[0], ROSTER[1]]);
  }
  togglePause(on) {
    if (on) { this.prevState = this.state; this.state = 'paused'; this.show('pause'); }
    else { this.state = this.prevState; this.show('pause', false); }
  }

  clearFighters() { for (const f of this.fighters) this.scene.remove(f.root); this.fighters = []; }
  preview(defs) {
    this.previewDefs = defs;
    this.clearFighters();
    defs.forEach((d, i) => {
      const f = this.makeFighter(d, i === 1 && defs[0] === d);
      f.reset(defs.length === 1 ? 0 : (i === 0 ? -1.4 : 1.4), defs.length === 1 ? 0 : (i === 0 ? Math.PI / 2 : -Math.PI / 2));
      this.scene.add(f.root); this.fighters.push(f);
    });
  }

  // ---------- match flow ----------
  startMatch() {
    this.clearFighters();
    const d1 = ROSTER[this.pick[0]], d2 = ROSTER[this.pick[1]];
    const a = this.makeFighter(d1, false), b = this.makeFighter(d2, d1 === d2);
    a.special = 0; b.special = 0;
    this.fighters = [a, b]; this.scene.add(a.root, b.root);
    this.ai = this.mode === 'cpu' ? new AI(this.diff) : null;
    this.wins = [0, 0]; this.round = 0;
    for (const s of ['select', 'end', 'pause', 'menu']) this.show(s, false);
    this.show('hud'); this.show('help');
    this.$('n1').innerHTML = flagHTML(d1.country) + d1.name;
    this.$('n2').innerHTML = flagHTML(d2.country) + (this.mode === 'cpu' ? `${d2.name} (מחשב)` : d2.name);
    this.$('help').innerHTML = this.mode === 'cpu'
      ? 'תנועה <kbd>WASD</kbd> · ג\'אב <kbd>J</kbd> · קרוס <kbd>K</kbd> · בעיטה <kbd>L</kbd> · הגנה <kbd>I</kbd> · התחמקות <kbd>Space</kbd> · מכת על <kbd>U</kbd> · עצירה <kbd>Esc</kbd>'
      : 'ש1: <kbd>WASD</kbd> <kbd>J</kbd><kbd>K</kbd><kbd>L</kbd> הגנה <kbd>I</kbd> · ש2: חיצים <kbd>Num1-3</kbd> הגנה <kbd>Num0</kbd> · <kbd>Esc</kbd>';
    this.nextRound();
  }
  nextRound() {
    this.round++;
    const [a, b] = this.fighters;
    a.reset(-1.8, Math.PI / 2); b.reset(1.8, -Math.PI / 2);
    this.camSide.set(0, 1);
    this.time = ROUND_TIME; this.timeScale = 1;
    this.state = 'intro'; this.stateT = 0;
    this.$('roundLbl').textContent = `סיבוב ${this.round}`;
    this.updateWins();
    this.flash(`סיבוב ${this.round}`, 1.2);
    setTimeout(() => { if (this.state === 'intro' || this.prevState === 'intro') { this.flash('קרב!', 0.8); this.sfx.bell(1); } }, 1300);
  }
  flash(text, dur) {
    const c = this.$('center'); c.textContent = text; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    clearTimeout(this.flashT); if (dur) this.flashT = setTimeout(() => { if (c.textContent === text) c.textContent = ''; }, dur * 1000);
  }
  updateWins() {
    for (let i = 0; i < 2; i++) this.$('w' + (i + 1)).textContent = '🏆'.repeat(this.wins[i]) + '⚪'.repeat(ROUNDS_TO_WIN - this.wins[i]);
  }
  endRound(winner, reason) {
    if (this.state !== 'fight') return;
    this.state = 'roundEnd'; this.stateT = 0;
    const [a, b] = this.fighters;
    if (winner >= 0) this.wins[winner]++;
    this.updateWins();
    this.sfx.bell(3); this.sfx.cheer(1);
    this.flash(reason === 'ko' ? 'נוקאאוט!' : reason === 'draw' ? 'תיקו!' : 'הזמן נגמר!', 1.8);
    if (reason === 'ko') this.timeScale = 0.3;
    setTimeout(() => {
      if (winner >= 0) this.fighters[winner].pendingWin = true;
      this.timeScale = 1;
    }, 1100);
    setTimeout(() => {
      if (this.state === 'paused' || this.state === 'menu') return;
      if (this.wins[0] >= ROUNDS_TO_WIN || this.wins[1] >= ROUNDS_TO_WIN || this.round >= 5) this.endMatch();
      else this.nextRound();
    }, 3600);
    void a; void b;
  }
  endMatch() {
    this.state = 'over';
    const w = this.wins[0] === this.wins[1] ? -1 : this.wins[0] > this.wins[1] ? 0 : 1;
    const f = this.fighters[w];
    this.$('endTitle').textContent = w < 0 ? 'תיקו!' : `הניצחון ל${f.def.name}!`;
    this.$('endFlag').innerHTML = w < 0 ? '' : flagHTML(f.def.country, 'flag big wave') + `<div>${countryName(f.def.country)}</div>`;
    this.$('endSub').textContent = w < 0 ? '' : (this.mode === 'cpu' ? (w === 0 ? 'ניצחת את המחשב 💪' : 'המחשב ניצח הפעם – נסה שוב') : `שחקן ${w + 1} ניצח ${this.wins[w]}–${this.wins[1 - w]}`);
    this.$('center').textContent = '';
    this.show('end'); this.show('help', false);
  }

  // ---------- combat ----------
  tryHit(att, def) {
    const m = att.move;
    const dx = def.pos.x - att.pos.x, dz = def.pos.z - att.pos.z;
    const d = Math.hypot(dx, dz) - m.lunge * 0.5;
    const ang = Math.abs(angDiff(Math.atan2(dx, dz), att.facing));
    this.fx.swoosh(att);
    if (d > m.range + 0.3 || ang > 0.6) return;
    const res = def.receive(att, m, att.def.power * att.weak);
    if (res === 'miss') return;
    const p = att.strikePoint().lerp(new THREE.Vector3(def.pos.x, m.h, def.pos.z), 0.4);
    if (res === 'block') {
      this.fx.burst(p, 0x4cc9f0, 6, 0.6); this.sfx.block(); this.hitStop = 0.03; att.special = Math.min(100, att.special + m.dmg * 0.6);
      return;
    }
    const big = att.moveName === 'special' || att.moveName === 'kick';
    att.special = Math.min(100, att.special + m.dmg * 2.2);
    att.combo++; att.comboTimer = 1.0;
    this.fx.burst(p, att.moveName === 'special' ? 0xff4fd8 : 0xffd23f, big ? 22 : 12, big ? 1.4 : 1);
    this.sfx.hit(big ? 1 : 0.4);
    this.hitStop = big ? 0.12 : 0.06; this.shake = big ? 0.35 : 0.14;
    this.hype = Math.min(1, this.hype + (big ? 0.5 : 0.2)); this.sfx.cheer(this.hype * 0.6);
    const idx = this.fighters.indexOf(att);
    if (att.combo >= 2) {
      const el = this.$('combo' + (idx + 1)); el.textContent = `${att.combo} מכות!`; el.style.opacity = 1;
      clearTimeout(el._t); el._t = setTimeout(() => (el.style.opacity = 0), 900);
    }
    if (res === 'ko') { this.shake = 0.6; this.hitStop = 0.25; this.endRound(idx, 'ko'); }
  }

  // a knocked-out fighter hits the mat
  onThud(f) {
    this.sfx.thud(); this.shake = Math.max(this.shake, 0.4);
    const back = f.forward().multiplyScalar(-1.1);
    this.fx.burst(new THREE.Vector3(f.pos.x + back.x, 0.15, f.pos.z + back.y), 0x9a9aa8, 12, 0.7);
  }

  // ---------- frame ----------
  loop() {
    let dt = Math.min(this.clock.getDelta(), 1 / 30);
    const real = dt;
    const t = this.clock.elapsedTime;
    if (this.state === 'paused') { pressed.clear(); this.renderer.render(this.scene, this.camera); return; }

    if (this.hitStop > 0) { this.hitStop -= real; dt = 0; }
    dt *= this.timeScale;

    const cam = this.camera;
    const fwd3 = new THREE.Vector3(); cam.getWorldDirection(fwd3);
    const camF = new THREE.Vector2(fwd3.x, fwd3.z).normalize(), camR = new THREE.Vector2(-camF.y, camF.x);

    const inFight = ['intro', 'fight', 'roundEnd', 'over'].includes(this.state);
    if (inFight && this.fighters.length === 2) {
      const [a, b] = this.fighters;
      if (this.state === 'intro') { this.stateT += real; if (this.stateT > 1.4) this.state = 'fight'; }
      const fighting = this.state === 'fight';
      const i1 = readPlayer(0, camR, camF);
      const i2 = this.ai ? this.ai.think(dt, b, a) : readPlayer(1, camR, camF);
      if (dt > 0) {
        a.update(dt, i1, b, fighting); b.update(dt, i2, a, fighting);
        // separation
        const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = 0.85;
        if (d < min && a.state !== 'ko' && b.state !== 'ko') {
          const push = (min - d) / 2, nx = dx / (d || 1), nz = dz / (d || 1);
          a.pos.x -= nx * push; a.pos.z -= nz * push; b.pos.x += nx * push; b.pos.z += nz * push;
        }
      }
      if (fighting) {
        this.time -= real;
        if (this.time <= 0) {
          this.time = 0;
          const pa = a.hp / a.maxHp, pb = b.hp / b.maxHp;
          this.endRound(Math.abs(pa - pb) < 0.01 ? -1 : pa > pb ? 0 : 1, Math.abs(pa - pb) < 0.01 ? 'draw' : 'time');
        }
      }
      this.updateHud(real);
      this.updateCamera(real, a, b);
    } else {
      // menu / select: idle fighters + orbiting camera
      for (const f of this.fighters) { f.t += real; f.animate(real, POSES.guard, 10); }
      const sel = this.state === 'select';
      const r = (sel ? 4.6 : 6.2) * (cam.aspect < 1 ? 1.35 : 1), ang = Math.sin(t * 0.2) * 0.5;
      const look = new THREE.Vector3(0, sel ? 0.75 : 1.3, 0);
      cam.position.lerp(new THREE.Vector3(Math.sin(ang) * r, sel ? 1.7 : 2.4, Math.cos(ang) * r), 0.05);
      cam.lookAt(look);
    }
    pressed.clear();
    this.hype = Math.max(0, this.hype - real * 0.25);
    this.arena.update(t, this.hype);
    this.fx.update(real, cam);
    this.renderer.render(this.scene, cam);
  }

  updateCamera(dt, a, b) {
    const cam = this.camera;
    const mid = new THREE.Vector3((a.pos.x + b.pos.x) / 2, 0, (a.pos.z + b.pos.z) / 2);
    const v = new THREE.Vector2(b.pos.x - a.pos.x, b.pos.z - a.pos.z); const sep = v.length(); v.normalize();
    let n = new THREE.Vector2(-v.y, v.x);
    if (n.dot(this.camSide) < 0) n.multiplyScalar(-1);
    this.camSide.lerp(n, 1 - Math.exp(-dt * 2.5)).normalize();
    const portrait = cam.aspect < 1 ? clamp(0.75 / cam.aspect, 1, 1.5) : 1;   // keep both fighters in a tall, narrow view
    const dist = clamp(sep * 0.95 + 3.6, 4.6, 10) * portrait;
    const want = new THREE.Vector3(mid.x + this.camSide.x * dist, 1.9 + dist * 0.18, mid.z + this.camSide.y * dist);
    cam.position.lerp(want, 1 - Math.exp(-dt * 4));
    if (this.shake > 0) {
      cam.position.add(new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(this.shake * 0.25));
      this.shake = Math.max(0, this.shake - dt * 2);
    }
    cam.lookAt(mid.x, 1.25, mid.z);
  }

  updateHud(dt) {
    this.fighters.forEach((f, i) => {
      const n = i + 1;
      f.trail += (f.hp - f.trail) * (1 - Math.exp(-dt * (f.trail > f.hp + 0.5 ? 2.5 : 20)));
      const pct = (f.hp / f.maxHp) * 100;
      const h = this.$('h' + n); h.style.width = pct + '%'; h.classList.toggle('low', pct < 30);
      this.$('t' + n).style.width = (f.trail / f.maxHp) * 100 + '%';
      this.$('s' + n).style.width = f.stamina + '%';
      const sp = this.$('sp' + n); sp.style.width = f.special + '%'; sp.classList.toggle('full', f.special >= 100);
      if (i === 0) this.$('bSpecial').classList.toggle('ready', f.special >= 100);
    });
    this.$('timer').textContent = Math.ceil(this.time);
  }
}

window.game = new Game();
window.MMA_POSES = POSES;   // handy for checking poses from the browser console
