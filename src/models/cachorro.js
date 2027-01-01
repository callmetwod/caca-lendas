// Cachorro-do-mato corrompido, em cubos: costelas de fora, meia cara só no osso e dente demais.
import { CorpoCubos, U } from '../core/corpo-cubos.js';
import { molas } from '../anim/molas.js';

const COR = {
  pelo: 0x7a4e36,
  pelo2: 0x5a3626,
  dorso: 0x2c1d19,
  claro: 0x9c8062,
  meia: 0x241a17,
  osso: 0xd3c4a0,
  velho: 0x9a8455,
  carne: 0x941c14,
  viva: 0xbc3426,
  fundo: 0x310504,
  lingua: 0xa8404a,
};
const RABO = [
  [0, 0.73, -0.4],
  [0, 0.67, -0.52],
  [0, 0.57, -0.61],
  [0, 0.45, -0.68],
  [0, 0.32, -0.72],
];

function esqueleto(c) {
  c.osso('hips', null, [0, 0.68, 0]);
  c.osso('pelve', 'hips', [0, 0.7, -0.08]);
  c.osso('chest', 'hips', [0, 0.69, 0.06]);
  c.osso('neck1', 'chest', [0, 0.75, 0.33]);
  c.osso('neck2', 'neck1', [0, 0.81, 0.46]);
  c.osso('head', 'neck2', [0, 0.86, 0.58]);
  c.osso('jaw', 'head', [0, 0.8, 0.63]);
  c.osso('lingua1', 'jaw', [0, 0.755, 0.75]);
  c.osso('lingua2', 'lingua1', [0.012, 0.715, 0.81]);
  for (let i = 0; i < 4; i++) c.osso('tail' + (i + 1), i ? 'tail' + i : 'pelve', RABO[i]);
  c.osso('tripa1', 'hips', [0.05, 0.6, -0.02]);
  c.osso('tripa2', 'tripa1', [0.055, 0.5, -0.03]);
  c.osso('earL', 'head', [0.045, 0.925, 0.58]);
  c.osso('earR', 'head', [-0.045, 0.925, 0.58]);
}

function tronco(c) {
  /* peito fundo, lombo seco, anca marcada */
  c.carne('chest', [0, 0.7, 0.27], [0, 0.69, 0.02], 0.16, 0.13, COR.pelo, { sx: 0.74 });
  c.carne('chest', [0, 0.59, 0.27], [0, 0.61, 0.08], 0.105, 0.075, COR.claro, { sx: 0.72 });
  c.carne('chest', [0, 0.82, 0.24], [0, 0.79, 0.0], 0.055, 0.045, COR.dorso);
  c.carne('hips', [0, 0.72, 0.04], [0, 0.735, -0.16], 0.085, 0.08, COR.pelo, { sx: 0.8 });
  c.carne('hips', [0, 0.785, 0.0], [0, 0.79, -0.16], 0.038, 0.038, COR.dorso);
  c.carne('pelve', [0, 0.73, -0.2], [0, 0.71, -0.35], 0.11, 0.08, COR.pelo, { sx: 0.82 });
  c.carne('pelve', [0, 0.8, -0.2], [0, 0.76, -0.36], 0.038, 0.038, COR.dorso);
  c.carne('neck1', [0, 0.73, 0.29], [0, 0.8, 0.45], 0.105, 0.08, COR.pelo, { sx: 0.8 });
  c.carne('neck2', [0, 0.8, 0.45], [0, 0.85, 0.57], 0.08, 0.07, COR.pelo, { sx: 0.84 });
  c.carne('neck1', [0, 0.83, 0.3], [0, 0.88, 0.5], 0.04, 0.04, COR.dorso);

  /* os dois lados do costelado sem couro: costela, e entre elas o buraco */
  for (const s of [1, -1]) {
    const f = c.em('chest');
    f.pintar([s * 0.11, 0.69, 0.13], [0.06, 0.13, 0.15], COR.carne);
    f.cavar([s * 0.13, 0.69, 0.12], [0.055, 0.095, 0.11]);
    f.pintar([s * 0.06, 0.69, 0.12], [0.04, 0.1, 0.12], COR.fundo);
    for (let i = 0; i < 4; i++) {
      const z = 0.2 - i * 0.056;
      f.risco([s * 0.085, 0.79, z + 0.012], [s * 0.118, 0.7, z - 0.004], COR.osso);
      f.risco([s * 0.118, 0.7, z - 0.004], [s * 0.07, 0.6, z - 0.02], COR.osso, COR.velho);
    }
  }
  /* barriga aberta, tripa pendurada */
  c.corta([0.09, 0.66, 0.02], [0.08, 0.66, -0.08], 0.075, 0.06, COR.viva);
  c.carne('tripa1', [0.05, 0.63, -0.01], [0.055, 0.5, -0.03], 0.034, 0.028, COR.carne);
  c.carne('tripa2', [0.055, 0.5, -0.03], [0.03, 0.38, 0.0], 0.028, 0.018, COR.viva);
  c.em('tripa1').bola([0.06, 0.55, -0.02], 0.038, COR.lingua);

  /* vértebras que furaram o couro e a crina eriçada */
  for (let i = 0; i < 8; i++) {
    const z = 0.22 - i * 0.068,
      f = c.em(z > 0.03 ? 'chest' : 'hips');
    f.risco([0, 0.81, z], [0, 0.95 - i * 0.009, z - 0.07], COR.velho, COR.osso);
  }
  for (let i = 0; i < 26; i++) {
    const u = i / 25,
      z = 0.54 - u * 0.5,
      f = c.em(u < 0.42 ? 'neck1' : 'chest'),
      x = ((i * 7) % 5) * 0.012 - 0.024,
      y = 0.9 - u * 0.04,
      l = (0.17 - u * 0.08) * (0.7 + ((i * 3) % 4) * 0.14);
    f.risco([x, y, z], [x * 2.2, y + l * 0.7, z - l * 0.8], i % 3 ? COR.dorso : COR.meia);
  }
}

function cabeca(c) {
  c.carne('head', [0, 0.875, 0.59], [0, 0.865, 0.66], 0.078, 0.064, COR.pelo);
  /* focinho comprido, em cima e embaixo, com a boca escancarada */
  const h = c.em('head'),
    q = c.em('jaw');
  h.tubo([0, 0.85, 0.68], [0, 0.825, 0.89], 0.046, 0.03, COR.dorso);
  h.caixa([-0.045, 0.795, 0.64], [0.045, 0.835, 0.86], COR.pelo2);
  q.tubo([0, 0.775, 0.64], [0, 0.72, 0.84], 0.03, 0.02, COR.pelo2);
  q.caixa([-0.03, 0.75, 0.66], [0.03, 0.772, 0.8], COR.carne);
  /* lado esquerdo da cara sem couro: osso, órbita funda e dentes até a raiz */
  h.pintar([0.06, 0.85, 0.74], [0.06, 0.075, 0.16], COR.osso);
  h.pintar([0.06, 0.88, 0.62], [0.05, 0.05, 0.05], COR.carne);
  h.cavar([0.08, 0.885, 0.69], [0.03, 0.03, 0.03]).pintar([0.055, 0.885, 0.69], [0.04, 0.04, 0.04], COR.fundo);
  for (const s of [1, -1]) {
    h.bola([s * 0.05, 0.835, 0.64], [0.036, 0.03, 0.045], s > 0 ? COR.carne : COR.pelo);
    h.risco([s * 0.04, 0.925, 0.7], [s * 0.065, 0.915, 0.65], COR.dorso);
    /* presas grandes e fileiras tortas */
    h.risco([s * 0.042, 0.8, 0.85], [s * 0.048, 0.73, 0.86], COR.velho, COR.osso);
    q.risco([s * 0.034, 0.745, 0.81], [s * 0.04, 0.815, 0.825], COR.velho, COR.osso);
    for (let i = 0; i < 4; i++) {
      const z = 0.69 + i * 0.042;
      h.risco([s * 0.042, 0.8, z], [s * 0.042, i % 2 ? 0.77 : 0.758, z], COR.osso);
      q.risco([s * 0.03, 0.76 - i * 0.008, z - 0.01], [s * 0.032, 0.79 - i * 0.006 + (i % 2) * 0.012, z - 0.01], COR.velho);
    }
  }
  h.bola([0, 0.83, 0.91], 0.022, 0x0c0808);
  c.em('lingua1').tubo([0, 0.755, 0.75], [0.012, 0.715, 0.815], 0.018, 0.018, COR.lingua);
  c.em('lingua2').tubo([0.012, 0.715, 0.815], [0.02, 0.63, 0.84], 0.018, 0.012, COR.lingua);
  /* orelhas: uma inteira, outra comida */
  c.em('earL').tubo([0.045, 0.92, 0.58], [0.07, 0.99, 0.55], 0.028, 0.012, 0x5a1812);
  c.em('earR').tubo([-0.045, 0.92, 0.58], [-0.085, 1.06, 0.53], 0.034, 0.006, COR.dorso);
  c.aceso('head', [0.06, 0.885, 0.695], 0xff3010, 3);
  c.aceso('head', [-0.06, 0.885, 0.695], 0xff3010, 3);
}

/* pata: palma e quatro dedos com garra */
function pata(c, o, x, z) {
  c.carne(o, [x, 0.04, z], [x, 0.034, z + 0.03], 0.038, 0.036, COR.meia);
  const f = c.em(o);
  for (const d of [-1, 0, 1]) f.risco([x + d * U, 0.02, z + 0.045], [x + d * U * 1.3, 0.01, z + 0.08], COR.meia, COR.velho);
}

function pernas(c) {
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
    c.carne('chest', [s * 0.07, 0.77, 0.2], f[0], 0.062, 0.057, COR.pelo, { sx: 0.7 });
    c.carne(`f${l}Up`, f[0], f[1], 0.058, 0.038, COR.pelo);
    c.carne(`f${l}Mid`, f[1], f[2], 0.046, 0.028, COR.pelo2);
    c.carne(`f${l}Low`, f[2], f[3], 0.03, 0.027, COR.meia);
    pata(c, `f${l}Paw`, f[3][0], 0.255);
    c.carne(`b${l}Up`, [s * 0.075, 0.68, -0.26], [s * 0.1, 0.49, -0.18], 0.098, 0.048, COR.pelo, { sx: 0.65 });
    c.carne(`b${l}Up`, [s * 0.085, 0.64, -0.36], [s * 0.1, 0.45, -0.24], 0.052, 0.032, COR.pelo2, { sx: 0.7 });
    c.carne(`b${l}Mid`, b[1], b[2], 0.055, 0.026, COR.pelo2);
    c.carne(`b${l}Low`, [b[2][0], 0.262, -0.418], b[2], 0.02, 0.028, COR.meia);
    c.carne(`b${l}Low`, b[2], b[3], 0.028, 0.026, COR.meia);
    pata(c, `b${l}Paw`, b[3][0], -0.355);
  }
  /* perna da frente esquerda roída até o osso */
  const m = c.em('flMid');
  m.pintar([0.115, 0.31, 0.2], [0.05, 0.1, 0.05], COR.carne).cavar([0.14, 0.31, 0.2], [0.028, 0.085, 0.045]);
  m.risco([0.118, 0.4, 0.2], [0.115, 0.22, 0.215], COR.osso);
}

function makeCachorro() {
  const c = new CorpoCubos();
  esqueleto(c);
  tronco(c);
  cabeca(c);
  pernas(c);
  for (let i = 0; i < 4; i++) {
    const r = [0.04, 0.046, 0.04, 0.028, 0.016];
    c.carne('tail' + (i + 1), RABO[i], RABO[i + 1], r[i], r[i + 1], i > 1 ? COR.dorso : COR.pelo);
  }
  c.tufos('chest', 70, COR.dorso);
  c.tufos('neck1', 30, COR.meia);
  c.tufos('pelve', 30, COR.dorso);
  c.tufos('tail2', 14, COR.dorso);
  c.tufos('tail3', 14, COR.meia);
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
