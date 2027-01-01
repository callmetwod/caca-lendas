// O Saci, esculpido em cubos à mão: cada dente, costela e ferida é escolhido, não convertido.
import * as THREE from 'three';
import { joint, mat } from '../core/toolkit.js';
import { CorpoCubos } from '../core/corpo-cubos.js';
import { bola, caixa, tubo } from '../rules/escultura.js';
import { molas } from '../anim/molas.js';

/* o mesmo cubo dos outros modelos na tela: descontada a escala do chefe */
const U = 1.9 / 64 / 1.55;

const COR = {
  pele: 0x44434c,
  pele2: 0x2f2e36,
  luz: 0x5b5963,
  carne: 0x9a2018,
  viva: 0xb8382a,
  fundo: 0x3a0705,
  breu: 0x090404,
  osso: 0xd3c7a4,
  velho: 0x9c8757,
  couro: 0x761210,
  couro2: 0x4a0a07,
  pano: 0x5c120d,
  pano2: 0x370a07,
  ferro: 0x6a655e,
  pau: 0x3a2414,
  unha: 0x1a120d,
  garra: 0xa99e88,
};

/* caixa que envolve uma lista de pontos, com folga */
const em = (pontos, folga) =>
  [0, 1].map((m) => [0, 1, 2].map((i) => Math[m ? 'max' : 'min'](...pontos.map((p) => p[i])) + (m ? 1 : -1) * folga));

function ferramentas(c) {
  const t = (osso, a, b, ra, rb, cor, sx = 1) =>
    c.em(osso).b.encher(tubo(a, b, ra, rb, sx), em([a, b], Math.max(ra, rb) * Math.max(1, sx)), cor);
  const o = (osso, p, r, cor) => {
    const [x, y = x, z = x] = [r].flat();
    return c.em(osso).b.encher(bola(p, x, y, z), em([p], Math.max(x, y, z)), cor);
  };
  const q = (osso, min, max, cor) => c.em(osso).b.encher(caixa(min, max), [min, max], cor);
  const cavar = (osso, p, r) => c.em(osso).b.cavar(bola(p, ...r), em([p], Math.max(...r)));
  const pintar = (osso, p, r, cor) => c.em(osso).b.pintar(bola(p, ...r), em([p], Math.max(...r)), cor);
  /* cubo pelo número da casa, para desenhar dente e pingo um a um */
  const casa = (osso, i, j, k, cor) => c.em(osso).b.ponto((i + 0.5) * U, (j + 0.5) * U, (k + 0.5) * U, cor);
  return { t, o, q, cavar, pintar, casa };
}

function tronco(c) {
  const { t, o, cavar, pintar, casa } = ferramentas(c);
  t('hips', [-0.07, 0.92, 0], [0.07, 0.92, 0], 0.1, 0.1, COR.pele2);
  t('torso', [0, 0.95, -0.03], [0, 1.17, -0.05], 0.085, 0.09, COR.pele2, 1.15);
  t('torso', [0, 1.21, -0.01], [0, 1.37, -0.02], 0.13, 0.145, COR.pele, 1.3);
  t('torso', [0, 1.45, -0.05], [0, 1.5, 0], 0.1, 0.07, COR.pele, 1.3);
  for (const e of [-1, 1]) {
    t('torso', [e * 0.05, 1.38, 0.1], [e * 0.16, 1.37, 0.08], 0.055, 0.05, COR.pele);
    t('torso', [e * 0.03, 1.47, 0.08], [e * 0.24, 1.47, 0.01], 0.022, 0.03, COR.luz);
    o('torso', [e * 0.14, 1.34, -0.11], [0.065, 0.1, 0.045], COR.pele2);
  }
  /* costela marcada do lado esquerdo, uma fileira de cubos claros por costela */
  for (let i = 0; i < 4; i++) {
    const y = 1.29 - i * 0.052;
    for (const [x, z] of [
      [0.06, 0.12],
      [0.1, 0.11],
      [0.14, 0.09],
      [0.17, 0.05],
    ])
      pintar('torso', [x, y - x * 0.15, z], [0.03, 0.013, 0.05], COR.luz);
  }
  /* rasgo da barriga: buraco fundo, borda viva, espinha lá no fundo e tripa enrolada */
  pintar('torso', [0.005, 1.14, 0.08], [0.125, 0.215, 0.12], COR.viva);
  pintar('torso', [0.005, 1.14, 0.08], [0.1, 0.185, 0.12], COR.fundo);
  cavar('torso', [0.005, 1.13, 0.1], [0.085, 0.165, 0.125]);
  for (let y = 0.99; y < 1.3; y += 0.058) {
    o('torso', [0, y, -0.035], [0.032, 0.02, 0.03], COR.osso);
  }
  [
    [-0.035, 1.06, 0.015, 0],
    [0.005, 1.045, 0.03, 1],
    [0.045, 1.065, 0.02, 0],
    [0.04, 1.105, 0.025, 1],
    [0, 1.115, 0.035, 0],
    [-0.04, 1.135, 0.02, 1],
    [-0.015, 1.17, 0.03, 0],
    [0.025, 1.18, 0.015, 1],
  ].forEach(([x, y, z, n]) => o('torso', [x, y, z], 0.034, n ? COR.viva : COR.carne));
  /* lado direito: a pele abriu e as costelas saíram */
  pintar('torso', [-0.15, 1.24, 0.08], [0.11, 0.13, 0.11], COR.carne);
  cavar('torso', [-0.155, 1.23, 0.11], [0.085, 0.11, 0.07]);
  pintar('torso', [-0.14, 1.23, 0.04], [0.09, 0.11, 0.06], COR.fundo);
  for (let i = 0; i < 4; i++) {
    const y = 1.31 - i * 0.052;
    t('torso', [-0.19, y + 0.02, 0.035], [-0.135, y, 0.115], 0.015, 0.015, COR.osso);
    t('torso', [-0.135, y, 0.115], [-0.06, y - 0.022, 0.125], 0.015, 0.011, COR.osso);
  }
  /* couro arrancado no ombro esquerdo */
  pintar('torso', [0.2, 1.47, 0.05], [0.07, 0.055, 0.08], COR.carne);
  pintar('torso', [0.2, 1.47, 0.07], [0.04, 0.03, 0.06], COR.viva);
  /* espinha que furou as costas, em degraus */
  for (let n = 0; n < 8; n++) {
    const y = 1.0 + n * 0.07,
      z = -0.115 - Math.sin(Math.min(1, n / 6) * 2.6) * 0.055,
      k = Math.floor((z + 0.02) / U),
      j = Math.floor(y / U),
      longo = n % 2 ? 5 : 3;
    for (let a = 0; a <= longo; a++)
      for (const i of [-1, 0]) casa('torso', i, j + Math.floor(a / 2), k - a, a < 2 ? COR.fundo : a < longo ? COR.velho : COR.osso);
  }
  /* colar de dentes */
  for (let n = -4; n <= 4; n++) {
    const x = n * 0.043,
      i = Math.floor(x / U),
      j = Math.floor((1.44 + x * x * 1.6) / U),
      k = Math.floor((0.15 - x * x * 1.9) / U);
    for (let a = 0; a < (n % 2 ? 3 : 4); a++) casa('torso', i, j - a, k, a ? COR.osso : COR.pau);
  }
}

/* dentes desenhados casa a casa: quantos cubos cada um desce (ou sobe). 0 é a falha */
const CIMA = [2, 4, 0, 2, 0, 2, 0, 1, 0, 4, 2],
  BAIXO = [0, 0, 2, 0, 1, 0, 3, 0, 2, 0, 0];
function cabeca(c) {
  const { t, o, q, cavar, pintar, casa } = ferramentas(c);
  t('head', [0, 1.5, 0.01], [0, 1.64, 0.02], 0.055, 0.052, COR.pele2);
  o('head', [0, 1.755, 0.035], [0.152, 0.118, 0.14], COR.pele);
  /* focinho onde a gengiva de cima se prende, testa pesada e maçãs do rosto */
  q('head', [-0.105, 1.672, 0.08], [0.105, 1.715, 0.19], COR.pele);

  for (const e of [-1, 1]) {
    t('head', [e * 0.022, 1.775, 0.175], [e * 0.07, 1.802, 0.18], 0.022, 0.024, COR.pele2);
    t('head', [e * 0.07, 1.802, 0.18], [e * 0.135, 1.775, 0.13], 0.024, 0.018, COR.pele2);
    o('head', [e * 0.115, 1.705, 0.12], [0.038, 0.028, 0.04], COR.luz);
    cavar('head', [e * 0.064, 1.745, 0.18], [0.038, 0.032, 0.05]);
    pintar('head', [e * 0.064, 1.745, 0.14], [0.045, 0.04, 0.05], COR.breu);
    /* orelha comprida, rasgada na ponta */
    t('head', [e * 0.13, 1.74, 0.02], [e * 0.24, 1.785, -0.02], 0.036, 0.024, COR.pele);
    t('head', [e * 0.24, 1.785, -0.02], [e * 0.34, 1.845, -0.055], 0.022, 0.01, COR.pele2);
    cavar('head', [e * 0.225, 1.755, -0.01], [0.022, 0.022, 0.05]);
  }
  for (const i of [-2, 1]) casa('head', i, 88, 9, COR.breu);
  /* o vão da boca, escuro */
  q('head', [-0.105, 1.56, 0.06], [0.105, 1.672, 0.115], COR.breu);
  /* queixo solto */
  t('jaw', [-0.075, 1.537, 0.09], [0.075, 1.537, 0.09], 0.032, 0.032, COR.pele);
  q('jaw', [-0.095, 1.507, 0.08], [0.095, 1.547, 0.17], COR.pele);
  q('jaw', [-0.04, 1.482, 0.13], [0.04, 1.512, 0.175], COR.pele2);
  q('jaw', [-0.04, 1.547, 0.09], [0.04, 1.562, 0.15], COR.carne);
  /* gengivas e dentes, em arco: o meio vem para a frente */
  for (let n = 0; n < 11; n++) {
    const i = n - 5,
      longe = Math.abs(i),
      k = longe > 3 ? 8 : longe > 1 ? 9 : 10;
    for (const d of [0, 1]) {
      casa('head', i, 87, k - d, d || n % 3 === 1 ? COR.fundo : COR.couro2);
      casa('jaw', i, 80, k - d, d || n % 3 === 0 ? COR.fundo : COR.couro2);
    }
    for (let a = 0; a < CIMA[n]; a++) casa('head', i, 86 - a, k, a === 0 ? COR.velho : COR.osso);
    for (let a = 0; a < BAIXO[n]; a++) casa('jaw', i, 81 + a, k, a === 0 ? COR.velho : COR.osso);
  }
  /* bochecha direita sem couro: dá para ver os dentes de trás */
  pintar('head', [-0.12, 1.68, 0.11], [0.05, 0.045, 0.08], COR.carne);
  cavar('head', [-0.135, 1.65, 0.12], [0.032, 0.022, 0.06]);
  for (const k of [6, 7]) {
    casa('head', -7, 86, k, COR.osso);
    casa('head', -7, 85, k, k % 2 ? COR.osso : COR.velho);
  }
  /* baba de sangue */
  for (const [i, n] of [
    [-4, 3],
    [2, 5],
  ])
    for (let a = 0; a < n; a++) casa('jaw', i, 78 - a, 9, a > n - 3 ? COR.viva : COR.carne);
}

function carapuca(c) {
  const { t, o, casa } = ferramentas(c);
  o('head', [0, 1.845, 0.02], [0.168, 0.062, 0.148], COR.couro);
  for (let i = 0; i < 6; i++) {
    const y = 1.89 + i * 0.135,
      r = [0.112, 0.09, 0.068, 0.05, 0.034, 0.022][i],
      d = i % 2 ? 0.018 : -0.016;
    t('cap' + i, [d, y + 0.01, 0.03 - d], [-d * 0.6, y + 0.13, 0.03 + d], r * 1.08, r * 0.8, i % 2 ? COR.couro2 : COR.couro);
    /* costura: pontos claros alternados na frente de cada gomo */
    for (let a = 0; a < 3; a++) casa('cap' + i, (a % 2) - 1, Math.floor((y + 0.03 + a * 0.035) / U), Math.floor((0.03 + r) / U), COR.velho);
  }
  /* pregos e o sangue que desce deles */
  for (let n = 0; n < 9; n++) {
    const a = (n / 9) * 6.28 + 0.15,
      i = Math.floor((Math.sin(a) * 0.17) / U),
      j = Math.floor(1.838 / U),
      k = Math.floor((0.02 + Math.cos(a) * 0.15) / U);
    casa('head', i, j, k, COR.ferro);
    casa('head', i, j + 1, k, COR.ferro);
    for (let d = 1; d <= [4, 2, 0, 3, 0, 0, 5, 0, 2][n]; d++) casa('head', i, j - d, k, d > 2 ? COR.viva : COR.carne);
  }
}

function bracos(c) {
  const { t, q, cavar, pintar, casa } = ferramentas(c);
  const Y = 1.43;
  for (const [l, e] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const x = (v) => e * v,
      p = (v, y = 0, z = 0) => [x(v), Y + y, z];
    t('sh' + l, p(0.25), p(0.31, 0.005), 0.072, 0.068, COR.pele);
    t('sh' + l, p(0.31), p(0.5), 0.058, 0.052, COR.pele);
    t('sh' + l, p(0.5), p(0.74), 0.052, 0.035, COR.pele);
    t('el' + l, p(0.74, 0, -0.012), p(0.78, 0, -0.01), 0.046, 0.042, COR.pele2);
    t('el' + l, p(0.78), p(0.96), 0.048, 0.044, COR.pele2);
    t('el' + l, p(0.96), p(1.21), 0.042, 0.028, COR.pele2);
    /* grilhão de ferro no punho */
    for (let a = 0; a < 2; a++) t('el' + l, p(1.13 + a * U), p(1.135 + a * U), 0.05, 0.05, a ? COR.ferro : COR.pau);
    if (l === 'R') {
      pintar('el' + l, p(0.92, 0.04), [0.14, 0.04, 0.06], COR.carne);
      cavar('el' + l, p(0.92, 0.05), [0.11, 0.028, 0.035]);
      t('el' + l, p(0.83, 0.022), p(1.02, 0.022), 0.012, 0.012, COR.osso);
    } else {
      pintar('sh' + l, p(0.46, 0.03, 0.03), [0.09, 0.05, 0.05], COR.carne);
      pintar('sh' + l, p(0.46, 0.04, 0.04), [0.05, 0.03, 0.03], COR.viva);
    }
    /* mão: palma chata, quatro dedos em degrau e garra */
    q('hand' + l, [Math.min(x(1.21), x(1.33)), Y - 0.028, -0.065], [Math.max(x(1.21), x(1.33)), Y + 0.02, 0.07], COR.pele);
    for (let d = 0; d < 4; d++) {
      const z = 0.052 - d * 0.036,
        f = [0.9, 1, 1, 0.82][d];
      t('hand' + l, p(1.33, -0.005, z), p(1.33 + 0.09 * f, -0.02, z * 1.2), 0.018, 0.016, COR.pele2);
      t('hand' + l, p(1.33 + 0.09 * f, -0.02, z * 1.2), p(1.33 + 0.16 * f, -0.06, z * 1.4), 0.015, 0.013, COR.pele2);
      t('hand' + l, p(1.33 + 0.16 * f, -0.062, z * 1.4), p(1.33 + 0.21 * f, -0.17, z * 1.55), 0.013, 0.008, COR.garra);
    }
    t('hand' + l, p(1.26, -0.015, 0.06), p(1.33, -0.045, 0.095), 0.018, 0.015, COR.pele2);
    t('hand' + l, p(1.33, -0.045, 0.095), p(1.36, -0.13, 0.12), 0.012, 0.008, COR.garra);
    if (l === 'L') {
      /* a mão furada: buraco quadrado que atravessa a palma, com a borda viva */
      const i = Math.floor(1.27 / U),
        j = Math.floor(Y / U);
      for (let a = -2; a <= 2; a++)
        for (let b = -2; b <= 2; b++)
          for (let h = -2; h <= 2; h++) {
            const B = c.em('hand' + l).b,
              dentro = Math.abs(a) <= 1 && Math.abs(b) <= 1;
            if (dentro) B.celulas.delete(`${i + a},${j + h},${b}`);
            else if (B.tem(i + a, j + h, b) && Math.abs(a) + Math.abs(b) < 4) casa('hand' + l, i + a, j + h, b, COR.viva);
          }
    }
  }
}

function perna(c) {
  const { t, o, pintar } = ferramentas(c);
  t('hipC', [0, 0.87, 0], [0, 0.66, 0.012], 0.11, 0.088, COR.pele);
  t('hipC', [0, 0.66, 0.012], [0, 0.46, 0], 0.088, 0.06, COR.pele);
  o('kneeC', [0, 0.445, 0.02], 0.062, COR.pele2);
  t('kneeC', [0, 0.42, -0.01], [0, 0.3, -0.03], 0.058, 0.062, COR.pele);
  t('kneeC', [0, 0.3, -0.03], [0, 0.09, 0], 0.06, 0.035, COR.pele2);
  o('ankC', [0, 0.085, -0.012], 0.042, COR.pele2);
  t('ankC', [0, 0.08, 0], [0, -0.09, 0], 0.038, 0.042, COR.pele);
  t('footC', [0, -0.1, 0], [0, -0.115, 0.07], 0.045, 0.045, COR.pele2, 1.35);
  for (let d = -1; d <= 1; d++) {
    t('footC', [d * 0.048, -0.115, 0.08], [d * 0.072, -0.122, 0.17], 0.03, 0.025, COR.pele2);
    t('footC', [d * 0.072, -0.12, 0.18], [d * 0.088, -0.148, 0.28], 0.018, 0.01, COR.unha);
  }
  t('footC', [0, -0.11, -0.03], [0, -0.125, -0.085], 0.026, 0.018, COR.pele2);
  pintar('hipC', [0.06, 0.62, 0.07], [0.05, 0.08, 0.05], COR.carne);
  /* o coto da outra perna: carne viva e osso serrado */
  t('stump', [0.12, 0.87, -0.02], [0.185, 0.755, -0.02], 0.078, 0.06, COR.pele);
  t('stump', [0.188, 0.748, -0.02], [0.193, 0.738, -0.02], 0.058, 0.052, COR.viva);
  t('stump', [0.195, 0.735, -0.02], [0.232, 0.665, -0.02], 0.022, 0.018, COR.osso);
}

/* o que balança: tripa pendurada e os trapos da saia */
function soltos(c) {
  const { t, q } = ferramentas(c);
  const tripa = [
    ['tripa0', [0.03, 0.99, 0.095], [0.03, 0.86, 0.13], 0.032, COR.viva],
    ['tripa1', [0.03, 0.86, 0.13], [0.035, 0.74, 0.14], 0.028, COR.carne],
    ['tripa2', [0.035, 0.74, 0.14], [0.025, 0.62, 0.14], 0.022, COR.viva],
    ['tripa3', [-0.06, 0.98, 0.095], [-0.06, 0.87, 0.13], 0.026, COR.carne],
    ['tripa4', [-0.06, 0.87, 0.13], [-0.045, 0.76, 0.13], 0.02, COR.viva],
  ];
  for (const [osso, a, b, r, cor] of tripa) t(osso, a, b, r, r * 0.8, cor);
  t('hips', [-0.13, 0.94, 0], [0.13, 0.94, 0], 0.125, 0.125, COR.couro2);
  /* cada trapo é uma tábua de um cubo de grossura, com a ponta desfiada */
  const comp = [12, 19, 15, 22, 13, 18, 21, 14, 17, 11];
  return comp.map((n, i) => {
    const a = (i / comp.length) * 6.28 + 0.31,
      nome = 'saia' + i,
      p = [Math.sin(a) * 0.17, 0.94, Math.cos(a) * 0.13];
    c.osso(nome, 'hips', p);
    for (let col = -2; col <= 2; col++) {
      const longo = n - [3, 0, 1, 0, 4][(col + 2 + i) % 5];
      q(
        nome,
        [p[0] + (col - 0.5) * U, p[1] - longo * U, p[2] - U / 2],
        [p[0] + (col + 0.5) * U, p[1], p[2] + U / 2],
        i % 3 ? COR.pano : COR.pano2,
      );
    }
    return { nome, a };
  });
}

function enfeites(c) {
  const { t, o, cavar, casa } = ferramentas(c);
  /* duas caveiras penduradas no cinto */
  for (const [x, z] of [
    [0.19, 0.11],
    [-0.2, 0.08],
  ]) {
    o('hips', [x, 0.86, z], [0.05, 0.048, 0.045], COR.osso);
    const i = Math.floor(x / U),
      j = Math.floor(0.862 / U),
      k = Math.floor((z + 0.045) / U);
    casa('hips', i - 1, j, k, COR.breu);
    casa('hips', i + 1, j, k, COR.breu);
    casa('hips', i, j - 2, k, COR.fundo);
  }
  /* cachimbo cravado no canto do queixo */
  t('jaw', [0.085, 1.6, 0.17], [0.12, 1.59, 0.3], 0.017, 0.017, COR.pau);
  t('jaw', [0.125, 1.58, 0.32], [0.128, 1.65, 0.32], 0.028, 0.04, COR.pau);
  cavar('jaw', [0.128, 1.66, 0.32], [0.022, 0.022, 0.022]);
}

/* nomes e comprimentos dos ossos: as animações dependem deles */
function esqueleto(c) {
  c.osso('hips', null, [0, 0.92, 0]);
  c.osso('torso', 'hips', [0, 0.98, 0]);
  c.osso('head', 'torso', [0, 1.53, 0.04]);
  c.osso('jaw', 'head', [0, 1.62, 0.07]);
  for (const [l, e] of [
    ['L', 1],
    ['R', -1],
  ]) {
    c.osso('sh' + l, 'torso', [e * 0.27, 1.43, 0], (e * Math.PI) / 2);
    c.osso('el' + l, 'sh' + l, [e * 0.74, 1.43, 0]);
    c.osso('hand' + l, 'el' + l, [e * 1.22, 1.43, 0]);
  }
  c.osso('hipC', 'hips', [0, 0.86, 0]);
  c.osso('kneeC', 'hipC', [0, 0.45, 0]);
  c.osso('ankC', 'kneeC', [0, 0.08, 0]);
  c.osso('footC', 'ankC', [0, -0.1, 0]);
  c.osso('stump', 'hips', [0.13, 0.86, -0.02], 0.5);
  for (let i = 0; i < 6; i++) c.osso('cap' + i, i ? 'cap' + (i - 1) : 'head', [0, 1.89 + i * 0.135, 0.03]);
  c.osso('tripa0', 'hips', [0.03, 0.98, 0.1]);
  c.osso('tripa1', 'tripa0', [0.03, 0.86, 0.13]);
  c.osso('tripa2', 'tripa1', [0.03, 0.74, 0.14]);
  c.osso('tripa3', 'hips', [-0.06, 0.97, 0.1]);
  c.osso('tripa4', 'tripa3', [-0.06, 0.87, 0.13]);
}

/* fecha a malha e liga apoio no chão, garras, postura e molas */
function acabar(c) {
  const j = c.j;
  const contacts = [['footC', 0]];
  const r = c.fecha();
  /* o coto nasce torto para trás */
  j.stump.rotation.set(-0.3, 0, 0.5);
  r.contacts = contacts;
  r.garras = [
    ['elL', 'handL', [0, -0.34, 0]],
    ['elR', 'handR', [0, -0.34, 0]],
  ];
  r.bias = { torso: 0.45, head: -0.45, shL: -0.6, shR: -0.6 };
  const solta = (osso, ponta, dureza) => ({ osso, ponta, dureza, freio: 0.06, peso: 1, max: 1.1 });
  r.molas = molas(r.j, [
    solta('tripa0', [0, -0.12, 0.03], 40),
    solta('tripa1', [0, -0.12, 0.01], 20),
    solta('tripa2', [0, -0.11, 0], 14),
    solta('tripa3', [0, -0.1, 0.03], 40),
    solta('tripa4', [0.01, -0.1, 0], 20),
  ]);
  return r;
}

function makeSaci() {
  const c = new CorpoCubos(U),
    { j } = c;
  esqueleto(c);
  tronco(c);
  cabeca(c);
  carapuca(c);
  bracos(c);
  perna(c);
  const trapos = soltos(c);
  enfeites(c);
  /* volumes que seguram o corpo em cima do chão */
  for (const [osso, a, b, r] of [
    ['hips', [0, 0.92, 0], [0, 0.92, 0], 0.1],
    ['torso', [0, 1.0, -0.03], [0, 1.4, -0.02], 0.13],
    ['head', [0, 1.75, 0.04], [0, 1.75, 0.04], 0.13],
    ['shL', [0.3, 1.43, 0], [0.72, 1.43, 0], 0.05],
    ['shR', [-0.3, 1.43, 0], [-0.72, 1.43, 0], 0.05],
    ['elL', [0.78, 1.43, 0], [1.2, 1.43, 0], 0.04],
    ['elR', [-0.78, 1.43, 0], [-1.2, 1.43, 0], 0.04],
    ['kneeC', [0, 0.43, 0], [0, 0.09, 0], 0.05],
    ['footC', [0, -0.11, 0], [0, -0.12, 0.17], 0.03],
  ])
    c.apoio(osso, a, b, r);
  /* olhos e brasa acesos: cubos inteiros, na mesma grade */
  const olho = mat(0xffffff, { emissive: 0xf4f8ff, emissiveIntensity: 3.5 }),
    brasa = mat(0xff6a1a, { emissive: 0xff5000, emissiveIntensity: 3 }),
    acesos = [
      ...[-3.5, 3.5].map((i) => c.solta('head', new THREE.BoxGeometry(U, U, U), olho, [i * U, 90.5 * U, 7.5 * U])),
      c.solta('jaw', new THREE.BoxGeometry(U * 2, U, U * 2), brasa, [0.128, 1.66, 0.32]),
    ];
  j.ember = joint(j.jaw, 0.128, 0.06, 0.25);
  const r = acabar(c);
  for (const m of acesos) {
    m.userData.cubo = true;
    m.castShadow = false;
  }
  r.j.skirt = trapos.map(({ nome, a }) => {
    const b = r.j[nome];
    b.rotation.order = 'YXZ';
    b.rotation.set(-0.45, a, 0);
    return b;
  });
  r.j.cap = [0, 1, 2, 3, 4, 5].map((i) => r.j['cap' + i]);
  return r;
}

export { makeSaci };
