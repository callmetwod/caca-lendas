// Cruzeiro de beira de estrada: capelinha caiada, covas rasas e vela derretida. Estrada de terra vermelha.
import { rnd } from '../../core/toolkit.js';
import { aceso, anel, chao, molde, naFrente, obra, ruido } from './base.js';
import { arvore, capim, caveira, ossos, pedra } from './comuns.js';

const CAL = 0xc9c4b4,
  MADEIRA = 0x4a3220;

function capela(f) {
  f.caixa([-1.2, 0, -0.9], [1.2, 2, 0], CAL);
  /* frontão em degraus */
  for (let i = 0; i < 8; i++) f.caixa([-1.2 + i * 0.15, 2 + i * 0.13, -0.16], [1.2 - i * 0.15, 2.13 + i * 0.13, 0], CAL);
  /* telhado de barro */
  for (let i = 0; i < 9; i++)
    f.caixa([-1.3 + i * 0.14, 1.96 + i * 0.12, -1], [1.3 - i * 0.14, 2.08 + i * 0.12, -0.16], i % 2 ? 0x8a3a22 : 0x74301c);
  f.caixa([-1.22, 0, -0.04], [1.22, 0.35, 0.04], 0x2f5a78);
  f.caixa([-0.42, 0, -0.08], [0.42, 1.35, 0.06], 0x2f5a78).caixa([-0.34, 0, -0.5], [0.34, 1.27, 0.1], 0x120a08);
  f.bola([0, 1.33, 0], [0.42, 0.2, 0.08], 0x2f5a78);
  f.caixa([-0.05, 2.95, -0.1], [0.05, 3.55, -0.02], MADEIRA).caixa([-0.24, 3.25, -0.1], [0.24, 3.35, -0.02], MADEIRA);
  /* reboco caído e mofo escorrendo */
  for (let i = 0; i < 16; i++) {
    const x = rnd(-1.2, 1.2),
      y = rnd(0.35, 2.2);
    if (Math.abs(x) < 0.5 && y < 1.6) continue;
    f.pintar([x, y, 0.02], [rnd(0.07, 0.2), rnd(0.05, 0.18), 0.1], rnd() < 0.5 ? 0x8a8474 : 0x9a4a30);
  }
  for (const x of [-1.0, -0.72, 0.82, 1.05]) f.pintar([x, 1.7, 0.02], [0.035, rnd(0.3, 0.6), 0.1], 0x6a6e60);
}
const cruz = () =>
  molde((f) => {
    const h = rnd(0.75, 1.05),
      t = rnd(-0.1, 0.1);
    f.tubo([0, 0, 0], [t, h, 0], 0.05, 0.05, MADEIRA).tubo([t - 0.27, h * 0.72, 0], [t + 0.27, h * 0.72, 0], 0.045, 0.045, 0x5a3e28);
    f.bola([0, 0.02, 0.42], [0.3, 0.14, 0.52], 0x5a2a1a);
  });
const velas = () => {
  const lugares = [];
  for (let i = 0; i < 6; i++) lugares.push([rnd(-0.22, 0.22), rnd(0.1, 0.28), rnd(-0.16, 0.16)]);
  const cera = molde(
      (f) => {
        f.bola([0, 0, 0], [0.28, 0.035, 0.2], 0x8a1a12);
        for (const [x, h, z] of lugares) f.tubo([x, 0, z], [x, h, z], 0.035, 0.035, x > 0 ? 0xd8cfae : 0xa8221a);
      },
      {},
      0.035,
    ),
    chama = molde(
      (f) => {
        for (const [x, h, z] of lugares) f.caixa([x - 0.018, h + 0.03, z - 0.018], [x + 0.018, h + 0.1, z + 0.018], 0xffc050);
      },
      aceso(0xe07818, 2.6),
      0.035,
    );
  return (g, p) => {
    cera(g, p, 0);
    chama(g, p, 0);
  };
};

function montar(g) {
  chao(g, (x, z) => {
    const n = ruido(x, z),
      estrada = Math.abs(x - Math.sin(z * 0.28) * 1.2) < 1.5;
    if (estrada) {
      const sulco = Math.abs(Math.abs(x - Math.sin(z * 0.28) * 1.2) - 0.7) < 0.18;
      return [sulco && n > -0.4 ? -1 : 0, sulco ? 0x38201a : n > 0.7 ? 0x57342a : 0x4a2b22];
    }
    return [n > 0.4 ? 1 : 0, n > 0.9 ? 0x343a2c : n > -0.4 ? 0x262c24 : 0x1e231e];
  });
  obra(g, capela, [-1.5, 0, -5.2], 0.22, {}, 0.065);
  const vela = velas();
  for (const p of [
    [-1.75, 0, -4.6],
    [-0.75, 0, -4.75],
    [1.5, 0, -2.4],
    [2.5, 0, -3.5],
    [-2.5, 0, 0.6],
  ])
    vela(g, p);
  /* o cruzeiro grande */
  obra(
    g,
    (f) => {
      f.caixa([-0.6, 0, -0.5], [0.6, 0.22, 0.5], 0x5e584e).caixa([-0.4, 0.22, -0.32], [0.4, 0.42, 0.32], 0x6a6458);
      f.caixa([-0.08, 0.4, -0.08], [0.08, 3.4, 0.08], MADEIRA).caixa([-0.75, 2.5, -0.07], [0.75, 2.66, 0.07], MADEIRA);
      /* fitas amarradas */
      for (const [x, cor] of [
        [-0.65, 0xb02418],
        [-0.45, 0xd8cfae],
        [0.4, 0x2f5a78],
        [0.62, 0xb02418],
        [0.1, 0x9a7a28],
      ])
        f.risco([x, 2.5, 0.08], [x + rnd(-0.18, 0.18), 2.5 - rnd(0.45, 0.9), 0.1], cor);
    },
    [2, 0, -5.2],
    -0.2,
  );
  vela(g, [1.95, 0.42, -4.95]);
  const cruzes = cruz();
  for (const [x, z] of [
    [-2.6, -2.6],
    [2.4, -0.6],
    [2.9, -5.4],
    [-3.1, -0.8],
    [3.0, 1.4],
    [-2.7, -6.8],
    [1.2, -7.4],
    [3.2, -8.6],
    [-1.2, -8.2],
    [-3.4, 2.2],
    [4.4, -2.5],
    [-4.5, -4],
  ])
    cruzes(g, [x + rnd(-0.15, 0.15), 0, z], rnd(-0.35, 0.35));
  /* cova revirada com um braço saindo */
  obra(
    g,
    (f) => {
      f.bola([0, 0, 0], [0.55, 0.22, 0.85], 0x4a1e12).cavar([0, 0.2, 0.15], [0.28, 0.22, 0.4]);
      f.pintar([0, 0, 0.15], [0.34, 0.2, 0.46], 0x120806);
      f.tubo([0.05, 0, 0.2], [-0.08, 0.5, 0.12], 0.07, 0.055, 0x6a7258).tubo([-0.08, 0.5, 0.12], [0.06, 0.68, 0.22], 0.055, 0.05, 0x7a8264);
      for (const d of [-0.09, -0.02, 0.05, 0.11]) f.risco([0.06, 0.68, 0.22], [0.06 + d, 0.86 - Math.abs(d), 0.3], 0x8a9272, 0x2a1a10);
      f.pintar([-0.06, 0.4, 0.14], [0.09, 0.07, 0.09], 0x5a0c08);
    },
    [-2.2, 0, 2.2],
    0.6,
    {},
    0.05,
  );
  const seca = arvore(0x262026, 0x17131a, 3.8);
  seca(g, [4.1, 0, -6.4]);
  seca(g, [-4.2, 0, -8]);
  seca(g, [-1, 0, -11.5]);
  const mato = capim(0x2c362a, 0x66705a);
  for (let i = 0; i < 130; i++) {
    const p = anel(2.6, 9);
    if (Math.abs(p[0] - Math.sin(p[2] * 0.28) * 1.2) > 1.7) mato(g, p, undefined, naFrente(p[0], p[2]) ? 0.6 : 1);
  }
  const pedras = pedra(0x4c4a48, 0x323032);
  for (let i = 0; i < 14; i++) pedras(g, anel(2, 7), undefined, rnd(0.5, 1.1));
  caveira()(g, [2.2, 0, 1], -0.6);
  ossos()(g, [-1.8, 0, 3.2]);
}

const cruzeiro = {
  nome: 'C. Cruzeiro',
  desc: 'capelinha de beira de estrada, vela derretida e uma cova que não ficou quieta',
  ceu: { fundo: 0x0d0a18, cima: 0x9a8ac8, baixo: 0x2a1418, f: 2 },
  lua: { cor: 0xb8c0ff, f: 2.5 },
  contra: { cor: 0x8a4a9a, f: 1.8 },
  fogo: { cor: 0xff8a30, f: 0.9, pos: [1.7, 1, -2.4] },
  montar,
};

export { cruzeiro };
