// Modelo do Saci.
import * as THREE from 'three';
import { add, ball, box, cone, joint, mat, rnd } from '../core/toolkit.js';
import { skull } from '../world/scenery.js';
import { Corpo } from '../core/pele.js';
import { molas } from '../anim/molas.js';

/* boca: gengiva em arco e dentes nascendo dela, tortos e de tamanhos diferentes, com falhas */
const arco = (x) => 0.188 - x * x * 4.2;
function boca(c, { raw, bone, deep }) {
  const velho = 0x9c8a62;
  /* o fundo escuro, para o dente ter contra o que aparecer */
  c.duro('head', new THREE.BoxGeometry(0.19, 0.05, 0.03), 0x0a0303, [0, 1.64, 0.128]);
  for (const [osso, y] of [
    ['head', 1.67],
    ['jaw', 1.594],
  ])
    for (let x = -0.1; x < 0.09; x += 0.025) c.espinho(osso, [x, y, arco(x) - 0.008], [x + 0.03, y, arco(x + 0.03) - 0.008], 0.017, raw, 5);
  /* x, comprimento, grossura, inclinação */
  const cima = [
      [-0.094, 0.028, 0.009, -0.01],
      [-0.068, 0.07, 0.014, -0.006],
      [-0.04, 0.034, 0.011, 0.007],
      [-0.015, 0.045, 0.012, -0.004],
      [0.02, 0.022, 0.01, 0.003],
      [0.043, 0.036, 0.011, -0.008],
      [0.07, 0.062, 0.014, 0.008],
      [0.095, 0.025, 0.009, 0.004],
    ],
    baixo = [
      [-0.082, 0.034, 0.01, 0.008],
      [-0.052, 0.05, 0.012, -0.004],
      [-0.026, 0.02, 0.009, 0.002],
      [0.004, 0.038, 0.011, 0.006],
      [0.032, 0.056, 0.013, -0.005],
      [0.082, 0.032, 0.01, -0.008],
    ];
  cima.forEach(([x, l, r, t], i) =>
    c.espinho('head', [x, 1.668, arco(x)], [x + t, 1.668 - l, arco(x) + 0.008], r, i % 3 ? bone : velho, 5),
  );
  baixo.forEach(([x, l, r, t], i) =>
    c.espinho('jaw', [x, 1.597, arco(x)], [x + t, 1.597 + l, arco(x) + 0.008], r, i % 2 ? bone : velho, 5),
  );
  for (const [x, l] of [
    [-0.075, 0.05],
    [0.05, 0.085],
  ])
    c.duro('jaw', new THREE.BoxGeometry(0.009, l, 0.008), deep, [x, 1.59 - l / 2, arco(x) - 0.004]);
}
/* costela exposta de um lado, couro arrancado do ombro e sangue escorrido */
function feridas(c, { raw, bone, deep }) {
  for (let i = 0; i < 4; i++) {
    const y = 1.31 - i * 0.05;
    c.duro('torso', new THREE.BoxGeometry(0.1, 0.034, 0.02), deep, [-0.11, y - 0.012, 0.105 - i * 0.006], [0, -0.45, 0.2]);
    c.espinho('torso', [-0.19, y + 0.022, 0.055], [-0.105, y - 0.008, 0.135 - i * 0.008], 0.013, bone, 5);
    c.espinho('torso', [-0.105, y - 0.008, 0.135 - i * 0.008], [-0.045, y - 0.02, 0.13 - i * 0.008], 0.011, bone, 5);
  }
  c.duro('torso', new THREE.IcosahedronGeometry(0.05, 0), raw, [0.19, 1.47, 0.045], [0.3, 0.2, 0.4], [1.2, 0.8, 0.6]);
  for (const [x, y, z, l] of [
    [-0.13, 1.15, 0.08, 0.12],
    [-0.07, 1.1, 0.07, 0.08],
    [0.2, 1.4, 0.085, 0.1],
  ])
    c.duro('torso', new THREE.BoxGeometry(0.012, l, 0.01), raw, [x, y - l / 2, z]);
}

/* carne do Saci: seco, comprido, barriga aberta. Uma superfície só */
function carnes(c, { skin, skin2, raw, deep, bone, cap }) {
  const k = 0.045;
  c.carne('hips', [-0.07, 0.92, 0], [0.07, 0.92, 0], 0.095, 0.095, skin2, { k });
  /* espinha e lombo finos, costela larga, ombro ossudo */
  c.carne('torso', [0, 0.96, -0.03], [0, 1.16, -0.05], 0.075, 0.08, skin2, { sx: 1.15, k });
  c.carne('torso', [0, 1.2, -0.01], [0, 1.38, -0.02], 0.13, 0.145, skin, { sx: 1.3, k: 0.07 });
  c.carne('torso', [0, 1.45, -0.05], [0, 1.52, 0.0], 0.095, 0.06, skin, { sx: 1.3, k: 0.05 });
  for (const e of [-1, 1]) {
    c.carne('torso', [e * 0.05, 1.37, 0.1], [e * 0.15, 1.36, 0.075], 0.05, 0.045, skin, { k: 0.04 });
    c.carne('torso', [e * 0.03, 1.46, 0.075], [e * 0.24, 1.46, 0.01], 0.02, 0.028, skin, { k: 0.03 });
    c.carne('torso', [e * 0.1, 1.42, -0.1], [e * 0.16, 1.24, -0.11], 0.05, 0.03, skin2, { k: 0.04 });
    /* costelas marcadas na pele */
    for (let i = 0; i < 4; i++) {
      const y = 1.3 - i * 0.046;
      c.carne('torso', [e * 0.165, y + 0.02, -0.02], [e * 0.11, y - 0.012, 0.105 - i * 0.008], 0.014, 0.013, i > 1 ? bone : 0x55535c, {
        k: 0.016,
      });
    }
  }
  /* rasgo do peito ao quadril */
  c.corta('torso', [0.01, 1.3, 0.155], [0, 1.08, 0.09], 0.035, 0.085, deep, { k: 0.025 });
  /* pescoço e crânio: testa pesada, cara funda, queixo solto */
  c.carne('head', [0, 1.5, 0.01], [0, 1.64, 0.02], 0.052, 0.05, skin2, { k: 0.03 });
  c.carne('head', [0, 1.77, 0.02], [0, 1.74, 0.07], 0.145, 0.12, skin, { k: 0.05 });
  c.carne('head', [-0.08, 1.795, 0.155], [0.08, 1.795, 0.155], 0.034, 0.034, skin2, { k: 0.03 });
  c.carne('head', [0, 1.745, 0.185], [0, 1.705, 0.215], 0.018, 0.026, skin2, { k: 0.02 });
  for (const e of [-1, 1]) {
    c.carne('head', [e * 0.1, 1.715, 0.13], [e * 0.075, 1.675, 0.15], 0.032, 0.022, skin, { k: 0.025 });
    c.corta('head', [e * 0.066, 1.735, 0.215], [e * 0.066, 1.732, 0.17], 0.036, 0.03, 0x0b0605, { k: 0.012 });
    /* orelha comprida e rasgada */
    c.carne('head', [e * 0.13, 1.74, 0.02], [e * 0.22, 1.775, -0.015], 0.034, 0.022, skin, { k: 0.02 });
    c.carne('head', [e * 0.22, 1.775, -0.015], [e * 0.33, 1.83, -0.05], 0.022, 0.006, skin2, { k: 0.012 });
  }
  c.corta('head', [-0.1, 1.645, 0.15], [0.1, 1.645, 0.15], 0.032, 0.032, deep, { k: 0.01 });
  c.carne('jaw', [-0.07, 1.585, 0.09], [0.07, 1.585, 0.09], 0.032, 0.032, skin, { k: 0.01 });
  c.carne('jaw', [-0.05, 1.572, 0.14], [0.05, 1.572, 0.14], 0.034, 0.034, skin, { k: 0.03 });
  c.carne('jaw', [0, 1.555, 0.17], [0, 1.53, 0.185], 0.026, 0.012, skin2, { k: 0.02 });
  c.carne('jaw', [-0.05, 1.612, 0.13], [0.05, 1.612, 0.13], 0.016, 0.016, raw, { k: 0.006 });
  /* carapuça de couro cru, curta e murcha: gomos tortos, vinco fundo entre eles e costura à mostra */
  c.carne('head', [0, 1.835, 0.02], [0, 1.875, 0.015], 0.162, 0.13, cap, { k: 0.015 });
  c.corta('head', [-0.15, 1.87, 0.14], [0.02, 1.86, 0.165], 0.012, 0.01, deep, { k: 0.01 });
  for (let i = 0; i < 6; i++) {
    const y = 1.89 + i * 0.135,
      r = [0.112, 0.088, 0.066, 0.047, 0.031, 0.018][i],
      t = i % 2 ? 0.018 : -0.016;
    c.carne('cap' + i, [t, y + 0.015, 0.03 - t], [-t * 0.6, y + 0.12, 0.03 + t], r * 1.08, r * 0.78, i % 2 ? 0x4a0b08 : cap, { k: 0.018 });
    if (i < 4) c.espinho('cap' + i, [r * 0.7, y + 0.05, 0.03 + r * 0.7], [r * 1.25, y + 0.085, 0.03 + r * 1.2], 0.006, bone, 4);
  }
  for (const [l, e] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const Y = 1.43,
      x = (v) => e * v;
    c.carne('sh' + l, [x(0.25), Y, 0], [x(0.3), Y + 0.005, 0], 0.07, 0.066, skin, { k: 0.05 });
    c.carne('sh' + l, [x(0.3), Y, 0], [x(0.5), Y, 0], 0.056, 0.05, skin, { k: 0.03 });
    c.carne('sh' + l, [x(0.5), Y, 0], [x(0.72), Y, 0], 0.05, 0.032, skin, { k: 0.03 });
    /* cotovelo saltado */
    c.carne('el' + l, [x(0.74), Y, -0.012], [x(0.77), Y, -0.01], 0.042, 0.038, skin2, { k: 0.025 });
    c.carne('el' + l, [x(0.78), Y, 0], [x(0.96), Y, 0.004], 0.046, 0.04, skin2, { k: 0.03 });
    c.carne('el' + l, [x(0.96), Y, 0.004], [x(1.2), Y, 0], 0.04, 0.025, skin2, { k: 0.03 });
    if (l === 'R') {
      c.corta('el' + l, [x(0.84), Y + 0.045, 0.01], [x(1.02), Y + 0.045, 0.01], 0.02, 0.018, deep, { k: 0.01 });
      c.carne('el' + l, [x(0.83), Y + 0.026, 0.01], [x(1.03), Y + 0.026, 0.01], 0.011, 0.01, bone, { k: 0.004 });
    }
    /* mão: palma para baixo na pose aberta, dedos em duas falanges e garra */
    c.carne('hand' + l, [x(1.23), Y, 0], [x(1.31), Y, 0], 0.034, 0.05, skin, { k: 0.02 });
    for (let i = 0; i < 4; i++) {
      const z = 0.05 - i * 0.033,
        d = z * 0.5,
        f = 1 - Math.abs(i - 1.3) * 0.1;
      const a = [x(1.33), Y, z],
        b = [x(1.33 + 0.09 * f), Y - 0.012, z + d * 0.5],
        g = [x(1.33 + 0.16 * f), Y - 0.05, z + d];
      c.carne('hand' + l, a, b, 0.018, 0.016, skin2, { k: 0.01 });
      c.carne('hand' + l, b, g, 0.016, 0.011, skin2, { k: 0.006 });
      c.espinho('hand' + l, g, [x(1.33 + 0.23 * f), Y - 0.17, z + d * 1.6], 0.013, 0x9a9080, 5);
    }
    c.carne('hand' + l, [x(1.26), Y - 0.01, 0.04], [x(1.32), Y - 0.035, 0.085], 0.018, 0.013, skin2, { k: 0.01 });
    c.espinho('hand' + l, [x(1.32), Y - 0.035, 0.085], [x(1.35), Y - 0.13, 0.12], 0.012, 0x9a9080, 5);
  }
  /* a única perna: digitígrada, como bicho, com batata grossa */
  c.carne('hipC', [0, 0.87, 0], [0, 0.66, 0.012], 0.105, 0.084, skin, { k: 0.05 });
  c.carne('hipC', [0, 0.66, 0.012], [0, 0.46, 0], 0.084, 0.056, skin, { k: 0.03 });
  c.carne('kneeC', [0, 0.46, 0.014], [0, 0.43, 0.014], 0.056, 0.052, skin2, { k: 0.025 });
  c.carne('kneeC', [0, 0.42, -0.01], [0, 0.3, -0.03], 0.055, 0.058, skin, { k: 0.03 });
  c.carne('kneeC', [0, 0.3, -0.03], [0, 0.09, 0], 0.056, 0.032, skin2, { k: 0.03 });
  c.carne('ankC', [0, 0.1, -0.02], [0, 0.07, -0.01], 0.032, 0.036, skin2, { k: 0.025 });
  c.carne('ankC', [0, 0.08, 0], [0, -0.09, 0], 0.036, 0.04, skin, { k: 0.02 });
  c.carne('footC', [0, -0.1, 0.0], [0, -0.115, 0.07], 0.045, 0.045, skin2, { k: 0.025, sx: 1.3 });
  for (let t = -1; t <= 1; t++) {
    c.carne('footC', [t * 0.045, -0.115, 0.08], [t * 0.07, -0.122, 0.17], 0.032, 0.025, skin2, { k: 0.012 });
    c.espinho('footC', [t * 0.07, -0.118, 0.18], [t * 0.084, -0.15, 0.29], 0.024, 0x17100c, 5);
  }
  c.carne('footC', [0, -0.11, -0.03], [0, -0.125, -0.08], 0.026, 0.02, skin2, { k: 0.015 });
  /* coto da outra perna: carne viva e osso serrado */
  c.carne('stump', [0.12, 0.87, -0.02], [0.185, 0.755, -0.02], 0.075, 0.056, skin, { k: 0.04 });
  c.carne('stump', [0.187, 0.75, -0.02], [0.192, 0.738, -0.02], 0.05, 0.044, raw, { k: 0.008 });
  c.carne('stump', [0.19, 0.74, -0.02], [0.225, 0.675, -0.02], 0.019, 0.016, bone, { k: 0.004 });
  /* tripas penduradas */
  const t1 = 0x9a3a34,
    t2 = 0x6e1712;
  c.carne('torso', [-0.05, 1.05, 0.05], [0.05, 1.02, 0.06], 0.045, 0.05, t1, { k: 0.01 });
  c.carne('torso', [0.045, 1.1, 0.045], [-0.03, 1.13, 0.05], 0.036, 0.04, t2, { k: 0.01 });
  c.carne('torso', [0, 1.19, 0.05], [0.03, 1.22, 0.045], 0.04, 0.034, t1, { k: 0.01 });
  c.carne('tripa0', [0.03, 0.99, 0.095], [0.03, 0.86, 0.13], 0.03, 0.026, t1, { k: 0.012 });
  c.carne('tripa1', [0.03, 0.86, 0.13], [0.035, 0.74, 0.14], 0.026, 0.024, t2, { k: 0.012 });
  c.carne('tripa2', [0.035, 0.74, 0.14], [0.025, 0.63, 0.14], 0.024, 0.014, t1, { k: 0.012 });
  c.carne('tripa3', [-0.06, 0.98, 0.095], [-0.06, 0.87, 0.13], 0.024, 0.022, t2, { k: 0.012 });
  c.carne('tripa4', [-0.06, 0.87, 0.13], [-0.045, 0.77, 0.13], 0.022, 0.015, t1, { k: 0.012 });
  c.modela(0.0225);
  boca(c, { raw, bone, deep });
  feridas(c, { raw, bone, deep });
  /* espinha que furou as costas */
  for (let i = 0; i < 8; i++) {
    const y = 1.0 + i * 0.07,
      z = -0.115 - Math.sin(Math.min(1, i / 6) * 2.6) * 0.055;
    c.espinho('torso', [0, y, z + 0.03], [0, y + 0.03, z - 0.075 - (i % 2) * 0.02], 0.022, bone, 5);
  }
}

/* mesmos ossos, nomes e comprimentos nos dois modelos, para as animações valerem nos dois */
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
/* fecha a malha e liga o que é igual nos dois: apoio no chão, garras, postura e molas */
function acabar(c) {
  const j = c.j;
  const contacts = [['footC', SACI_SOLE]];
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

/* ---------- SACI ---------- */
let SACI_SOLE = 0;
function makeSaci() {
  const c = new Corpo(),
    { j } = c;
  const skin = 0x3b3a42,
    skin2 = 0x29282f,
    raw = 0x8c1c16,
    deep = 0x3c0806,
    bone = 0xcabd9c,
    cap = 0x701210;
  const wet = mat(raw, { roughness: 0.3 });
  const eye = mat(0xffffff, { emissive: 0xf4f8ff, emissiveIntensity: 3.5 });
  esqueleto(c);
  carnes(c, { skin, skin2, raw, deep, bone, cap });
  add(j.hips, new THREE.CylinderGeometry(0.155, 0.17, 0.05, 10), 0x3a0c0a, 0, 0.02, 0);
  j.skirt = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * 6.28,
      len = rnd(0.22, 0.44),
      g = joint(j.hips, Math.sin(a) * 0.17, 0.02, Math.cos(a) * 0.13);
    g.rotation.order = 'YXZ';
    g.rotation.set(-0.45, a, 0);
    add(g, box(0.085, len, 0.014, 0.028), rnd() < 0.35 ? 0x3c0c09 : 0x5f130e, 0, -len / 2, 0);
    j.skirt.push(g);
  }
  skull(j.hips, 0.17, -0.08, 0.12, 0.7);
  j.hips.children.at(-1).scale.setScalar(0.6);
  skull(j.hips, -0.18, -0.1, 0.08, -0.8);
  j.hips.children.at(-1).scale.setScalar(0.5);
  /* colar de dentes */
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.26;
    add(
      j.torso,
      cone(0.018, 0.085, 4),
      bone,
      Math.sin(a) * 0.2,
      0.5 - Math.cos(a) * 0.07,
      0.12 + Math.cos(a) * 0.08,
      Math.PI - 0.2,
      0,
      -a * 0.5,
    );
  }
  for (const s of [-1, 1]) {
    add(j.head, ball(0.034, 0), 0x0b0605, s * 0.066, 0.203, 0.118);
    add(j.head, ball(0.015, 0), eye, s * 0.066, 0.203, 0.148).castShadow = false;
  }
  /* cachimbo cravado no queixo */
  const pipe = joint(j.jaw, 0.08, 0.0, 0.15);
  pipe.rotation.set(0.15, 0.35, 0);
  add(pipe, box(0.026, 0.026, 0.14), 0x2a1a10, 0, 0, 0.06);
  add(pipe, box(0.026, 0.026, 0.1), 0x2a1a10, 0, -0.022, 0.155, 0.5, 0, 0);
  add(pipe, new THREE.CylinderGeometry(0.045, 0.032, 0.09, 6), 0x3a2414, 0, 0.02, 0.19);
  add(pipe, ball(0.03), mat(0xff6a1a, { emissive: 0xff5000, emissiveIntensity: 3 }), 0, 0.07, 0.19);
  j.ember = joint(pipe, 0, 0.09, 0.19);
  /* carapuça de couro cru pregada no crânio */
  const c0 = joint(j.head, 0, 0.3, 0);
  j.cap = [0, 1, 2, 3, 4, 5].map((i) => j['cap' + i]);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.28 + 0.3;
    add(
      c0,
      box(0.018, 0.018, 0.07),
      mat(0x55504a, { metalness: 0.6, roughness: 0.4 }),
      Math.sin(a) * 0.175,
      -0.04,
      Math.cos(a) * 0.175,
      0,
      a,
      0,
    );
    /* o sangue desce atrás e dos lados; na cara ficava parecendo palito */
    if (Math.cos(a + 0.15) < 0.6)
      add(c0, box(0.02, rnd(0.05, 0.12), 0.012), wet, Math.sin(a + 0.15) * 0.172, -0.09, Math.cos(a + 0.15) * 0.172, 0, a, 0);
  }
  /* braços longos com garras; mão esquerda furada */
  for (const s of ['L', 'R']) {
    add(
      j['el' + s],
      new THREE.TorusGeometry(0.04, 0.012, 4, 7),
      mat(0x55504a, { metalness: 0.6, roughness: 0.4 }),
      0,
      -0.42,
      0,
      1.57,
      0,
      0,
    );
    if (s === 'L') {
      /* o furo da mão esquerda */
      add(j.handL, new THREE.TorusGeometry(0.034, 0.011, 5, 9), wet, 0.016, -0.065, 0, 0, Math.PI / 2, 0);
      add(j.handL, new THREE.CircleGeometry(0.03, 8), 0x020101, 0.033, -0.065, 0, 0, Math.PI / 2, 0);
    }
  }
  return acabar(c);
}

export { makeSaci, esqueleto, acabar };
