// Queixada corrompida: cunha de músculo na frente, pernas finas, cerda dura e presas demais na boca.
import * as THREE from 'three';
import { Corpo } from '../core/pele.js';
import { mat, rnd } from '../core/toolkit.js';
import { molas } from '../anim/molas.js';

function makeQueixada(leve) {
  const c = new Corpo(leve);
  const pelo = 0x56504b,
    dorso = 0x1f1b1b,
    barriga = 0x3d3633,
    queixo = 0xcabb9f,
    perna = 0x3a302c,
    osso = 0xcfc0a0,
    carne = 0x84241c,
    fundo = 0x3a0807;
  c.osso('hips', null, [0, 0.58, 0]);
  c.osso('pelve', 'hips', [0, 0.58, -0.08]);
  c.osso('chest', 'hips', [0, 0.58, 0.06]);
  c.osso('neck1', 'chest', [0, 0.62, 0.28]);
  c.osso('neck2', 'neck1', [0, 0.62, 0.36]);
  c.osso('head', 'neck2', [0, 0.62, 0.43]);
  c.osso('jaw', 'head', [0, 0.52, 0.5]);
  c.osso('tail1', 'pelve', [0, 0.63, -0.42]);
  c.osso('tail2', 'tail1', [0, 0.57, -0.47]);
  c.osso('baba1', 'jaw', [0.03, 0.43, 0.66]);
  c.osso('baba2', 'baba1', [0.03, 0.37, 0.66]);

  /* corpo arqueado, mais alto na cernelha */
  c.carne('chest', [0, 0.63, 0.2], [0, 0.6, -0.02], 0.205, 0.195, pelo, { sx: 0.8, k: 0.08, pelo: 1 });
  c.carne('chest', [0, 0.78, 0.19], [0, 0.755, -0.02], 0.085, 0.08, dorso, { k: 0.09, pelo: 1.2 });
  c.carne('chest', [0, 0.47, 0.2], [0, 0.46, 0.0], 0.1, 0.11, barriga, { k: 0.06, pelo: 0.5 });
  c.carne('hips', [0, 0.57, 0.02], [0, 0.56, -0.17], 0.185, 0.175, pelo, { sx: 0.85, k: 0.08, pelo: 0.9 });
  c.carne('hips', [0, 0.72, 0.0], [0, 0.69, -0.18], 0.06, 0.06, dorso, { k: 0.07, pelo: 1 });
  c.carne('pelve', [0, 0.58, -0.17], [0, 0.53, -0.31], 0.175, 0.125, pelo, { sx: 0.85, k: 0.08, pelo: 0.8 });
  c.carne('pelve', [0, 0.69, -0.2], [0, 0.63, -0.38], 0.05, 0.04, dorso, { k: 0.06, pelo: 0.9 });
  /* pescoço some na cabeça em cunha */
  c.carne('neck1', [0, 0.65, 0.25], [0, 0.63, 0.37], 0.175, 0.145, pelo, { sx: 0.82, k: 0.08, pelo: 1.1 });
  c.carne('neck2', [0, 0.64, 0.35], [0, 0.63, 0.44], 0.145, 0.125, pelo, { sx: 0.85, k: 0.06, pelo: 0.9 });
  c.carne('head', [0, 0.65, 0.45], [0, 0.6, 0.57], 0.11, 0.085, pelo, { k: 0.05, pelo: 0.5 });
  c.carne('head', [0, 0.605, 0.56], [0, 0.535, 0.78], 0.078, 0.048, dorso, { k: 0.04 });
  c.carne('jaw', [0, 0.5, 0.49], [0, 0.45, 0.7], 0.056, 0.03, queixo, { k: 0.01 });
  for (const s of [1, -1]) {
    c.carne('head', [s * 0.075, 0.57, 0.47], [s * 0.055, 0.55, 0.6], 0.055, 0.035, queixo, { k: 0.03, pelo: 0.3 });
    c.carne('head', [s * 0.05, 0.68, 0.53], [s * 0.045, 0.655, 0.6], 0.028, 0.02, dorso, { k: 0.025 });
    c.osso(s > 0 ? 'earL' : 'earR', 'head', [s * 0.08, 0.735, 0.43]);
    const g = new THREE.ConeGeometry(0.036, 0.1, 5);
    g.translate(0, 0.045, 0);
    c.duro(s > 0 ? 'earL' : 'earR', g, dorso, [s * 0.08, 0.725, 0.43], [-0.35, 0, s * -0.55], [1, 1, 0.5]);
  }
  for (const [l, s] of [
    ['l', 1],
    ['r', -1],
  ]) {
    const f = [
        [0.11, 0.52, 0.25],
        [0.13, 0.36, 0.14],
        [0.122, 0.17, 0.165],
        [0.122, 0.05, 0.19],
      ].map((p) => [p[0] * s, p[1], p[2]]),
      b = [
        [0.1, 0.55, -0.24],
        [0.13, 0.36, -0.14],
        [0.118, 0.205, -0.315],
        [0.118, 0.05, -0.285],
      ].map((p) => [p[0] * s, p[1], p[2]]);
    for (const [n, q, pai] of [
      ['f' + l, f, 'chest'],
      ['b' + l, b, 'pelve'],
    ])
      ['Up', 'Mid', 'Low', 'Paw'].forEach((x, i) => c.osso(n + x, i ? n + ['Up', 'Mid', 'Low'][i - 1] : pai, q[i]));
    c.carne(`f${l}Up`, [s * 0.1, 0.6, 0.2], [s * 0.125, 0.4, 0.16], 0.095, 0.052, pelo, { k: 0.06, sx: 0.65, pelo: 0.7 });
    c.carne(`f${l}Mid`, f[1], f[2], 0.06, 0.03, perna, { k: 0.03, pelo: 0.2 });
    c.carne(`f${l}Low`, f[2], f[3], 0.032, 0.028, perna, { k: 0.02 });
    c.carne(`b${l}Up`, [s * 0.09, 0.54, -0.2], [s * 0.125, 0.39, -0.16], 0.115, 0.06, pelo, { k: 0.06, sx: 0.65, pelo: 0.7 });
    c.carne(`b${l}Mid`, b[1], b[2], 0.066, 0.031, perna, { k: 0.03, pelo: 0.2 });
    c.carne(`b${l}Low`, b[2], b[3], 0.032, 0.028, perna, { k: 0.02 });
    /* casco fendido */
    for (const [n, q] of [
      ['f', f[3]],
      ['b', b[3]],
    ])
      for (const d of [-1, 1]) {
        const g = new THREE.CylinderGeometry(0.019, 0.027, 0.06, 5);
        c.duro(`${n}${l}Paw`, g, 0x1b1512, [q[0] + d * 0.018, 0.031, q[2] + 0.02], [-0.35, 0, d * 0.06], [1, 1, 1.5]);
      }
  }
  /* rasgos: paleta aberta e anca comida */
  c.corta('chest', [0.19, 0.66, 0.16], [0.185, 0.58, 0.02], 0.05, 0.035, fundo, { k: 0.02 });
  c.corta('pelve', [-0.17, 0.62, -0.18], [-0.165, 0.55, -0.27], 0.055, 0.04, fundo, { k: 0.02 });
  c.carne('tail1', [0, 0.63, -0.42], [0, 0.57, -0.47], 0.022, 0.016, dorso, { k: 0.02, pelo: 0.5 });
  c.carne('tail2', [0, 0.57, -0.47], [0, 0.5, -0.49], 0.016, 0.008, dorso, { k: 0.01, pelo: 0.8 });
  c.carne('baba1', [0.03, 0.435, 0.66], [0.03, 0.37, 0.66], 0.008, 0.005, 0xa8a48c, { k: 0.004 });
  c.carne('baba2', [0.03, 0.37, 0.66], [0.03, 0.3, 0.66], 0.005, 0.007, 0xa8a48c, { k: 0.004 });

  c.modela(0.025);
  c.mechas(2600, 0.085, 0.012, [0, -0.5, -1]);
  for (let i = 0; i < 80; i++) {
    const u = i / 79,
      z = 0.42 - u * 0.66,
      y = u < 0.15 ? 0.74 + u * 0.65 : 0.845 - Math.max(0, u - 0.25) * 0.15,
      o = u < 0.15 ? 'neck2' : u < 0.28 ? 'neck1' : u < 0.68 ? 'chest' : 'hips',
      l = 0.19 * (0.55 + Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.5),
      x = rnd(-0.045, 0.045);
    c.espinho(o, [x, y - 0.03, z], [x * 2.2, y + l * 0.72, z - l * 0.75], 0.011, i % 4 ? 0x120f10 : 0x6b625a, 3);
  }
  /* presas: as da natureza e as que cresceram erradas */
  const presa = (o, p, q, r, n = 5) => c.espinho(o, p, q, r, osso, n);
  for (const s of [1, -1]) {
    presa('head', [s * 0.05, 0.525, 0.68], [s * 0.085, 0.6, 0.735], 0.017);
    presa('head', [s * 0.058, 0.53, 0.62], [s * 0.115, 0.575, 0.66], 0.013);
    presa('jaw', [s * 0.03, 0.465, 0.66], [s * 0.066, 0.585, 0.72], 0.018);
    presa('jaw', [s * 0.036, 0.47, 0.6], [s * 0.088, 0.545, 0.635], 0.012);
    for (let i = 0; i < 4; i++) {
      presa('head', [s * 0.036, 0.518 - i * 0.004, 0.6 + i * 0.04], [s * 0.036, 0.49 - i * 0.004, 0.603 + i * 0.04], 0.008, 4);
      presa('jaw', [s * 0.026, 0.475 - i * 0.008, 0.6 + i * 0.034], [s * 0.028, 0.502 - i * 0.008, 0.604 + i * 0.034], 0.007, 4);
    }
  }
  const disco = new THREE.CylinderGeometry(0.05, 0.053, 0.024, 9);
  c.duro('head', disco, 0x7d4038, [0, 0.532, 0.825], [1.75, 0, 0], [1.1, 1, 0.9]);
  for (const s of [1, -1])
    c.duro('head', new THREE.IcosahedronGeometry(0.012, 0), 0x160808, [s * 0.021, 0.532, 0.838], [0, 0, 0], [0.8, 1.2, 0.5]);
  for (let i = 0; i < 3; i++) {
    const g = new THREE.TorusGeometry(0.15, 0.011, 4, 6, 1.0);
    c.duro('chest', g, osso, [0.012, 0.62, 0.135 - i * 0.05], [0, 0, -0.45], [1, 1.1, 1]);
  }
  /* espinhos de osso saindo da paleta */
  for (const [x, y, z, a, b] of [
    [-0.13, 0.76, 0.16, -0.1, 0.1],
    [-0.15, 0.7, 0.07, -0.13, 0.06],
    [0.1, 0.77, 0.04, 0.08, 0.12],
  ])
    presa('chest', [x, y - 0.02, z], [x + a, y + b, z - 0.07], 0.02);
  const molhado = mat(carne, { roughness: 0.25 });
  for (let i = 0; i < 5; i++)
    c.solta('pelve', new THREE.IcosahedronGeometry(rnd(0.022, 0.036), 0), molhado, [
      -0.118 - rnd(0, 0.015),
      rnd(0.55, 0.63),
      rnd(-0.27, -0.17),
    ]);
  const ambar = mat(0xffb428, { emissive: 0xffa010, emissiveIntensity: 3 });
  for (const s of [1, -1]) c.solta('head', new THREE.IcosahedronGeometry(0.0125, 0), ambar, [s * 0.071, 0.655, 0.6]);
  c.solta('head', new THREE.IcosahedronGeometry(0.008, 0), ambar, [0.074, 0.628, 0.565]);
  const r = c.fecha();
  r.soltos = [
    { osso: 'tail1', ponta: [0, -0.06, -0.05], dureza: 220, freio: 0.1, peso: 0.2, max: 0.9 },
    { osso: 'tail2', ponta: [0, -0.07, -0.02], dureza: 120, freio: 0.08, peso: 0.3, max: 1 },
    { osso: 'earL', ponta: [0.05, 0.08, -0.02], dureza: 420, freio: 0.15, peso: 0, max: 0.6 },
    { osso: 'earR', ponta: [-0.05, 0.08, -0.02], dureza: 420, freio: 0.15, peso: 0, max: 0.6 },
    { osso: 'baba1', ponta: [0, -0.06, 0], dureza: 10, freio: 0.06, peso: 1, max: 1.4 },
    { osso: 'baba2', ponta: [0, -0.07, 0], dureza: 6, freio: 0.05, peso: 1, max: 1.4 },
  ];
  r.molas = molas(r.j, r.soltos);
  return r;
}

export { makeQueixada };
