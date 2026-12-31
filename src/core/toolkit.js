// Ferramentas de modelagem: sorteio com semente, materiais e peças primitivas com juntas.
import * as THREE from 'three';

/* ---------- utilidades ---------- */
let seed = 7;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + (b - a) * (seed / 2147483647);
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mats = {};
function mat(color, opt = {}) {
  const k = color + JSON.stringify(opt);
  return (mats[k] ||= new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.92, ...opt }));
}
function jitter(geo, amt) {
  const p = geo.attributes.position,
    seen = {};
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((n) => n.toFixed(3)).join();
    const d = (seen[k] ||= [rnd(-amt, amt), rnd(-amt, amt), rnd(-amt, amt)]);
    p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
  }
  geo.computeVertexNormals();
  return geo;
}
function add(parent, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
const box = (w, h, d, j = 0) => jitter(new THREE.BoxGeometry(w, h, d, 1, 2, 1), j);
/* membro afunilado que desce a partir da junta */
const limb = (r1, r2, len, j = 0.012, seg = 6) => {
  const g = new THREE.CylinderGeometry(r1, r2, len, seg, 3);
  g.translate(0, -len / 2, 0);
  return jitter(g, j);
};
const ball = (r, d = 0, j = 0) => jitter(new THREE.IcosahedronGeometry(r, d), j);
const cone = (r, h, seg = 6, j = 0) => jitter(new THREE.ConeGeometry(r, h, seg, 2), j);
function joint(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  g.userData.base = g.position.clone();
  return g;
}

export { V, add, ball, box, cone, jitter, joint, limb, mat, rnd };
