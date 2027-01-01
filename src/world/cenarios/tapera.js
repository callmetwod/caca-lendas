// Tapera: casa de pau a pique largada no meio da roça, com o barro caindo e a luz acesa sem ninguém.
import { rnd } from '../../core/toolkit.js';
import { aceso, anel, chao, molde, naFrente, obra, ruido } from './base.js';
import { arvore, capim, caveira, ossos, pedra } from './comuns.js';

const BARRO = 0x8c5a38,
  VARA = 0x3a2616,
  PALHA = [0x8a6e34, 0x6e5628, 0x9c8040];

function casa(f) {
  /* paredes de barro, com o trançado de varas aparecendo onde ele caiu */
  for (const [a, b] of [
    [
      [-1.9, 0, -0.08],
      [1.9, 1.9, 0.08],
    ],
    [
      [-1.9, 0, -1.6],
      [-1.74, 1.9, 0],
    ],
    [
      [1.74, 0, -1.6],
      [1.9, 1.9, 0],
    ],
  ])
    f.caixa(a, b, BARRO);
  for (let i = 0; i < 26; i++)
    f.pintar([rnd(-1.9, 1.9), rnd(0, 1.9), 0.05], [rnd(0.15, 0.4), rnd(0.1, 0.3), 0.2], rnd() < 0.5 ? 0x754a30 : 0xa06c44);
  for (const [x, y, rx, ry] of [
    [-1.35, 0.6, 0.45, 0.55],
    [1.5, 1.45, 0.4, 0.45],
    [0.75, 0.25, 0.3, 0.22],
  ]) {
    f.cavar([x, y, 0], [rx, ry, 0.3]);
    for (let vx = x - rx; vx <= x + rx; vx += 0.21) f.tubo([vx, y - ry, -0.03], [vx, y + ry, -0.03], 0.03, 0.03, VARA);
    for (let vy = y - ry + 0.1; vy <= y + ry; vy += 0.24) f.tubo([x - rx, vy, 0.04], [x + rx, vy, 0.04], 0.025, 0.025, 0x5a3c22);
  }
  /* porta escura e janela */
  f.cavar([-0.35, 0.65, 0], [0.01, 0.01, 0.01]);
  f.caixa([-0.7, 0, -0.1], [0, 1.4, 0.1], 0x0a0605);
  f.caixa([-0.78, 0, 0.06], [-0.7, 1.48, 0.14], VARA)
    .caixa([0, 0, 0.06], [0.08, 1.48, 0.14], VARA)
    .caixa([-0.78, 1.4, 0.06], [0.08, 1.5, 0.14], VARA);
  f.caixa([0.5, 0.85, 0.06], [1.15, 1.45, 0.12], VARA);
  /* esteios */
  for (const x of [-1.9, 1.9]) f.tubo([x, 0, 0.05], [x, 2.15, 0.05], 0.09, 0.08, VARA);
  /* telhado de palha, afundado de um lado */
  for (let i = 0; i < 520; i++) {
    const x = rnd(-2.2, 2.2),
      t = rnd(0, 1),
      buraco = Math.hypot((x - 1.1) / 0.6, (t - 0.55) / 0.3) < 1,
      afunda = Math.max(0, x - 0.4) * 0.18;
    if (buraco) continue;
    const p = [x, 2.75 - t * 0.85 - afunda, -0.85 + t * 1.25];
    f.risco(p, [x + rnd(-0.05, 0.05), p[1] - 0.22, p[2] + 0.3], t < 0.3 ? 0x4a3a1c : t < 0.65 ? PALHA[1] : PALHA[i % 3]);
  }
  f.tubo([-2.2, 2.75, -0.85], [2.2, 2.4, -0.85], 0.07, 0.07, VARA);
  /* mão de sangue do lado da porta */
  f.pintar([0.3, 1.0, 0.1], [0.08, 0.09, 0.1], 0x5a0c08);
  for (const d of [-0.07, -0.02, 0.03, 0.08]) f.pintar([0.3 + d, 1.13, 0.1], [0.022, 0.08, 0.1], 0x5a0c08);
  f.pintar([0.32, 0.8, 0.1], [0.025, 0.2, 0.1], 0x42080a);
}

const mourao = () =>
  molde((f) => {
    f.tubo([0, 0, 0], [rnd(-0.05, 0.05), 0.85, rnd(-0.05, 0.05)], 0.08, 0.06, VARA);
  });

function montar(g) {
  chao(g, (x, z) => {
    const n = ruido(x, z),
      terreiro = Math.hypot(x * 0.9, z + 1.2) < 3.6;
    if (terreiro) return [0, n > 0.8 ? 0x6a462e : n > -0.6 ? 0x573a26 : 0x4a3122];
    /* leiras da roça abandonada */
    const leira = Math.floor(x / 0.5) % 2 === 0;
    return [leira && n > -0.6 ? 1 : 0, leira ? (n > 0.5 ? 0x3a301e : 0x30281a) : n > 0.6 ? 0x332a1a : 0x2a2216];
  });
  obra(g, casa, [0.1, 0, -4.4], 0, {}, 0.065);
  /* lampião aceso na parede e brasa lá dentro */
  obra(g, (f) => f.caixa([-0.07, 0, -0.07], [0.07, 0.18, 0.07], 0xffb040), [0.35, 1.35, -4.15], 0, aceso(0xd07010, 2.4), 0.05);
  obra(
    g,
    (f) => {
      f.bola([-0.09, 0, 0], 0.035, 0xffe080).bola([0.09, 0, 0], 0.035, 0xffe080);
    },
    [-0.22, 0.95, -4.28],
    0,
    aceso(0xffd040, 3),
    0.045,
  );
  const cerca = mourao();
  for (let z = -8; z < 4; z += 0.9) for (const x of [-3.3, 3.3]) if (rnd() < 0.85) cerca(g, [x + rnd(-0.1, 0.1), 0, z]);
  obra(g, (f) => {
    for (const x of [-3.3, 3.3]) {
      f.tubo([x, 0.6, -8], [x, 0.55, -3], 0.035, 0.035, 0x4a321e).tubo([x, 0.55, -2], [x, 0.35, 3], 0.035, 0.035, 0x4a321e);
    }
  });
  /* poço de pedra com a corda esticada */
  obra(
    g,
    (f) => {
      f.tubo([0, 0, 0], [0, 0.62, 0], 0.56, 0.56, 0x5a554c).cavar([0, 0.62, 0], [0.4, 0.5, 0.4]);
      for (let i = 0; i < 24; i++) f.pintar([rnd(-0.6, 0.6), rnd(0, 0.6), rnd(-0.6, 0.6)], [0.14, 0.09, 0.14], 0x464239);
      for (const x of [-0.55, 0.55]) f.tubo([x, 0, 0], [x, 1.5, 0], 0.06, 0.06, VARA);
      f.tubo([-0.65, 1.5, 0], [0.65, 1.5, 0], 0.06, 0.06, VARA).risco([0.1, 1.5, 0], [0.1, 0.45, 0], 0x9a8a60);
    },
    [2.2, 0, -1.9],
    0.3,
  );
  /* varal com pano encardido */
  obra(
    g,
    (f) => {
      for (const x of [-1.2, 1.2]) f.tubo([x, 0, 0], [x, 1.5, 0], 0.05, 0.04, VARA);
      f.risco([-1.2, 1.45, 0], [1.2, 1.4, 0], 0x8a7a58);
      for (const [x, w, h, cor] of [
        [-0.7, 0.5, 0.75, 0xb8ae98],
        [0.1, 0.35, 0.5, 0x6a1a14],
        [0.65, 0.4, 0.62, 0xa89e88],
      ]) {
        f.caixa([x - w / 2, 1.42 - h, -0.03], [x + w / 2, 1.42, 0.03], cor);
        f.cavar([x + w * 0.3, 1.42 - h, 0], [0.09, 0.2, 0.2]).pintar([x - 0.05, 1.42 - h * 0.7, 0], [0.1, 0.16, 0.1], 0x4a0c08);
      }
    },
    [-2.1, 0, -2.2],
    0.75,
  );
  /* pilão e machado no toco */
  obra(
    g,
    (f) => {
      f.tubo([0, 0, 0], [0, 0.5, 0], 0.22, 0.25, 0x5a3a22).cavar([0, 0.52, 0], [0.15, 0.14, 0.15]);
      f.tubo([0.05, 0.4, 0], [0.4, 1.05, 0.1], 0.05, 0.05, 0x7a5432);
    },
    [-2.4, 0, 1.2],
  );
  const seca = arvore(0x2c1e16, 0x1c120e, 3.6);
  seca(g, [-3.9, 0, -6.6]);
  seca(g, [4.2, 0, -8.5]);
  seca(g, [1.8, 0, -11]);
  const mato = capim(0x5a4a24, 0x9a8444);
  for (let i = 0; i < 160; i++) {
    const p = anel(3, 9);
    mato(g, p, undefined, naFrente(p[0], p[2]) ? 0.6 : 1.1);
  }
  const pedras = pedra(0x55483a, 0x38302a);
  for (let i = 0; i < 10; i++) pedras(g, anel(2.2, 6), undefined, rnd(0.5, 1));
  /* penas e sangue no terreiro */
  obra(
    g,
    (f) => {
      for (let i = 0; i < 50; i++) {
        const a = [rnd(-0.9, 0.9), 0.02, rnd(-0.7, 0.7)];
        f.risco(a, [a[0] + rnd(-0.1, 0.1), 0.02, a[2] + rnd(-0.1, 0.1)], i % 3 ? 0xcabfa6 : 0x6a0e0a);
      }
      for (let i = 0; i < 8; i++) f.bola([rnd(-0.4, 0.4), -0.005, rnd(-0.3, 0.3)], [rnd(0.08, 0.22), 0.03, rnd(0.06, 0.18)], 0x42080a);
    },
    [1.4, 0, 1.4],
  );
  caveira()(g, [-2.9, 0.85, -0.4], 0.9);
  ossos()(g, [2.6, 0, 2.4]);
}

const tapera = {
  nome: 'B. Tapera',
  desc: 'casa de pau a pique largada na roça: a luz está acesa e não tem ninguém',
  ceu: { fundo: 0x0a0b16, cima: 0x8090c8, baixo: 0x3a2010, f: 2 },
  lua: { cor: 0x9fb4e8, f: 2.2 },
  contra: { cor: 0xc4603a, f: 2 },
  fogo: { cor: 0xffa040, f: 1.2, pos: [0.4, 1.5, -3.4] },
  montar,
};

export { tapera };
