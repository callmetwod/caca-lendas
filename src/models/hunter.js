// Modelo do caçador.
import * as THREE from 'three';
import { add, ball, box, cone, jitter, joint, mat } from '../core/toolkit.js';
import { TAU, cos, sin } from '../anim/poses.js';
import { Corpo } from '../core/pele.js';
import { molas } from '../anim/molas.js';

/* ---------- CAÇADOR ---------- */
/* pano e couro são vistos dos dois lados */
const cloth2 = (c, r = 0.85) => mat(c, { side: THREE.DoubleSide, roughness: r });

/* corpo contínuo: anéis [y, raioX, raioZ, desvioZ] ligados de cima para baixo */
function loft(rings, seg = 8, j = 0.006) {
  const pos = [],
    idx = [];
  for (const [y, rx, rz, z = 0] of rings)
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * TAU;
      pos.push(sin(a) * rx, y, z + cos(a) * rz);
    }
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < seg; i++) {
      const p = k * seg + i,
        q = k * seg + ((i + 1) % seg);
      idx.push(p, p + seg, q, q, p + seg, q + seg);
    }
  const n = rings.length,
    top = rings[0],
    bot = rings[n - 1],
    t = pos.length / 3;
  pos.push(0, top[0], top[3] || 0, 0, bot[0], bot[3] || 0);
  for (let i = 0; i < seg; i++) {
    const q = (i + 1) % seg;
    idx.push(t, i, q, t + 1, (n - 1) * seg + q, (n - 1) * seg + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return jitter(g.toNonIndexed(), j);
}

/* aba de tecido em arco, que abre para baixo e termina em pontas rasgadas */
function drape({ from, arc, r0, r1, len, seg = 8, rows = 4, squash = 0.72, tear = 0.09, fold = 0.022 }) {
  const pos = [],
    idx = [];
  for (let k = 0; k <= rows; k++) {
    const t = k / rows;
    for (let i = 0; i <= seg; i++) {
      const a = from + (arc * i) / seg,
        r = r0 + (r1 - r0) * Math.pow(t, 1.3) + (i % 2 ? fold : -fold) * t;
      const cut = k === rows ? (i % 2 ? -tear : tear * 0.5) + ((i * 5) % 3) * tear * 0.35 : 0;
      pos.push(sin(a) * r, -len * t - cut, cos(a) * r * squash);
    }
  }
  for (let k = 0; k < rows; k++)
    for (let i = 0; i < seg; i++) {
      const p = k * (seg + 1) + i,
        q = p + seg + 1;
      idx.push(p, q, p + 1, p + 1, q, q + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return jitter(g.toNonIndexed(), 0.006);
}

/* aba do chapéu de couro: dobra para cima na frente e atrás, em meia-lua */
function brim(seg = 24) {
  const pos = [],
    idx = [],
    rows = 4;
  for (let k = 0; k <= rows; k++) {
    const t = k / rows;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU,
        c = cos(a),
        sn = sin(a),
        lift = c > 0 ? 0.25 : 0.17,
        f = Math.pow(Math.abs(c), 0.8),
        u = Math.max(0, (t - 0.3) / 0.7);
      const R = 0.135 + t * (0.21 + 0.03 * sn * sn);
      pos.push(sn * R * (1 + 0.04 * u), lift * f * u * u * (2 - u) - 0.035 * sn * sn * t, c * R * (1 - 0.34 * u * u * f));
    }
  }
  for (let k = 0; k < rows; k++)
    for (let i = 0; i < seg; i++) {
      const p = k * (seg + 1) + i,
        q = p + seg + 1;
      idx.push(p, q, p + 1, p + 1, q, q + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g.toNonIndexed();
}

/* correia que dá a volta no tronco */
const strap = (p, color, y, rx, rz, tilt, w = 0.026) => {
  const o = add(p, new THREE.TorusGeometry(1, w / rx, 4, 18), color, 0, y, 0);
  o.scale.set(rx, rz, rx * 0.9);
  o.rotation.set(Math.PI / 2, tilt, 0, 'YXZ');
  return o;
};

/* carne e roupa justa: uma superfície só */
function corpo(c, { coat, coat2, cloth, skin, hide, hide2, dark, red }) {
  const k = 0.05;
  c.carne('hips', [0, 0.95, 0], [0, 0.89, 0], 0.13, 0.12, cloth, { sx: 1.15, k });
  c.carne('torso', [0, 1.06, 0], [0, 1.2, 0.005], 0.112, 0.125, coat, { sx: 1.2, k });
  c.carne('torso', [0, 1.3, 0.005], [0, 1.4, -0.01], 0.145, 0.115, coat, { sx: 1.45, k: 0.07 });
  c.carne('torso', [0, 1.44, -0.03], [0, 1.52, -0.02], 0.085, 0.055, coat2, { sx: 1.4, k });
  c.carne('hips', [-0.06, 1.0, 0], [0.06, 1.0, 0], 0.112, 0.112, dark, { k: 0.01 });
  /* pescoço e rosto, com lenço tapando o nariz */
  c.carne('head', [0, 1.5, -0.005], [0, 1.6, 0.005], 0.052, 0.05, skin, { k: 0.03 });
  c.carne('head', [0, 1.73, -0.005], [0, 1.69, 0.01], 0.1, 0.09, skin, { k: 0.03 });
  c.carne('head', [0, 1.71, 0.085], [0, 1.685, 0.108], 0.018, 0.02, skin, { k: 0.015 });
  c.carne('head', [0, 1.675, 0.03], [0, 1.6, 0.045], 0.092, 0.058, red, { k: 0.012 });
  c.carne('head', [0, 1.675, 0.085], [0, 1.64, 0.1], 0.03, 0.028, red, { k: 0.03 });
  c.carne('torso', [0, 1.545, 0.0], [0, 1.53, 0.03], 0.088, 0.085, red, { k: 0.02 });
  c.carne('head', [0, 1.74, -0.06], [0, 1.58, -0.085], 0.07, 0.035, dark, { k: 0.02, pelo: 0.5 });
  for (const [l, e] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const Y = 1.45;
    c.carne('torso', [e * 0.1, 1.44, -0.01], [e * 0.24, Y, -0.005], 0.085, 0.08, coat, { k: 0.05 });
    c.carne('sh' + l, [e * 0.25, Y, 0], [e * 0.4, Y, 0], 0.085, 0.064, coat, { k: 0.04 });
    c.carne('sh' + l, [e * 0.4, Y, 0], [e * 0.55, Y, 0], 0.064, 0.054, coat, { k: 0.03 });
    c.carne('el' + l, [e * 0.56, Y, 0], [e * 0.64, Y, 0], 0.056, 0.058, coat, { k: 0.03 });
    /* manopla que abre no cotovelo */
    c.carne('el' + l, [e * 0.655, Y, 0], [e * 0.68, Y, 0], 0.078, 0.058, hide, { k: 0.008 });
    c.carne('el' + l, [e * 0.69, Y, 0], [e * 0.81, Y, 0], 0.056, 0.041, hide, { k: 0.01 });
    /* mão fechada: palma, dedos dobrados e polegar. Na pose aberta, a palma olha para baixo */
    c.carne('hand' + l, [e * 0.83, Y, 0], [e * 0.89, Y, 0.0], 0.036, 0.04, dark, { k: 0.02 });
    for (let i = 0; i < 4; i++) {
      const z = 0.03 - i * 0.021;
      c.carne('hand' + l, [e * 0.905, Y - 0.005, z], [e * 0.925, Y - 0.035, z], 0.016, 0.014, dark, { k: 0.008 });
      c.carne('hand' + l, [e * 0.925, Y - 0.035, z], [e * 0.89, Y - 0.05, z], 0.014, 0.012, dark, { k: 0.006 });
    }
    c.carne('hand' + l, [e * 0.85, Y - 0.01, 0.04], [e * 0.9, Y - 0.045, 0.045], 0.017, 0.013, dark, { k: 0.01 });
    /* pernas */
    const x = e * 0.11;
    c.carne('hip' + l, [e * 0.1, 0.87, 0], [x, 0.7, 0.008], 0.1, 0.082, cloth, { k: 0.04 });
    c.carne('hip' + l, [x, 0.7, 0.008], [x, 0.5, 0], 0.082, 0.056, cloth, { k: 0.03 });
    c.carne('knee' + l, [x, 0.47, 0], [x, 0.36, -0.018], 0.058, 0.066, hide, { k: 0.02 });
    c.carne('knee' + l, [x, 0.36, -0.018], [x, 0.14, 0], 0.066, 0.046, hide, { k: 0.03 });
    c.carne('knee' + l, [x, 0.455, 0], [x, 0.43, 0], 0.071, 0.071, hide2, { k: 0.006 });
    /* bota de bico comprido e salto */
    c.carne('foot' + l, [x, 0.13, 0], [x, 0.06, -0.005], 0.05, 0.05, dark, { k: 0.02 });
    c.carne('foot' + l, [x, 0.05, 0.02], [x * 1.08, 0.036, 0.15], 0.048, 0.034, dark, { k: 0.03, sx: 1.05 });
    c.carne('foot' + l, [x, 0.024, -0.035], [x, 0.022, -0.02], 0.03, 0.03, dark, { k: 0.015 });
  }
  c.modela(0.021);
  c.mechas(220, 0.1, 0.012, [0, -1, -0.2]);
  panos(c, { coat, coat2, red });
}

/* sobretudo, capa curta e pontas do lenço: cadeias de ossos soltos em mola, com o pano preso neles */
function panos(c, { coat, coat2, red }) {
  c.soltos = [];
  const cadeia = (nome, pai, p, dureza, freio, peso, max) => {
    for (let i = 0; i < p.length - 1; i++) {
      const o = nome + i;
      c.osso(o, i ? nome + (i - 1) : pai, p[i]);
      c.soltos.push({ osso: o, ponta: p[i + 1].map((v, q) => v - p[i][q]), dureza: dureza * (1 - i * 0.28), freio, peso, max, pano: true });
    }
  };
  const fita = (nome, pai, col, linhas, opt) => {
    /* col = lista de pontos de cima para baixo; as colunas ímpares ficam entre duas cadeias */
    col.forEach((p, i) => cadeia(nome + i + '_', pai, p, opt.dureza, opt.freio, opt.peso, opt.max));
    const grade = [],
      sub = 3;
    for (let i = 0; i < (col.length - 1) * sub + 1; i++) {
      const a = Math.min(col.length - 1, Math.floor(i / sub)),
        b = Math.min(col.length - 1, a + 1),
        t = (i % sub) / sub,
        L = [];
      for (let q = 0; q <= linhas; q++) {
        const u = (q / linhas) * (col[a].length - 1),
          s = Math.min(col[a].length - 2, Math.floor(u)),
          f = u - s,
          em = (c0) => c0[s].map((v, x) => v + (c0[s + 1][x] - v) * f);
        const A = em(col[a]),
          B = em(col[b]),
          p = A.map((v, x) => v + (B[x] - v) * t),
          r = Math.hypot(p[0], p[2] - (opt.cz || 0)) || 1,
          dobra = ((i % 2 ? 1 : -1) * opt.dobra * q) / linhas;
        p[0] += (p[0] / r) * dobra;
        p[2] += ((p[2] - (opt.cz || 0)) / r) * dobra;
        if (q === linhas) p[1] -= ((i * 7) % 5) * opt.rasgo - opt.rasgo * 2;
        /* peso: a linha de cima é do corpo, o resto se divide entre os ossos das duas cadeias */
        const w = [];
        if (q === 0) w.push([pai, 1]);
        else
          for (const [n, m] of [
            [a, 1 - t],
            [b, t],
          ])
            if (m > 0) {
              const g = f < 0.5 && s > 0 ? 0.5 - f : 0;
              if (g) w.push([`${nome}${n}_${s - 1}`, m * g]);
              w.push([`${nome}${n}_${s}`, m * (1 - g)]);
            }
        L.push({ p, w });
      }
      grade.push(L);
    }
    c.pano(grade, opt.cor, opt.forro);
  };
  const saia = [];
  for (let i = 0; i <= 10; i++) {
    const a = 0.42 + ((TAU - 0.84) * i) / 10,
      tras = 0.5 - 0.5 * cos(a);
    saia.push(
      [0, 1, 2, 3].map((q) => {
        const r = [0.135, 0.185, 0.235, 0.285][q] * (1 + tras * 0.06 * q);
        return [sin(a) * r * 1.16, 1.02 - q * (0.2 + tras * 0.045), cos(a) * r * 0.92];
      }),
    );
  }
  fita('saia', 'hips', saia, 7, { dureza: 70, freio: 0.13, peso: 0.9, max: 0.72, dobra: 0.022, rasgo: 0.028, cor: coat, forro: 0x14131a });
  const capa = [];
  for (let i = 0; i <= 6; i++) {
    const a = 1.35 + ((TAU - 2.7) * i) / 6;
    capa.push([0, 1, 2].map((q) => [sin(a) * (0.13 + q * 0.075) * 1.35, 1.525 - q * 0.17, -0.02 + cos(a) * (0.1 + q * 0.055)]));
  }
  fita('capa', 'torso', capa, 5, {
    dureza: 110,
    freio: 0.12,
    peso: 0.4,
    max: 0.7,
    dobra: 0.014,
    rasgo: 0.024,
    cor: coat2,
    forro: 0x101016,
  });
  for (const e of [-1, 1])
    fita(
      'lenco' + (e > 0 ? 'a' : 'b'),
      'torso',
      [0, 1].map((i) =>
        [0, 1, 2, 3].map((q) => [e * 0.035 + (i - 0.5) * 0.06 * (1 - q * 0.22) + e * q * 0.02, 1.56 - q * 0.1, -0.1 - q * 0.05]),
      ),
      5,
      { dureza: 40, freio: 0.06, peso: 0.5, max: 1.3, dobra: 0.006, rasgo: 0.012, cor: red, forro: 0x4a0c08 },
    );
}

function makeHunter() {
  const c = new Corpo(),
    { j } = c;
  const hide = 0x3e271a,
    hide2 = 0x70462a,
    coat = 0x262830,
    coat2 = 0x17181f,
    vest = 0x4e2619,
    cloth = 0x221f25,
    skin = 0x8e604a,
    dark = 0x120d0b,
    brass = 0xa8823e,
    red = 0x7c1610,
    wood = 0x5a3418,
    iron = mat(0x565a60, { metalness: 0.6, roughness: 0.42 }),
    steel = mat(0x9aa0a6, { metalness: 0.6, roughness: 0.34 });
  const stud = (p, x, y, z, r = 0.014) => add(p, ball(r), brass, x, y, z);
  const buckle = (p, x, y, z, w = 0.06) => {
    add(p, new THREE.TorusGeometry(w * 0.5, w * 0.14, 4, 6), brass, x, y, z);
  };
  /* esqueleto: mesmos nomes e comprimentos de antes, para as animações continuarem valendo */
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
  corpo(c, { coat, coat2, cloth, skin, hide, hide2, dark, red });
  buckle(j.hips, 0, 0.065, 0.13, 0.085);
  /* gibão de couro ajustado ao corpo */
  add(
    j.torso,
    loft(
      [
        [0.44, 0.12, 0.07, 0.075],
        [0.34, 0.15, 0.085, 0.085],
        [0.2, 0.12, 0.075, 0.07],
        [0.04, 0.095, 0.06, 0.062],
      ],
      7,
      0.004,
    ),
    vest,
  );
  for (const y of [0.1, 0.19]) {
    strap(j.torso, dark, y, 0.158 + y * 0.13, 0.126 + y * 0.1, 0, 0.011);
    buckle(j.torso, 0.012, y, 0.146 + y * 0.11, 0.045);
  }
  strap(j.torso, 0x8a5a34, 0.28, 0.235, 0.192, 0.66, 0.028);
  strap(j.torso, hide2, 0.26, 0.23, 0.188, -0.64, 0.024);
  for (let i = 0; i < 6; i++) {
    const x = -0.13 + i * 0.047;
    add(
      j.torso,
      new THREE.CylinderGeometry(0.012, 0.014, 0.075, 5),
      brass,
      x,
      0.385 - i * 0.04,
      0.212 - Math.abs(x + 0.01) * 0.16,
      -0.12,
      0,
      0.62,
    );
  }
  /* gola alta, aberta na frente */
  const cape = joint(j.torso, 0, 0.52, -0.012);
  add(
    cape,
    drape({ from: 0.75, arc: TAU - 1.5, r0: 0.165, r1: 0.1, len: 0.15, seg: 14, rows: 2, squash: 0.82, tear: 0.012, fold: 0.006 }),
    cloth2(coat2),
    0,
    0.135,
    0,
  );
  stud(cape, 0.075, -0.03, 0.12, 0.024);
  stud(cape, -0.075, -0.03, 0.12, 0.024);
  /* patuá */
  add(j.torso, box(0.011, 0.14, 0.011), dark, -0.075, 0.34, 0.19, -0.1, 0, 0.45);
  add(j.torso, ball(0.036).scale(1, 1.15, 0.6), red, -0.04, 0.27, 0.192);
  /* o ator ainda mexe nestas três; o pano de verdade está em saias() */
  for (const n of ['coatB', 'coatL', 'coatR']) j[n] = joint(j.hips);
  /* peneira e garrafa */
  const pen = joint(j.torso, -0.04, 0.22, -0.225);
  pen.rotation.set(0.1, 0, 0.25);
  add(pen, new THREE.TorusGeometry(0.16, 0.02, 5, 18), 0x8a6c32);
  for (let i = -3; i <= 3; i++) {
    const w = Math.sqrt(0.0256 - (i * 0.042) ** 2) * 2 || 0.02;
    add(pen, box(0.009, w, 0.009), 0x705428, i * 0.042, 0, 0);
    add(pen, box(w, 0.009, 0.009), 0x98783c, 0, i * 0.042, 0.007);
  }
  const bot = joint(j.hips, 0.215, -0.01, 0.085);
  bot.rotation.z = 0.12;
  add(
    bot,
    loft(
      [
        [0.015, 0.02, 0.02],
        [-0.01, 0.022, 0.022],
        [-0.04, 0.056, 0.056],
        [-0.14, 0.06, 0.06],
        [-0.16, 0.04, 0.04],
      ],
      8,
      0.002,
    ),
    mat(0x2f7a50, { roughness: 0.2, emissive: 0x0c2a1a }),
  );
  add(bot, new THREE.CylinderGeometry(0.02, 0.016, 0.04, 6), 0x8a6a40, 0, 0.032, 0);
  add(bot, new THREE.TorusGeometry(0.06, 0.009, 4, 10), hide2, 0, -0.08, 0, Math.PI / 2);
  /* cabeça: lenço no rosto e chapéu de couro */
  add(j.head, box(0.17, 0.04, 0.02), dark, 0, 0.175, 0.103);
  for (const d of [-0.042, 0.042])
    add(j.head, box(0.03, 0.011, 0.012), mat(0xfff2d0, { emissive: 0xb09a60 }), d, 0.171, 0.116, 0, 0, d * 2);
  add(
    j.head,
    loft(
      [
        [0.22, 0.11, 0.06],
        [0.12, 0.1, 0.05],
        [0.0, 0.05, 0.025],
      ],
      7,
      0.012,
    ),
    dark,
    0,
    0,
    -0.07,
  );
  const hat = joint(j.head, 0, 0.222, 0);
  hat.rotation.x = -0.1;
  j.hat = hat;
  hat.scale.setScalar(0.9);
  add(
    hat,
    loft(
      [
        [0.15, 0.04, 0.04],
        [0.125, 0.1, 0.105],
        [0.07, 0.135, 0.142],
        [0, 0.14, 0.148],
      ],
      10,
      0.004,
    ),
    cloth2(hide, 0.7),
  );
  add(hat, brim(), cloth2(hide2, 0.65));
  strap(hat, dark, 0.028, 0.146, 0.154, 0, 0.014);
  for (let i = 0; i < 9; i++) stud(hat, sin((i / 9) * TAU) * 0.152, 0.028, cos((i / 9) * TAU) * 0.16, 0.01);
  for (const [x, y, z, r] of [
    [0, 0.165, 0.235, 0.03],
    [-0.13, 0.12, 0.235, 0.016],
    [0.13, 0.12, 0.235, 0.016],
    [0, 0.11, -0.23, 0.02],
  ])
    stud(hat, x, y, z, r);
  for (let a = 0; a < 4; a++)
    add(
      hat,
      cone(0.011, 0.05, 4),
      brass,
      -sin((a * Math.PI) / 2) * 0.042,
      0.165 + cos((a * Math.PI) / 2) * 0.042,
      0.24,
      0,
      0,
      (a * Math.PI) / 2,
    );
  for (const d of [-1, 1]) add(hat, box(0.009, 0.23, 0.009), dark, d * 0.12, -0.13, 0.015, 0, 0, d * 0.16);
  /* braços: L = +x, R = -x; manoplas de couro */
  for (const [s, x] of [
    ['L', 0.27],
    ['R', -0.27],
  ]) {
    const out = x > 0 ? 1 : -1;
    add(
      j['sh' + s],
      drape({
        from: (out * Math.PI) / 2 - 1.3,
        arc: 2.6,
        r0: 0.06,
        r1: 0.12,
        len: 0.13,
        seg: 8,
        rows: 2,
        squash: 1,
        tear: 0.025,
        fold: 0.008,
      }),
      cloth2(hide),
      -out * 0.005,
      0.07,
      0,
    );
    for (const y of [-0.14, -0.205]) add(j['el' + s], new THREE.TorusGeometry(0.049, 0.008, 4, 9), hide2, 0, y, 0, Math.PI / 2);
  }
  /* facão de gancho: lâmina pesada, dorso serrado, cabo comprido enrolado */
  const w = joint(j.handR, 0, -0.05, 0.02);
  add(w, box(0.038, 0.046, 0.24), hide, 0, 0, -0.02);
  for (let i = 0; i < 4; i++) add(w, box(0.046, 0.054, 0.018), dark, 0, 0, -0.1 + i * 0.055);
  add(w, box(0.05, 0.06, 0.045), brass, 0, 0.008, -0.16);
  add(w, box(0.05, 0.05, 0.045), brass, 0, -0.02, -0.19);
  add(w, box(0.055, 0.15, 0.035), iron, 0, 0.005, 0.105);
  const bl = new THREE.Shape();
  bl.moveTo(0, -0.035);
  bl.lineTo(0.36, -0.075);
  bl.quadraticCurveTo(0.6, -0.11, 0.72, -0.015);
  bl.quadraticCurveTo(0.76, 0.1, 0.64, 0.145);
  bl.quadraticCurveTo(0.66, 0.07, 0.56, 0.055);
  for (let i = 0; i < 5; i++) {
    const x = 0.5 - i * 0.085;
    bl.lineTo(x, 0.095 - i * 0.008);
    bl.lineTo(x - 0.05, 0.042);
  }
  bl.lineTo(0, 0.028);
  bl.closePath();
  const blade = new THREE.ExtrudeGeometry(bl, { depth: 0.02, bevelEnabled: false });
  blade.translate(0, 0, -0.01);
  blade.rotateY(-Math.PI / 2);
  add(w, blade, steel, 0, 0, 0.11);
  add(w, box(0.024, 0.018, 0.3), mat(red, { roughness: 0.35 }), 0, -0.06, 0.55, 0.06);
  for (let i = 0; i < 4; i++) add(w, box(0.03, 0.1, 0.022), hide2, 0, 0.008, 0.17 + i * 0.05, 0.55);
  j.weapon = w;
  j.tipA = joint(w, 0, 0, 0.55);
  j.tipB = joint(w, 0, 0.03, 0.8);
  /* bacamarte na outra mão */
  const gun = (j.gun = joint(j.handL, 0, -0.05, 0.01));
  gun.rotation.x = 1.5;
  add(gun, box(0.055, 0.075, 0.17, 0.006), wood, 0, -0.01, -0.09, 0.25);
  add(gun, box(0.06, 0.12, 0.09, 0.006), wood, 0, -0.055, -0.2, 0.35);
  add(gun, box(0.065, 0.08, 0.2, 0.004), wood, 0, 0, 0.07);
  add(gun, box(0.02, 0.05, 0.05), iron, 0, 0.07, 0.02, -0.4);
  const tube = (r1, r2, len, m, z) => add(gun, new THREE.CylinderGeometry(r1, r2, len, 8), m, 0, 0.02, z, Math.PI / 2);
  tube(0.04, 0.043, 0.3, iron, 0.28);
  tube(0.078, 0.04, 0.11, iron, 0.48);
  tube(0.052, 0.052, 0.025, brass, 0.18);
  tube(0.05, 0.05, 0.025, brass, 0.34);
  tube(0.084, 0.084, 0.018, brass, 0.535);
  tube(0.056, 0.056, 0.012, mat(0x050403), 0.547);
  const contacts = [
    ['kneeL', 0.075],
    ['kneeR', 0.075],
    ['footL', 0.08],
    ['footR', 0.08],
  ];
  /* lamparina */
  j.lamp = joint(j.hips, -0.22, 0.02, 0.12);
  add(j.lamp, box(0.02, 0.09, 0.02), dark, 0, -0.05, 0);
  add(j.lamp, box(0.11, 0.03, 0.11), dark, 0, -0.1, 0);
  add(j.lamp, box(0.11, 0.03, 0.11), dark, 0, -0.23, 0);
  add(j.lamp, box(0.075, 0.1, 0.075), mat(0xffc060, { emissive: 0xff9020, emissiveIntensity: 2.2 }), 0, -0.165, 0).castShadow = false;
  const ll = new THREE.PointLight(0xffa040, 2.4, 3.2, 2);
  ll.position.set(0, -0.16, 0.08);
  j.lamp.add(ll);
  j.lampLight = ll;
  /* pernas: coxa e panturrilha com forma, perneira e bota */
  for (const [s, x] of [
    ['L', 0.11],
    ['R', -0.11],
  ]) {
    add(j['hip' + s], new THREE.TorusGeometry(0.082, 0.011, 4, 10), hide, 0, -0.17, 0, Math.PI / 2 + 0.12);
    add(
      j['knee' + s],
      loft(
        [
          [0.085, 0.02, 0.012],
          [0.03, 0.06, 0.03],
          [-0.08, 0.038, 0.022],
          [-0.12, 0.01, 0.01],
        ],
        6,
        0.004,
      ),
      hide2,
      0,
      0,
      0.062,
    );
    stud(j['knee' + s], 0, 0.02, 0.095, 0.017);
    for (const [y, r] of [
      [-0.19, 0.066],
      [-0.31, 0.052],
    ]) {
      add(j['knee' + s], new THREE.TorusGeometry(r, 0.009, 4, 10), dark, 0, y, 0, Math.PI / 2);
      buckle(j['knee' + s], x > 0 ? r * 0.5 : -r * 0.5, y, r * 0.95, 0.036);
    }
  }
  const r = c.fecha();
  r.contacts = contacts;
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
