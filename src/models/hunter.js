// O caçador em cubos: chapéu de couro, sobretudo rasgado, facão numa mão, garrucha na outra e o lampião no cinto.
import * as THREE from 'three';
import { joint } from '../core/toolkit.js';
import { CorpoCubos, U, peca } from '../core/corpo-cubos.js';
import { molas } from '../anim/molas.js';

const COR = {
  couro: 0x3e271a,
  couro2: 0x70462a,
  couro3: 0x936139,
  casaco: 0x2b2d37,
  casaco2: 0x1a1b23,
  gibao: 0x52291a,
  calca: 0x232026,
  pele: 0x96664e,
  preto: 0x120d0b,
  latao: 0xb08a42,
  lenco: 0x86190f,
  lenco2: 0x4e0d08,
  madeira: 0x5e3619,
  ferro: 0x585c63,
  aco: 0xa9afb6,
  sangue: 0x8c140c,
  palha: 0x9a7a3a,
  vidro: 0x2f8a58,
};

function corpo(c) {
  c.carne('hips', [0, 0.95, 0], [0, 0.89, 0], 0.13, 0.12, COR.calca, { sx: 1.15 });
  c.carne('torso', [0, 1.06, 0], [0, 1.2, 0.005], 0.112, 0.125, COR.casaco, { sx: 1.2 });
  c.carne('torso', [0, 1.3, 0.005], [0, 1.4, -0.01], 0.145, 0.118, COR.casaco, { sx: 1.45 });
  c.carne('torso', [0, 1.44, -0.03], [0, 1.52, -0.02], 0.085, 0.055, COR.casaco2, { sx: 1.4 });
  const t = c.em('torso');
  /* gibão aberto na frente, com duas correias, fivelas e a bandoleira de cartuchos */
  t.pintar([0, 1.26, 0.13], [0.1, 0.24, 0.1], COR.gibao);
  for (const y of [1.1, 1.19]) {
    t.caixa([-0.12, y, 0.09], [0.12, y + U, 0.15], COR.preto);
    t.caixa([0, y, 0.15], [0.03, y + U, 0.18], COR.latao);
  }
  for (let i = 0; i < 9; i++) {
    const x = -0.14 + i * 0.033,
      y = 1.41 - i * 0.034;
    t.risco([x, y, 0.16], [x - 0.012, y - 0.04, 0.16], COR.couro2);
    if (i % 2 === 0) t.ponto([x, y + 0.005, 0.19], COR.latao);
  }
  /* patuá no peito */
  t.risco([-0.09, 1.44, 0.15], [-0.05, 1.33, 0.165], COR.preto).caixa([-0.07, 1.27, 0.13], [-0.02, 1.33, 0.18], COR.lenco);
  /* cinto com fivela grande */
  const h = c.em('hips');
  h.tubo([-0.07, 1.0, 0], [0.07, 1.0, 0], 0.118, 0.118, COR.preto);
  h.caixa([-0.045, 0.975, 0.1], [0.045, 1.035, 0.14], COR.latao).caixa([-0.015, 0.99, 0.12], [0.015, 1.02, 0.16], COR.preto);

  /* cabeça: lenço tapando nariz e boca, cabelo atrás, sombra do chapéu nos olhos */
  c.carne('head', [0, 1.5, -0.005], [0, 1.6, 0.005], 0.052, 0.05, COR.pele);
  c.carne('head', [0, 1.73, -0.005], [0, 1.69, 0.01], 0.1, 0.092, COR.pele);
  const cab = c.em('head');
  cab.caixa([-0.09, 1.705, 0.06], [0.09, 1.765, 0.1], COR.preto);
  cab.caixa([-0.016, 1.69, 0.09], [0.016, 1.74, 0.12], COR.pele);
  cab.pintar([0, 1.8, 0], [0.14, 0.04, 0.14], COR.preto);
  cab.tubo([-0.035, 1.66, 0.05], [0.035, 1.66, 0.05], 0.062, 0.062, COR.lenco);
  cab.tubo([0, 1.67, 0.095], [0, 1.6, 0.085], 0.028, 0.02, COR.lenco);
  cab.pintar([0, 1.63, 0.12], [0.09, 0.015, 0.06], COR.lenco2);
  cab.tubo([0, 1.74, -0.07], [0, 1.57, -0.09], 0.075, 0.045, COR.preto);
  c.carne('torso', [0, 1.545, 0.0], [0, 1.53, 0.03], 0.088, 0.085, COR.lenco);

  for (const [l, e] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const Y = 1.45;
    c.carne('torso', [e * 0.1, 1.44, -0.01], [e * 0.24, Y, -0.005], 0.085, 0.082, COR.casaco);
    c.carne('sh' + l, [e * 0.25, Y, 0], [e * 0.4, Y, 0], 0.082, 0.064, COR.casaco);
    c.carne('sh' + l, [e * 0.4, Y, 0], [e * 0.55, Y, 0], 0.064, 0.054, COR.casaco);
    /* ombreira de couro com tachas */
    c.em('sh' + l).bola([e * 0.31, Y + 0.05, 0], [0.09, 0.055, 0.095], COR.couro);
    for (const z of [-0.05, 0.01, 0.07]) c.em('sh' + l).ponto([e * 0.33, Y + 0.115, z], COR.latao);
    c.carne('el' + l, [e * 0.56, Y, 0], [e * 0.65, Y, 0], 0.056, 0.058, COR.casaco);
    c.carne('el' + l, [e * 0.66, Y, 0], [e * 0.69, Y, 0], 0.08, 0.06, COR.couro);
    c.carne('el' + l, [e * 0.7, Y, 0], [e * 0.81, Y, 0], 0.056, 0.042, COR.couro);
    for (const x of [0.72, 0.77]) c.em('el' + l).pintar([e * x, Y, 0], [0.016, 0.09, 0.09], COR.couro3);
    /* mão enluvada fechada */
    c.carne('hand' + l, [e * 0.83, Y, 0], [e * 0.9, Y - 0.01, 0], 0.042, 0.045, COR.preto);
    c.em('hand' + l).caixa([Math.min(e * 0.89, e * 0.94), Y - 0.075, -0.05], [Math.max(e * 0.89, e * 0.94), Y - 0.02, 0.05], COR.preto);

    const x = e * 0.11;
    c.carne('hip' + l, [e * 0.1, 0.87, 0], [x, 0.7, 0.008], 0.1, 0.084, COR.calca);
    c.carne('hip' + l, [x, 0.7, 0.008], [x, 0.5, 0], 0.082, 0.058, COR.calca);
    c.em('hip' + l).pintar([x, 0.72, 0], [0.12, 0.018, 0.12], COR.couro);
    /* perneira de couro, joelheira e bota de bico */
    c.carne('knee' + l, [x, 0.47, 0], [x, 0.36, -0.018], 0.062, 0.068, COR.couro2);
    c.carne('knee' + l, [x, 0.36, -0.018], [x, 0.14, 0], 0.068, 0.048, COR.couro2);
    const k = c.em('knee' + l);
    k.bola([x, 0.46, 0.05], [0.055, 0.06, 0.04], COR.couro3).ponto([x, 0.465, 0.095], COR.latao);
    for (const y of [0.32, 0.21]) {
      k.pintar([x, y, 0], [0.12, 0.016, 0.12], COR.preto);
      k.ponto([x + e * 0.045, y, 0.062], COR.latao);
    }
    c.carne('foot' + l, [x, 0.13, 0], [x, 0.06, -0.005], 0.052, 0.052, COR.preto);
    c.carne('foot' + l, [x, 0.05, 0.02], [x * 1.08, 0.036, 0.15], 0.05, 0.036, COR.preto);
    c.em('foot' + l).caixa([x - 0.045, 0, -0.06], [x + 0.045, 0.03, -0.01], COR.couro);
  }
}

/* sobretudo, capa curta e pontas do lenço: cada pedaço é uma tábua presa a um osso em mola */
function panos(c) {
  c.soltos = [];
  const fita = (nome, pai, colunas, o) => {
    const ossos = colunas.map((p, i) =>
      p.slice(0, -1).map((de, s) => {
        const n = `${nome}${i}_${s}`;
        c.osso(n, s ? `${nome}${i}_${s - 1}` : pai, de);
        c.soltos.push({
          osso: n,
          ponta: p[s + 1].map((v, q) => v - de[q]),
          dureza: o.dureza * (1 - s * 0.28),
          freio: o.freio,
          peso: o.peso,
          max: o.max,
          pano: true,
        });
        return n;
      }),
    );
    const meio = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    colunas.forEach((col, i) => {
      const antes = colunas[i - 1] || col,
        depois = colunas[i + 1] || col;
      col.slice(0, -1).forEach((de, s) => {
        const ate = col[s + 1],
          f = c.em(ossos[i][s]),
          e0 = meio(de, antes[s], 0.5),
          d0 = meio(de, depois[s], 0.5),
          e1 = meio(ate, antes[s + 1], 0.5),
          d1 = meio(ate, depois[s + 1], 0.5),
          ultimo = s === col.length - 2;
        const passos = 14;
        for (let u = 0; u <= passos; u++) {
          const A = meio(e0, d0, u / passos),
            B = meio(e1, d1, u / passos),
            /* a barra termina rasgada: cada fileira de cubos desce uma altura */
            fim = ultimo ? 1 - ((Math.round(A[0] / U) * 7 + Math.round(A[2] / U) * 3 + 90) % 5) * o.rasgo : 1;
          for (let t = 0; t <= passos; t++) {
            const p = meio(A, B, (t / passos) * fim);
            f.ponto(p, ultimo && t > passos - 2 ? o.barra : o.cor);
          }
        }
      });
    });
  };
  const saia = [];
  for (let i = 0; i <= 10; i++) {
    const a = 0.45 + ((6.283 - 0.9) * i) / 10,
      tras = 0.5 - 0.5 * Math.cos(a);
    saia.push(
      [0, 1, 2, 3].map((q) => {
        const r = [0.14, 0.19, 0.24, 0.29][q] * (1 + tras * 0.06 * q);
        return [Math.sin(a) * r * 1.16, 1.0 - q * (0.2 + tras * 0.04), Math.cos(a) * r * 0.92];
      }),
    );
  }
  fita('saia', 'hips', saia, { dureza: 70, freio: 0.13, peso: 0.9, max: 0.72, cor: COR.casaco, barra: COR.casaco2, rasgo: 0.07 });
  const capa = [];
  for (let i = 0; i <= 6; i++) {
    const a = 1.35 + ((6.283 - 2.7) * i) / 6;
    capa.push([0, 1, 2].map((q) => [Math.sin(a) * (0.15 + q * 0.08) * 1.35, 1.53 - q * 0.16, -0.02 + Math.cos(a) * (0.12 + q * 0.055)]));
  }
  fita('capa', 'torso', capa, { dureza: 110, freio: 0.12, peso: 0.4, max: 0.7, cor: COR.casaco2, barra: COR.preto, rasgo: 0.07 });
  for (const e of [-1, 1])
    fita(e > 0 ? 'lencoa' : 'lencob', 'torso', [[0, 1, 2, 3].map((q) => [e * 0.04 + e * q * 0.022, 1.56 - q * 0.1, -0.13 - q * 0.05])], {
      dureza: 40,
      freio: 0.06,
      peso: 0.5,
      max: 1.3,
      cor: COR.lenco,
      barra: COR.lenco2,
      rasgo: 0.05,
    });
}

function chapeu(hat) {
  peca(hat, (f) => {
    /* copa afundada no meio, com fita de tachas */
    f.tubo([0, 0.035, 0], [0, 0.11, 0], 0.142, 0.115, COR.couro);
    f.cavar([0, 0.17, 0], [0.04, 0.045, 0.1]);
    f.pintar([0, 0.035, 0], [0.2, 0.022, 0.2], COR.preto);
    for (let i = 0; i < 10; i++) f.ponto([Math.sin(i * 0.628) * 0.15, 0.035, Math.cos(i * 0.628) * 0.15], COR.latao);
    /* aba larga, virada para cima na frente e atrás */
    for (let i = 0; i < 160; i++)
      for (let t = 0; t <= 1; t += 0.06) {
        const a = (i / 160) * 6.283,
          co = Math.cos(a),
          se = Math.sin(a),
          v = Math.max(0, (t - 0.35) / 0.65),
          R = 0.12 + t * (0.17 + 0.03 * se * se),
          sobe = (co > 0 ? 0.17 : 0.13) * Math.pow(Math.abs(co), 0.8) * v * v * (2 - v);
        f.ponto([se * R, sobe - 0.035 * se * se * t, co * R * (1 - 0.34 * v * v * Math.abs(co))], t > 0.88 ? COR.couro3 : COR.couro2);
      }
    /* estrela de latão na aba da frente */
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      f.ponto([x * U, 0.105 + y * U, 0.2], COR.latao);
  });
}

function armas(j) {
  /* facão de gancho: cabo enrolado, guarda de ferro e lâmina larga de dorso serrado, já usada */
  const w = joint(j.handR, 0, -0.05, 0.02);
  peca(
    w,
    (f) => {
      f.tubo([0, 0, -0.13], [0, 0, 0.08], 0.022, 0.022, COR.couro);
      for (const z of [-0.09, -0.03, 0.03]) f.pintar([0, 0, z], [0.05, 0.05, 0.015], COR.preto);
      f.bola([0, 0, -0.16], 0.03, COR.latao);
      f.caixa([-U / 2, -0.08, 0.09], [U / 2, 0.08, 0.12], COR.ferro);
      const lamina = [
        [0.12, -0.035],
        [0.47, -0.085],
        [0.71, -0.11],
        [0.83, -0.02],
        [0.84, 0.09],
        [0.74, 0.15],
        [0.73, 0.06],
        [0.62, 0.05],
        [0.57, 0.105],
        [0.5, 0.045],
        [0.44, 0.095],
        [0.37, 0.04],
        [0.31, 0.085],
        [0.25, 0.035],
        [0.12, 0.035],
      ];
      f.chapa(0, U / 2, lamina, COR.aco);
      /* fio e sangue seco */
      f.pintar([0, -0.09, 0.55], [0.06, 0.035, 0.27], COR.sangue);
      f.pintar([0, -0.03, 0.74], [0.06, 0.07, 0.07], COR.sangue);
      for (const [y, z] of [
        [0.02, 0.62],
        [-0.02, 0.4],
        [0.05, 0.72],
      ])
        f.ponto([U / 2, y, z], COR.sangue);
      for (const z of [-0.13, -0.17, -0.2]) f.ponto([0, z + 0.06, 0.14], COR.couro2);
    },
    { roughness: 0.45, metalness: 0.35 },
  );
  j.weapon = w;
  j.tipA = joint(w, 0, 0, 0.55);
  j.tipB = joint(w, 0, 0.03, 0.8);

  /* garrucha de boca larga, de uma mão só */
  const gun = (j.gun = joint(j.handL, 0, -0.05, 0.01));
  gun.rotation.x = 1.5;
  peca(
    gun,
    (f) => {
      f.tubo([0, -0.1, -0.08], [0, -0.01, -0.01], 0.03, 0.032, COR.madeira);
      f.tubo([0, 0, -0.02], [0, 0, 0.14], 0.034, 0.03, COR.madeira);
      f.tubo([0, 0.03, -0.01], [0, 0.03, 0.27], 0.03, 0.03, COR.ferro);
      f.tubo([0, 0.03, 0.27], [0, 0.03, 0.34], 0.035, 0.065, COR.ferro);
      f.pintar([0, 0.03, 0.34], [0.09, 0.09, 0.016], COR.latao);
      f.cavar([0, 0.03, 0.34], [0.03, 0.03, 0.05]);
      for (const z of [0.07, 0.19]) f.pintar([0, 0.02, z], [0.07, 0.07, 0.016], COR.latao);
      f.risco([0, 0.07, -0.02], [0, 0.1, -0.05], COR.ferro);
      f.risco([0, -0.04, 0.05], [0, -0.07, 0.03], COR.latao);
    },
    { roughness: 0.5, metalness: 0.3 },
  );
}

function tralhas(j) {
  /* peneira nas costas */
  const pen = joint(j.torso, -0.04, 0.22, -0.21);
  pen.rotation.set(0.1, 0, 0.25);
  peca(pen, (f) => {
    for (let a = 0; a < 6.283; a += 0.08) f.ponto([Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0], COR.palha);
    for (let i = -2; i <= 2; i++)
      for (let t = -0.15; t <= 0.15; t += 0.015) {
        if (Math.hypot(i * 0.06, t) > 0.16) continue;
        f.ponto([i * 0.06, t, 0], COR.couro2);
        f.ponto([t, i * 0.06, U], COR.palha);
      }
  });
  /* a garrafa da captura */
  const gar = joint(j.hips, 0.21, -0.01, 0.09);
  gar.rotation.z = 0.12;
  peca(
    gar,
    (f) => {
      f.tubo([0, -0.06, 0], [0, -0.13, 0], 0.055, 0.058, COR.vidro);
      f.tubo([0, -0.03, 0], [0, 0.005, 0], 0.022, 0.022, COR.vidro);
      f.ponto([0, 0.035, 0], COR.couro3);
      f.pintar([0, -0.085, 0], [0.09, 0.016, 0.09], COR.couro2);
    },
    { roughness: 0.25, emissive: 0x0c2a1a },
  );
  /* lampião no cinto */
  j.lamp = joint(j.hips, -0.22, 0.02, 0.12);
  peca(j.lamp, (f) => {
    f.risco([0, 0, 0], [0, -0.07, 0], COR.preto);
    f.caixa([-0.05, -0.105, -0.05], [0.05, -0.075, 0.05], COR.preto);
    f.caixa([-0.05, -0.25, -0.05], [0.05, -0.22, 0.05], COR.preto);
    for (const x of [-0.045, 0.045]) for (const z of [-0.045, 0.045]) f.risco([x, -0.22, z], [x, -0.1, z], COR.preto);
  });
  const chama = peca(j.lamp, (f) => f.caixa([-0.03, -0.205, -0.03], [0.03, -0.12, 0.03], 0xffc060), {
    emissive: 0xff9020,
    emissiveIntensity: 2.2,
  });
  chama.castShadow = false;
  const ll = new THREE.PointLight(0xffa040, 2.4, 3.2, 2);
  ll.position.set(0, -0.16, 0.08);
  j.lamp.add(ll);
  j.lampLight = ll;
}

function makeHunter() {
  const c = new CorpoCubos(),
    { j } = c;
  /* esqueleto: mesmos nomes e comprimentos, para as animações continuarem valendo */
  c.osso('hips', null, [0, 0.94, 0]);
  c.osso('torso', 'hips', [0, 1.02, 0]);
  c.osso('head', 'torso', [0, 1.56, 0]);
  for (const [l, e] of [
    ['L', 1],
    ['R', -1],
  ]) {
    c.osso('sh' + l, 'torso', [e * 0.27, 1.45, 0], (e * Math.PI) / 2);
    c.osso('el' + l, 'sh' + l, [e * 0.56, 1.45, 0]);
    c.osso('hand' + l, 'el' + l, [e * 0.83, 1.45, 0]);
    c.osso('hip' + l, 'hips', [e * 0.11, 0.9, 0]);
    c.osso('knee' + l, 'hip' + l, [e * 0.11, 0.48, 0]);
    c.osso('foot' + l, 'knee' + l, [e * 0.11, 0.08, 0]);
  }
  corpo(c);
  panos(c);
  /* olhos que acendem na sombra do chapéu */
  for (const x of [-0.04, 0.04]) c.aceso('head', [x, 1.73, 0.1], 0xffb860, 1.6, [1, 1, 1]);
  /* o ator ainda mexe nestas três */
  for (const n of ['coatB', 'coatL', 'coatR']) j[n] = joint(j.hips);
  const r = c.fecha();
  const hat = joint(r.j.head, 0, 0.245, -0.01);
  hat.rotation.x = -0.17;
  hat.scale.setScalar(0.94);
  r.j.hat = hat;
  chapeu(hat);
  armas(r.j);
  tralhas(r.j);
  r.contacts = [
    ['kneeL', 0.075],
    ['kneeR', 0.075],
    ['footL', 0.08],
    ['footR', 0.08],
  ];
  r.bias = { torso: 0.07, head: -0.05 };
  r.molas = molas(r.j, c.soltos, [
    ['hipL', 'kneeL', 0.115],
    ['hipR', 'kneeR', 0.115],
    ['kneeL', 'footL', 0.095],
    ['kneeR', 'footR', 0.095],
  ]);
  return r;
}

export { makeHunter };
