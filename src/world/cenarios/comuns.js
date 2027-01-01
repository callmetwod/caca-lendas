// Miudezas que aparecem em mais de um cenário.
import { rnd } from '../../core/toolkit.js';
import { molde } from './base.js';

/* mato é miúdo e são muitos: não faz sombra */
const capim = (cor, ponta) => {
  const repetir = molde((f) => {
    for (let i = 0; i < 9; i++) {
      const x = rnd(-0.18, 0.18),
        z = rnd(-0.18, 0.18),
        h = rnd(0.12, 0.42);
      f.risco([x, 0, z], [x + rnd(-0.12, 0.12), h, z + rnd(-0.12, 0.12)], cor, ponta);
    }
  });
  return (...args) => {
    repetir(...args).castShadow = false;
  };
};
const pedra = (cor, escuro) =>
  molde((f) => {
    f.bola([0, 0.05, 0], [0.26, 0.17, 0.2], cor)
      .bola([0.14, 0.03, 0.1], [0.14, 0.1, 0.12], escuro)
      .pintar([0, 0.2, 0], [0.16, 0.08, 0.14], escuro);
  });
const caveira = () =>
  molde(
    (f) => {
      f.bola([0, 0.12, 0], [0.13, 0.12, 0.14], 0xcfc3a6).caixa([-0.07, 0, 0.02], [0.07, 0.07, 0.15], 0xb5a688);
      f.cavar([-0.055, 0.12, 0.13], [0.04, 0.04, 0.05]).cavar([0.055, 0.12, 0.13], [0.04, 0.04, 0.05]);
      f.pintar([0.06, 0.2, 0], [0.07, 0.05, 0.08], 0x5a1a12);
    },
    {},
    0.035,
  );
const ossos = () =>
  molde(
    (f) => {
      for (let i = 0; i < 4; i++) {
        const a = [rnd(-0.3, 0.3), 0.03, rnd(-0.3, 0.3)],
          b = [a[0] + rnd(-0.3, 0.3), 0.03, a[2] + rnd(-0.3, 0.3)];
        f.risco(a, b, 0xb9ad93).bola(a, 0.035, 0xcfc3a6).bola(b, 0.035, 0xcfc3a6);
      }
    },
    {},
    0.04,
  );
/* árvore seca retorcida */
const arvore = (cor, escuro, altura = 3, u = 0.1) =>
  molde(
    (f) => {
      (function galho(p, dir, len, r, nivel) {
        const q = p.map((v, i) => v + dir[i] * len);
        f.tubo(p, q, r, r * 0.65, nivel % 2 ? cor : escuro);
        if (nivel <= 0) return;
        for (let i = 0; i < (nivel > 2 ? 3 : 2); i++) {
          const d = [rnd(-1, 1), rnd(0.1, 1), rnd(-1, 1)],
            n = Math.hypot(...d);
          galho(
            p.map((v, j) => v + dir[j] * len * rnd(0.6, 1)),
            d.map((v) => v / n),
            len * rnd(0.55, 0.75),
            r * 0.55,
            nivel - 1,
          );
        }
      })([0, 0, 0], [0, 1, 0], altura * 0.55, altura * 0.085, 3);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.28;
        f.tubo([0, 0.25, 0], [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6], altura * 0.05, 0.03, escuro);
      }
    },
    {},
    u,
  );

export { arvore, capim, caveira, ossos, pedra };
