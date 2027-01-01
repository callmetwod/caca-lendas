// Peças comuns dos cenários em voxel: chão em degraus, moldes que se repetem e luz.
import * as THREE from 'three';
import { peca } from '../../core/corpo-cubos.js';
import { rnd } from '../../core/toolkit.js';
import { tom } from '../../rules/voxel.js';

/* cubo do chão e cubo das peças: mais grossos que o dos personagens */
const CHAO = 0.125,
  CUBO = 0.07;

/* ruído simples e repetível para manchas no chão */
const ruido = (x, z) => Math.sin(x * 1.3 + Math.sin(z * 0.9) * 2) + Math.sin(z * 1.7 - x * 0.4) + Math.sin(x * 3.1 + z * 2.3) * 0.5;

/* chão: fn(x, z) diz a altura em cubos e a cor de cada casa. Só desenha o topo e os degraus */
function chao(grupo, fn, material = {}) {
  const u = CHAO,
    x0 = -88,
    x1 = 88,
    z0 = -128,
    z1 = 80,
    casas = new Map(),
    P = [],
    C = [],
    c = new THREE.Color();
  for (let i = x0; i < x1; i++)
    for (let k = z0; k < z1; k++) {
      const q = fn((i + 0.5) * u, (k + 0.5) * u);
      if (q) casas.set(`${i},${k}`, q);
    }
  const alt = (i, k) => casas.get(`${i},${k}`)?.[0] ?? -3;
  const face = (cor, claro, ...v) => {
    c.set(cor).multiplyScalar(claro);
    for (const n of [0, 1, 2, 0, 2, 3]) {
      P.push(...v[n]);
      C.push(c.r, c.g, c.b);
    }
  };
  for (const [id, [h, cor]] of casas) {
    const [i, k] = id.split(',').map(Number),
      x = i * u,
      z = k * u,
      y = h * u,
      viz = [alt(i - 1, k), alt(i + 1, k), alt(i, k - 1), alt(i, k + 1)],
      apertado = viz.filter((v) => v > h).length,
      t = tom(i, h, k, 0.28) * (1 - apertado * 0.14);
    face(cor, t, [x, y, z], [x, y, z + u], [x + u, y, z + u], [x + u, y, z]);
    const lados = [
      [
        [x, z],
        [x, z + u],
      ],
      [
        [x + u, z + u],
        [x + u, z],
      ],
      [
        [x + u, z],
        [x, z],
      ],
      [
        [x, z + u],
        [x + u, z + u],
      ],
    ];
    lados.forEach(([[ax, az], [bx, bz]], n) => {
      if (viz[n] >= h) return;
      const b = viz[n] * u;
      face(cor, t * 0.6, [ax, y, az], [ax, b, az], [bx, b, bz], [bx, y, bz]);
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, ...material }));
  m.receiveShadow = true;
  grupo.add(m);
  return m;
}

/* uma peça em cubos posta no mundo */
function obra(grupo, desenho, [x, y, z] = [0, 0, 0], giro = 0, material = {}, u = CUBO) {
  const m = peca(grupo, desenho, material, u);
  m.position.set(x, y, z);
  m.rotation.y = giro;
  return m;
}
/* molde: desenha uma vez e repete a mesma malha onde precisar */
function molde(desenho, material = {}, u = CUBO) {
  const base = peca(new THREE.Group(), desenho, material, u);
  return (grupo, [x, y, z], giro = rnd(0, 6.28), escala = 1) => {
    const m = base.clone();
    m.position.set(x, y, z);
    m.rotation.y = giro;
    m.scale.setScalar(escala);
    grupo.add(m);
    return m;
  };
}
/* material de coisa acesa */
const aceso = (cor, forca = 2) => ({ emissive: cor, emissiveIntensity: forca });
/* lugar sorteado num anel em volta da clareira */
function anel(r0, r1) {
  const a = rnd(0, 6.28),
    r = rnd(r0, r1);
  return [Math.cos(a) * r, 0, Math.sin(a) * r];
}
/* o que fica entre a câmera e o caçador tem que ser baixo */
const naFrente = (x, z) => z > 1.6 && Math.abs(x) < 3.4;

export { CHAO, CUBO, aceso, anel, chao, molde, naFrente, obra, ruido };
