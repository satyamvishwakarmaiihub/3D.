// ─────────────────────────────────────────────────────────────────────────────
// Procedural 3D product models (Three.js primitives + canvas-texture labels).
// Each catalog product maps to a unique builder — no shared generic meshes.
// Models are normalised (centred, grounded, ~2 units tall) by fitModel().
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

const h = (hex) => new THREE.Color(hex);

function rng(seedStr) {
  let s = 2166136261;
  for (let i = 0; i < seedStr.length; i++) { s ^= seedStr.charCodeAt(i); s = Math.imul(s, 16777619); }
  return () => { s = Math.imul(s ^ (s >>> 15), 2246822519); s ^= s >>> 13; return ((s >>> 0) % 100000) / 100000; };
}

function mat(color, { rough = 0.55, metal = 0, opacity = 1, emissive = null, emissiveIntensity = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: h(color), roughness: rough, metalness: metal });
  if (opacity < 1) { m.transparent = true; m.opacity = opacity; }
  if (emissive) { m.emissive = h(emissive); m.emissiveIntensity = emissiveIntensity; }
  return m;
}

function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ── Canvas label textures ────────────────────────────────────────────────────
export function makeLabelTexture({ title = '', sub = '', bg = '#fff8ee', fg = '#3a2415', accent = '#e8752a', w = 512, hgt = 300, circle = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = hgt;
  const x = c.getContext('2d');
  x.fillStyle = bg;
  if (circle) { x.beginPath(); x.arc(w / 2, hgt / 2, Math.min(w, hgt) / 2 - 4, 0, Math.PI * 2); x.fill(); }
  else { x.beginPath(); x.roundRect(6, 6, w - 12, hgt - 12, 26); x.fill(); }
  x.strokeStyle = accent; x.lineWidth = 7;
  if (circle) { x.beginPath(); x.arc(w / 2, hgt / 2, Math.min(w, hgt) / 2 - 22, 0, Math.PI * 2); x.stroke(); }
  else x.roundRect(22, 22, w - 44, hgt - 44, 18), x.stroke();
  x.fillStyle = accent; x.fillRect(w / 2 - 52, 44, 104, 8);
  x.fillStyle = fg; x.textAlign = 'center';
  x.font = '700 34px "Plus Jakarta Sans", sans-serif';
  const words = title.toUpperCase().split(' ');
  const lines = []; let line = '';
  for (const word of words) { if ((line + ' ' + word).trim().length > 14 && line) { lines.push(line); line = word; } else line = (line + ' ' + word).trim(); }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => x.fillText(l, w / 2, hgt / 2 - 6 + i * 40 - (lines.length - 1) * 20));
  if (sub) { x.font = '600 24px "Plus Jakarta Sans", sans-serif'; x.fillStyle = accent; x.fillText(sub, w / 2, hgt - 58); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function labelPlane(tex, w, hgt) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, hgt),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0 })
  );
  m.castShadow = false; m.receiveShadow = false;
  return m;
}

function stripedTexture(c1, c2) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(i * 16, 0, 16, 128); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// ── Shared bits ──────────────────────────────────────────────────────────────
function plate(r = 1.3, color = '#f7efe2') {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r, r * 0.82, 0.1, 40), mat(color, { rough: 0.28 }), 0, 0.05, 0));
  g.add(mesh(new THREE.TorusGeometry(r * 0.99, 0.035, 10, 48), mat('#c9a227', { rough: 0.32, metal: 0.55 }), 0, 0.1, 0)).children;
  g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  return g;
}

function cherry(x, y, z, s = 1) {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(0.115 * s, 20, 16), mat('#b51e2e', { rough: 0.18 }), 0, 0, 0);
  body.scale.y = 0.88;
  const stem = mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.22 * s, 6), mat('#5b3a1e', { rough: 0.8 }), 0.05 * s, 0.13 * s, 0);
  stem.rotation.z = -0.5;
  g.add(body, stem); g.position.set(x, y, z);
  return g;
}

function candles(count, radius, topY, rand) {
  const g = new THREE.Group();
  const cols = ['#ffd9a0', '#f6a6c1', '#a8d8f0', '#f9e29c', '#c3b8e8'];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + 0.4;
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    const hgt = 0.34 + rand() * 0.22;
    const wax = mesh(new THREE.CylinderGeometry(0.045, 0.05, hgt, 12), mat(cols[i % cols.length], { rough: 0.5 }), x, topY + hgt / 2, z);
    const flame = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: h('#ff9a2e'), emissive: h('#ff7a00'), emissiveIntensity: 2.4, roughness: 0.4, transparent: true, opacity: 0.95 }));
    outer.scale.set(1, 1, 0.55); outer.position.y = 0.1;
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.11, 10),
      new THREE.MeshStandardMaterial({ color: h('#ffe9a8'), emissive: h('#ffd76a'), emissiveIntensity: 3 }));
    inner.position.y = 0.07;
    flame.add(outer, inner);
    flame.position.set(x, topY + hgt + 0.02, z);
    flame.visible = false;
    flame.userData.isFlame = true;
    flame.traverse((o) => { o.castShadow = false; });
    g.add(wax, flame);
  }
  return g;
}

// ── Cake builder (the star) ──────────────────────────────────────────────────
function makeCake({ sponge, cream, decoTop, deco = 'cherries', candles: withCandles = false, name = 'CAKE', seed = 'cake' }) {
  const rand = rng(seed);
  const g = new THREE.Group();
  g.add(plate(1.32));
  const radii = [1.02, 0.8, 0.56];
  const tierH = 0.52;
  let y = 0.1;
  radii.forEach((r, ti) => {
    const layer = mesh(new THREE.CylinderGeometry(r, r * 1.01, tierH, 44), mat(sponge, { rough: 0.72 }), 0, y + tierH / 2, 0);
    const band = mesh(new THREE.CylinderGeometry(r * 1.015, r * 1.015, 0.14, 44), mat(cream, { rough: 0.38 }), 0, y + tierH - 0.05, 0);
    g.add(layer, band);
    // ganache drips around the top edge
    const n = 14 + ti * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.15;
      const drip = mesh(new THREE.SphereGeometry(0.055 + rand() * 0.03, 10, 8), mat(cream, { rough: 0.35 }), Math.cos(a) * r, y + tierH - 0.1 - rand() * 0.1, Math.sin(a) * r);
      drip.scale.y = 1.7;
      g.add(drip);
    }
    y += tierH;
  });
  const topY = y;
  const topDisc = mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.07, 44), mat(decoTop, { rough: 0.32 }), 0, topY + 0.03, 0);
  g.add(topDisc);

  if (deco === 'cherries') {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; g.add(cherry(Math.cos(a) * 0.4, topY + 0.14, Math.sin(a) * 0.4)); }
    g.add(cherry(0, topY + 0.16, 0, 1.15));
  } else if (deco === 'sprinkles') {
    const cols = ['#ff5b7f', '#ffb020', '#3ec6e0', '#7bc96f', '#9b7bd4', '#ff8a3d'];
    for (let i = 0; i < 46; i++) {
      const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * 0.46;
      const s = mesh(new THREE.CapsuleGeometry(0.022, 0.07, 3, 8), mat(cols[i % cols.length], { rough: 0.4 }), Math.cos(a) * rr, topY + 0.09, Math.sin(a) * rr);
      s.rotation.set(Math.PI / 2 + (rand() - 0.5) * 0.4, 0, rand() * Math.PI);
      s.castShadow = false;
      g.add(s);
    }
    g.add(cherry(0, topY + 0.17, 0));
  } else if (deco === 'strawberry') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const bx = Math.cos(a) * 0.38, bz = Math.sin(a) * 0.38;
      const berry = new THREE.Group();
      const body = mesh(new THREE.SphereGeometry(0.13, 18, 14), mat('#e0283f', { rough: 0.25 }), 0, 0.1, 0);
      body.scale.set(1, 1.25, 1);
      const tip = mesh(new THREE.ConeGeometry(0.11, 0.16, 14), mat('#e0283f', { rough: 0.25 }), 0, -0.06, 0);
      tip.rotation.x = Math.PI;
      const leaf = mesh(new THREE.ConeGeometry(0.1, 0.09, 8), mat('#3d8b37', { rough: 0.7 }), 0, 0.26, 0);
      berry.add(body, tip, leaf);
      berry.position.set(bx, topY + 0.08, bz);
      berry.rotation.set((rand() - 0.5) * 0.4, rand() * 3, (rand() - 0.5) * 0.4);
      g.add(berry);
    }
    g.add(cherry(0, topY + 0.16, 0, 0.9));
  } else if (deco === 'forest') {
    for (let i = 0; i < 14; i++) {
      const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * 0.44;
      const curl = mesh(new THREE.TorusGeometry(0.075, 0.032, 8, 14, Math.PI * 1.45), mat('#3a1d0e', { rough: 0.35 }), Math.cos(a) * rr, topY + 0.11, Math.sin(a) * rr);
      curl.rotation.set(Math.PI / 2 + (rand() - 0.5), rand() * 3, 0);
      g.add(curl);
    }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; g.add(cherry(Math.cos(a) * 0.38, topY + 0.15, Math.sin(a) * 0.38, 0.95)); }
  }
  if (withCandles) g.add(candles(5, 0.3, topY + 0.06, rand));
  // little brand tag on the plate
  const tag = labelPlane(makeLabelTexture({ title: name, sub: '500g', bg: '#fff4e0', accent: '#c9a227', w: 384, hgt: 160 }), 0.62, 0.26);
  tag.position.set(0, 0.16, 1.28); tag.rotation.x = -0.35;
  g.add(tag);
  return g;
}

// ── Small bakery ─────────────────────────────────────────────────────────────
function makeCupcake(seed = 'cupcake') {
  const g = new THREE.Group();
  const wrapTex = stripedTexture('#f6a6c1', '#fff1f6');
  const wrap = mesh(new THREE.CylinderGeometry(0.6, 0.44, 0.62, 28, 1, true),
    new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.65, side: THREE.DoubleSide }), 0, 0.31, 0);
  const base = mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.05, 28), mat('#f6a6c1', { rough: 0.6 }), 0, 0.03, 0);
  g.add(wrap, base);
  const layers = [[0.58, 0.62], [0.44, 0.86], [0.3, 1.06], [0.17, 1.22]];
  layers.forEach(([r, yy], i) => {
    const s = mesh(new THREE.SphereGeometry(r, 28, 20), mat(i % 2 ? '#ffd3e4' : '#ffbfd9', { rough: 0.42 }), (i % 2 ? 0.05 : -0.04), yy, 0);
    s.scale.y = 0.62;
    g.add(s);
  });
  g.add(cherry(0.02, 1.42, 0, 1.1));
  return g;
}

function makeMuffin() {
  const g = new THREE.Group();
  const tex = stripedTexture('#c98f5a', '#a9743f');
  const wrap = mesh(new THREE.CylinderGeometry(0.62, 0.46, 0.6, 28, 1, true),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }), 0, 0.3, 0);
  g.add(wrap, mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 28), mat('#a9743f', { rough: 0.8 }), 0, 0.03, 0));
  const dome = mesh(new THREE.SphereGeometry(0.62, 28, 20), mat('#b57a3e', { rough: 0.85 }), 0, 0.62, 0);
  dome.scale.y = 0.68;
  g.add(dome);
  const rand = rng('muffin');
  for (let i = 0; i < 11; i++) {
    const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * 0.45;
    const b = mesh(new THREE.SphereGeometry(0.085, 14, 12), mat('#3c3f6e', { rough: 0.3 }), Math.cos(a) * rr, 0.62 + 0.42 * Math.sqrt(Math.max(0, 1 - (rr / 0.62) ** 2)) - 0.05, Math.sin(a) * rr);
    g.add(b);
  }
  return g;
}

function makeDonut() {
  const g = new THREE.Group();
  const dough = mesh(new THREE.TorusGeometry(0.6, 0.27, 22, 44), mat('#e0aa63', { rough: 0.75 }), 0, 0.28, 0);
  dough.rotation.x = Math.PI / 2;
  const frost = mesh(new THREE.TorusGeometry(0.6, 0.275, 22, 44), mat('#ff7fa5', { rough: 0.3 }), 0, 0.36, 0);
  frost.rotation.x = Math.PI / 2; frost.scale.set(1.03, 1.03, 0.55);
  g.add(dough, frost);
  const rand = rng('donut');
  const cols = ['#fff', '#ffd23d', '#3ec6e0', '#7bc96f', '#ff8a3d'];
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const s = mesh(new THREE.CapsuleGeometry(0.02, 0.06, 3, 8), mat(cols[i % cols.length], { rough: 0.4 }), Math.cos(a) * 0.6, 0.58, Math.sin(a) * 0.6);
    s.rotation.set(Math.PI / 2, 0, rand() * Math.PI); s.castShadow = false;
    g.add(s);
  }
  return g;
}

function makeCroissant() {
  const g = new THREE.Group();
  const rand = rng('croissant');
  const N = 9;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const a = -2.1 + t * 4.2;
    const R = 0.62;
    const x = Math.sin(a) * R, z = (1 - Math.cos(a)) * R * 0.62 - 0.38;
    const size = 0.13 + Math.sin(t * Math.PI) * 0.24;
    const seg = mesh(new THREE.SphereGeometry(size, 22, 16), mat(i % 2 ? '#d99a44' : '#e5ab52', { rough: 0.6 }), x, size * 0.82, z);
    seg.scale.set(1.25, 0.78, 1);
    seg.rotation.y = -a + (rand() - 0.5) * 0.15;
    g.add(seg);
  }
  // glossy egg-wash ridges
  for (let i = 1; i < N - 1; i += 2) {
    const t = i / (N - 1); const a = -2.1 + t * 4.2;
    const x = Math.sin(a) * 0.62, z = (1 - Math.cos(a)) * 0.62 * 0.62 - 0.38;
    const size = 0.13 + Math.sin(t * Math.PI) * 0.24;
    const ridge = mesh(new THREE.TorusGeometry(size * 0.92, 0.03, 8, 20), mat('#b97c2c', { rough: 0.45 }), x, size * 0.82, z);
    ridge.rotation.y = -a + Math.PI / 2; ridge.scale.set(1, 0.8, 1);
    g.add(ridge);
  }
  return g;
}

function flattenedSphere(r, sx, sy, sz, material) {
  const geo = new THREE.SphereGeometry(r, 32, 22);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < -r * 0.42) pos.setY(i, -r * 0.42);
  }
  geo.computeVertexNormals();
  const m = mesh(geo, material);
  m.scale.set(sx, sy, sz);
  return m;
}

function makeBread() {
  const g = new THREE.Group();
  g.add(plate(1.35, '#d9b98a'));
  const loaf = flattenedSphere(1, 1.18, 0.78, 0.82, mat('#c98d4b', { rough: 0.8 }));
  loaf.position.y = 0.42;
  g.add(loaf);
  const rand = rng('bread');
  for (let i = -1; i <= 1; i++) {
    const score = mesh(new THREE.SphereGeometry(0.16, 14, 10), mat('#f3e0bd', { rough: 0.9 }), i * 0.42, 1.12, 0);
    score.scale.set(1.5, 0.25, 0.55); score.rotation.y = 0.5; score.rotation.z = i * 0.08;
    score.castShadow = false;
    g.add(score);
  }
  void rand;
  return g;
}

function makeGarlicBread() {
  const g = new THREE.Group();
  const board = mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.09, 40), mat('#b57a3e', { rough: 0.7 }), 0, 0.05, 0);
  board.scale.set(1.25, 1, 0.8);
  g.add(board);
  const rand = rng('garlic');
  for (let i = 0; i < 3; i++) {
    const slice = new THREE.Group();
    const loaf = flattenedSphere(0.62, 1.15, 0.55, 0.8, mat('#ddb06a', { rough: 0.8 }));
    slice.add(loaf);
    const cheeseTop = flattenedSphere(0.55, 1.05, 0.4, 0.72, mat('#f7d774', { rough: 0.45 }));
    cheeseTop.position.y = 0.1;
    slice.add(cheeseTop);
    slice.position.set(-0.75 + i * 0.75, 0.36, (i - 1) * 0.09);
    slice.rotation.y = -0.35 + i * 0.3;
    g.add(slice);
  }
  const pat = mesh(new THREE.BoxGeometry(0.34, 0.13, 0.34), mat('#ffe98a', { rough: 0.35 }), 0.05, 0.82, 0);
  pat.rotation.y = 0.5;
  g.add(pat);
  for (let i = 0; i < 22; i++) {
    const herb = mesh(new THREE.BoxGeometry(0.05, 0.02, 0.03), mat('#3d8b37', { rough: 0.8 }), -0.8 + rand() * 1.6, 0.68 + rand() * 0.12, (rand() - 0.5) * 0.6);
    herb.rotation.y = rand() * 3; herb.castShadow = false;
    g.add(herb);
  }
  return g;
}

function makeCookies() {
  const g = new THREE.Group();
  g.add(plate(1.15));
  const rand = rng('cookies');
  for (let i = 0; i < 3; i++) {
    const c = mesh(new THREE.CylinderGeometry(0.68, 0.7, 0.17, 36), mat(i === 1 ? '#d29a55' : '#c98d4b', { rough: 0.85 }), (rand() - 0.5) * 0.12, 0.19 + i * 0.17, (rand() - 0.5) * 0.12);
    c.rotation.y = rand() * 3;
    g.add(c);
  }
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * 0.52;
    const chip = mesh(new THREE.SphereGeometry(0.055, 10, 8), mat('#3a1d0e', { rough: 0.35 }), Math.cos(a) * rr, 0.62, Math.sin(a) * rr);
    chip.scale.y = 0.6;
    g.add(chip);
  }
  return g;
}

function makeBrownie() {
  const g = new THREE.Group();
  g.add(plate(1.05, '#f3e7d3'));
  const rand = rng('brownie');
  const body = mesh(new THREE.BoxGeometry(1.3, 0.5, 0.95, 4, 2, 2), mat('#3d2113', { rough: 0.42 }), 0, 0.38, 0);
  g.add(body);
  const top = mesh(new THREE.BoxGeometry(1.24, 0.1, 0.89), mat('#4c2a18', { rough: 0.28 }), 0, 0.66, 0);
  g.add(top);
  for (let i = 0; i < 7; i++) {
    const nut = mesh(new THREE.SphereGeometry(0.07, 10, 8), mat('#d9b98a', { rough: 0.7 }), -0.5 + rand() * 1.0, 0.74, -0.32 + rand() * 0.64);
    nut.scale.y = 0.55;
    g.add(nut);
  }
  const bite = mesh(new THREE.SphereGeometry(0.16, 12, 10), mat('#f7efe2', { rough: 0.4 }), 0.66, 0.68, 0.4);
  bite.castShadow = false;
  void bite; // (kept subtle — plate colour notch reads as a serving cut)
  return g;
}

function makePizza() {
  const g = new THREE.Group();
  const board = mesh(new THREE.CylinderGeometry(1.28, 1.28, 0.09, 44), mat('#b57a3e', { rough: 0.65 }), 0, 0.05, 0);
  const handle = mesh(new THREE.BoxGeometry(0.55, 0.08, 0.3), mat('#a56f36', { rough: 0.65 }), 1.45, 0.05, 0);
  g.add(board, handle);
  g.add(mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.15, 44), mat('#e5b96f', { rough: 0.8 }), 0, 0.17, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.06, 44), mat('#c0392b', { rough: 0.55 }), 0, 0.26, 0));
  const cheese = mesh(new THREE.CylinderGeometry(0.9, 0.92, 0.06, 44), mat('#f6c453', { rough: 0.4 }), 0, 0.32, 0);
  g.add(cheese);
  const rand = rng('pizza');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rand() * 0.4, rr = 0.45 + rand() * 0.3;
    g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20), mat('#a93226', { rough: 0.5 }), Math.cos(a) * rr, 0.38, Math.sin(a) * rr));
  }
  for (let i = 0; i < 6; i++) {
    const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * 0.75;
    const leaf = mesh(new THREE.SphereGeometry(0.13, 12, 8), mat('#3d8b37', { rough: 0.6 }), Math.cos(a) * rr, 0.37, Math.sin(a) * rr);
    leaf.scale.set(1, 0.18, 0.6); leaf.rotation.y = rand() * 3;
    g.add(leaf);
    const bubble = mesh(new THREE.SphereGeometry(0.05 + rand() * 0.04, 10, 8), mat('#f9d976', { rough: 0.35 }), Math.cos(a + 1) * rr * 0.7, 0.37, Math.sin(a + 1) * rr * 0.7);
    bubble.scale.y = 0.5;
    g.add(bubble);
  }
  return g;
}

function makeSandwich() {
  const g = new THREE.Group();
  g.add(plate(1.2, '#eef3f7'));
  const layers = [
    ['#f3e0bd', 0.16], ['#7bc96f', 0.07], ['#f6c453', 0.06], ['#e07856', 0.1], ['#f3e0bd', 0.16],
  ];
  let y = 0.12;
  layers.forEach(([col, hh], i) => {
    const slice = mesh(new THREE.BoxGeometry(1.15, hh, 1.15), mat(col, { rough: i === 0 || i === 4 ? 0.85 : 0.55 }), 0, y + hh / 2, 0);
    slice.rotation.y = Math.PI / 4 + (i % 2 ? 0.08 : 0);
    if (i === 1) slice.scale.set(1.12, 1, 1.12);
    g.add(slice);
    y += hh;
  });
  // tomato slice peeking + olive skewer
  const tomato = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 24), mat('#e0392b', { rough: 0.4 }), 0.45, 0.42, 0.3);
  g.add(tomato);
  const skewer = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), mat('#d9b98a', { rough: 0.7 }), 0, y + 0.3, 0);
  skewer.rotation.z = 0.12;
  const olive = mesh(new THREE.SphereGeometry(0.11, 16, 12), mat('#5b7d2a', { rough: 0.3 }), 0.04, y + 0.52, 0);
  const pimento = mesh(new THREE.SphereGeometry(0.05, 10, 8), mat('#e0392b', { rough: 0.4 }), 0.04, y + 0.6, 0.05);
  g.add(skewer, olive, pimento);
  return g;
}

// ── Bottles / cans / cartons ─────────────────────────────────────────────────
function makeBottle({ liquid = '#f39c2c', liquidOpacity = 0.92, cap = '#c0392b', labelTitle = 'COLA', labelSub = '750ml', labelBg = '#fff8ee', labelAccent = '#e8752a', fg = '#3a2415', tall = 1.15, r = 0.42 }) {
  const g = new THREE.Group();
  const bodyH = tall;
  const glass = mesh(new THREE.CylinderGeometry(r, r, bodyH, 36), mat(liquid, { rough: 0.15, opacity: liquidOpacity }), 0, bodyH / 2, 0);
  const inner = mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, bodyH * 0.94, 28), mat(liquid, { rough: 0.3 }), 0, bodyH * 0.48, 0);
  const shoulder = mesh(new THREE.CylinderGeometry(r * 0.38, r, 0.42, 36), mat(liquid, { rough: 0.15, opacity: liquidOpacity }), 0, bodyH + 0.21, 0);
  const neck = mesh(new THREE.CylinderGeometry(r * 0.38, r * 0.38, 0.34, 24), mat(liquid, { rough: 0.15, opacity: liquidOpacity }), 0, bodyH + 0.42 + 0.17, 0);
  const capM = mesh(new THREE.CylinderGeometry(r * 0.46, r * 0.46, 0.2, 24), mat(cap, { rough: 0.38, metal: 0.25 }), 0, bodyH + 0.42 + 0.34 + 0.08, 0);
  const capTop = mesh(new THREE.CylinderGeometry(r * 0.46, r * 0.46, 0.035, 24), mat(cap, { rough: 0.3, metal: 0.3 }), 0, bodyH + 0.42 + 0.34 + 0.19, 0);
  g.add(inner, glass, shoulder, neck, capM, capTop);
  const labelTex = makeLabelTexture({ title: labelTitle, sub: labelSub, bg: labelBg, accent: labelAccent, fg });
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(r + 0.012, r + 0.012, bodyH * 0.52, 36, 1, true, -1.25, 2.5),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.5, side: THREE.DoubleSide })
  );
  label.position.y = bodyH * 0.48;
  label.castShadow = false;
  g.add(label);
  // neck band
  const band = mesh(new THREE.CylinderGeometry(r * 0.4, r * 0.4, 0.14, 24), mat(labelAccent, { rough: 0.45 }), 0, bodyH + 0.5, 0);
  g.add(band);
  return g;
}

function makeCan({ color = '#2e9be6', title = 'LEMON FIZZ', sub = '300ml' }) {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.18, 40), mat(color, { rough: 0.32, metal: 0.55 }), 0, 0.64, 0);
  const topRim = mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.12, 40), mat('#d7dde2', { rough: 0.25, metal: 0.85 }), 0, 1.29, 0);
  const top = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 40), mat('#c3ccd3', { rough: 0.22, metal: 0.9 }), 0, 1.37, 0);
  const bottom = mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.1, 40), mat('#d7dde2', { rough: 0.25, metal: 0.85 }), 0, 0.05, 0);
  const tab = mesh(new THREE.BoxGeometry(0.16, 0.03, 0.24), mat('#aeb8c0', { rough: 0.3, metal: 0.85 }), 0, 1.41, 0.02);
  g.add(body, topRim, top, bottom, tab);
  const labelTex = makeLabelTexture({ title, sub, bg: '#ffffff', accent: color, fg: '#1c3d55' });
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.455, 0.455, 0.62, 40, 1, true, -1.35, 2.7),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.4, metal: 0.15, side: THREE.DoubleSide })
  );
  label.position.y = 0.66; label.castShadow = false;
  g.add(label);
  const stripe = mesh(new THREE.TorusGeometry(0.452, 0.028, 10, 44), mat('#ffffff', { rough: 0.35, metal: 0.3 }), 0, 1.08, 0);
  stripe.rotation.x = Math.PI / 2;
  g.add(stripe);
  return g;
}

function makeMilkCarton() {
  const g = new THREE.Group();
  const body = mesh(new THREE.BoxGeometry(0.98, 1.2, 0.98), mat('#fdfdfd', { rough: 0.5 }), 0, 0.6, 0);
  const band = mesh(new THREE.BoxGeometry(1.0, 0.42, 1.0), mat('#2e7fc2', { rough: 0.5 }), 0, 0.24, 0);
  const roof = mesh(new THREE.ConeGeometry(0.7, 0.52, 4), mat('#e8f3fb', { rough: 0.5 }), 0, 1.46, 0);
  roof.rotation.y = Math.PI / 4;
  const fin = mesh(new THREE.BoxGeometry(0.5, 0.16, 0.1), mat('#2e7fc2', { rough: 0.5 }), 0, 1.72, 0);
  g.add(body, band, roof, fin);
  const tex = makeLabelTexture({ title: 'FULL CREAM MILK', sub: '1 Litre', bg: '#ffffff', accent: '#2e7fc2', fg: '#173f5f' });
  const label = labelPlane(tex, 0.82, 0.52);
  label.position.set(0, 0.78, 0.5);
  g.add(label);
  // cow spots
  const rand = rng('cow');
  [[-0.3, 0.5], [0.28, 0.38], [0.1, 0.62]].forEach(([x, y]) => {
    const spot = mesh(new THREE.SphereGeometry(0.09 + rand() * 0.05, 12, 10), mat('#22303c', { rough: 0.6 }), x, y, 0.49);
    spot.scale.set(1, 0.8, 0.25); spot.castShadow = false;
    g.add(spot);
  });
  return g;
}

function makeJuice() {
  const g = new THREE.Group();
  g.add(makeBottle({ liquid: '#f58a1f', liquidOpacity: 0.96, cap: '#3d8b37', labelTitle: 'MANGO JUICE', labelSub: 'Alphonso · 1L', labelAccent: '#e8752a', tall: 1.05, r: 0.46 }));
  // a mango buddy
  const mango = mesh(new THREE.SphereGeometry(0.3, 22, 18), mat('#ffb020', { rough: 0.45 }), 0.72, 0.26, 0.25);
  mango.scale.set(1.15, 0.9, 0.9); mango.rotation.z = -0.4;
  const mango2 = mesh(new THREE.SphereGeometry(0.24, 20, 16), mat('#ff9a2e', { rough: 0.45 }), 0.78, 0.2, -0.28);
  mango2.scale.set(1.1, 0.9, 0.9);
  const leaf = mesh(new THREE.SphereGeometry(0.12, 10, 8), mat('#3d8b37', { rough: 0.6 }), 0.8, 0.55, 0.28);
  leaf.scale.set(1.4, 0.25, 0.6); leaf.rotation.z = -0.5;
  g.add(mango, mango2, leaf);
  return g;
}

// ── Dairy packs ──────────────────────────────────────────────────────────────
function makeButter() {
  const g = new THREE.Group();
  const wrap = mesh(new THREE.BoxGeometry(1.35, 0.52, 0.82), mat('#d9a527', { rough: 0.38, metal: 0.35 }), 0, 0.27, 0);
  const wrapTop = mesh(new THREE.BoxGeometry(1.28, 0.1, 0.75), mat('#eec25a', { rough: 0.35, metal: 0.4 }), 0, 0.56, 0);
  const foldL = mesh(new THREE.BoxGeometry(0.1, 0.44, 0.72), mat('#c3921f', { rough: 0.45, metal: 0.3 }), -0.7, 0.27, 0);
  const foldR = foldL.clone(); foldR.position.x = 0.7;
  g.add(wrap, wrapTop, foldL, foldR);
  const tex = makeLabelTexture({ title: 'SALTED BUTTER', sub: '500g', bg: '#fff8ee', accent: '#b97c2c' });
  const label = labelPlane(tex, 1.0, 0.38);
  label.position.set(0, 0.29, 0.42);
  g.add(label);
  const pat = mesh(new THREE.BoxGeometry(0.4, 0.18, 0.3), mat('#ffe98a', { rough: 0.35 }), 0.55, 0.72, 0.1);
  pat.rotation.set(0, 0.6, 0.35);
  g.add(pat);
  return g;
}

function makeCheese() {
  const g = new THREE.Group();
  const wedge = mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.58, 36, 1, false, 0, 1.25), mat('#f9cf4a', { rough: 0.5 }), 0, 0.3, 0);
  wedge.rotation.y = -0.6;
  g.add(wedge);
  const rind = mesh(new THREE.TorusGeometry(0.95, 0.045, 10, 40, 1.25), mat('#e09f26', { rough: 0.55 }), 0, 0.59, 0);
  rind.rotation.x = Math.PI / 2; rind.rotation.z = Math.PI / 2 - 0.6;
  const rindB = rind.clone(); rindB.position.y = 0.02;
  g.add(rind, rindB);
  const rand = rng('cheese');
  for (let i = 0; i < 7; i++) {
    const a = 0.2 + rand() * 0.85, rr = 0.35 + rand() * 0.45;
    const hole = mesh(new THREE.SphereGeometry(0.07 + rand() * 0.05, 12, 10), mat('#e5b93a', { rough: 0.6 }), Math.sin(a) * rr, 0.6, Math.cos(a) * rr);
    hole.scale.y = 0.35; hole.castShadow = false;
    g.add(hole);
  }
  // wrapper band across the arc
  const band = mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.62, 36, 1, true, 0.55, 0.35), mat('#fff3d6', { rough: 0.45, side: THREE.DoubleSide }), 0, 0.3, 0);
  band.rotation.y = -0.6; band.castShadow = false;
  g.add(band);
  return g;
}

// ── Grocery sacks & packets ──────────────────────────────────────────────────
function makeSack({ color = '#f3ead8', trim = '#2e7fc2', title = 'FLOUR', sub = '5 kg', seed = 'sack' }) {
  const g = new THREE.Group();
  const rand = rng(seed);
  const geo = new THREE.BoxGeometry(1.05, 1.3, 0.62, 4, 5, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const bulge = 1 + (0.65 - Math.abs(y)) * 0.1;
    pos.setX(i, pos.getX(i) * bulge + (rand() - 0.5) * 0.012);
    pos.setZ(i, pos.getZ(i) * bulge);
  }
  geo.computeVertexNormals();
  const body = mesh(geo, mat(color, { rough: 0.85 }), 0, 0.68, 0);
  const base = mesh(new THREE.BoxGeometry(1.16, 0.16, 0.7), mat(trim, { rough: 0.7 }), 0, 0.08, 0);
  const fold = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.98, 18), mat(color, { rough: 0.85 }), 0, 1.36, 0);
  fold.rotation.z = Math.PI / 2; fold.scale.set(1, 1, 0.55);
  const stitch = mesh(new THREE.BoxGeometry(0.94, 0.06, 0.2), mat(trim, { rough: 0.7 }), 0, 1.24, 0);
  g.add(body, base, fold, stitch);
  const tex = makeLabelTexture({ title, sub, bg: '#fffdf6', accent: trim, w: 440, hgt: 380 });
  const label = labelPlane(tex, 0.8, 0.68);
  label.position.set(0, 0.72, 0.36);
  label.rotation.x = -0.04;
  g.add(label);
  return g;
}

function makeChipsPacket() {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(1.05, 1.32, 0.44, 6, 7, 3);
  const pos = geo.attributes.position; const rand = rng('chips');
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    pos.setZ(i, z + (rand() - 0.5) * 0.05);
    pos.setX(i, pos.getX(i) * (1 + (rand() - 0.5) * 0.02));
  }
  geo.computeVertexNormals();
  const body = mesh(geo, mat('#e0392b', { rough: 0.32, metal: 0.12 }), 0, 0.72, 0);
  const sealT = mesh(new THREE.BoxGeometry(1.07, 0.17, 0.46), mat('#c22a20', { rough: 0.4, metal: 0.2 }), 0, 1.42, 0);
  sealT.rotation.x = 0.06;
  const sealB = mesh(new THREE.BoxGeometry(1.07, 0.17, 0.46), mat('#c22a20', { rough: 0.4, metal: 0.2 }), 0, 0.03, 0);
  sealB.rotation.x = -0.05;
  g.add(body, sealT, sealB);
  const tex = makeLabelTexture({ title: 'POTATO CHIPS', sub: 'Classic Salted', bg: '#ffe9a8', accent: '#c0392b', fg: '#7a1f16', circle: true, w: 400, hgt: 400 });
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.03, 36),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }));
  badge.rotation.x = Math.PI / 2; badge.position.set(0, 0.78, 0.26);
  badge.castShadow = false;
  g.add(badge);
  const chip = mesh(new THREE.TorusGeometry(0.2, 0.075, 12, 24), mat('#f2c14e', { rough: 0.6 }), 0, 0.78, 0.3);
  chip.scale.set(1, 0.75, 0.5);
  g.add(chip);
  return g;
}

function makeChocolateBar() {
  const g = new THREE.Group();
  const wrapper = mesh(new THREE.BoxGeometry(1.55, 0.16, 0.98), mat('#c9a227', { rough: 0.35, metal: 0.55 }), -0.06, 0.08, 0);
  wrapper.rotation.y = -0.18;
  g.add(wrapper);
  const bar = mesh(new THREE.BoxGeometry(1.4, 0.22, 0.86), mat('#3d2113', { rough: 0.35 }), 0, 0.26, 0);
  bar.rotation.y = -0.18;
  g.add(bar);
  const inner = new THREE.Group();
  for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 4; cI++) {
    const seg = mesh(new THREE.BoxGeometry(0.29, 0.11, 0.22), mat('#4a2a18', { rough: 0.3 }), -0.5 + cI * 0.33, 0.42, -0.27 + rI * 0.27);
    inner.add(seg);
  }
  inner.rotation.y = -0.18;
  inner.position.y = 0; // segments sit on bar top (bar top ≈0.37, seg centre 0.42)
  g.add(inner);
  const broken = mesh(new THREE.BoxGeometry(0.3, 0.12, 0.24), mat('#4a2a18', { rough: 0.3 }), 0.85, 0.12, 0.55);
  broken.rotation.set(0.2, 0.7, 0.15);
  g.add(broken);
  const tex = makeLabelTexture({ title: 'DARK 70%', sub: '150g', bg: '#fff8ee', accent: '#8a5a2b', w: 384, hgt: 180 });
  const label = labelPlane(tex, 0.7, 0.33);
  label.position.set(-0.05, 0.18, 0.51); label.rotation.x = -0.12; label.rotation.y = -0.18;
  g.add(label);
  return g;
}

// ── Public factory ───────────────────────────────────────────────────────────
export function createProductModel(key, opts = {}) {
  switch (key) {
    case 'cake-choco': return makeCake({ sponge: '#4a2a18', cream: '#5a3420', decoTop: '#4a2a18', deco: 'cherries', candles: opts.candles, name: 'TRUFFLE', seed: 'choco' });
    case 'cake-vanilla': return makeCake({ sponge: '#f7e3b0', cream: '#fff6e0', decoTop: '#fff6e0', deco: 'sprinkles', candles: opts.candles, name: 'VANILLA', seed: 'vanilla' });
    case 'cake-strawberry': return makeCake({ sponge: '#fbe3d8', cream: '#ffd9e4', decoTop: '#ffc9da', deco: 'strawberry', candles: opts.candles, name: 'STRAWBERRY', seed: 'straw' });
    case 'cake-forest': return makeCake({ sponge: '#3d2113', cream: '#fdfdfd', decoTop: '#fdfdfd', deco: 'forest', candles: opts.candles, name: 'BLACK FOREST', seed: 'forest' });
    case 'cupcake': return makeCupcake();
    case 'muffin': return makeMuffin();
    case 'donut': return makeDonut();
    case 'croissant': return makeCroissant();
    case 'bread': return makeBread();
    case 'garlic-bread': return makeGarlicBread();
    case 'cookies': return makeCookies();
    case 'brownie': return makeBrownie();
    case 'pizza': return makePizza();
    case 'sandwich': return makeSandwich();
    case 'oil-sunflower': return makeBottle({ liquid: '#e8b73a', liquidOpacity: 0.88, cap: '#e8752a', labelTitle: 'SUNFLOWER OIL', labelSub: '1 Litre', labelAccent: '#e8a34c', tall: 1.2 });
    case 'oil-mustard': return makeBottle({ liquid: '#c47f1a', liquidOpacity: 0.9, cap: '#7a4a12', labelTitle: 'MUSTARD OIL', labelSub: 'Cold Pressed · 1L', labelAccent: '#b97c2c', tall: 1.2 });
    case 'soda-bottle': return makeBottle({ liquid: '#3a1c10', liquidOpacity: 0.94, cap: '#e0392b', labelTitle: 'CLASSIC COLA', labelSub: '750ml', labelAccent: '#e0392b', tall: 1.18 });
    case 'soda-can': return makeCan({ color: '#2e9be6', title: 'LEMON FIZZ', sub: '300ml' });
    case 'juice': return makeJuice();
    case 'milk': return makeMilkCarton();
    case 'butter': return makeButter();
    case 'cheese': return makeCheese();
    case 'flour': return makeSack({ color: '#f3ead8', trim: '#2e7fc2', title: 'REFINED FLOUR', sub: '5 kg', seed: 'flour' });
    case 'sugar': return makeSack({ color: '#fdfdfd', trim: '#e0392b', title: 'PURE SUGAR', sub: '1 kg', seed: 'sugar' });
    case 'rice': return makeSack({ color: '#e9e2c8', trim: '#3d8b37', title: 'BASMATI RICE', sub: 'Aged · 5 kg', seed: 'rice' });
    case 'chips': return makeChipsPacket();
    case 'chocolate-bar': return makeChocolateBar();
    default: return makeCake({ sponge: '#4a2a18', cream: '#5a3420', decoTop: '#4a2a18', deco: 'cherries', name: 'CAKE', seed: 'def' });
  }
}

/** Centre + ground a model and scale its longest axis to `size`. Returns wrapper. */
export function fitModel(obj, size = 2.1) {
  const wrap = new THREE.Group();
  wrap.add(obj);
  const box = new THREE.Box3().setFromObject(wrap);
  const dim = new THREE.Vector3(); box.getSize(dim);
  const maxDim = Math.max(dim.x, dim.y, dim.z) || 1;
  const s = size / maxDim;
  obj.scale.multiplyScalar(s);
  const box2 = new THREE.Box3().setFromObject(wrap);
  const centre = new THREE.Vector3(); box2.getCenter(centre);
  obj.position.x -= centre.x; obj.position.z -= centre.z; obj.position.y -= box2.min.y;
  wrap.userData.height = (box2.max.y - box2.min.y);
  wrap.userData.centreY = wrap.userData.height / 2;
  return wrap;
}

export function disposeObject(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    }
  });
}

export const MODEL_KEYS = [
  'cake-choco', 'cake-vanilla', 'cake-strawberry', 'cake-forest', 'cupcake', 'muffin', 'donut',
  'croissant', 'bread', 'garlic-bread', 'cookies', 'brownie', 'pizza', 'sandwich',
  'oil-sunflower', 'oil-mustard', 'soda-bottle', 'soda-can', 'juice', 'milk', 'butter', 'cheese',
  'flour', 'sugar', 'rice', 'chips', 'chocolate-bar',
];
