// Urubu corrompido: penas uma a uma, pescoço pelado, asa esquerda apodrecida até o osso.
import * as THREE from 'three';
import { Corpo } from '../core/pele.js';
import { mat, rnd } from '../core/toolkit.js';
import { molas } from '../anim/molas.js';

/* direção da pena no plano da asa: 0 aponta para fora, PI/2 para trás */
const SEC = 4,
  PRI = 4;

function makeUrubu(leve) {
  const c = new Corpo(leve);
  const pena = 0x1d1c26,
    pena2 = 0x33313f,
    cinza = 0x77727c,
    pele = 0x93403a,
    pele2 = 0x5c2422,
    bico = 0xd2bd8c,
    osso = 0xcdbf9f,
    fundo = 0x3a0807,
    canela = 0xa89a8c;
  c.osso('hips', null, [0, 0.47, 0]);
  c.osso('neck1', 'hips', [0, 0.54, 0.16]);
  c.osso('neck2', 'neck1', [0, 0.62, 0.21]);
  c.osso('head', 'neck2', [0, 0.69, 0.27]);
  c.osso('jaw', 'head', [0, 0.675, 0.32]);
  c.osso('tail1', 'hips', [0, 0.46, -0.2]);
  c.osso('tripa1', 'hips', [-0.03, 0.37, 0.07]);
  c.osso('tripa2', 'tripa1', [-0.03, 0.28, 0.07]);
  c.osso('papo', 'neck2', [0, 0.645, 0.27]);

  c.carne('hips', [0, 0.49, 0.1], [0, 0.46, -0.12], 0.125, 0.085, pena, { sx: 0.88, pelo: 1 });
  c.carne('hips', [0, 0.45, 0.12], [0, 0.43, -0.02], 0.085, 0.07, pena2, { sx: 0.9, pelo: 0.9 });
  c.carne('tail1', [0, 0.46, -0.16], [0, 0.45, -0.24], 0.055, 0.03, pena, { sx: 1.2, pelo: 0.9 });
  c.carne('neck1', [0, 0.53, 0.14], [0, 0.61, 0.205], 0.058, 0.032, pele2, { k: 0.03 });
  c.carne('neck2', [0, 0.61, 0.205], [0, 0.68, 0.26], 0.031, 0.028, pele, { k: 0.02 });
  c.carne('papo', [0, 0.65, 0.265], [0, 0.6, 0.27], 0.014, 0.012, pele, { k: 0.015 });
  c.carne('head', [0, 0.7, 0.275], [0, 0.692, 0.325], 0.041, 0.031, pele, { k: 0.02 });
  c.carne('head', [0, 0.722, 0.27], [0, 0.712, 0.31], 0.018, 0.012, pele2, { k: 0.015 });
  c.carne('head', [0, 0.692, 0.34], [0, 0.684, 0.4], 0.02, 0.014, bico, { k: 0.01 });
  c.carne('jaw', [0, 0.668, 0.325], [0, 0.65, 0.39], 0.013, 0.008, bico, { k: 0.004 });
  c.corta('hips', [0.1, 0.5, 0.11], [0.1, 0.45, 0.03], 0.045, 0.035, fundo, { k: 0.015 });
  c.carne('tripa1', [-0.03, 0.39, 0.07], [-0.03, 0.28, 0.07], 0.015, 0.012, 0x8a2a22, { k: 0.01 });
  c.carne('tripa2', [-0.03, 0.28, 0.07], [-0.02, 0.2, 0.08], 0.012, 0.016, 0x8a2a22, { k: 0.01 });

  const asas = [];
  for (const [l, s] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const E = [s * 0.34, 0.53, 0.0],
      P = [s * 0.6, 0.53, 0.07],
      M = [s * 0.76, 0.53, 0.05],
      O = [s * 0.09, 0.53, 0.07];
    c.osso('wing' + l, 'hips', O).rotation.order = 'ZYX';
    c.osso('wingE' + l, 'wing' + l, E).rotation.order = 'ZYX';
    c.osso('wingT' + l, 'wingE' + l, P).rotation.order = 'ZYX';
    const podre = s > 0,
      arm = { k: 0.015, pelo: 0.7 };
    c.carne('wing' + l, O, E, 0.05, 0.028, pena2, { k: 0.035, pelo: 0.9 });
    c.carne('wingE' + l, E, P, podre ? 0.017 : 0.026, podre ? 0.013 : 0.02, podre ? osso : pena2, podre ? { k: 0.01 } : arm);
    c.carne('wingT' + l, P, M, podre ? 0.016 : 0.02, 0.009, podre ? osso : pena2, podre ? { k: 0.01 } : arm);
    if (podre) c.carne('wingE' + l, [0.35, 0.53, 0.025], [0.58, 0.535, 0.09], 0.007, 0.007, osso, { k: 0.004 });
    const dir = (a) => [s * Math.cos(a), 0, -Math.sin(a)],
      mistura = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    /* escapulares, presas ao braço */
    for (let g = 0; g < 3; g++) c.osso(`esc${g}${l}`, 'wing' + l, mistura(O, E, 0.1 + g * 0.33));
    for (let i = 0; i < 6; i++)
      c.pena(
        `esc${i >> 1}${l}`,
        mistura(O, E, 0.05 + i * 0.17),
        dir(1.66 - i * 0.02),
        [0, 1, 0],
        0.25 + i * 0.008,
        0.042,
        i % 2 ? pena : pena2,
      );
    for (let i = 0; i < 6; i++)
      c.pena(
        `esc${i >> 1}${l}`,
        [...mistura(O, E, i * 0.15).map((v, q) => v + (q === 1 ? 0.018 : 0))],
        dir(1.6),
        [0, 1, 0],
        0.13,
        0.034,
        pena2,
        pena,
      );
    /* remiges: cada grupo de duas tem osso próprio, para abrir e fechar como leque */
    for (let g = 0; g < SEC; g++) {
      const p = mistura(E, P, 0.06 + g * 0.25);
      c.osso(`sec${g}${l}`, 'wingE' + l, p);
      for (let i = 0; i < 2; i++) {
        if (podre && (g * 2 + i === 3 || g * 2 + i === 6)) continue;
        c.pena(
          `sec${g}${l}`,
          mistura(E, P, 0.06 + g * 0.25 + i * 0.125),
          dir(1.57 - (g * 2 + i) * 0.03),
          [0, 1, 0],
          0.27 * (podre ? rnd(0.6, 1) : 1),
          0.038,
          pena,
          podre ? 0x4a3a34 : pena,
        );
      }
      if (!podre) c.pena(`sec${g}${l}`, [p[0], p[1] + 0.014, p[2]], dir(1.5), [0, 1, 0], 0.13, 0.045, pena2, pena);
    }
    for (let g = 0; g < PRI; g++) {
      const p = mistura(P, M, g / PRI);
      c.osso(`pri${g}${l}`, 'wingT' + l, p);
      for (let i = 0; i < 2; i++) {
        const n = g * 2 + i;
        if (podre && n === 4) continue;
        c.pena(
          `pri${g}${l}`,
          mistura(P, M, n / (PRI * 2)),
          dir(1.3 - n * 0.16),
          [0, 1, 0],
          (0.31 + Math.sin((n / 7) * Math.PI) * 0.1) * (podre ? rnd(0.75, 1) : 1),
          0.027 - n * 0.0008,
          cinza,
          pena,
        );
      }
      if (!podre) c.pena(`pri${g}${l}`, [p[0], p[1] + 0.012, p[2]], dir(1.2 - g * 0.3), [0, 1, 0], 0.13, 0.03, pena2, pena);
    }
    asas.push([l, s]);
  }
  /* rabo em leque curto */
  for (let i = -4; i <= 4; i++)
    c.pena(
      'tail1',
      [i * 0.012, 0.462 - Math.abs(i) * 0.002, -0.2],
      [i * 0.1, -0.06, -1],
      [0, 1, 0],
      0.24 - Math.abs(i) * 0.006,
      0.028,
      i % 2 ? pena : pena2,
      pena,
    );
  /* pernas */
  for (const [l, s] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const q = [
      [s * 0.06, 0.4, -0.01],
      [s * 0.068, 0.27, 0.03],
      [s * 0.07, 0.07, -0.02],
    ];
    c.osso('leg' + l, 'hips', q[0]);
    c.osso('shin' + l, 'leg' + l, q[1]);
    c.osso('foot' + l, 'shin' + l, q[2]);
    c.carne('leg' + l, [s * 0.055, 0.42, -0.01], q[1], 0.056, 0.022, pena, { k: 0.03, pelo: 0.8 });
    c.carne('shin' + l, q[1], q[2], 0.016, 0.011, canela, { k: 0.01 });
    for (const a of [-0.55, 0, 0.55, Math.PI]) {
      const r = a > 3 ? 0.05 : 0.085,
        x = q[2][0] + Math.sin(a) * r,
        z = q[2][2] + Math.cos(a) * r;
      c.espinho('foot' + l, [q[2][0], 0.064, q[2][2]], [x, 0.014, z], 0.013, canela, 4);
      c.espinho('foot' + l, [x, 0.022, z], [x + Math.sin(a) * 0.035, 0.002, z + Math.cos(a) * 0.035], 0.009, 0x0c0a0a, 4);
    }
  }
  c.modela(0.0165);
  c.mechas(1500, 0.05, 0.014, [0, -0.25, -1]);
  /* colar de penas na base do pescoço */
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 * 2,
      r = i < 13 ? 0.055 : 0.07;
    c.pena(
      'neck1',
      [Math.cos(a) * r, 0.555 + Math.sin(a) * r * 0.7 - (i < 13 ? 0 : 0.02), 0.155 - Math.sin(a) * 0.035 - (i < 13 ? 0 : 0.02)],
      [Math.cos(a) * 0.9, Math.sin(a) * 0.5 - 0.1, -0.9],
      [Math.cos(a), Math.sin(a), 0.6],
      rnd(0.07, 0.11),
      0.018,
      pena2,
      pena,
    );
  }
  c.espinho('head', [0, 0.688, 0.4], [0, 0.645, 0.412], 0.013, 0xe6d6ac, 5);
  for (let i = 0; i < 7; i++)
    c.duro('head', new THREE.IcosahedronGeometry(rnd(0.006, 0.011), 0), pele2, [rnd(-0.034, 0.034), rnd(0.69, 0.738), rnd(0.25, 0.31)]);
  for (let i = 0; i < 3; i++)
    c.duro('hips', new THREE.TorusGeometry(0.1, 0.006, 4, 6, 1.1), osso, [0.004, 0.475, 0.115 - i * 0.033], [0, 0, -0.55], [1, 1.05, 1]);
  const olho = mat(0xf4f8ff, { emissive: 0xe8f0ff, emissiveIntensity: 3 });
  for (const s of [1, -1]) c.solta('head', new THREE.IcosahedronGeometry(0.0095, 0), olho, [s * 0.033, 0.704, 0.315]);
  const r = c.fecha();
  r.soltos = [
    { osso: 'tripa1', ponta: [0, -0.09, 0], dureza: 25, freio: 0.05, peso: 1, max: 1.2 },
    { osso: 'tripa2', ponta: [0.01, -0.08, 0.01], dureza: 15, freio: 0.05, peso: 1, max: 1.2 },
    { osso: 'papo', ponta: [0, -0.05, 0], dureza: 120, freio: 0.1, peso: 0.5, max: 0.9 },
  ];
  r.molas = molas(r.j, r.soltos);
  return r;
}

export { PRI, SEC, makeUrubu };
