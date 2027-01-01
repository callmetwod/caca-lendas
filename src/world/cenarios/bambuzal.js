// Bambuzal: é no gomo do bambu que o Saci nasce. Moitas fechadas, folha seca e gomos rachados.
import { rnd } from '../../core/toolkit.js';
import { aceso, anel, chao, molde, naFrente, obra, ruido } from './base.js';
import { capim, caveira, ossos, pedra } from './comuns.js';

const COLMO = [0x8a9a4a, 0xa0a452, 0x728a48],
  NO = 0x222a18;

/* u maior é menos triângulo: serve para as moitas que a névoa já apaga */
const moita = (u) =>
  molde(
    (f) => {
      for (let i = 0; i < 5; i++) {
        const x = rnd(-0.45, 0.45),
          z = rnd(-0.45, 0.45),
          h = rnd(2.6, 5),
          cor = COLMO[i % 3],
          tx = x * 0.9 + rnd(-0.3, 0.3),
          tz = z * 0.9 + rnd(-0.3, 0.3),
          em = (t) => [x + tx * t * t, h * t, z + tz * t * t];
        for (let s = 0; s < 8; s++) {
          f.tubo(em(s / 8), em((s + 1) / 8), 0.085, 0.078, cor);
          f.bola(em((s + 1) / 8), [0.11, 0.035, 0.11], NO);
          if (s > 4 && rnd() < 0.45) {
            const p = em((s + 1) / 8);
            for (let n = 0; n < 3; n++) {
              const q = [p[0] + rnd(-0.55, 0.55), p[1] + rnd(-0.35, 0.15), p[2] + rnd(-0.55, 0.55)];
              f.risco(p, q, 0x32441f, 0x55602c);
            }
          }
        }
      }
    },
    {},
    u,
  );
const toco = () =>
  molde((f) => {
    for (const [x, z, h] of [
      [0, 0, 0.55],
      [0.24, 0.1, 0.3],
      [-0.16, 0.2, 0.2],
    ]) {
      f.tubo([x, 0, z], [x, h, z], 0.09, 0.09, 0x8a7c46).cavar([x, h, z], [0.05, 0.12, 0.05]);
      f.bola([x, h * 0.5, z], [0.12, 0.03, 0.12], NO);
      /* lasca do corte */
      f.risco([x + 0.08, h, z], [x + 0.1, h + 0.18, z], 0xb5a468);
    }
  });
const folha = (cor) =>
  molde((f) => {
    for (let i = 0; i < 14; i++) {
      const a = [rnd(-0.5, 0.5), 0.01, rnd(-0.5, 0.5)],
        g = rnd(0, 6.28);
      f.risco(a, [a[0] + Math.cos(g) * 0.2, 0.01, a[2] + Math.sin(g) * 0.2], cor);
    }
  });

function montar(g) {
  chao(g, (x, z) => {
    const n = ruido(x, z),
      trilha = Math.abs(x - Math.sin(z * 0.5) * 0.9) < 0.9,
      r = Math.hypot(x, z);
    if (trilha) return [0, n > 0.6 ? 0x35281c : 0x2a2016];
    return [r > 3 && n > 0.8 ? 1 : 0, n > 0.9 ? 0x2a2c1a : n > -0.3 ? 0x1c2416 : 0x161c12];
  });
  const moitas = [moita(0.08), moita(0.08), moita(0.08)],
    longe = [moita(0.12), moita(0.12)];
  /* paredão de bambu nas bordas e ao fundo */
  for (let z = -13; z < 7; z += 0.95)
    for (const lado of [-1, 1])
      moitas[Math.floor(rnd(0, 3))](g, [lado * rnd(3.5, 4.4), 0, z + rnd(-0.3, 0.3)], undefined, naFrente(0, z) ? 0.55 : rnd(0.85, 1.2));
  for (const [x, z] of [
    [-2.6, -6],
    [-1, -8.5],
    [1.4, -9],
    [2.8, -6.4],
    [0.3, -12],
    [-2.4, -11],
    [2.6, -11.5],
    [-5.5, -9],
    [5.5, -9],
    [-2.9, -3.4],
  ])
    (z < -7 ? longe[Math.floor(rnd(0, 2))] : moitas[Math.floor(rnd(0, 3))])(g, [x, 0, z]);
  const tocos = toco();
  for (const p of [
    [-2.1, 0, 1.9],
    [2.4, 0, -1.4],
    [-2.5, 0, -1.2],
    [2.2, 0, 2.8],
    [1.9, 0, -5],
  ])
    tocos(g, p);
  const folhas = [folha(0x58502c), folha(0x423a20)];
  for (let i = 0; i < 70; i++) folhas[i % 2](g, anel(0.5, 8));
  const mato = capim(0x26321a, 0x48542c);
  for (let i = 0; i < 40; i++) {
    const p = anel(2.4, 8);
    mato(g, p, undefined, naFrente(p[0], p[2]) ? 0.6 : 1);
  }
  const pedras = pedra(0x42463c, 0x2a3026);
  for (let i = 0; i < 12; i++) pedras(g, anel(2, 6), undefined, rnd(0.6, 1.3));
  caveira()(g, [-1.7, 0, -3.3], 0.5);
  const resto = ossos();
  for (const p of [
    [-1.5, 0, -3],
    [2.5, 0, 0.8],
  ])
    resto(g, p);
  /* o gomo grande rachado, com brasa dentro e a carapuça caída do lado */
  obra(
    g,
    (f) => {
      f.tubo([0, 0, 0], [0.12, 1.5, 0], 0.24, 0.22, 0x7c8238);
      for (const y of [0.35, 1.05, 1.5]) f.bola([y * 0.08, y, 0], [0.3, 0.05, 0.3], NO);
      f.cavar([0.06, 0.75, 0.2], [0.13, 0.42, 0.24]).cavar([0.08, 1.15, 0.24], [0.06, 0.2, 0.2]);
      f.pintar([0.06, 0.75, 0.1], [0.2, 0.46, 0.2], 0x3a100a);
      f.risco([0.12, 1.5, 0.1], [0.24, 1.95, 0.16], 0xb5a468).risco([-0.04, 1.5, -0.1], [-0.1, 1.8, -0.16], 0xb5a468);
    },
    [-1.9, 0, -2.5],
    0.3,
  );
  obra(
    g,
    (f) => {
      f.bola([0, 0.62, 0.03], [0.08, 0.2, 0.06], 0xff7a1a).bola([0.02, 0.78, 0.02], 0.05, 0xffc040);
    },
    [-1.9, 0, -2.5],
    0.3,
    aceso(0xc03a08, 2),
    0.05,
  );
  obra(
    g,
    (f) => {
      f.bola([0, 0.04, 0], [0.22, 0.08, 0.18], 0xa81810).tubo([0.1, 0.07, 0], [0.42, 0.04, 0.06], 0.1, 0.04, 0x8a100a);
    },
    [-1.3, 0, -1.9],
    -0.4,
    {},
    0.045,
  );
}

const bambuzal = {
  nome: 'A. Bambuzal',
  desc: 'onde o Saci nasce: moitas fechadas, folha seca e um gomo rachado ainda quente',
  ceu: { fundo: 0x07110d, cima: 0x8fc4a6, baixo: 0x2a2412, f: 2 },
  lua: { cor: 0xbfe8c8, f: 2.6 },
  contra: { cor: 0x5a9a6a, f: 1.6 },
  fogo: { cor: 0xff6a20, f: 1, pos: [-1.8, 1, -2.1] },
  montar,
};

export { bambuzal };
