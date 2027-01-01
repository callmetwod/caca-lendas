// Brejo: água preta, tronco morto, carcaça de boi meio afundada e fogo-fátuo.
import { rnd } from '../../core/toolkit.js';
import { aceso, anel, chao, molde, naFrente, obra, ruido } from './base.js';
import { arvore, capim, caveira, ossos, pedra } from './comuns.js';

/* onde o caçador pisa é firme; o resto é lama e água */
const firme = (x, z) => Math.hypot(x * 1.15, z * 0.8) + ruido(x, z) * 0.45;

function boi(f) {
  /* costelas abertas saindo da água */
  f.tubo([0, 0.45, -0.75], [0, 0.35, 0.65], 0.08, 0.07, 0xb5a688);
  for (let i = 0; i < 6; i++) {
    const z = -0.55 + i * 0.22,
      y = 0.44 - i * 0.015;
    for (const s of [-1, 1]) {
      f.tubo([0, y, z], [s * 0.38, y + 0.18, z], 0.04, 0.035, 0xcfc3a6).tubo(
        [s * 0.38, y + 0.18, z],
        [s * 0.48, -0.05, z + 0.05],
        0.035,
        0.03,
        0xb5a688,
      );
    }
  }
  /* couro e carne que sobraram */
  f.bola([-0.2, 0.1, -0.45], [0.42, 0.28, 0.42], 0x3a2418).bola([0.12, 0.16, 0.1], [0.26, 0.2, 0.34], 0x6a1410);
  for (let i = 0; i < 14; i++) f.pintar([rnd(-0.5, 0.4), rnd(0, 0.4), rnd(-0.8, 0.4)], [0.1, 0.08, 0.1], i % 2 ? 0x8a1c14 : 0x24160e);
  /* tripa escorrendo */
  f.tubo([0.2, 0.18, 0.2], [0.55, 0.04, 0.45], 0.06, 0.05, 0x8a3a34).tubo([0.55, 0.04, 0.45], [0.35, 0.02, 0.75], 0.05, 0.04, 0x7a2a28);
  /* cabeça com chifre */
  f.bola([0.05, 0.22, 0.98], [0.2, 0.2, 0.26], 0xcfc3a6).bola([0.08, 0.12, 1.2], [0.12, 0.1, 0.18], 0xb5a688);
  f.cavar([-0.07, 0.28, 1.17], [0.06, 0.06, 0.08]).cavar([0.19, 0.28, 1.15], [0.06, 0.06, 0.08]);
  for (const s of [-1, 1]) {
    f.tubo([0.05 + s * 0.16, 0.34, 0.92], [0.05 + s * 0.45, 0.46, 0.88], 0.06, 0.045, 0x6a5a40);
    f.tubo([0.05 + s * 0.45, 0.46, 0.88], [0.05 + s * 0.52, 0.72, 0.98], 0.045, 0.025, 0x2a2016);
  }
}
const taboa = () =>
  molde((f) => {
    for (let i = 0; i < 6; i++) {
      const x = rnd(-0.22, 0.22),
        z = rnd(-0.22, 0.22),
        h = rnd(0.55, 1.15),
        t = rnd(-0.12, 0.12);
      f.risco([x, 0, z], [x + t, h, z], 0x47522c, 0x8a8a54);
      if (i % 2) f.tubo([x + t * 0.75, h * 0.74, z], [x + t, h * 0.96, z], 0.042, 0.042, 0x4a2a14);
    }
  });
const vitoria = () =>
  molde((f) => {
    f.tubo([0, 0, 0], [0, 0.02, 0], 0.22, 0.22, 0x2e4a26).cavar([0.18, 0, 0], [0.16, 0.1, 0.06]);
    f.pintar([-0.05, 0, 0.04], [0.09, 0.08, 0.09], 0x3e5a2c);
  });

function montar(g) {
  chao(g, (x, z) => {
    const d = firme(x, z),
      n = ruido(x * 1.8, z * 1.8);
    if (d < 2.6) return [0, n > 0.7 ? 0x44381f : n > -0.5 ? 0x382e1c : 0x2e2616];
    if (d < 3.1) return [-1, 0x181a10];
    return [-4, 0x030507];
  });
  /* a lâmina d'água, lisa e escura, refletindo a luz */
  chao(
    g,
    (x, z) => {
      if (firme(x, z) < 3.05) return null;
      const n = ruido(x * 2.2, z * 2.2);
      return [-2, n > 1.35 ? 0x1c4a52 : 0x07141c];
    },
    { roughness: 0.18, metalness: 0.25 },
  );
  obra(g, boi, [-1.7, -0.14, -2.9], 0.75, {}, 0.075);
  obra(
    g,
    (f) => {
      /* tronco caído que serve de ponte */
      f.tubo([-1.4, 0.12, 0], [1.5, 0.2, 0.2], 0.2, 0.15, 0x322418).tubo([0.4, 0.2, 0.06], [0.75, 0.75, -0.25], 0.08, 0.035, 0x322418);
      for (let i = 0; i < 18; i++) f.pintar([rnd(-1.4, 1.4), 0.32, rnd(-0.1, 0.25)], [0.14, 0.07, 0.1], i % 3 ? 0x3a5226 : 0x1e140c);
      f.cavar([-1.42, 0.12, 0], [0.16, 0.1, 0.1]);
    },
    [2, -0.1, -1.9],
    0.9,
  );
  /* tábuas velhas de passagem */
  obra(
    g,
    (f) => {
      for (let i = 0; i < 9; i++) {
        if (i === 4) continue;
        const z = -i * 0.36;
        f.caixa([-0.65 + rnd(-0.08, 0.08), 0, z - 0.13], [0.65 + rnd(-0.08, 0.08), 0.07, z + 0.13], i % 2 ? 0x4a3622 : 0x3c2c1c);
      }
      for (const x of [-0.62, 0.62]) for (const z of [-0.4, -2.6]) f.tubo([x, -0.4, z], [x, 0.4, z], 0.06, 0.055, 0x2a1e12);
    },
    [0.5, -0.12, -3.3],
  );
  const morta = arvore(0x28241c, 0x16140f, 3.6);
  for (const [x, z, s] of [
    [-3.1, -6, 1],
    [2.9, -6.6, 1.15],
    [-1, -10, 1.3],
    [3.9, -1.2, 0.8],
    [-4, 0.6, 0.75],
    [1.2, -12.5, 1.1],
    [-5, -11, 1],
    [5, -10, 1],
  ])
    morta(g, [x, -0.25, z], undefined, s);
  const junco = taboa();
  for (let i = 0; i < 110; i++) {
    const p = anel(2.8, 9),
      d = firme(p[0], p[2]);
    if (d > 2.5 && d < 4.4) junco(g, [p[0], -0.2, p[2]], undefined, naFrente(p[0], p[2]) ? 0.55 : 1);
  }
  const folhas = vitoria();
  for (let i = 0; i < 90; i++) {
    const p = anel(3, 9);
    if (firme(p[0], p[2]) > 3.3) folhas(g, [p[0], -0.24, p[2]], undefined, rnd(0.7, 1.3));
  }
  const mato = capim(0x3c462a, 0x78804a);
  for (let i = 0; i < 40; i++) {
    const p = anel(1.6, 3.4);
    if (firme(p[0], p[2]) < 2.6) mato(g, p, undefined, 0.8);
  }
  const pedras = pedra(0x384038, 0x222a24);
  for (let i = 0; i < 8; i++) pedras(g, anel(2, 4), undefined, rnd(0.5, 1));
  caveira()(g, [1.7, 0, 1.6], -0.5);
  ossos()(g, [-1.4, 0, 1.9]);
  /* fogo-fátuo */
  const fatuo = molde((f) => f.bola([0, 0, 0], 0.07, 0x9affc8).risco([0, 0, 0], [0.03, 0.2, 0], 0x5affb0), aceso(0x2ac890, 2.5), 0.045);
  for (const p of [
    [2.6, 0.5, -3.8],
    [-2.9, 0.8, -4.6],
    [1.4, 0.9, -8],
    [-3.2, 0.4, 1.4],
    [3.3, 0.6, 0.4],
    [-0.8, 1.2, -9.5],
  ])
    fatuo(g, p);
}

const brejo = {
  nome: 'D. Brejo',
  desc: 'água preta, boi aberto afundando e fogo-fátuo andando por cima',
  ceu: { fundo: 0x08100f, cima: 0x8aa8b0, baixo: 0x2a2010, f: 2.4 },
  lua: { cor: 0xc0d8e8, f: 3.1 },
  contra: { cor: 0xc47a4a, f: 1.4 },
  fogo: { cor: 0x50e8a8, f: 0.8, pos: [2.4, 0.9, -3.4] },
  montar,
};

export { brejo };
