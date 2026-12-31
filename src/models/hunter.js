// Modelo do caçador.
import * as THREE from 'three';
import { add, ball, box, cone, jitter, joint, limb, mat } from '../core/toolkit.js';
import { TAU, cos, sin } from '../anim/poses.js';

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

function makeHunter() {
  const root = new THREE.Group(),
    j = {};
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
  j.hips = joint(root, 0, 0.94, 0);
  add(
    j.hips,
    loft([
      [0.09, 0.135, 0.1],
      [0, 0.165, 0.125],
      [-0.1, 0.14, 0.105],
    ]),
    cloth,
  );
  add(
    j.hips,
    loft(
      [
        [0.095, 0.15, 0.112],
        [0.035, 0.16, 0.122],
      ],
      10,
      0.002,
    ),
    dark,
  );
  buckle(j.hips, 0, 0.065, 0.125, 0.085);
  /* tronco: cintura fina, peito largo */
  j.torso = joint(j.hips, 0, 0.08, 0);
  add(
    j.torso,
    loft(
      [
        [0.53, 0.07, 0.06, -0.01],
        [0.47, 0.2, 0.11, -0.015],
        [0.36, 0.235, 0.155],
        [0.22, 0.18, 0.13],
        [0.09, 0.13, 0.098],
        [-0.02, 0.145, 0.11],
      ],
      10,
      0.008,
    ),
    coat,
  );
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
  /* pelerine sobre os ombros e gola alta */
  const cape = joint(j.torso, 0, 0.52, -0.012);
  add(
    cape,
    drape({ from: 0.55, arc: TAU - 1.1, r0: 0.1, r1: 0.37, len: 0.2, seg: 18, rows: 3, squash: 0.66, tear: 0.055, fold: 0.014 }),
    cloth2(coat2),
  );
  add(cape, drape({ from: 2, arc: TAU - 4, r0: 0.12, r1: 0.31, len: 0.34, seg: 10, rows: 3, squash: 0.72, tear: 0.08 }), cloth2(coat));
  const collar = add(
    cape,
    drape({ from: 0.75, arc: TAU - 1.5, r0: 0.165, r1: 0.095, len: 0.15, seg: 12, rows: 2, squash: 0.82, tear: 0.012, fold: 0.006 }),
    cloth2(coat2),
    0,
    0.135,
    0,
  );
  collar.scale.set(1, 1, 1);
  stud(cape, 0.075, -0.03, 0.12, 0.024);
  stud(cape, -0.075, -0.03, 0.12, 0.024);
  /* patuá */
  add(j.torso, box(0.011, 0.14, 0.011), dark, -0.075, 0.34, 0.19, -0.1, 0, 0.45);
  add(j.torso, ball(0.036).scale(1, 1.15, 0.6), red, -0.04, 0.27, 0.192);
  /* sobretudo: abre em sino, barra rasgada, aberto na frente */
  const skirt = (name, x, z, shape) => {
    const g = (j[name] = joint(j.hips, x, 0.05, z));
    add(g, drape(shape), cloth2(coat), -x, 0, -z);
    return g;
  };
  skirt('coatB', 0, -0.11, { from: Math.PI - 0.95, arc: 1.9, r0: 0.152, r1: 0.33, len: 0.66, seg: 10, rows: 5, squash: 0.8, tear: 0.085 });
  skirt('coatL', 0.16, 0, { from: 0.5, arc: 1.8, r0: 0.162, r1: 0.3, len: 0.56, seg: 8, rows: 5, squash: 0.8, tear: 0.075 });
  skirt('coatR', -0.16, 0, { from: -2.3, arc: 1.8, r0: 0.162, r1: 0.3, len: 0.56, seg: 8, rows: 5, squash: 0.8, tear: 0.075 });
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
  j.head = joint(j.torso, 0, 0.54, 0);
  add(j.head, limb(0.048, 0.062, 0.09, 0.004), skin, 0, 0.06, 0);
  add(
    j.head,
    loft(
      [
        [0.255, 0.06, 0.065],
        [0.19, 0.105, 0.112],
        [0.11, 0.1, 0.105, 0.005],
        [0.04, 0.055, 0.06, 0.02],
      ],
      9,
      0.004,
    ),
    skin,
  );
  add(
    j.head,
    loft(
      [
        [0.145, 0.108, 0.117, 0.004],
        [0.09, 0.113, 0.12, 0.01],
        [0.03, 0.085, 0.098, 0.028],
        [-0.03, 0.028, 0.035, 0.085],
      ],
      9,
      0.006,
    ),
    red,
  );
  for (const [x, rz] of [
    [-0.035, 0.25],
    [0.04, -0.15],
  ])
    add(j.head, cone(0.028, 0.3, 3, 0.006), cloth2(red), x, 0.03, -0.19, -1.9, 0, rz);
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
    j['sh' + s] = joint(j.torso, x, 0.43, 0);
    add(
      j['sh' + s],
      loft(
        [
          [0.07, 0.03, 0.035],
          [0.03, 0.08, 0.085],
          [-0.08, 0.068, 0.07],
          [-0.2, 0.046, 0.048],
          [-0.3, 0.046, 0.048],
        ],
        8,
        0.006,
      ),
      coat,
    );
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
    j['el' + s] = joint(j['sh' + s], 0, -0.29, 0);
    add(
      j['el' + s],
      loft(
        [
          [0.02, 0.048, 0.05],
          [-0.07, 0.056, 0.058],
          [-0.13, 0.04, 0.042],
        ],
        8,
        0.004,
      ),
      coat,
    );
    add(
      j['el' + s],
      loft(
        [
          [-0.085, 0.078, 0.08],
          [-0.12, 0.052, 0.054],
          [-0.19, 0.046, 0.048],
          [-0.26, 0.036, 0.038],
        ],
        8,
        0.003,
      ),
      hide,
    );
    for (const y of [-0.14, -0.205]) add(j['el' + s], new THREE.TorusGeometry(0.049, 0.008, 4, 9), hide2, 0, y, 0, Math.PI / 2);
    j['hand' + s] = joint(j['el' + s], 0, -0.27, 0);
    add(
      j['hand' + s],
      loft(
        [
          [0.01, 0.036, 0.03],
          [-0.04, 0.05, 0.04],
          [-0.085, 0.042, 0.036],
          [-0.1, 0.02, 0.02],
        ],
        7,
        0.004,
      ),
      dark,
    );
    add(j['hand' + s], limb(0.018, 0.012, 0.06, 0.002, 5), dark, -out * 0.035, -0.025, 0.03, -0.5, 0, 0);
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
    j['hip' + s] = joint(j.hips, x, -0.04, 0);
    add(
      j['hip' + s],
      loft(
        [
          [0.04, 0.075, 0.08],
          [-0.1, 0.09, 0.095],
          [-0.27, 0.064, 0.068],
          [-0.42, 0.05, 0.055],
        ],
        8,
        0.008,
      ),
      cloth,
    );
    add(j['hip' + s], new THREE.TorusGeometry(0.082, 0.011, 4, 10), hide, 0, -0.17, 0, Math.PI / 2 + 0.12);
    j['knee' + s] = joint(j['hip' + s], 0, -0.42, 0);
    add(
      j['knee' + s],
      loft(
        [
          [0.04, 0.052, 0.056],
          [-0.11, 0.072, 0.078, -0.008],
          [-0.28, 0.046, 0.05],
          [-0.4, 0.045, 0.05],
        ],
        8,
        0.005,
      ),
      hide,
    );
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
    j['foot' + s] = joint(j['knee' + s], 0, -0.4, 0);
    add(
      j['foot' + s],
      loft(
        [
          [0.07, 0.052, 0.058],
          [0, 0.058, 0.066, 0.008],
          [-0.04, 0.062, 0.075, 0.01],
        ],
        8,
        0.004,
      ),
      dark,
    );
    const sole = add(
      j['foot' + s],
      loft(
        [
          [0.085, 0.035, 0.03],
          [0.03, 0.062, 0.05],
          [-0.1, 0.066, 0.046],
          [-0.175, 0.028, 0.018],
        ],
        8,
        0.004,
      ),
      dark,
      0,
      -0.042,
      0.0,
      -Math.PI / 2,
    );
    sole.scale.set(1, 1, 0.85);
  }
  return { root, j, contacts, bias: { torso: 0.07, head: -0.05 } };
}

export { makeHunter };
