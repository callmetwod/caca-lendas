// Cenário: chão, árvores mortas, cruzes, ossos e fogueira.
import * as THREE from 'three';
import { add, ball, box, cone, jitter, joint, limb, mat, rnd } from '../core/toolkit.js';
import { scene } from '../core/scene.js';

/* ---------- cenário ---------- */
const cenario = new THREE.Group();
cenario.userData.voxel = 'cenario';
scene.add(cenario);
function ground() {
  const g = new THREE.PlaneGeometry(40, 40, 110, 110);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position,
    col = [];
  const tones = [0x2a2a22, 0x322a20, 0x222820, 0x3a2b20, 0x1e2120].map((c) => new THREE.Color(c));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    const n = Math.sin(x * 1.3 + Math.sin(z * 0.9) * 2) + Math.sin(z * 1.7 - x * 0.4) + rnd(-0.8, 0.8);
    const c = tones[Math.max(0, Math.min(4, Math.floor((n + 2.4) / 1.1)))];
    col.push(c.r, c.g, c.b);
    p.setY(i, Math.hypot(x, z) > 3.4 ? rnd(-0.05, 0.09) : rnd(-0.012, 0.012));
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
  m.receiveShadow = true;
  m.userData.chao = true;
  cenario.add(m);
}
const trees = [];
function deadTree(x, z, h) {
  const t = new THREE.Group();
  t.position.set(x, 0, z);
  cenario.add(t);
  trees.push(t);
  const wood = 0x1c1714;
  (function branch(p, len, r, depth) {
    const g = new THREE.CylinderGeometry(r * 0.6, r, len, 5, 2);
    g.translate(0, len / 2, 0);
    add(p, jitter(g, r * 0.3), wood);
    if (depth <= 0) return;
    for (let i = 0; i < (depth > 2 ? 3 : 2); i++) {
      const j = joint(p, 0, len * rnd(0.55, 1), 0);
      j.rotation.set(rnd(-0.9, 0.9), rnd(0, 6), rnd(-0.9, 0.9));
      branch(j, len * rnd(0.55, 0.75), r * 0.55, depth - 1);
    }
  })(t, h, h * 0.11, 3);
}
function scenery() {
  ground();
  [
    [-4.6, -3.5, 2.2],
    [3.9, -4.6, 2.6],
    [-1.6, -6.5, 2.4],
    [6, -1.5, 1.8],
    [-6.5, 0.5, 2],
    [1.6, -8, 3],
    [-4, -8, 2.6],
    [7, -7, 2.8],
    [5, 4, 1.6],
    [-5.5, 4.5, 1.7],
  ].forEach((a) => deadTree(...a));
  [
    [-9, -4, 2.4],
    [9, -3, 2],
    [-8, 6, 2.2],
    [8, 7, 1.9],
    [0, -12, 3],
    [-11, -10, 2.6],
    [11, -11, 2.8],
    [-3, 8, 1.5],
    [3, 9, 1.7],
  ].forEach((a) => deadTree(...a));
  for (let i = 0; i < 900; i++) {
    /* mato seco */
    const a = rnd(0, 6.28),
      r = rnd(2.4, 11),
      h = rnd(0.08, 0.34);
    add(
      cenario,
      cone(0.025, h, 3),
      rnd() < 0.5 ? 0x4a4228 : 0x343826,
      Math.cos(a) * r,
      h / 2,
      Math.sin(a) * r,
      rnd(-0.3, 0.3),
      0,
      rnd(-0.3, 0.3),
    ).castShadow = false;
  }
  for (let i = 0; i < 46; i++) {
    const a = rnd(0, 6.28),
      r = rnd(2.6, 9);
    add(cenario, ball(rnd(0.05, 0.2), 0, 0.04), 0x35373a, Math.cos(a) * r, 0.04, Math.sin(a) * r, rnd(0, 3), rnd(0, 3));
  }
  [
    [-3.1, -2.2, 0.15],
    [2.7, -3, -0.2],
    [3.6, -2.2, 0.05],
  ].forEach(([x, z, t]) => {
    const c = joint(cenario, x, 0, z);
    c.rotation.z = t;
    add(c, box(0.11, 1.05, 0.09, 0.012), 0x3a2a1c, 0, 0.5);
    add(c, box(0.55, 0.1, 0.09, 0.012), 0x3a2a1c, 0, 0.78);
  });
  for (let i = 0; i < 14; i++) {
    const x = rnd(-3.6, 3.6),
      z = rnd(-3.6, -2.1);
    add(cenario, limb(0.025, 0.025, rnd(0.2, 0.4), 0.006, 5), 0xb9ad93, x, 0.04, z, 1.57, 0, rnd(0, 6));
  }
  [
    [-2.6, -2.6],
    [2.2, -3.4],
    [3.1, 1.4],
  ].forEach(([x, z]) => skull(scene, x, 0.1, z, rnd(0, 6)));
  /* fogueira morrendo */
  for (let i = 0; i < 7; i++)
    add(
      cenario,
      limb(0.05, 0.04, 0.5, 0.01, 5),
      0x140d09,
      -2.1 + Math.cos(i * 0.9) * 0.12,
      0.12,
      -1.2 + Math.sin(i * 0.9) * 0.12,
      1.4,
      i * 0.9,
      0,
    );
  for (let i = 0; i < 9; i++)
    add(
      cenario,
      ball(0.06, 0, 0.02),
      mat(0xff6a1a, { emissive: 0xff4a08, emissiveIntensity: 2 }),
      -2.1 + rnd(-0.18, 0.18),
      0.07,
      -1.2 + rnd(-0.18, 0.18),
    );
}
function skull(p, x, y, z, ry) {
  const s = joint(p, x, y, z);
  s.rotation.y = ry;
  add(s, ball(0.12, 0, 0.01), 0xc4b8a0, 0, 0.02, 0);
  add(s, box(0.12, 0.08, 0.09), 0xb5a88e, 0, -0.06, 0.05);
  for (const d of [-0.045, 0.045]) add(s, ball(0.028), 0x0a0807, d, 0.02, 0.1);
}

export { scenery, skull, trees };
