// Queixada corrompida, em cubos: um muro de carne podre, presas atravessando a cara e osso saindo das costas.
import { CorpoCubos } from '../core/corpo-cubos.js';
import { molas } from '../anim/molas.js';

const COR = {
  pelo: 0x4c4440,
  pelo2: 0x37302e,
  dorso: 0x1c1717,
  barriga: 0x57403a,
  queixo: 0xb9a78a,
  perna: 0x2e2522,
  osso: 0xd6c8a2,
  velho: 0x97804f,
  carne: 0x8c1d16,
  viva: 0xb63a28,
  fundo: 0x2e0504,
  verde: 0x5c6638,
  focinho: 0x80443c,
  casco: 0x171110,
  baba: 0x7e4a42,
};

function esqueleto(c) {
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
  c.osso('earL', 'head', [0.08, 0.735, 0.43]);
  c.osso('earR', 'head', [-0.08, 0.735, 0.43]);
}

function tronco(c) {
  /* corpo arqueado, cernelha enorme */
  c.carne('chest', [0, 0.63, 0.2], [0, 0.6, -0.02], 0.21, 0.2, COR.pelo, { sx: 0.82 });
  c.carne('chest', [0, 0.8, 0.19], [0, 0.76, -0.02], 0.1, 0.085, COR.dorso);
  c.carne('chest', [0, 0.47, 0.2], [0, 0.46, 0.0], 0.1, 0.11, COR.barriga);
  c.carne('hips', [0, 0.57, 0.02], [0, 0.56, -0.17], 0.185, 0.175, COR.pelo, { sx: 0.85 });
  c.carne('hips', [0, 0.72, 0.0], [0, 0.69, -0.18], 0.065, 0.062, COR.dorso);
  c.carne('pelve', [0, 0.58, -0.17], [0, 0.53, -0.31], 0.175, 0.125, COR.pelo2, { sx: 0.85 });
  c.carne('neck1', [0, 0.65, 0.25], [0, 0.63, 0.37], 0.18, 0.15, COR.pelo, { sx: 0.84 });
  c.carne('neck2', [0, 0.64, 0.35], [0, 0.63, 0.44], 0.148, 0.128, COR.pelo2, { sx: 0.86 });
  /* manchas de podridão */
  c.em('chest').pintar([0.15, 0.72, 0.18], [0.06, 0.07, 0.07], COR.verde).pintar([-0.14, 0.52, 0.05], [0.07, 0.06, 0.08], COR.verde);
  c.em('neck1').pintar([-0.14, 0.7, 0.3], [0.05, 0.05, 0.06], COR.carne);

  /* flanco esquerdo aberto, com o costelado à mostra */
  const f = c.em('chest');
  f.pintar([0.17, 0.6, 0.06], [0.08, 0.15, 0.17], COR.viva);
  f.pintar([0.15, 0.6, 0.06], [0.08, 0.125, 0.14], COR.fundo);
  f.cavar([0.185, 0.59, 0.06], [0.07, 0.11, 0.125]);
  for (let i = 0; i < 4; i++) {
    const z = 0.16 - i * 0.062;
    f.risco([0.12, 0.72, z + 0.012], [0.17, 0.61, z - 0.006], COR.osso);
    f.risco([0.17, 0.61, z - 0.006], [0.11, 0.5, z - 0.024], COR.osso, COR.velho);
  }
  f.bola([0.1, 0.52, 0.03], 0.045, COR.carne).bola([0.11, 0.5, 0.1], 0.036, COR.viva);
  /* anca direita comida até o osso */
  const p = c.em('pelve');
  p.pintar([-0.14, 0.58, -0.23], [0.07, 0.09, 0.1], COR.carne);
  p.cavar([-0.17, 0.58, -0.23], [0.06, 0.065, 0.075]);
  p.risco([-0.12, 0.65, -0.18], [-0.13, 0.5, -0.28], COR.osso);

  /* crista de cerda e estacas de osso que rasgaram a paleta */
  for (let i = 0; i < 34; i++) {
    const u = i / 33,
      z = 0.42 - u * 0.66,
      y = u < 0.15 ? 0.74 + u * 0.65 : 0.855 - Math.max(0, u - 0.25) * 0.16,
      osso = u < 0.15 ? 'neck2' : u < 0.28 ? 'neck1' : u < 0.68 ? 'chest' : 'hips',
      l = 0.2 * (0.5 + Math.sin(Math.min(1, u * 1.6) * Math.PI) * 0.55) * (0.75 + ((i * 3) % 4) * 0.13),
      x = (((i * 7) % 5) - 2) * 0.022;
    c.em(osso).risco([x, y - 0.02, z], [x * 2.1, y + l * 0.75, z - l * 0.75], COR.dorso, i % 4 ? COR.dorso : 0x6b625a);
  }
  for (const [x, y, z, dx, dy] of [
    [-0.12, 0.76, 0.17, -0.12, 0.17],
    [-0.15, 0.7, 0.05, -0.17, 0.1],
    [0.11, 0.79, 0.04, 0.1, 0.19],
    [0.07, 0.75, -0.1, 0.07, 0.13],
  ]) {
    const e = c.em('chest');
    e.tubo([x, y - 0.03, z], [x + dx * 0.4, y + dy * 0.4, z - 0.03], 0.03, 0.022, COR.velho);
    e.risco([x + dx * 0.4, y + dy * 0.4, z - 0.03], [x + dx, y + dy, z - 0.08], COR.osso);
    e.pintar([x, y, z], [0.05, 0.05, 0.05], COR.carne);
  }
}

function cabeca(c) {
  c.carne('head', [0, 0.65, 0.45], [0, 0.6, 0.57], 0.115, 0.09, COR.pelo);
  c.carne('head', [0, 0.605, 0.56], [0, 0.545, 0.79], 0.08, 0.052, COR.dorso);
  c.carne('jaw', [0, 0.49, 0.49], [0, 0.43, 0.72], 0.058, 0.034, COR.queixo);
  const h = c.em('head'),
    q = c.em('jaw');
  q.caixa([-0.045, 0.47, 0.54], [0.045, 0.495, 0.72], COR.carne);
  /* cara rachada: metade do focinho sem couro */
  h.pintar([-0.07, 0.6, 0.66], [0.055, 0.07, 0.13], COR.osso);
  h.pintar([-0.08, 0.66, 0.53], [0.05, 0.05, 0.05], COR.carne);
  h.caixa([-0.062, 0.515, 0.79], [0.062, 0.585, 0.83], COR.focinho);
  for (const s of [1, -1]) {
    h.ponto([s * 0.028, 0.55, 0.835], 0x160808);
    h.bola([s * 0.08, 0.56, 0.5], [0.05, 0.045, 0.07], COR.queixo);
    /* testa franzida por cima do olho */
    h.risco([s * 0.03, 0.69, 0.57], [s * 0.1, 0.7, 0.51], COR.dorso);
    /* quatro presas de cada lado: as da natureza e as que cresceram erradas */
    const presa = (f, a, m, b) => f.tubo(a, m, 0.022, 0.016, COR.velho).risco(m, b, COR.osso);
    presa(h, [s * 0.065, 0.53, 0.72], [s * 0.115, 0.55, 0.77], [s * 0.12, 0.66, 0.76]);
    presa(q, [s * 0.05, 0.45, 0.69], [s * 0.095, 0.51, 0.74], [s * 0.085, 0.67, 0.72]);
    presa(h, [s * 0.075, 0.54, 0.62], [s * 0.13, 0.54, 0.65], [s * 0.15, 0.62, 0.62]);
    for (let i = 0; i < 4; i++) {
      h.risco([s * 0.045, 0.535, 0.6 + i * 0.048], [s * 0.048, i % 2 ? 0.505 : 0.49, 0.6 + i * 0.048], COR.osso);
      q.risco([s * 0.038, 0.48, 0.58 + i * 0.044], [s * 0.04, 0.505 + (i % 2) * 0.014, 0.58 + i * 0.044], COR.velho);
    }
  }
  c.em('earL').tubo([0.08, 0.73, 0.43], [0.13, 0.81, 0.4], 0.032, 0.01, COR.dorso);
  c.em('earR').tubo([-0.08, 0.73, 0.43], [-0.1, 0.78, 0.4], 0.03, 0.022, COR.carne);
  /* três olhos: o terceiro nasceu onde não devia */
  for (const s of [1, -1]) c.aceso('head', [s * 0.085, 0.655, 0.6], 0xffa010, 3);
  c.aceso('head', [0.09, 0.61, 0.555], 0xffa010, 2.4);
  c.em('baba1').tubo([0.03, 0.43, 0.7], [0.03, 0.37, 0.7], 0.012, 0.01, COR.baba);
  c.em('baba2').tubo([0.03, 0.37, 0.7], [0.03, 0.29, 0.7], 0.01, 0.016, COR.baba);
}

function pernas(c) {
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
    c.carne(`f${l}Up`, [s * 0.1, 0.6, 0.2], [s * 0.125, 0.4, 0.16], 0.1, 0.055, COR.pelo, { sx: 0.68 });
    c.carne(`f${l}Mid`, f[1], f[2], 0.062, 0.032, COR.perna);
    c.carne(`f${l}Low`, f[2], f[3], 0.034, 0.03, COR.perna);
    c.carne(`b${l}Up`, [s * 0.09, 0.54, -0.2], [s * 0.125, 0.39, -0.16], 0.118, 0.062, COR.pelo2, { sx: 0.68 });
    c.carne(`b${l}Mid`, b[1], b[2], 0.068, 0.033, COR.perna);
    c.carne(`b${l}Low`, b[2], b[3], 0.034, 0.03, COR.perna);
    /* casco fendido */
    for (const [n, q] of [
      ['f', f[3]],
      ['b', b[3]],
    ])
      for (const d of [-1, 1])
        c.em(`${n}${l}Paw`).tubo([q[0] + d * 0.022, 0.05, q[2] + 0.01], [q[0] + d * 0.026, 0.015, q[2] + 0.05], 0.022, 0.028, COR.casco);
  }
}

function makeQueixada() {
  const c = new CorpoCubos();
  esqueleto(c);
  tronco(c);
  cabeca(c);
  pernas(c);
  c.carne('tail1', [0, 0.63, -0.42], [0, 0.57, -0.47], 0.03, 0.024, COR.dorso);
  c.carne('tail2', [0, 0.57, -0.47], [0, 0.5, -0.49], 0.024, 0.016, COR.dorso);
  c.tufos('chest', 110, COR.dorso, [0, 0.3, -1]);
  c.tufos('hips', 60, COR.pelo2, [0, 0.3, -1]);
  c.tufos('neck1', 40, COR.dorso, [0, 0.4, -1]);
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
