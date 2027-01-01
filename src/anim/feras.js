// Animações dos bichos corrompidos. O corpo segue um roteiro de poucos canais; as patas têm passos próprios.
import { passada, pisada, pulso, roteiro } from './curvas.js';
import { PATAS, ik, medir, posar } from './quadrupede.js';
import { PRI, SEC } from '../models/urubu.js';

const TAU = Math.PI * 2,
  { sin, cos } = Math;
const rampa = (t, a, b) => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/* animação de ataque: roteiro do corpo + passos de cada pata */
function acao(m, repouso, quadros, passos = {}, extra) {
  const corpo = roteiro(quadros, repouso);
  return {
    len: quadros.at(-1)[0],
    at(t) {
      const o = corpo(t),
        pes = {};
      for (const n of PATAS) pes[n] = pisada(passos[n], m.pes[n], t);
      extra?.(o, pes, t);
      const p = posar(m, o, pes);
      if (o.chao) p.chao = [1, 0, 0];
      return p;
    },
  };
}
function ciclo(len, vel, fn) {
  return { len, loop: true, vel, at: fn };
}

/* solavanco: o corpo foge do golpe, as patas correm atrás para não cair */
function apanhar(m, r, f = 1) {
  const passo = (n, a, d, h = 0.05) => [
    [a, a + 0.12, m.pes[n] - d * f, h],
    [a + 0.24, a + 0.4, m.pes[n], h],
  ];
  return acao(
    m,
    r,
    [
      [0, {}],
      [
        0.06,
        {
          y: r.y - 0.03,
          z: -0.1 * f,
          pitch: -0.12,
          roll: 0.16,
          curva: 0.5,
          neck: -0.35,
          look: 0.7,
          tilt: 0.5,
          head: -0.25,
          jaw: 0.75,
          orelha: 0.7,
          rabo: -0.5,
        },
      ],
      [
        0.15,
        {
          y: r.y - 0.1,
          z: -0.2 * f,
          pitch: 0.03,
          roll: 0.1,
          curva: 0.3,
          neck: 0.25,
          look: 0.35,
          tilt: 0.1,
          head: 0.1,
          jaw: 0.35,
          orelha: 0.8,
          rabo: -0.3,
        },
      ],
      [0.32, { y: r.y - 0.05, z: -0.12 * f, roll: -0.04, neck: 0.2, look: -0.1, jaw: 0.1, orelha: 0.4 }],
      [0.6, {}],
    ],
    { fl: passo('fl', 0.03, 0.2), br: passo('br', 0.05, 0.24), fr: passo('fr', 0.1, 0.18), bl: passo('bl', 0.12, 0.22) },
  );
}

/* morte: a frente desaba primeiro, tenta levantar, tomba de lado, estrebucha e para */
function morte(m, r, peso = 1) {
  const T = (t) => t * peso;
  return acao(
    m,
    r,
    [
      [0, {}],
      [T(0.08), { y: r.y + 0.02, z: -0.06, pitch: -0.16, neck: -0.55, head: -0.35, look: 0.3, jaw: 0.9, orelha: 0.9 }],
      [T(0.34), { y: r.y - 0.16, z: 0.02, pitch: 0.28, neck: 0.3, head: 0.15, look: 0.5, tilt: 0.3, jaw: 0.5, orelha: 0.6, roll: 0.05 }],
      [
        T(0.62),
        { y: r.y - 0.13, z: 0.03, pitch: 0.1, neck: -0.05, head: -0.05, look: -0.2, tilt: -0.1, jaw: 0.35, orelha: 0.5, roll: -0.06 },
      ],
      [T(0.84), { y: r.y - 0.24, z: 0.04, pitch: 0.16, neck: 0.25, look: 0.1, jaw: 0.4, roll: 0.3, mole: 0.25, orelha: 0.5, chao: 1 }],
      [
        T(1.06),
        { y: -0.62, z: 0.05, x: -0.16, pitch: 0.02, neck: 0.05, look: -0.3, jaw: 0.6, roll: 1.42, mole: 0.85, orelha: 0.4, chao: 1 },
      ],
      [T(1.14), { y: -0.6, z: 0.05, x: -0.18, pitch: 0, neck: -0.25, look: -0.55, jaw: 0.75, roll: 1.36, mole: 0.8, chao: 1 }],
      [T(1.28), { y: -0.62, z: 0.05, x: -0.18, neck: 0.05, look: 0.15, jaw: 0.5, roll: 1.5, mole: 0.95, chao: 1 }],
      [T(1.6), { y: -0.62, z: 0.05, x: -0.18, neck: -0.1, look: 0.12, jaw: 0.45, roll: 1.48, mole: 1, chao: 1 }],
      [T(2.9), { y: -0.62, z: 0.05, x: -0.18, neck: 0.02, look: 0.16, jaw: 0.38, roll: 1.5, mole: 1, chao: 1 }],
    ],
    {
      fl: [[T(0.14), T(0.3), m.pes.fl + 0.1, 0.05]],
      fr: [[T(0.2), T(0.36), m.pes.fr - 0.06, 0.04]],
      bl: [[T(0.5), T(0.68), m.pes.bl + 0.08, 0.04]],
    },
    (o, pes, t) => {
      /* estrebucho: três coices cada vez mais fracos */
      const c = pulso(t, T(1.4), T(1.58)) + pulso(t, T(1.68), T(1.84)) * 0.6 + pulso(t, T(2.05), T(2.25)) * 0.35;
      o.mole -= c * 0.55;
      o.curva = c * -0.25;
      o.jaw += pulso(t, T(2.0), T(2.35)) * 0.25;
      o.flex = (o.flex || 0) + Math.max(0, sin(t * 5)) * 0.02 * rampa(t, 1.3, 1.5) * (1 - rampa(t, 2.2, 2.6));
    },
  );
}

/* ---------- cachorro-do-mato ---------- */
function cachorroAnims(modelo) {
  const m = medir(modelo.bind),
    r = { y: -0.045, z: 0, pitch: 0.03, neck: 0.12, head: -0.02, jaw: 0.08, rabo: 0.05 };
  const P = (n, d) => m.pes[n] + d;
  return {
    /* espreita: peso troca de lado, a cabeça fica no alvo, um tranco de pescoço quebrado */
    parado: ciclo(4.8, 0, (t) => {
      const a = (t / 4.8) * TAU,
        sopro = sin((t / 0.6) * TAU),
        peso = sin(a),
        tr = pulso(t, 3.0, 3.16) - pulso(t, 3.14, 3.36) * 0.7 + pulso(t, 3.34, 3.5) * 0.4,
        cheira = pulso(t, 0.9, 2.1);
      const pes = {
        fl: pisada([], P('fl', 0.05)),
        fr: pisada([], P('fr', -0.07)),
        bl: pisada([], P('bl', -0.06)),
        br: pisada([], P('br', 0.07)),
      };
      return posar(
        m,
        {
          y: -0.095 + sopro * 0.004 - cheira * 0.02,
          x: peso * 0.022,
          z: 0.01 + cheira * 0.03,
          roll: -peso * 0.025,
          pitch: 0.06 + cheira * 0.03,
          flex: 0.05 + sopro * 0.014,
          curva: peso * 0.08,
          neck: 0.42 + cheira * 0.28 + sopro * 0.012,
          look: sin(a + 0.9) * 0.28 + tr * 0.5,
          tilt: tr * 0.75,
          head: -0.24 - cheira * 0.1 + sin(t * 9) * cheira * 0.03,
          jaw: 0.14 + Math.max(0, sopro) * 0.1 + Math.max(0, tr) * 0.5,
          orelha: 0.1 + Math.max(0, sin(a * 3 + 1)) * 0.2,
          rabo: 0.1 + peso * 0.05,
          abana: sin(a * 2) * 0.3,
        },
        pes,
      );
    }),
    /* galope rotatório: trás, trás, estica, frente, frente, encolhe no ar */
    correr: ciclo(0.44, 3.1, (t) => {
      const u = t / 0.44,
        v = 3.1,
        ap = 0.3,
        meio = (v * ap * 0.44) / 2,
        pes = {};
      for (const [n, f, c] of [
        ['bl', 0, 0.12],
        ['br', 0.11, 0.1],
        ['fr', 0.42, 0.02],
        ['fl', 0.53, 0.05],
      ])
        pes[n] = passada(u - f, ap, P(n, c + meio), P(n, c - meio), n[0] === 'f' ? 0.16 : 0.13);
      const a = (f) => cos(TAU * (u - f));
      return posar(
        m,
        {
          y: -0.115 + a(0.93) * 0.032 + cos(2 * TAU * (u - 0.93)) * 0.014,
          z: a(0.3) * 0.02,
          pitch: 0.02 - a(0.22) * 0.14,
          roll: a(0.05) * 0.03,
          flex: 0.02 + a(0.9) * 0.23,
          curva: a(0.2) * 0.07,
          neck: 0.16 + a(0.72) * 0.13,
          head: -0.1 - a(0.8) * 0.06,
          jaw: 0.3 + a(0.75) * 0.12,
          orelha: 0.75 + a(0.6) * 0.1,
          rabo: -0.75 + a(0.1) * 0.3,
        },
        pes,
      );
    }),
    bote: acao(
      m,
      r,
      [
        [0, {}],
        /* aviso: senta o peso atrás e trava o olhar; afunda devagar em vez de congelar */
        [0.3, { y: -0.19, z: -0.13, pitch: 0.05, flex: 0.16, neck: 0.3, head: -0.3, jaw: 0.3, orelha: 0.8, rabo: -0.3 }],
        [0.5, { y: -0.225, z: -0.17, pitch: 0.07, flex: 0.22, neck: 0.36, head: -0.36, jaw: 0.5, orelha: 1, rabo: -0.2 }],
        [0.6, { y: -0.08, z: 0.1, pitch: -0.34, flex: -0.12, neck: -0.05, head: -0.1, jaw: 0.75, orelha: 1, rabo: 0.3 }],
        [0.72, { y: 0.15, z: 0.55, pitch: -0.18, flex: -0.24, neck: -0.12, head: -0.2, jaw: 1.05, orelha: 1, rabo: 0.5 }],
        /* a boca fecha num quadro */
        [0.82, { y: 0.1, z: 0.88, pitch: 0.12, flex: -0.05, neck: 0.3, head: 0.1, jaw: 1.0, orelha: 1, rabo: -0.6 }],
        [0.86, { y: 0.03, z: 0.97, pitch: 0.17, flex: 0.06, neck: 0.42, head: 0.18, jaw: -0.14, orelha: 1, rabo: -0.7 }],
        [0.97, { y: -0.21, z: 1.06, pitch: 0.16, flex: 0.24, neck: 0.5, head: 0.1, jaw: -0.14, orelha: 0.9 }],
        [
          1.07,
          { y: -0.16, z: 1.02, pitch: 0.06, flex: 0.1, neck: 0.3, look: 0.75, tilt: 0.55, curva: 0.3, roll: 0.05, jaw: -0.14, orelha: 0.9 },
        ],
        [
          1.18,
          {
            y: -0.15,
            z: 1.0,
            pitch: 0.07,
            flex: 0.1,
            neck: 0.34,
            look: -0.75,
            tilt: -0.55,
            curva: -0.3,
            roll: -0.05,
            jaw: -0.14,
            orelha: 0.9,
          },
        ],
        [1.29, { y: -0.15, z: 0.99, pitch: 0.06, flex: 0.08, neck: 0.28, look: 0.5, tilt: 0.35, curva: 0.18, jaw: -0.12, orelha: 0.8 }],
        [1.42, { y: -0.13, z: 0.94, pitch: -0.02, neck: 0.02, head: -0.15, jaw: 0.4, orelha: 0.6 }],
        [1.72, { y: -0.09, z: 0.42, pitch: -0.05, flex: 0.1, neck: 0.15, head: -0.15, jaw: 0.25, orelha: 0.4 }],
        [2.02, { y: -0.08, z: 0.02, pitch: 0.05, flex: 0.06, neck: 0.25, head: -0.12, jaw: 0.15 }],
        [2.3, {}],
      ],
      {
        fl: [
          [0.53, 0.9, P('fl', 1.18), 0.34],
          [1.5, 1.7, P('fl', 0.5), 0.1],
          [1.86, 2.06, P('fl', 0), 0.08],
        ],
        fr: [
          [0.545, 0.94, P('fr', 1.06), 0.3],
          [1.42, 1.62, P('fr', 0.55), 0.1],
          [1.78, 1.98, P('fr', 0), 0.08],
        ],
        bl: [
          [0.63, 0.97, P('bl', 1.14), 0.22],
          [1.46, 1.66, P('bl', 0.42), 0.09],
          [1.82, 2.02, P('bl', 0), 0.07],
        ],
        br: [
          [0.645, 1.0, P('br', 1.02), 0.2],
          [1.38, 1.58, P('br', 0.38), 0.09],
          [1.74, 1.94, P('br', 0), 0.07],
        ],
      },
    ),
    apanhar: apanhar(m, r),
    morrer: morte(m, r),
  };
}

/* ---------- queixada ---------- */
function queixadaAnims(modelo) {
  const m = medir(modelo.bind),
    r = { y: -0.02, z: 0, pitch: 0.02, neck: 0.08, head: 0, jaw: 0 };
  const P = (n, d) => m.pes[n] + d;
  const galope = (u, v, T, ap, alt, z = 0) => {
    const meio = (v * ap * T) / 2,
      pes = {};
    for (const [n, f] of [
      ['bl', 0],
      ['br', 0.12],
      ['fr', 0.45],
      ['fl', 0.57],
    ]) {
      const c = n[0] === 'f' ? 0 : 0.05;
      pes[n] = passada(u - f, ap, P(n, z + c + meio), P(n, z + c - meio), alt);
    }
    return pes;
  };
  return {
    /* bate os dentes em rajadas, sacode a crina, fuça */
    parado: ciclo(5.2, 0, (t) => {
      const a = (t / 5.2) * TAU,
        sopro = sin((t / 1.3) * TAU),
        rajada = rampa(t, 0.3, 0.4) * (1 - rampa(t, 1.3, 1.5)) + rampa(t, 4.3, 4.4) * (1 - rampa(t, 4.9, 5.1)),
        bate = Math.pow(Math.abs(sin(t * 21)), 0.6) * rajada,
        fuca = rampa(t, 1.7, 2.2) * (1 - rampa(t, 3.2, 3.6)),
        sac = pulso(t, 3.6, 4.1) * sin(t * 34);
      return posar(
        m,
        {
          y: -0.03 + sopro * 0.005 - fuca * 0.03,
          x: sin(a) * 0.014,
          roll: -sin(a) * 0.015 + sac * 0.05,
          pitch: 0.02 + fuca * 0.06,
          flex: 0.02 + sopro * 0.012,
          curva: sac * 0.06,
          neck: 0.06 + fuca * 0.52 - rajada * 0.12 + sopro * 0.01,
          head: fuca * (0.22 + sin(t * 15) * 0.07) - rajada * 0.05 + bate * 0.03,
          look: fuca * sin(t * 4.2) * 0.25 + sin(a + 1) * 0.12,
          tilt: sac * 0.28,
          jaw: bate * 0.34 + fuca * 0.06,
          orelha: 0.1 + rajada * 0.4 + Math.abs(sac) * 0.4,
          rabo: -0.1,
          abana: sin(t * 12) * 0.5 * (1 - fuca),
        },
        { fl: pisada([], P('fl', 0.03)), fr: pisada([], P('fr', -0.03)), bl: pisada([], P('bl', -0.03)), br: pisada([], P('br', 0.04)) },
      );
    }),
    /* galope curto e pesado: a frente mergulha, a anca joga para cima */
    correr: ciclo(0.38, 2.4, (t) => {
      const u = t / 0.38,
        a = (f) => cos(TAU * (u - f));
      return posar(
        m,
        {
          y: -0.05 + a(0.95) * 0.03 + cos(2 * TAU * (u - 0.95)) * 0.01,
          pitch: 0.05 - a(0.25) * 0.15,
          roll: a(0.1) * 0.035,
          flex: 0.02 + a(0.92) * 0.11,
          neck: 0.16 + a(0.7) * 0.09,
          head: 0.02 - a(0.8) * 0.05,
          jaw: 0.1 + a(0.7) * 0.08,
          orelha: 0.7,
          rabo: -0.9 + a(0.1) * 0.25,
        },
        galope(u, 2.4, 0.38, 0.34, 0.1),
      );
    }),
    investida: acao(
      m,
      r,
      [
        [0, {}],
        /* abaixa a cara, raspa o chão duas vezes */
        [0.24, { y: -0.06, z: -0.07, pitch: 0.07, neck: 0.4, head: 0.1, jaw: 0.3, orelha: 0.8 }],
        [0.44, { y: -0.07, z: -0.09, pitch: 0.09, neck: 0.44, head: 0.14, look: 0.12, jaw: 0.12, orelha: 0.9 }],
        [0.66, { y: -0.075, z: -0.11, pitch: 0.1, neck: 0.46, head: 0.1, look: -0.08, jaw: 0.34, orelha: 0.9 }],
        [0.92, { y: -0.1, z: -0.17, pitch: 0.08, flex: 0.12, neck: 0.48, head: 0.1, jaw: 0.1, orelha: 1 }],
        /* arranca e vem em linha reta */
        [1.02, { y: -0.06, z: -0.02, pitch: -0.04, flex: -0.05, neck: 0.4, head: 0.16, orelha: 1 }],
        [1.5, { y: -0.055, z: 1.25, pitch: 0.06, neck: 0.44, head: 0.22, orelha: 1 }],
        /* crava as patas e ergue as presas com o corpo inteiro */
        [1.57, { y: -0.13, z: 1.38, pitch: 0.17, flex: 0.1, neck: 0.55, head: 0.3, jaw: 0.1, orelha: 1 }],
        [1.66, { y: 0.01, z: 1.44, pitch: -0.3, flex: -0.12, neck: -0.62, head: -0.5, look: -0.25, tilt: -0.45, jaw: 0.6, orelha: 1 }],
        [1.74, { y: 0.02, z: 1.45, pitch: -0.27, flex: -0.1, neck: -0.68, head: -0.55, look: -0.35, tilt: -0.55, jaw: 0.7, orelha: 0.8 }],
        [1.92, { y: -0.1, z: 1.42, pitch: 0.1, flex: 0.08, neck: 0.25, head: 0.1, look: 0.1, jaw: 0.15, orelha: 0.6 }],
        [2.12, { y: -0.05, z: 1.28, neck: 0.1, jaw: 0.25, orelha: 0.4 }],
        [2.5, { y: -0.04, z: 0.62, pitch: -0.02, neck: 0.12, jaw: 0.05 }],
        [2.9, { y: -0.04, z: 0.02, pitch: 0.03, neck: 0.12 }],
        [3.1, {}],
      ],
      {
        fr: [
          [0.22, 0.36, P('fr', 0.1), 0.1],
          [0.38, 0.47, P('fr', -0.14), 0],
          [0.52, 0.64, P('fr', 0.1), 0.1],
          [0.66, 0.75, P('fr', -0.14), 0],
          [0.78, 0.9, P('fr', 0), 0.06],
          [0.98, 1.56, P('fr', 1.52), 0],
          [1.58, 1.7, P('fr', 1.55), 0.14],
          [2.1, 2.3, P('fr', 0.95), 0.07],
          [2.44, 2.64, P('fr', 0.4), 0.07],
          [2.76, 2.95, P('fr', 0), 0.06],
        ],
        fl: [
          [0.98, 1.54, P('fl', 1.58), 0],
          [1.59, 1.72, P('fl', 1.6), 0.17],
          [2.26, 2.46, P('fl', 0.72), 0.07],
          [2.6, 2.8, P('fl', 0), 0.07],
        ],
        bl: [
          [0.98, 1.55, P('bl', 1.5), 0],
          [2.1, 2.3, P('bl', 0.9), 0.06],
          [2.44, 2.64, P('bl', 0.35), 0.06],
          [2.76, 2.95, P('bl', 0), 0.05],
        ],
        br: [
          [0.98, 1.57, P('br', 1.44), 0],
          [2.26, 2.46, P('br', 0.68), 0.06],
          [2.6, 2.8, P('br', 0), 0.06],
        ],
      },
      (o, pes, t) => {
        /* durante a carga, as patas entram no galope */
        const k = rampa(t, 0.95, 1.05) * (1 - rampa(t, 1.46, 1.55));
        if (k <= 0) return;
        const T = 0.25,
          u = (t - 0.95) / T,
          g = galope(u, 2.7, T, 0.36, 0.11, o.z);
        for (const n of PATAS) for (const q of ['z', 'y', 'inc', 'dobra']) pes[n][q] += (g[n][q] - pes[n][q]) * k;
        o.pitch -= cos(TAU * (u - 0.25)) * 0.09 * k;
        o.y += cos(TAU * (u - 0.95)) * 0.022 * k;
        o.flex += cos(TAU * (u - 0.92)) * 0.08 * k;
      },
    ),
    apanhar: apanhar(m, r, 0.6),
    morrer: morte(m, r, 1.12),
  };
}

/* ---------- urubu ---------- */
const VOO = 0.66;
function urubuAnims(modelo) {
  const b = modelo.bind,
    perna = {
      j: [b.legL[1] - b.hips[1], b.legL[2] - b.hips[2]],
      L1: Math.hypot(b.shinL[1] - b.legL[1], b.shinL[2] - b.legL[2]),
      L2: Math.hypot(b.footL[1] - b.shinL[1], b.footL[2] - b.shinL[2]),
      a1: Math.atan2(-(b.shinL[2] - b.legL[2]), b.legL[1] - b.shinL[1]),
      a2: Math.atan2(-(b.footL[2] - b.shinL[2]), b.shinL[1] - b.footL[1]),
      pe: [b.footL[1], b.footL[2]],
    };
  /* ombro, cotovelo e mão sobem e descem; dobra fecha a asa; leque abre os dedos de pena */
  const posa = (o, pisa) => {
    const d = o.dobra || 0,
      p = {
        pos: [o.x || 0, o.y || 0, o.z || 0],
        hips: [o.pitch || 0, o.yaw || 0, o.roll || 0],
        neck1: [(o.neck || 0) * 0.6 - (o.pitch || 0) * 0.55, (o.look || 0) * 0.5, -(o.roll || 0) * 0.4],
        neck2: [(o.neck || 0) * 0.4 - (o.pitch || 0) * 0.35, (o.look || 0) * 0.3, -(o.roll || 0) * 0.3],
        head: [o.head || 0, (o.look || 0) * 0.2, o.tilt || 0],
        jaw: [o.jaw || 0, 0, 0],
        tail1: [o.rabo || 0, 0, (o.roll || 0) * 0.3],
      };
    for (const [l, s] of [
      ['L', 1],
      ['R', -1],
    ]) {
      const sol = (o.solta || 0) * (s > 0 ? 1 : 0.45);
      p['wing' + l] = [o.torce || 0, s * (d * 1.2 + (o.arrasta || 0)), s * ((o.ombro || 0) - d * 1.12 + sol * 0.5)];
      p['wingE' + l] = [0, -s * (d * 2.3 + 0.12 - sol * 0.9 * d), s * (o.cotovelo || 0)];
      p['wingT' + l] = [0, s * (d * 2.25 + 0.05 - sol * 0.9 * d), s * (o.mao || 0)];
      for (let g = 0; g < 3; g++) p[`esc${g}${l}`] = [0, -s * d * 1.12, 0];
      for (let g = 0; g < SEC; g++) p[`sec${g}${l}`] = [-(o.mao || 0) * 0.12, s * d * 1.02, 0];
      for (let g = 0; g < PRI; g++) {
        const a = 1.3 - 0.16 * (2 * g + 0.5);
        p[`pri${g}${l}`] = [0, s * (d * (1.62 - a - 1.15) + (1 - d) * (o.leque || 0) * (1.5 - g) * 0.12), s * (o.mao || 0) * 0.16 * g];
      }
      if (pisa) {
        /* no chão: o pé fica onde pisou */
        const pi = o.pitch || 0,
          jy = b.hips[1] + (o.y || 0) + perna.j[0] * cos(pi) - perna.j[1] * sin(pi),
          jz = (o.z || 0) + perna.j[0] * sin(pi) + perna.j[1] * cos(pi),
          [q1, rel] = ik(perna.pe[1] + (pisa.z || 0) - jz, perna.pe[0] + pisa.y - jy, perna.L1, perna.L2, 1),
          r1 = q1 - perna.a1,
          r2 = q1 + rel - perna.a2;
        p['leg' + l] = [r1 - pi, 0, 0];
        p['shin' + l] = [r2 - r1, 0, 0];
        p['foot' + l] = [(pisa.inc || 0) - r2, 0, 0];
      } else {
        const v = s * 0.12;
        p['leg' + l] = [(o.coxa || 0) + v, 0, 0];
        p['shin' + l] = [(o.canela || 0) - v * 0.5, 0, 0];
        p['foot' + l] = [o.pe || 0, 0, 0];
      }
    }
    return p;
  };
  /* batida: desce aberta e rápida, sobe meio dobrada; cada segmento atrasa o anterior */
  const batida = (a, f = 1) => ({
    ombro: 0.18 + cos(a) * 0.72 * f,
    cotovelo: -0.08 + cos(a - 0.75) * 0.34 * f,
    mao: -0.05 + cos(a - 1.5) * 0.5 * f,
    dobra: Math.pow(Math.max(0, sin(a - Math.PI - 0.25)), 1.4) * 0.3 * f,
    leque: 0.5 + sin(a) * 0.5,
    torce: -sin(a) * 0.22 * f,
  });
  const fase = (t, T, desce = 0.54) => {
    const u = (t / T) % 1;
    return u < desce ? (u / desce) * Math.PI : Math.PI + ((u - desce) / (1 - desce)) * Math.PI;
  };
  const r = {
    y: VOO,
    z: 0,
    pitch: -0.32,
    neck: 0.15,
    head: 0.1,
    jaw: 0,
    ombro: 0.9,
    cotovelo: 0.17,
    mao: -0.01,
    coxa: 0.55,
    canela: 0.3,
    pe: 0.75,
    rabo: 0.12,
    leque: 0.5,
  };
  const acaoU = (quadros) => {
    const f = roteiro(quadros, r);
    return {
      len: quadros.at(-1)[0],
      at(t) {
        const o = f(t),
          p = posa(o);
        if (o.chao) p.chao = [1, 0, 0];
        return p;
      },
    };
  };
  return {
    /* paira batendo asa; a cabeça fica parada no alvo enquanto o corpo sobe e desce */
    parado: ciclo(2.56, 0, (t) => {
      const a = fase(t, 0.64),
        w = (t / 2.56) * TAU;
      return posa({
        ...batida(a),
        y: VOO - cos(a + 0.9) * 0.065,
        z: sin(w) * 0.05,
        x: cos(w) * 0.04,
        roll: sin(w) * 0.06,
        pitch: -0.34 + sin(a - 0.4) * 0.06,
        neck: 0.14 + cos(a + 0.9) * 0.1,
        look: sin(w + 0.6) * 0.45,
        head: 0.08 - cos(a + 0.9) * 0.06,
        jaw: pulso(t, 1.5, 1.9) * 0.45,
        coxa: 0.55 + cos(a - 0.6) * 0.12,
        canela: 0.3 + cos(a - 1.1) * 0.15,
        pe: 0.75,
        rabo: 0.12 + sin(a - 0.9) * 0.14,
      });
    }),
    /* no chão: dois pulinhos de lado, asa entreaberta para equilibrar, e uma bicada que puxa carne */
    andar: ciclo(2.6, 0, (t) => {
      const q = (t0) => {
        const k = (t - t0) / 0.3;
        return k > 0 && k < 1 ? { k, s: sin(Math.PI * k) } : { k: k >= 1 ? 1 : 0, s: 0 };
      };
      const a = q(0.16),
        c = q(1.95),
        ar = a.s + c.s,
        agacha = pulso(t, 0.0, 0.17) + pulso(t, 0.44, 0.66) + pulso(t, 1.79, 1.96) + pulso(t, 2.23, 2.45),
        desce = rampa(t, 0.72, 0.9),
        puxa = pulso(t, 1.0, 1.16) + pulso(t, 1.16, 1.32) + pulso(t, 1.3, 1.5),
        bica = desce * (1 - rampa(t, 1.46, 1.66)),
        olha = pulso(t, 1.6, 1.95);
      const e = (k) => k * k * (3 - 2 * k);
      return posa(
        {
          x: -0.11 + 0.22 * (e(a.k) - e(c.k)),
          y: -0.045 + ar * 0.15 - agacha * 0.06 - bica * 0.03,
          z: -bica * 0.03,
          pitch: -0.3 + bica * 0.72 - puxa * 0.16 + agacha * 0.1,
          roll: (a.s - c.s) * -0.14,
          neck: 0.02 + bica * 0.95 - puxa * 0.35,
          head: 0.12 + bica * 0.35 - puxa * 0.25,
          look: olha * 0.9 + (a.s - c.s) * 0.3 + puxa * sin(t * 30) * 0.15,
          tilt: olha * 0.5,
          jaw: pulso(t, 0.82, 0.98) * 0.5 - 0.02 + olha * 0.15,
          dobra: 1 - ar * 0.42 - puxa * 0.1,
          ombro: ar * 0.55 + puxa * 0.15,
          cotovelo: ar * 0.2,
          rabo: 0.15 + ar * 0.3 - bica * 0.3,
        },
        { y: ar * 0.13, inc: a.s + c.s > 0 ? 0.5 * ar : 0 },
      );
    }),
    mergulho: acaoU([
      [0, {}],
      [0.16, { y: VOO + 0.02, z: -0.1, pitch: -0.5, ombro: -0.5, cotovelo: -0.25, mao: -0.4, neck: 0.2, jaw: 0.1 }],
      /* sobe, abre tudo e grita: é o aviso */
      [
        0.34,
        {
          y: VOO + 0.38,
          z: -0.28,
          pitch: -0.78,
          ombro: 0.75,
          cotovelo: 0.2,
          mao: 0.35,
          leque: 1.3,
          neck: -0.3,
          head: -0.1,
          jaw: 0.75,
          rabo: 0.5,
        },
      ],
      [
        0.56,
        {
          y: VOO + 0.44,
          z: -0.32,
          pitch: -0.72,
          ombro: 0.6,
          cotovelo: 0.14,
          mao: 0.25,
          leque: 1.4,
          neck: -0.36,
          head: -0.14,
          jaw: 0.85,
          rabo: 0.45,
        },
      ],
      /* fecha a asa e cai */
      [0.68, { y: VOO + 0.3, z: -0.1, pitch: 0.55, ombro: 0.35, dobra: 0.62, neck: -0.2, head: 0, jaw: 0.2, rabo: -0.1, coxa: 0.9 }],
      [0.84, { y: 0.16, z: 0.72, pitch: 0.42, ombro: 0.4, dobra: 0.55, neck: 0, head: 0.1, jaw: 0.3, coxa: 0.5 }],
      /* freia: garra na frente, asa em concha */
      [
        0.93,
        {
          y: 0.06,
          z: 0.98,
          pitch: -0.75,
          ombro: 0.85,
          cotovelo: 0.3,
          mao: 0.45,
          leque: 1.4,
          torce: -0.5,
          neck: 0.25,
          head: 0.2,
          jaw: 0.6,
          rabo: 0.7,
          coxa: -0.85,
          canela: 0.15,
          pe: -0.1,
        },
      ],
      [
        1.02,
        {
          y: 0.03,
          z: 1.06,
          pitch: -0.55,
          ombro: 0.45,
          cotovelo: 0.1,
          mao: 0.1,
          leque: 1.2,
          torce: -0.3,
          neck: 0.8,
          head: 0.5,
          jaw: 0.1,
          rabo: 0.5,
          coxa: -0.8,
          canela: 0.45,
          pe: 0.3,
        },
      ],
      [
        1.2,
        { y: 0.16, z: 1.02, pitch: -0.5, ombro: -0.5, cotovelo: -0.2, mao: -0.4, neck: 0.3, head: 0.1, coxa: -0.2, canela: 0.5, pe: 0.5 },
      ],
      [1.42, { y: 0.34, z: 0.82, pitch: -0.5, ombro: 0.85, cotovelo: 0.15, mao: 0.1, dobra: 0.15 }],
      [1.64, { y: 0.5, z: 0.56, pitch: -0.44, ombro: -0.45, cotovelo: -0.25, mao: -0.4 }],
      [1.88, { y: 0.6, z: 0.28, pitch: -0.4, ombro: 0.85, cotovelo: 0.15, mao: 0.1, dobra: 0.12 }],
      [2.1, { y: 0.66, z: 0.08, pitch: -0.36, ombro: -0.4, cotovelo: -0.2, mao: -0.35 }],
      [2.34, {}],
    ]),
    apanhar: acaoU([
      [0, {}],
      [
        0.06,
        {
          y: VOO + 0.05,
          z: -0.14,
          roll: 0.55,
          pitch: -0.65,
          ombro: 1.05,
          cotovelo: 0.4,
          mao: 0.5,
          dobra: 0.3,
          neck: -0.45,
          look: 0.6,
          jaw: 0.9,
          leque: 1.3,
        },
      ],
      [0.18, { y: VOO - 0.12, z: -0.3, roll: 0.3, pitch: -0.2, ombro: -0.55, cotovelo: -0.35, mao: -0.5, neck: 0.4, look: 0.3, jaw: 0.5 }],
      [0.32, { y: VOO - 0.14, z: -0.26, roll: -0.2, pitch: -0.45, ombro: 0.9, cotovelo: 0.2, mao: 0.15, dobra: 0.2, neck: 0.1, jaw: 0.2 }],
      [0.48, { y: VOO - 0.03, z: -0.12, roll: 0.06, pitch: -0.4, ombro: -0.45, cotovelo: -0.25, mao: -0.4 }],
      [0.68, {}],
    ]),
    /* perde a asa, cai em parafuso, bate, quica e murcha */
    morrer: acaoU([
      [0, {}],
      [0.08, { y: VOO + 0.08, roll: -0.35, pitch: -0.75, ombro: 1.0, cotovelo: 0.45, mao: 0.5, neck: -0.5, jaw: 1, coxa: 0.2, chao: 1 }],
      [
        0.3,
        {
          y: VOO - 0.02,
          z: -0.08,
          roll: 0.5,
          yaw: 0.6,
          pitch: 0.1,
          ombro: 0.5,
          cotovelo: 0.6,
          mao: 0.6,
          dobra: 0.35,
          neck: -0.2,
          look: 0.5,
          jaw: 0.8,
          coxa: 0.2,
          chao: 1,
        },
      ],
      [
        0.62,
        {
          y: -0.3,
          z: -0.16,
          roll: 0.35,
          yaw: 2.1,
          pitch: 0.5,
          ombro: 0.75,
          cotovelo: 0.5,
          mao: 0.55,
          dobra: 0.25,
          neck: -0.3,
          look: 0.3,
          jaw: 0.7,
          coxa: 1.2,
          pe: 0.8,
          chao: 1,
        },
      ],
      [
        0.68,
        {
          y: -0.34,
          z: -0.17,
          roll: 0.1,
          yaw: 2.35,
          pitch: 0.25,
          ombro: 0.12,
          cotovelo: -0.15,
          mao: -0.2,
          neck: 0.6,
          jaw: 0.9,
          coxa: 1.7,
          canela: -0.3,
          pe: 0.8,
          chao: 1,
        },
      ],
      [
        0.8,
        {
          y: -0.24,
          z: -0.2,
          roll: -0.12,
          yaw: 2.5,
          pitch: 0.15,
          ombro: 0.3,
          cotovelo: 0.1,
          mao: 0.2,
          dobra: 0.2,
          neck: 0.3,
          jaw: 0.5,
          coxa: 1.7,
          canela: -0.3,
          pe: 0.8,
          chao: 1,
        },
      ],
      [
        0.95,
        {
          y: -0.38,
          z: -0.22,
          roll: 0.05,
          yaw: 2.55,
          pitch: 0.1,
          ombro: 0.2,
          cotovelo: 0,
          mao: 0,
          dobra: 0.2,
          neck: 0.9,
          look: 0.2,
          jaw: 0.5,
          coxa: 1.85,
          canela: -0.5,
          pe: 0.8,
          chao: 1,
        },
      ],
      [
        1.2,
        {
          y: -0.38,
          z: -0.22,
          yaw: 2.55,
          pitch: 0.06,
          ombro: 0.44,
          cotovelo: 0.04,
          mao: 0.1,
          dobra: 0.3,
          neck: 0.35,
          look: 0.6,
          tilt: 0.3,
          jaw: 0.35,
          coxa: 1.85,
          canela: -0.5,
          pe: 0.8,
          chao: 1,
        },
      ],
      [
        1.5,
        {
          y: -0.38,
          z: -0.22,
          yaw: 2.55,
          pitch: 0.06,
          ombro: 0.35,
          cotovelo: 0,
          mao: 0,
          dobra: 0.34,
          neck: 0.95,
          look: 0.8,
          tilt: 0.6,
          jaw: 0.5,
          coxa: 1.85,
          canela: -0.5,
          pe: 0.8,
          chao: 1,
        },
      ],
      [
        2.7,
        {
          y: -0.38,
          z: -0.22,
          yaw: 2.55,
          pitch: 0.06,
          ombro: 0.37,
          cotovelo: 0,
          mao: 0,
          dobra: 0.36,
          neck: 1.0,
          look: 0.85,
          tilt: 0.65,
          jaw: 0.42,
          coxa: 1.85,
          canela: -0.5,
          pe: 0.8,
          chao: 1,
        },
      ],
    ]),
  };
}

export { cachorroAnims, queixadaAnims, urubuAnims };
