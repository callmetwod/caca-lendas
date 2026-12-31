// A clareira de cada parada: a cerca de mato que fecha o lugar e o que há dentro, conforme o tipo.
import * as THREE from 'three';
import { add, ball, box, cone, joint, limb, mat, rnd } from '../core/toolkit.js';
import { scene } from '../core/scene.js';

const RAIO = 8.6;
const brilho = (cor, e) => mat(cor, { emissive: e, emissiveIntensity: 1 });
let grupo = null;

function limparArena() {
  if (grupo) {
    scene.remove(grupo);
    grupo.traverse((o) => o.geometry?.dispose());
  }
  grupo = null;
}

/* mato e toco em volta: mais alto ao fundo, baixo na frente para não tapar a câmera */
function cercar(g, folha) {
  for (let i = 0; i < 74; i++) {
    const a = (i / 74) * Math.PI * 2,
      r = RAIO + 0.55 + rnd(-0.15, 0.35),
      x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      alto = z < -2 ? 1.6 : z < 4 ? 1 : 0.55;
    add(g, cone(rnd(0.3, 0.5), alto * rnd(0.7, 1.2), 5), folha, x, alto * 0.4, z, rnd(-0.2, 0.2), rnd(0, 6), rnd(-0.2, 0.2));
    if (i % 3 === 0)
      add(g, limb(0.09, 0.05, alto * 1.3, 0.01, 5), 0x1c1714, x * 1.03, alto * 0.65, z * 1.03, rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3));
  }
}

function montarArena(tipo) {
  limparArena();
  grupo = new THREE.Group();
  scene.add(grupo);
  cercar(grupo, tipo === 'mata' ? 0x1f3022 : tipo === 'chefe' ? 0x2a1a18 : 0x242a20);
  if (tipo === 'mata')
    for (let i = 0; i < 90; i++) {
      const a = rnd(0, 6.28),
        r = rnd(3, RAIO);
      add(grupo, cone(0.07, rnd(0.2, 0.55), 4), 0x2c4028, Math.sin(a) * r, 0.15, Math.cos(a) * r, rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3));
    }
  return grupo;
}

/* a pista no chão: cada uma tem seu objeto, com um aro para achar de longe */
function objetoPista(id, x, z) {
  const g = joint(grupo, x, 0, z);
  if (id === 'cachimbo') {
    add(g, limb(0.03, 0.03, 0.34, 0.004, 5), 0x3a2418, 0, 0.07, 0, 0, 0, 1.45);
    add(g, limb(0.08, 0.06, 0.13, 0.008, 6), 0x7a3a22, 0.18, 0.11, 0);
    add(g, box(0.05, 0.02, 0.05, 0.004), brilho(0xff7a20, 0xff5a10), 0.18, 0.19, 0);
  } else if (id === 'crina') {
    add(g, limb(0.035, 0.03, 0.8, 0.006, 5), 0x3a2a1c, 0, 0.4, 0);
    for (let i = 0; i < 6; i++) add(g, box(0.09, 0.09, 0.09, 0.02), 0xb59a6a, 0.08 + (i % 2) * 0.05, 0.74 - i * 0.09, 0, 0, 0.7, 0.7);
  } else {
    add(g, limb(0.13, 0.11, 0.24, 0.01, 7), 0x6a7076, -0.16, 0.12, 0, 0, 0, 1.3);
    for (const [px, pz, t] of [
      [0.1, 0, 0.17],
      [0.27, 0.09, 0.09],
      [0.22, -0.13, 0.07],
    ])
      add(g, limb(t, t, 0.012, 0.002, 9), 0x9a9684, px, 0.015, pz);
  }
  const aro = add(g, new THREE.TorusGeometry(0.55, 0.025, 4, 20), brilho(0xffc060, 0xa06018), 0, 0.04, 0, Math.PI / 2);
  return { g, aro };
}

/* pegadas de um pé só, de um ponto até o outro */
function pegadas(a, b) {
  const passos = Math.floor(Math.hypot(b.x - a.x, b.z - a.z) / 0.75),
    ang = Math.atan2(b.x - a.x, b.z - a.z);
  for (let i = 1; i < passos; i++) {
    const k = i / passos,
      curva = Math.sin(k * Math.PI) * 1.2 + Math.sin(k * 19) * 0.12,
      g = joint(grupo, a.x + (b.x - a.x) * k + Math.cos(ang) * curva, 0.03, a.z + (b.z - a.z) * k - Math.sin(ang) * curva);
    g.rotation.y = ang;
    const cor = brilho(0x7a1a12, 0x3a0a06);
    add(g, box(0.11, 0.015, 0.2, 0.004), cor);
    for (const d of [-0.04, 0, 0.04]) add(g, box(0.028, 0.015, 0.04, 0.002), cor, d, 0, 0.14);
  }
}

/* o mascate: velho de chapéu, trouxa nas costas, lampião e a mercadoria num pano */
function mascate(x, z) {
  const g = joint(grupo, x, 0, z);
  for (const d of [-0.11, 0.11]) add(g, limb(0.07, 0.06, 0.6, 0.01, 6), 0x2e2a26, d, 0.3, 0);
  add(g, limb(0.2, 0.28, 0.66, 0.03, 8), 0x4a3a2a, 0, 0.9, 0);
  add(g, ball(0.34, 0, 0.04), 0x6a5a3c, 0, 1.05, -0.3);
  add(g, ball(0.15, 0, 0.01), 0x8a6248, 0, 1.38, 0.02);
  add(g, ball(0.12, 0, 0.02), 0xc9c2b0, 0, 1.3, 0.1);
  add(g, limb(0.34, 0.34, 0.04, 0.005, 10), 0x7a6030, 0, 1.49, 0);
  add(g, limb(0.13, 0.16, 0.14, 0.01, 10), 0x7a6030, 0, 1.56, 0);
  add(g, box(0.9, 0.03, 0.55, 0.005), 0x5a1a16, 0, 0.02, 0.65);
  for (let i = 0; i < 4; i++) add(g, limb(0.05, 0.06, 0.18, 0.006, 6), 0x2f6a58, -0.3 + i * 0.2, 0.13, 0.65);
  add(g, box(0.14, 0.2, 0.14, 0.02), brilho(0xffb050, 0xff8a20), 0.5, 0.22, 0.35);
  return g;
}

export { RAIO, limparArena, mascate, montarArena, objetoPista, pegadas };
