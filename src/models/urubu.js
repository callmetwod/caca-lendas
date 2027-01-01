// Urubu corrompido, em cubos: pena por pena, cabeça esfolada, costela aberta e a asa esquerda só no osso.
import { CorpoCubos, U } from '../core/corpo-cubos.js';
import { molas } from '../anim/molas.js';

/* direção da pena no plano da asa: 0 aponta para fora, PI/2 para trás */
const SEC = 4,
  PRI = 4;
const COR = {
  pena: 0x1c1b25,
  pena2: 0x34323f,
  cinza: 0x77727c,
  pele: 0xa03c34,
  pele2: 0x641f1e,
  bico: 0xd8c189,
  osso: 0xd2c4a2,
  velho: 0x98845a,
  carne: 0x941c14,
  viva: 0xbc3426,
  fundo: 0x310504,
  pata: 0xa2937f,
  unha: 0x0c0a0a,
};

function corpo(c) {
  c.carne('hips', [0, 0.49, 0.1], [0, 0.46, -0.12], 0.13, 0.09, COR.pena, { sx: 0.9 });
  c.carne('hips', [0, 0.45, 0.12], [0, 0.43, -0.02], 0.09, 0.072, COR.pena2, { sx: 0.9 });
  c.carne('tail1', [0, 0.46, -0.16], [0, 0.45, -0.24], 0.058, 0.034, COR.pena, { sx: 1.2 });
  /* peito aberto dos dois lados, com as costelas */
  const f = c.em('hips');
  for (const s of [1, -1]) {
    f.pintar([s * 0.1, 0.47, 0.08], [0.07, 0.09, 0.11], COR.carne);
    f.cavar([s * 0.12, 0.47, 0.07], [0.05, 0.065, 0.085]);
    f.pintar([s * 0.06, 0.47, 0.07], [0.04, 0.07, 0.09], COR.fundo);
    for (let i = 0; i < 3; i++) {
      const z = 0.13 - i * 0.056;
      f.risco([s * 0.075, 0.55, z], [s * 0.112, 0.47, z - 0.012], COR.osso);
      f.risco([s * 0.112, 0.47, z - 0.012], [s * 0.07, 0.39, z - 0.025], COR.osso, COR.velho);
    }
  }
  /* pescoço pelado e torto, com a espinha aparecendo */
  c.carne('neck1', [0, 0.53, 0.14], [0, 0.61, 0.205], 0.062, 0.038, COR.pele2);
  c.carne('neck2', [0, 0.61, 0.205], [0, 0.68, 0.26], 0.038, 0.034, COR.pele);
  for (let i = 0; i < 4; i++) c.em(i < 2 ? 'neck1' : 'neck2').ponto([0, 0.6 + i * 0.034, 0.15 + i * 0.03], i % 2 ? COR.osso : COR.velho);
  c.carne('papo', [0, 0.65, 0.27], [0, 0.585, 0.285], 0.022, 0.028, COR.viva);
  c.carne('tripa1', [-0.03, 0.39, 0.07], [-0.03, 0.28, 0.07], 0.022, 0.018, COR.carne);
  c.carne('tripa2', [-0.03, 0.28, 0.07], [-0.02, 0.18, 0.09], 0.018, 0.022, COR.viva);
}

function cabeca(c) {
  c.carne('head', [0, 0.705, 0.27], [0, 0.695, 0.325], 0.052, 0.042, COR.pele);
  const h = c.em('head'),
    q = c.em('jaw');
  /* metade da cabeça é caveira */
  h.pintar([0.04, 0.72, 0.31], [0.035, 0.05, 0.055], COR.osso);
  h.pintar([0, 0.755, 0.27], [0.03, 0.02, 0.04], COR.pele2);
  h.bola([-0.04, 0.73, 0.25], 0.022, COR.pele2);
  /* bico grosso, em gancho */
  h.tubo([0, 0.705, 0.34], [0, 0.7, 0.43], 0.03, 0.02, COR.bico);
  h.risco([0, 0.7, 0.44], [0, 0.64, 0.455], COR.bico, COR.unha);
  q.tubo([0, 0.665, 0.33], [0, 0.635, 0.42], 0.02, 0.015, COR.velho);
  for (let i = 0; i < 3; i++) {
    const z = 0.36 + i * 0.03;
    for (const s of [1, -1]) h.ponto([s * 0.022, 0.675, z], COR.osso);
  }
  c.aceso('head', [0.045, 0.72, 0.32], 0xeef4ff, 3);
  c.aceso('head', [-0.045, 0.72, 0.32], 0xeef4ff, 3);
}

function asas(c) {
  const mistura = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (const [l, s] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const E = [s * 0.34, 0.53, 0.0],
      P = [s * 0.6, 0.53, 0.07],
      M = [s * 0.76, 0.53, 0.05],
      O = [s * 0.09, 0.53, 0.07],
      podre = s > 0,
      dir = (a) => [s * Math.cos(a), 0, -Math.sin(a)];
    c.osso('wing' + l, 'hips', O).rotation.order = 'ZYX';
    c.osso('wingE' + l, 'wing' + l, E).rotation.order = 'ZYX';
    c.osso('wingT' + l, 'wingE' + l, P).rotation.order = 'ZYX';
    c.carne('wing' + l, O, E, 0.052, 0.03, podre ? COR.carne : COR.pena2);
    c.carne('wingE' + l, E, P, podre ? 0.02 : 0.028, podre ? 0.018 : 0.022, podre ? COR.osso : COR.pena2);
    c.carne('wingT' + l, P, M, podre ? 0.018 : 0.022, 0.012, podre ? COR.osso : COR.pena2);
    if (podre) {
      c.em('wingE' + l).risco([0.35, 0.53, 0.035], [0.58, 0.535, 0.11], COR.velho);
      c.em('wingE' + l).bola(E, 0.032, COR.viva);
      c.em('wingT' + l).bola(P, 0.026, COR.carne);
    }
    for (let g = 0; g < 3; g++) c.osso(`esc${g}${l}`, 'wing' + l, mistura(O, E, 0.1 + g * 0.33));
    for (let i = 0; i < 6; i++) {
      if (podre && i % 2) continue;
      c.pena(
        `esc${i >> 1}${l}`,
        mistura(O, E, 0.05 + i * 0.17),
        dir(1.66 - i * 0.02),
        0.25 + i * 0.008,
        0.045,
        i % 2 ? COR.pena : COR.pena2,
      );
    }
    for (let g = 0; g < SEC; g++) {
      const p = mistura(E, P, 0.06 + g * 0.25);
      c.osso(`sec${g}${l}`, 'wingE' + l, p);
      for (let i = 0; i < 2; i++) {
        const n = g * 2 + i;
        if (podre && (n === 2 || n === 3 || n === 6)) continue;
        c.pena(
          `sec${g}${l}`,
          mistura(E, P, 0.06 + g * 0.25 + i * 0.125),
          dir(1.57 - n * 0.03),
          0.28 * (podre ? 0.6 + ((n * 5) % 4) * 0.12 : 1),
          podre ? 0.022 : 0.04,
          n % 2 ? COR.pena : COR.pena2,
          podre ? 0x4a3a34 : COR.pena,
        );
      }
      if (!podre) c.pena(`sec${g}${l}`, [p[0], p[1] + U, p[2]], dir(1.5), 0.13, 0.048, COR.pena2, COR.pena);
    }
    for (let g = 0; g < PRI; g++) {
      const p = mistura(P, M, g / PRI);
      c.osso(`pri${g}${l}`, 'wingT' + l, p);
      for (let i = 0; i < 2; i++) {
        const n = g * 2 + i;
        if (podre && (n === 1 || n === 4)) continue;
        c.pena(
          `pri${g}${l}`,
          mistura(P, M, n / (PRI * 2)),
          dir(1.3 - n * 0.16),
          (0.32 + Math.sin((n / 7) * Math.PI) * 0.11) * (podre ? 0.78 + ((n * 3) % 4) * 0.07 : 1),
          podre ? 0.018 : 0.028,
          n % 2 ? COR.cinza : COR.pena2,
          COR.pena,
        );
      }
      if (!podre) c.pena(`pri${g}${l}`, [p[0], p[1] + U, p[2]], dir(1.2 - g * 0.3), 0.13, 0.032, COR.pena2, COR.pena);
    }
  }
}

function makeUrubu() {
  const c = new CorpoCubos();
  c.osso('hips', null, [0, 0.47, 0]);
  c.osso('neck1', 'hips', [0, 0.54, 0.16]);
  c.osso('neck2', 'neck1', [0, 0.62, 0.21]);
  c.osso('head', 'neck2', [0, 0.69, 0.27]);
  c.osso('jaw', 'head', [0, 0.675, 0.32]);
  c.osso('tail1', 'hips', [0, 0.46, -0.2]);
  c.osso('tripa1', 'hips', [-0.03, 0.37, 0.07]);
  c.osso('tripa2', 'tripa1', [-0.03, 0.28, 0.07]);
  c.osso('papo', 'neck2', [0, 0.645, 0.27]);
  corpo(c);
  cabeca(c);
  asas(c);
  /* rabo em leque curto */
  for (let i = -3; i <= 3; i++)
    c.pena(
      'tail1',
      [i * 0.02, 0.462, -0.2],
      [i * 0.13, -0.08, -1],
      0.25 - Math.abs(i) * 0.012,
      0.028,
      i % 2 ? COR.pena : COR.pena2,
      COR.pena,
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
    c.carne('leg' + l, [s * 0.055, 0.42, -0.01], q[1], 0.058, 0.026, COR.pena);
    c.carne('shin' + l, q[1], q[2], 0.02, 0.016, COR.pata);
    const f = c.em('foot' + l);
    for (const a of [-0.65, 0, 0.65, Math.PI]) {
      const r = a > 3 ? 0.06 : 0.09,
        x = q[2][0] + Math.sin(a) * r,
        z = q[2][2] + Math.cos(a) * r;
      f.risco([q[2][0], 0.06, q[2][2]], [x, 0.015, z], COR.pata);
      f.risco([x, 0.02, z], [x + Math.sin(a) * 0.03, 0.005, z + Math.cos(a) * 0.03], COR.unha);
    }
  }
  /* colar de penas eriçadas na base do pescoço */
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    c.pena(
      'neck1',
      [Math.cos(a) * 0.062, 0.545 + Math.sin(a) * 0.05, 0.15 - Math.sin(a) * 0.035],
      [Math.cos(a) * 0.9, Math.sin(a) * 0.6, -0.8],
      0.08 + (i % 3) * 0.022,
      0.018,
      COR.pena2,
      i % 2 ? COR.cinza : COR.pena,
    );
  }
  c.tufos('hips', 40, COR.pena2, [0, 0.2, -1]);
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
