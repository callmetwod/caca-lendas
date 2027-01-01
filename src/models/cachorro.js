// Cachorro-do-mato corrompido: magro, peito fundo, barriga aberta e metade da cara só no osso.
import * as THREE from 'three';
import { Corpo } from '../core/pele.js';
import { mat, rnd } from '../core/toolkit.js';
import { molas } from '../anim/molas.js';

function makeCachorro(leve) {
  const c = new Corpo(leve);
  const pelo = 0x7a5238,
    dorso = 0x2c201c,
    claro = 0x9c8062,
    meia = 0x2c1f1b,
    canela = 0x4a3126,
    osso = 0xc9bb9c,
    carne = 0x7c1a14,
    fundo = 0x3a0706;
  c.osso('hips', null, [0, 0.68, 0]);
  c.osso('pelve', 'hips', [0, 0.7, -0.08]);
  c.osso('chest', 'hips', [0, 0.69, 0.06]);
  c.osso('neck1', 'chest', [0, 0.75, 0.33]);
  c.osso('neck2', 'neck1', [0, 0.81, 0.46]);
  c.osso('head', 'neck2', [0, 0.86, 0.58]);
  c.osso('jaw', 'head', [0, 0.8, 0.63]);
  c.osso('lingua1', 'jaw', [0, 0.755, 0.75]);
  c.osso('lingua2', 'lingua1', [0.012, 0.715, 0.81]);
  const rabo = [
    [0, 0.73, -0.4],
    [0, 0.67, -0.52],
    [0, 0.57, -0.61],
    [0, 0.45, -0.68],
    [0, 0.32, -0.72],
  ];
  for (let i = 0; i < 4; i++) c.osso('tail' + (i + 1), i ? 'tail' + i : 'pelve', rabo[i]);
  c.osso('tripa1', 'hips', [0.05, 0.6, -0.02]);
  c.osso('tripa2', 'tripa1', [0.055, 0.5, -0.03]);

  /* tronco: costela funda, lombo seco, anca marcada */
  c.carne('chest', [0, 0.7, 0.27], [0, 0.69, 0.02], 0.155, 0.125, pelo, { sx: 0.72, pelo: 0.7 });
  c.carne('chest', [0, 0.59, 0.27], [0, 0.61, 0.08], 0.105, 0.075, claro, { sx: 0.72, pelo: 0.6 });
  c.carne('chest', [0, 0.82, 0.24], [0, 0.79, 0.0], 0.05, 0.04, dorso, { k: 0.06, pelo: 1 });
  c.carne('hips', [0, 0.72, 0.04], [0, 0.735, -0.16], 0.085, 0.08, pelo, { sx: 0.8, pelo: 0.5 });
  c.carne('hips', [0, 0.785, 0.0], [0, 0.79, -0.16], 0.035, 0.035, dorso, { pelo: 0.9 });
  c.carne('pelve', [0, 0.73, -0.2], [0, 0.71, -0.35], 0.105, 0.075, pelo, { sx: 0.82, pelo: 0.6 });
  c.carne('pelve', [0, 0.8, -0.2], [0, 0.76, -0.36], 0.035, 0.035, dorso, { pelo: 0.8 });
  /* pescoço */
  c.carne('neck1', [0, 0.73, 0.29], [0, 0.8, 0.45], 0.098, 0.074, pelo, { sx: 0.78, pelo: 1 });
  c.carne('neck2', [0, 0.8, 0.45], [0, 0.85, 0.57], 0.074, 0.064, pelo, { sx: 0.82, pelo: 0.9 });
  c.carne('neck1', [0, 0.83, 0.3], [0, 0.88, 0.5], 0.035, 0.035, dorso, { pelo: 1.3 });
  /* crânio, testa, focinho comprido */
  c.carne('head', [0, 0.875, 0.59], [0, 0.865, 0.655], 0.068, 0.056, pelo, { k: 0.03, pelo: 0.25 });
  c.carne('head', [0, 0.845, 0.68], [0, 0.812, 0.87], 0.042, 0.024, dorso, { k: 0.03 });
  for (const s of [1, -1]) c.carne('head', [s * 0.045, 0.85, 0.62], [s * 0.03, 0.825, 0.7], 0.034, 0.024, pelo, { k: 0.025, pelo: 0.2 });
  /* lado esquerdo sem couro */
  c.carne('head', [0.024, 0.86, 0.66], [0.016, 0.822, 0.86], 0.036, 0.018, osso, { k: 0.012 });
  c.carne('head', [0.05, 0.845, 0.61], [0.045, 0.84, 0.67], 0.032, 0.018, osso, { k: 0.012 });
  c.corta('head', [0.052, 0.872, 0.69], [0.075, 0.875, 0.692], 0.021, 0.021, fundo, { k: 0.01 });
  c.corta('head', [0.05, 0.825, 0.72], [0.05, 0.815, 0.78], 0.012, 0.008, fundo, { k: 0.008 });
  c.carne('jaw', [0, 0.79, 0.64], [0, 0.735, 0.82], 0.03, 0.015, carne, { k: 0.006 });
  /* orelhas */
  for (const [l, s] of [
    ['L', 1],
    ['R', -1],
  ]) {
    c.osso('ear' + l, 'head', [s * 0.045, 0.925, 0.58]);
    const g = new THREE.ConeGeometry(0.036, 0.15, 5);
    g.translate(0, 0.07, 0);
    c.duro('ear' + l, g, l === 'L' ? 0x4a1d18 : dorso, [s * 0.045, 0.915, 0.58], [-0.25, 0, s * -0.3], [1, l === 'L' ? 0.72 : 1, 0.45]);
  }
  /* pata: almofada e quatro dedos separados */
  const pata = (o, x, z) => {
    c.carne(o, [x, 0.04, z], [x, 0.034, z + 0.03], 0.034, 0.032, meia, { k: 0.02, sx: 1.05 });
    for (const d of [-1.5, -0.5, 0.5, 1.5])
      c.carne(o, [x + d * 0.014, 0.034, z + 0.03], [x + d * 0.019, 0.022, z + 0.072 - Math.abs(d) * 0.008], 0.018, 0.014, meia, {
        k: 0.008,
      });
  };
  /* pernas */
  for (const [l, s] of [
    ['l', 1],
    ['r', -1],
  ]) {
    const f = [
        [0.1, 0.62, 0.32],
        [0.115, 0.44, 0.185],
        [0.112, 0.18, 0.215],
        [0.112, 0.045, 0.245],
      ].map((p) => [p[0] * s, p[1], p[2]]),
      b = [
        [0.085, 0.68, -0.3],
        [0.108, 0.44, -0.165],
        [0.1, 0.24, -0.395],
        [0.1, 0.045, -0.365],
      ].map((p) => [p[0] * s, p[1], p[2]]);
    for (const [n, q, pai] of [
      ['f' + l, f, 'chest'],
      ['b' + l, b, 'pelve'],
    ])
      ['Up', 'Mid', 'Low', 'Paw'].forEach((x, i) => c.osso(n + x, i ? n + ['Up', 'Mid', 'Low'][i - 1] : pai, q[i]));
    const o = { k: 0.03, pelo: 0.3 },
      fn = { k: 0.02 };
    /* frente: espádua, braço, antebraço, munheca */
    c.carne('chest', [s * 0.07, 0.77, 0.2], f[0], 0.06, 0.055, pelo, { k: 0.05, sx: 0.7, pelo: 0.5 });
    c.carne(`f${l}Up`, f[0], f[1], 0.056, 0.036, pelo, o);
    c.carne(`f${l}Mid`, f[1], f[2], 0.045, 0.025, pelo, { k: 0.02, pelo: 0.25 });
    c.carne(`f${l}Mid`, [f[1][0], 0.455, 0.165], [f[1][0], 0.36, 0.185], 0.026, 0.018, pelo, fn);
    c.carne(`f${l}Low`, f[2], f[3], 0.029, 0.025, canela, fn);
    pata(`f${l}Paw`, f[3][0], 0.255);
    /* trás: coxa grossa, canela, jarrete saltado */
    c.carne(`b${l}Up`, [s * 0.075, 0.68, -0.26], [s * 0.1, 0.49, -0.18], 0.095, 0.045, pelo, { k: 0.05, sx: 0.62, pelo: 0.5 });
    c.carne(`b${l}Up`, [s * 0.085, 0.64, -0.36], [s * 0.1, 0.45, -0.24], 0.05, 0.03, pelo, { k: 0.04, sx: 0.7, pelo: 0.4 });
    c.carne(`b${l}Mid`, b[1], b[2], 0.053, 0.023, pelo, { k: 0.03, pelo: 0.25 });
    c.carne(`b${l}Low`, [b[2][0], 0.262, -0.418], b[2], 0.018, 0.026, canela, { k: 0.02 });
    c.carne(`b${l}Low`, b[2], b[3], 0.027, 0.024, canela, fn);
    pata(`b${l}Paw`, b[3][0], -0.355);
    for (const [n, z] of [
      ['f', 0.335],
      ['b', -0.275],
    ])
      for (const d of [-1.5, -0.5, 0.5, 1.5])
        c.espinho(
          `${n}${l}Paw`,
          [s * (n === 'f' ? 0.112 : 0.1) + d * 0.018, 0.03, z],
          [s * (n === 'f' ? 0.112 : 0.1) + d * 0.024, 0.006, z + 0.045],
          0.008,
          osso,
          4,
        );
  }
  for (let i = 0; i < 4; i++) {
    const r = [0.036, 0.042, 0.036, 0.022, 0.006];
    c.carne('tail' + (i + 1), rabo[i], rabo[i + 1], r[i], r[i + 1], i > 1 ? dorso : pelo, { k: 0.02, pelo: 1 });
  }
  /* barriga rasgada: o corte entra no volume e deixa a costela à mostra */
  c.corta('hips', [0.105, 0.7, 0.06], [0.095, 0.7, -0.09], 0.062, 0.05, fundo, { k: 0.02 });
  c.corta('chest', [0.13, 0.74, 0.17], [0.135, 0.66, 0.2], 0.022, 0.014, carne, { k: 0.012 });
  c.carne('tripa1', [0.05, 0.62, -0.01], [0.055, 0.5, -0.03], 0.026, 0.021, carne, { k: 0.012 });
  c.carne('tripa2', [0.055, 0.5, -0.03], [0.03, 0.4, 0.0], 0.021, 0.012, 0x95302a, { k: 0.01 });
  c.carne('lingua1', [0, 0.76, 0.74], [0.012, 0.715, 0.815], 0.011, 0.012, 0xa03a3a, { k: 0.004 });
  c.carne('lingua2', [0.012, 0.715, 0.815], [0.018, 0.65, 0.83], 0.012, 0.009, 0xa03a3a, { k: 0.006 });

  c.modela(0.0225);
  c.mechas(1500, 0.085, 0.013);
  /* crina do cangote ao lombo */
  for (let i = 0; i < 46; i++) {
    const u = i / 45,
      z = 0.52 - u * 0.66,
      y = 0.905 - Math.min(1, u * 2.2) * 0.065,
      o = u < 0.3 ? 'neck1' : u < 0.78 ? 'chest' : 'hips',
      l = 0.15 - u * 0.07;
    c.espinho(o, [rnd(-0.018, 0.018), y - 0.02, z], [rnd(-0.04, 0.04), y + l * 0.62, z - l * 0.9], 0.013, i % 3 ? 0x171110 : dorso, 3);
  }
  /* vértebras que furaram o couro */
  for (let i = 0; i < 6; i++) {
    const z = 0.16 - i * 0.075;
    c.espinho(z > 0.03 ? 'chest' : 'hips', [0, 0.8, z], [rnd(-0.015, 0.015), 0.915 - i * 0.008, z - 0.055], 0.017, osso, 5);
  }
  for (let i = 0; i < 4; i++) {
    const g = new THREE.TorusGeometry(0.088, 0.008, 4, 7, 1.7);
    c.duro(i < 2 ? 'chest' : 'hips', g, osso, [0.012, 0.7, 0.075 - i * 0.042], [0, 0, -0.95], [1, 1.05, 1]);
  }
  for (const s of [1, -1]) {
    for (let i = 0; i < 6; i++) {
      const u = i / 5,
        canino = i === 4;
      c.espinho(
        'head',
        [s * (0.03 - u * 0.012), 0.806 - u * 0.012, 0.73 + u * 0.13],
        [s * (0.03 - u * 0.012), 0.782 - u * 0.012 - (canino ? 0.028 : 0), 0.733 + u * 0.13],
        canino ? 0.0085 : 0.006,
        osso,
        4,
      );
      c.espinho(
        'jaw',
        [s * (0.021 - u * 0.009), 0.775 - u * 0.03, 0.7 + u * 0.115],
        [s * (0.022 - u * 0.009), 0.797 - u * 0.028 + (canino ? 0.024 : 0), 0.706 + u * 0.115],
        canino ? 0.008 : 0.0055,
        osso,
        4,
      );
    }
  }
  c.duro('head', new THREE.IcosahedronGeometry(0.019, 0), 0x0c0808, [0, 0.826, 0.89], [0, 0, 0], [1.1, 0.8, 0.9]);
  const brasa = mat(0xff4a18, { emissive: 0xff3a10, emissiveIntensity: 3 });
  c.solta('head', new THREE.IcosahedronGeometry(0.0125, 0), brasa, [0.05, 0.872, 0.692]);
  c.solta('head', new THREE.IcosahedronGeometry(0.0125, 0), brasa, [-0.041, 0.874, 0.694]);
  const r = c.fecha();
  r.soltos = [
    { osso: 'tail1', ponta: [0, -0.06, -0.12], dureza: 260, freio: 0.12, peso: 0.2, max: 0.7 },
    { osso: 'tail2', ponta: [0, -0.1, -0.09], dureza: 170, freio: 0.1, peso: 0.3, max: 0.8 },
    { osso: 'tail3', ponta: [0, -0.12, -0.07], dureza: 110, freio: 0.09, peso: 0.3, max: 0.9 },
    { osso: 'tail4', ponta: [0, -0.13, -0.04], dureza: 80, freio: 0.08, peso: 0.3, max: 0.9 },
    { osso: 'earL', ponta: [0.03, 0.1, -0.03], dureza: 420, freio: 0.16, peso: 0, max: 0.6 },
    { osso: 'earR', ponta: [-0.03, 0.12, -0.03], dureza: 380, freio: 0.15, peso: 0, max: 0.6 },
    { osso: 'tripa1', ponta: [0, -0.1, -0.01], dureza: 30, freio: 0.05, peso: 1, max: 1 },
    { osso: 'tripa2', ponta: [-0.02, -0.1, 0.03], dureza: 20, freio: 0.05, peso: 1, max: 1.1 },
    { osso: 'lingua1', ponta: [0.01, -0.04, 0.06], dureza: 160, freio: 0.12, peso: 0.6, max: 0.7 },
    { osso: 'lingua2', ponta: [0.006, -0.065, 0.015], dureza: 60, freio: 0.08, peso: 1, max: 1 },
  ];
  r.molas = molas(r.j, r.soltos);
  return r;
}

export { makeCachorro };
