// A mata do menu: tronco atrás de tronco, copa fechada e uma trilha por onde o cachorro passa.
import { rnd } from '../../core/toolkit.js';
import { aceso, chao, molde, obra, ruido } from './base.js';
import { capim, pedra } from './comuns.js';

const CASCA = 0x3a2c20,
  SULCO = 0x241a12,
  FOLHA = [0x1f3a22, 0x2c4a26, 0x17301f];

function tronco(grossura, altura) {
  return molde(
    (f) => {
      const t = rnd(-0.25, 0.25);
      f.tubo([0, 0, 0], [t, altura, rnd(-0.2, 0.2)], grossura, grossura * 0.7, CASCA);
      for (let i = 0; i < 14; i++) {
        const a = rnd(0, 6.28),
          y = rnd(0, altura * 0.8);
        f.pintar([Math.cos(a) * grossura, y, Math.sin(a) * grossura], [0.05, rnd(0.2, 0.6), 0.05], SULCO);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * 6.28 + rnd(-0.4, 0.4);
        f.tubo([0, 0.3, 0], [Math.cos(a) * grossura * 2.6, 0, Math.sin(a) * grossura * 2.6], grossura * 0.45, 0.03, SULCO);
      }
      for (let i = 0; i < 3; i++) {
        const y = rnd(1.6, altura - 0.4),
          a = rnd(0, 6.28),
          p = [Math.cos(a) * rnd(0.5, 1), y + rnd(0.2, 0.6), Math.sin(a) * rnd(0.3, 0.7)];
        f.tubo([t * (y / altura), y, 0], p, grossura * 0.3, 0.03, CASCA);
        f.bola(p, [rnd(0.35, 0.6), rnd(0.2, 0.35), rnd(0.3, 0.5)], FOLHA[i]);
      }
      /* cipó caindo */
      const x = rnd(-0.6, 0.6);
      f.risco([x, altura * 0.8, 0.2], [x + rnd(-0.3, 0.3), rnd(0.8, 1.8), 0.3], 0x35502a);
    },
    {},
    0.09,
  );
}

const moita = (cor) =>
  molde(
    (f) => {
      for (let i = 0; i < 6; i++) f.bola([rnd(-0.4, 0.4), rnd(0.1, 0.4), rnd(-0.3, 0.3)], rnd(0.16, 0.34), cor);
      for (let i = 0; i < 40; i++) f.cavar([rnd(-0.7, 0.7), rnd(0, 0.7), rnd(-0.6, 0.6)], [0.09, 0.09, 0.09]);
    },
    {},
    0.08,
  );

function montar(g) {
  chao(g, (x, z) => {
    const n = ruido(x, z),
      trilha = Math.abs(z + 2.6 + Math.sin(x * 0.5) * 0.4) < 0.8 || Math.hypot(x + 0.5, z) < 1.4;
    if (trilha) return [0, n > 0.8 ? 0x4a3626 : n > -0.6 ? 0x3a2a1e : 0x2f2218];
    return [n > 1 ? 1 : 0, n > 0.4 ? 0x1c2a18 : n > -0.8 ? 0x182014 : 0x20180f];
  });
  /* fileiras de tronco, cada vez mais juntas para o fundo não ter buraco */
  const troncos = [tronco(0.22, 5.2), tronco(0.3, 6), tronco(0.17, 4.6), tronco(0.25, 5.6)];
  let n = 0;
  for (const [z, passo] of [
    [-4.2, 1.7],
    [-5.6, 1.3],
    [-7.2, 1.1],
    [-9, 1],
    [-11.2, 0.9],
    [-13.5, 0.9],
  ])
    for (let x = -10; x <= 10; x += passo) troncos[n++ % 4](g, [x + rnd(-0.35, 0.35), 0, z + rnd(-0.4, 0.4)]);
  for (const x of [-3.1, 3.2]) troncos[1](g, [x, 0, -1.2]);
  const moitas = FOLHA.map(moita);
  for (let i = 0; i < 90; i++) moitas[i % 3](g, [rnd(-9, 9), 0, rnd(-12, -3.6)], undefined, rnd(0.7, 1.5));
  for (const [x, z, s] of [
    [-2.4, -0.6, 1],
    [2.5, -0.2, 1.1],
    [-2.9, 1.4, 0.8],
    [2.9, 1.7, 0.9],
  ])
    moitas[0](g, [x, 0, z], undefined, s);
  const mato = capim(0x2a4020, 0x5a7440);
  for (let i = 0; i < 220; i++) {
    const p = [rnd(-6, 6), 0, rnd(-5, 4)];
    if (Math.abs(p[2] + 2.6) > 0.8 && Math.hypot(p[0] + 0.5, p[2]) > 1.3) mato(g, p, undefined, rnd(0.6, 1.2));
  }
  const pedras = pedra(0x3c4038, 0x282c24);
  for (let i = 0; i < 14; i++) pedras(g, [rnd(-4, 4), 0, rnd(-4, 2)], undefined, rnd(0.4, 1));
  /* vaga-lumes */
  for (let i = 0; i < 14; i++)
    obra(g, (f) => f.bola([0, 0, 0], 0.025, 0xd8ff90), [rnd(-3, 3), rnd(0.5, 2.6), rnd(-6, -1)], 0, aceso(0x90d030, 2.5), 0.04);
}

const mata = {
  ceu: { fundo: 0x08100f, cima: 0x86a8b0, baixo: 0x241c10, f: 1.9 },
  lua: { cor: 0xaecbe0, f: 2.4 },
  contra: { cor: 0x4a8a78, f: 1.8 },
  fogo: { cor: 0xffa040, f: 0.9, pos: [-0.6, 1.4, 1.2] },
  montar,
};

export { mata };
