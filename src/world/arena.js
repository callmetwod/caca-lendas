// A clareira de cada parada: a cerca de mato que fecha o lugar e o que há dentro, conforme o tipo.
import * as THREE from 'three';
import { add, ball, box, cone, joint, limb, mat, rnd } from '../core/toolkit.js';
import { scene } from '../core/scene.js';
import { LADOS } from '../rules/nivel.js';

const RAIO = 8.6;
const brilho = (cor, e) => mat(cor, { emissive: e, emissiveIntensity: 1 });
let grupo = null,
  barreiras = [];

function limparArena() {
  if (grupo) {
    scene.remove(grupo);
    grupo.traverse((o) => {
      o.geometry?.dispose();
      o.userData.liso?.dispose();
    });
  }
  grupo = null;
  barreiras = [];
}

/* mato e toco em volta: mais alto ao fundo, baixo na frente para não tapar a câmera */
function cercar(g, folha, portas) {
  for (let i = 0; i < 74; i++) {
    const a = (i / 74) * Math.PI * 2,
      r = RAIO + 0.55 + rnd(-0.15, 0.35),
      x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      alto = z < -2 ? 1.6 : z < 4 ? 1 : 0.55;
    /* onde há porta o mato abre para a trilha */
    if (portas.some((l) => Math.abs(Math.atan2(Math.sin(a - LADOS[l].ang), Math.cos(a - LADOS[l].ang))) < 0.22)) continue;
    add(g, cone(rnd(0.3, 0.5), alto * rnd(0.7, 1.2), 5), folha, x, alto * 0.4, z, rnd(-0.2, 0.2), rnd(0, 6), rnd(-0.2, 0.2));
    if (i % 3 === 0)
      add(g, limb(0.09, 0.05, alto * 1.3, 0.01, 5), 0x1c1714, x * 1.03, alto * 0.65, z * 1.03, rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3));
  }
}

/* a trilha de terra que sai pela porta e o espinheiro que a fecha enquanto há bicho */
function porta(lado, aberta) {
  const a = LADOS[lado].ang,
    g = joint(grupo, 0, 0, 0);
  g.rotation.y = a;
  for (let i = 0; i < 10; i++)
    add(g, limb(rnd(0.3, 0.6), rnd(0.35, 0.7), 0.012, 0.002, 7), 0x4e3a2c, rnd(-0.35, 0.35), 0.008 + i * 0.001, RAIO - 1.2 + i * 0.5);
  for (const x of [-1.15, 1.15]) {
    add(g, limb(0.12, 0.08, 1.3, 0.01, 6), 0x2a2018, x, 0.65, RAIO + 0.15, 0, 0, -x * 0.1);
    add(g, box(0.08, 0.14, 0.08, 0.02), brilho(0xffb050, 0xc06a18), x * 1.03, 1.36, RAIO + 0.15);
  }
  const espinho = joint(g, 0, aberta ? -1.3 : 0, RAIO + 0.1);
  for (let i = 0; i < 16; i++) {
    const x = -1 + (i / 15) * 2;
    add(
      espinho,
      limb(0.05, 0.015, rnd(0.7, 1.2), 0.005, 5),
      0x4a1e18,
      x,
      rnd(0.3, 0.55),
      rnd(-0.12, 0.12),
      rnd(-0.4, 0.4),
      0,
      rnd(-0.7, 0.7),
    );
  }
  espinho.userData.aberta = aberta;
  barreiras.push(espinho);
}
function abrirPortas() {
  for (const b of barreiras) b.userData.aberta = true;
}
/* o espinheiro afunda na terra em vez de sumir */
function passoArena(dt) {
  for (const b of barreiras) if (b.userData.aberta && b.position.y > -1.3) b.position.y -= dt * 1.6;
}

function bau(x, z) {
  const g = joint(grupo, x, 0, z);
  add(g, box(0.9, 0.42, 0.55, 0.02), 0x4a2a18, 0, 0.21, 0);
  const tampa = joint(g, 0, 0.42, -0.27);
  add(tampa, box(0.92, 0.18, 0.57, 0.05), 0x5a3420, 0, 0.09, 0.27);
  for (const d of [-0.3, 0.3]) add(tampa, box(0.07, 0.2, 0.59, 0.004), 0xb08a40, d, 0.09, 0.27);
  add(g, box(0.12, 0.14, 0.05, 0.004), brilho(0xffc060, 0xa06018), 0, 0.36, 0.29);
  return { abrir: () => (tampa.rotation.x = -1.9) };
}

/* a outra arma, esquecida num toco, com um aro para achar */
function armaNoToco(arma, x, z) {
  const g = joint(grupo, x, 0, z);
  add(g, limb(0.34, 0.42, 0.45, 0.02, 8), 0x3a2a1c, 0, 0.22, 0);
  let peca = null;
  const desenhar = (qual) => {
    if (peca) g.remove(peca);
    peca = joint(g, 0, 0.52, 0);
    if (qual === 'bacamarte') {
      add(peca, box(0.3, 0.09, 0.11, 0.008), 0x5a3418, -0.25, 0, 0);
      add(peca, limb(0.05, 0.05, 0.45, 0.004, 8), 0x6a6e72, 0.12, 0.02, 0, 0, 0, Math.PI / 2);
      add(peca, limb(0.09, 0.05, 0.12, 0.004, 8), 0xb08a40, 0.4, 0.02, 0, 0, 0, -Math.PI / 2);
    } else {
      add(peca, box(0.24, 0.07, 0.07, 0.008), 0x3e271a, -0.34, 0, 0);
      add(peca, box(0.66, 0.035, 0.18, 0.006), 0x9aa0a6, 0.1, 0, 0);
      add(peca, box(0.16, 0.036, 0.1, 0.006), 0x9aa0a6, 0.45, 0, 0.06, 0, -0.6, 0);
    }
  };
  desenhar(arma);
  add(g, new THREE.TorusGeometry(0.7, 0.025, 4, 22), brilho(0x80c8ff, 0x2a6aa0), 0, 0.04, 0, Math.PI / 2);
  return { trocar: desenhar };
}

function montarArena(tipo, portas = [], aberta = true) {
  limparArena();
  grupo = new THREE.Group();
  grupo.userData.voxel = 'cenario';
  scene.add(grupo);
  cercar(grupo, tipo === 'mata' ? 0x1f3022 : tipo === 'chefe' ? 0x2a1a18 : 0x242a20, portas);
  for (const l of portas) porta(l, aberta);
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

export { RAIO, abrirPortas, armaNoToco, bau, limparArena, mascate, montarArena, objetoPista, passoArena, pegadas };
