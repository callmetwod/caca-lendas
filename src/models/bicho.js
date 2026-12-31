// Bicho corrompido: um cachorro-do-mato que o Saci estragou. Modelo rascunho.
import * as THREE from 'three';
import { add, box, cone, joint, limb, mat } from '../core/toolkit.js';
import { scene } from '../core/scene.js';

function makeBicho() {
  const root = new THREE.Group();
  const couro = 0x2b2422,
    carne = 0x5a1a16,
    osso = 0xb9ad93;
  const corpo = joint(root, 0, 0.46, 0);
  add(corpo, box(0.34, 0.3, 0.72, 0.05), couro);
  add(corpo, box(0.36, 0.16, 0.26, 0.03), carne, 0, -0.04, -0.05);
  for (let i = 0; i < 4; i++) add(corpo, cone(0.035, 0.18 - i * 0.02, 4), osso, 0, 0.2, 0.2 - i * 0.16, -0.4);
  const cabeca = joint(corpo, 0, 0.1, 0.42);
  add(cabeca, box(0.24, 0.2, 0.24, 0.03), couro);
  add(cabeca, box(0.14, 0.08, 0.2, 0.02), couro, 0, -0.03, 0.2);
  const queixo = joint(cabeca, 0, -0.09, 0.1);
  add(queixo, box(0.12, 0.04, 0.2, 0.01), carne, 0, 0, 0.08);
  for (const d of [-0.07, 0.07]) {
    add(cabeca, box(0.045, 0.04, 0.03, 0.004), mat(0xff2a12, { emissive: 0xff2a12, emissiveIntensity: 2.5 }), d, 0.03, 0.13);
    add(cabeca, cone(0.045, 0.16, 4), couro, d * 1.4, 0.17, -0.04, -0.2);
  }
  const patas = [
    [-0.13, 0.26],
    [0.13, 0.26],
    [-0.13, -0.28],
    [0.13, -0.28],
  ].map(([x, z]) => {
    const p = joint(corpo, x, -0.08, z);
    add(p, limb(0.055, 0.035, 0.38, 0.008, 5), couro, 0, -0.19, 0);
    add(p, box(0.09, 0.04, 0.12, 0.01), 0x14100f, 0, -0.38, 0.03);
    return p;
  });
  scene.add(root);
  return { root, corpo, cabeca, queixo, patas };
}

export { makeBicho };
