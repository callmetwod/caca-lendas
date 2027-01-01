// Animações dos bichos corrompidos.
import { TAU, ease, sin, track } from './poses.js';
import { passada, quadPose } from './quadrupede.js';

const trilha = (t, keys) =>
  track(
    keys.map(([tt, v, c]) => [tt, { v: [v, 0, 0] }, c]),
    t,
  ).v[0];
const pulso = (t, a, b) => (t > a && t < b ? sin(((t - a) / (b - a)) * Math.PI) : 0);

/* ---------- quadrúpedes: poses em quadros-chave ---------- */
function chaves(m, quadros) {
  const keys = quadros.map(([t, o, curva]) => [t, quadPose(m, o), curva]);
  return { len: keys.at(-1)[0], keys };
}

/* deitado de lado: corpo tomba, patas esticam e dão o último coice */
function morte(m, largura, cabeca = 1) {
  const fim = { fl: [0.46, 0.06], fr: [0.4, 0.14], bl: [-0.42, 0.05], br: [-0.36, 0.13] };
  const a = chaves(m, [
    [0, {}],
    [0.12, { y: m.alto * 0.86, pitch: -0.3, neck: -0.5, head: -0.4, jaw: 0.8 }, 'out'],
    [0.5, { y: m.alto * 0.62, pitch: 0.25, neck: 0.4 * cabeca, head: 0.3 * cabeca, jaw: 0.4 }],
    [0.95, { y: m.alto * 0.55, roll: 0.35, neck: 0.5 * cabeca, head: 0.4 * cabeca, jaw: 0.5 }],
    [1.3, { y: largura, roll: 1.5, neck: 0.1, jaw: 0.6, pes: fim, tail: [-0.2, 0, 0] }, 'snap'],
    [1.42, { y: largura + 0.05, roll: 1.42, neck: -0.15, jaw: 0.7, pes: fim }, 'out'],
    [1.58, { y: largura, roll: 1.52, neck: 0.15, head: 0.2, jaw: 0.5, pes: fim }],
    [2.6, { y: largura, roll: 1.52, neck: 0.2, head: 0.25, jaw: 0.45, pes: fim }],
  ]);
  return {
    len: a.len,
    at(t) {
      const p = { ...track(a.keys, Math.min(t, a.len)) },
        c = pulso(t, 1.65, 1.95) * 0.5 + pulso(t, 2.15, 2.35) * 0.25;
      p.blUp = [p.blUp[0] - c, 0, 0];
      p.flUp = [p.flUp[0] + c * 0.6, 0, 0];
      return p;
    },
  };
}

function apanhar(m) {
  return chaves(m, [
    [0, {}],
    [
      0.07,
      { y: m.alto * 0.9, z: -0.14, pitch: -0.18, roll: 0.18, neck: -0.45, look: 0.5, head: -0.3, jaw: 0.9, tail: [-0.6, 0, 0] },
      'out',
    ],
    [0.22, { y: m.alto * 0.82, z: -0.2, pitch: 0.06, roll: 0.05, neck: 0.25, look: 0.2, jaw: 0.3 }],
    [0.5, { z: 0 }],
  ]);
}

function cachorroAnims(m) {
  const ciclo = (T, apoio, fases, frente, tras, alt, corpo) => ({
    len: T,
    loop: true,
    at(t) {
      const u = t / T,
        pes = {};
      for (const [k, f] of Object.entries(fases)) {
        const l = k[0] === 'f' ? m.frente : m.tras;
        pes[k] = passada(u - f, apoio, l.pe + frente, l.pe + tras, alt);
      }
      return quadPose(m, { pes, ...corpo(u * TAU) });
    },
  });
  return {
    /* espreita: baixo, ofegante, rosnando e com a cabeça indo de um lado pro outro */
    parado: {
      len: 4,
      loop: true,
      at(t) {
        const r = sin((t / 0.5) * TAU),
          w = sin((t / 4) * TAU),
          estalo = pulso(t, 2.6, 3.0);
        return quadPose(m, {
          y: m.alto - 0.07 + r * 0.008,
          pitch: 0.08,
          flex: -0.03 + r * 0.02,
          neck: 0.38 + r * 0.025,
          look: w * 0.3,
          head: -0.28 - estalo * 0.25,
          tilt: estalo * 0.4,
          jaw: 0.22 + Math.max(0, r) * 0.1 + estalo * 0.5,
          tail: [-0.35 + w * 0.06, -0.15, 0.1],
          wag: w * 0.5,
          pes: { fl: [m.frente.pe + 0.07], fr: [m.frente.pe - 0.05], bl: [m.tras.pe + 0.03], br: [m.tras.pe - 0.05] },
        });
      },
    },
    /* galope de cachorro: as de trás batem quase juntas, voa, as da frente batem */
    correr: ciclo(0.46, 0.3, { bl: 0, br: 0.09, fr: 0.46, fl: 0.56 }, 0.22, -0.2, 0.17, (a) => ({
      y: m.alto - 0.05 + sin(a * 1 - 0.5) * 0.045,
      pitch: sin(a + 2.4) * 0.14,
      flex: sin(a + 0.7) * 0.2,
      neck: 0.25 - sin(a + 2.4) * 0.16,
      head: -0.2,
      jaw: 0.35 + sin(a) * 0.12,
      tail: [0.15 + sin(a - 0.5) * 0.25, sin(a - 1.1) * 0.25, sin(a - 1.7) * 0.25],
    })),
    bote: chaves(m, [
      [0, {}],
      /* encolhe e segura: é o aviso para o jogador */
      [0.32, { y: 0.44, z: -0.18, pitch: 0.12, flex: 0.18, neck: 0.5, head: -0.5, jaw: 0.5, tail: [0.3, 0.2, 0.2] }],
      [0.5, { y: 0.42, z: -0.22, pitch: 0.14, flex: 0.2, neck: 0.55, head: -0.5, jaw: 0.75, tail: [0.35, 0.2, 0.2] }],
      [
        0.66,
        {
          y: 0.84,
          z: 0.4,
          pitch: -0.42,
          flex: -0.12,
          neck: 0.05,
          head: -0.25,
          jaw: 1.05,
          tail: [-0.3, -0.1, 0],
          pes: { fl: [0.72, 0.62, -0.7], fr: [0.62, 0.52, -0.7], bl: [-0.62, 0.14, 1.2], br: [-0.52, 0.1, 1.2] },
        },
        'out',
      ],
      [
        0.82,
        {
          y: 0.72,
          z: 0.8,
          pitch: 0.18,
          neck: 0.25,
          head: 0.15,
          jaw: 0.02,
          tail: [0.5, 0.2, 0],
          pes: { fl: [0.6, 0.2, -0.3], fr: [0.54, 0.16, -0.3], bl: [-0.5, 0.42, 0.8], br: [-0.46, 0.34, 0.8] },
        },
      ],
      [
        0.94,
        {
          y: 0.46,
          z: 0.9,
          pitch: 0.28,
          flex: 0.15,
          neck: 0.45,
          look: 0.4,
          tilt: 0.4,
          jaw: 0.05,
          pes: { fl: [0.5], fr: [0.4], bl: [-0.26], br: [-0.34] },
        },
        'snap',
      ],
      /* sacode a presa e volta num pulinho */
      [1.08, { y: 0.52, z: 0.85, pitch: 0.16, neck: 0.3, look: -0.45, tilt: -0.4, jaw: 0.1 }],
      [1.22, { y: 0.52, z: 0.8, pitch: 0.14, neck: 0.3, look: 0.35, tilt: 0.3, jaw: 0.15 }],
      [1.45, { y: 0.72, z: 0.4, pitch: -0.1, jaw: 0.4, pes: { fl: [0.34, 0.14], fr: [0.3, 0.12], bl: [-0.4, 0.1], br: [-0.36, 0.08] } }],
      [1.7, { y: m.alto - 0.08, z: 0, neck: 0.3, head: -0.2, jaw: 0.25 }],
    ]),
    apanhar: apanhar(m),
    morrer: morte(m, 0.16),
  };
}

function queixadaAnims(m) {
  return {
    /* bate os dentes, o aviso da queixada, e fuça o chão */
    parado: {
      len: 4.4,
      loop: true,
      at(t) {
        const r = sin((t / 1.1) * TAU),
          fuca = ease(pulso(t, 2.4, 4.0)),
          bate = t < 1.2 ? Math.max(0, sin((t / 0.15) * TAU)) : 0;
        return quadPose(m, {
          y: m.alto - 0.015 + r * 0.008,
          neck: 0.08 + fuca * 0.5 + r * 0.015,
          head: -0.05 + fuca * (0.2 + sin(t * 13) * 0.08),
          look: fuca * sin(t * 5) * 0.2,
          jaw: 0.08 + bate * 0.35,
          tail: [sin(t * 7) * 0.25, 0, 0],
          wag: sin(t * 11) * 0.4,
        });
      },
    },
    /* trote pesado: diagonal junta, o lombo quase não sobe */
    correr: {
      len: 0.4,
      loop: true,
      at(t) {
        const u = t / 0.4,
          a = u * TAU,
          pes = {};
        for (const [k, f] of Object.entries({ fl: 0, br: 0.04, fr: 0.5, bl: 0.54 })) {
          const l = k[0] === 'f' ? m.frente : m.tras;
          pes[k] = passada(u - f, 0.46, l.pe + 0.13, l.pe - 0.13, 0.15);
        }
        return quadPose(m, {
          pes,
          y: m.alto - 0.02 + Math.abs(sin(a)) * 0.035,
          pitch: sin(a * 2 + 1) * 0.04,
          roll: sin(a) * 0.05,
          neck: 0.28 + sin(a * 2) * 0.06,
          head: -0.15,
          jaw: 0.15,
          tail: [sin(a * 2) * 0.3, 0, 0],
        });
      },
    },
    investida: (() => {
      const base = chaves(m, [
        [0, {}],
        [0.25, { y: 0.47, z: -0.12, pitch: 0.16, neck: 0.5, head: 0.1, jaw: 0.3 }],
        [0.9, { y: 0.45, z: -0.2, pitch: 0.2, neck: 0.6, head: 0.15, jaw: 0.35 }],
        [1.05, { y: 0.5, z: 0.25, pitch: 0.1, neck: 0.55, head: 0.15 }, 'snap'],
        [1.45, { y: 0.52, z: 1.1, pitch: 0.06, neck: 0.55, head: 0.2 }, 'linear'],
        /* a cabeçada: levanta as presas com tudo */
        [
          1.6,
          { y: 0.62, z: 1.3, pitch: -0.34, neck: -0.75, head: -0.55, jaw: 0.8, pes: { fl: [0.42, 0.2, -0.4], fr: [0.34, 0.14, -0.4] } },
          'out',
        ],
        [1.85, { y: 0.5, z: 1.36, pitch: 0.05, neck: -0.2, head: -0.2, jaw: 0.3 }],
        [2.1, { y: 0.55, z: 0.85, pitch: -0.08, neck: 0.1, pes: { fl: [0.32, 0.08], br: [-0.32, 0.08] } }],
        [2.35, { y: 0.55, z: 0.4, pitch: -0.06, neck: 0.1, pes: { fr: [0.32, 0.08], bl: [-0.32, 0.08] } }],
        [2.6, { z: 0 }],
      ]);
      return {
        len: base.len,
        at(t) {
          const p = { ...track(base.keys, Math.min(t, base.len)) };
          /* raspa o chão com uma pata antes de sair */
          if (t > 0.25 && t < 0.9) {
            const k = ((t - 0.25) / 0.33) % 1,
              r = sin(k * TAU);
            p.frUp = [p.frUp[0] - Math.max(0, r) * 0.7 + Math.max(0, -r) * 0.35, 0, 0];
            p.frLow = [p.frLow[0] + Math.max(0, r) * 0.8, 0, 0];
          }
          /* galope curto durante a carga */
          if (t > 0.9 && t < 1.5) {
            const u = (t - 0.9) / 0.26,
              f = trilha(t, [
                [0.9, 0],
                [1.0, 1],
                [1.4, 1],
                [1.5, 0],
              ]);
            for (const [k, o] of Object.entries({ bl: 0, br: 0.1, fr: 0.5, fl: 0.6 })) {
              const s = sin((u - o) * TAU);
              p[k + 'Up'] = [p[k + 'Up'][0] + s * 0.75 * f, 0, 0];
              p[k + 'Low'] = [p[k + 'Low'][0] + (k[0] === 'f' ? 1 : -1) * Math.max(0, -s) * 0.5 * f, 0, 0];
            }
            p.pos = [p.pos[0], p.pos[1] + Math.abs(sin(u * Math.PI * 2)) * 0.05, p.pos[2]];
          }
          return p;
        },
      };
    })(),
    apanhar: apanhar(m),
    morrer: morte(m, 0.25, -0.35),
  };
}

/* ---------- urubu ---------- */
/* asa: z sobe e desce; y dobra para trás */
function asas(bate, meio, ponta, dobra = 0, torce = 0) {
  const p = {};
  for (const [l, s] of [
    ['L', 1],
    ['R', -1],
  ]) {
    p['wing' + l] = [torce, s * dobra * 1.1, s * bate];
    p['wingE' + l] = [0, -s * dobra * 2.3, s * meio];
    p['wingT' + l] = [0, s * dobra * 2.2, s * ponta];
  }
  return p;
}
function pernas(coxa, canela, pe) {
  return {
    legL: [coxa, 0, 0],
    legR: [coxa, 0, 0],
    shinL: [canela, 0, 0],
    shinR: [canela, 0, 0],
    footL: [pe, 0, 0],
    footR: [pe, 0, 0],
  };
}
/* pousado: asas recolhidas, pernas dobradas no chão */
const pousado = { ...asas(0.28, -0.5, -0.15, 1), ...pernas(-0.6, 1.1, -0.5), tail1: [-0.25, 0, 0] };

function urubuAnims() {
  const voo = 0.55;
  const bater = (t, T) => {
    const a = (t / T) * TAU;
    return { a, asa: asas(sin(a) * 0.62 + 0.08, sin(a - 0.8) * 0.45, sin(a - 1.6) * 0.55, Math.max(0, Math.cos(a)) * 0.16) };
  };
  return {
    /* voando no lugar: o corpo sobe quando a asa desce */
    parado: {
      len: 1.72,
      loop: true,
      at(t) {
        const { a, asa } = bater(t, 0.86);
        return {
          ...asa,
          ...pernas(0.35 - sin(a) * 0.1, 0.55, 0.5),
          pos: [0, voo - sin(a + 0.4) * 0.09, 0],
          hips: [-0.18 + sin(a) * 0.04, 0, 0],
          neck: [0.3 + sin(a) * 0.06, sin((t / 1.72) * TAU) * 0.35, 0],
          head: [-0.05, 0, 0],
          jaw: [0.06, 0, 0],
          tail1: [0.1 + sin(a - 0.6) * 0.15, 0, 0],
        };
      },
    },
    /* no chão, pulando de lado e esticando o pescoço */
    andar: {
      len: 1.6,
      loop: true,
      at(t) {
        const s = (t % 0.8) / 0.8,
          pulo = s < 0.45 ? sin((s / 0.45) * Math.PI) : 0,
          agacha = s > 0.45 && s < 0.65 ? sin(((s - 0.45) / 0.2) * Math.PI) : 0,
          bica = ease(pulso(t, 0.9, 1.5));
        return {
          ...pousado,
          ...asas(0.28 + pulo * 0.25, -0.5 + pulo * 0.2, -0.15, 1 - pulo * 0.35),
          ...pernas(-0.6 + pulo * 0.35 - agacha * 0.25, 1.1 - pulo * 0.6 + agacha * 0.4, -0.5 + pulo * 0.6 - agacha * 0.15),
          pos: [0, -0.07 + pulo * 0.16 - agacha * 0.04, 0],
          hips: [-0.15 + bica * 0.55 - pulo * 0.1, 0, 0],
          neck: [bica * 0.9, sin((t / 1.6) * TAU) * 0.3, 0],
          head: [bica * 0.35, 0, 0],
          jaw: [pulso(t, 1.15, 1.4) * 0.5, 0, 0],
        };
      },
    },
    mergulho: (() => {
      const q = (t, y, z, pitch, asa, perna, neck, jaw, curva) => [
        t,
        {
          pos: [0, y, z],
          hips: [pitch, 0, 0],
          ...asa,
          ...perna,
          neck: [neck, 0, 0],
          head: [neck * 0.2, 0, 0],
          jaw: [jaw, 0, 0],
          tail1: [-pitch * 0.4, 0, 0],
        },
        curva,
      ];
      const abre = asas(0.9, 0.3, 0.3),
        fecha = asas(0.55, -0.3, -0.3, 0.75),
        baixo = asas(-0.5, -0.25, -0.35),
        garra = pernas(-1.25, 0.25, 0.25),
        atras = pernas(0.7, 0.5, 0.6);
      const keys = [
        q(0, voo, 0, -0.18, asas(0.1, 0, 0), atras, 0.3, 0),
        /* sobe, abre as asas e grita: o aviso */
        q(0.34, 1.05, -0.35, -0.6, abre, atras, -0.25, 0.8),
        q(0.52, 1.08, -0.38, -0.62, asas(0.75, 0.15, 0.15), atras, -0.3, 0.8),
        q(0.72, 0.62, 0.35, 0.75, fecha, atras, -0.25, 0.3, 'snap'),
        q(0.9, 0.18, 0.95, -0.45, abre, garra, 0.5, 0.6, 'out'),
        q(1.02, 0.14, 1.05, -0.2, asas(0.2, 0, -0.1), garra, 0.75, 0.05),
        q(1.22, 0.4, 0.9, -0.4, baixo, pernas(-0.3, 0.6, 0.4), 0.35, 0.2),
        q(1.42, 0.62, 0.6, -0.35, abre, atras, 0.3, 0.1),
        q(1.64, 0.6, 0.3, -0.3, baixo, atras, 0.3, 0),
        q(1.86, voo, 0, -0.18, asas(0.1, 0, 0), atras, 0.3, 0),
      ];
      return { len: 1.86, keys };
    })(),
    apanhar: (() => {
      const q = (t, y, z, roll, pitch, asa, jaw, curva) => [
        t,
        {
          pos: [0, y, z],
          hips: [pitch, 0, roll],
          ...asa,
          ...pernas(-0.4, 0.8, 0.3),
          neck: [-roll, roll, 0],
          head: [0, 0, roll],
          jaw: [jaw, 0, 0],
        },
        curva,
      ];
      return {
        len: 0.6,
        keys: [
          q(0, voo, 0, 0, -0.18, asas(0.1, 0, 0), 0),
          q(0.08, voo + 0.06, -0.22, 0.65, -0.5, asas(1.0, 0.6, 0.5, 0.3), 0.9, 'out'),
          q(0.24, voo - 0.16, -0.28, -0.25, 0.1, asas(-0.4, -0.3, -0.4), 0.5),
          q(0.42, voo - 0.02, -0.14, 0.08, -0.3, asas(0.7, 0.3, 0.2), 0.2),
          q(0.6, voo, 0, 0, -0.18, asas(0.1, 0, 0), 0),
        ],
      };
    })(),
    /* cai girando, bate, quica e fica de asa aberta */
    morrer: {
      len: 2.6,
      at(t) {
        const cai = Math.min(1, Math.max(0, (t - 0.18) / 0.62)),
          q = cai * cai,
          chao = t > 0.8,
          quica = pulso(t, 0.8, 1.05) * 0.1,
          mole = ease(Math.min(1, Math.max(0, (t - 0.9) / 0.5))),
          treme = chao ? sin(t * 40) * Math.max(0, 1.7 - t) * 0.12 : 0;
        const solta = (v, fim) => v + (fim - v) * mole;
        return {
          ...asas(
            solta(chao ? -0.15 : 0.8 + sin(t * 30) * 0.4, -0.22 + treme),
            chao ? 0.02 : 0.5,
            solta(0.3, 0.04),
            chao ? solta(0.3, 0.06) : 0.35,
          ),
          ...pernas(-0.5 + q * 2, 0.9 - q * 0.75, 0.3 - q * 0.2),
          pos: [0, voo + pulso(t, 0, 0.2) * 0.1 - q * (voo + 0.23) + quica, -ease(cai) * 0.3],
          hips: [solta(-0.5 + q * 1.4, 0.12), 0, chao ? solta(0.3, 0) : q * 0.75],
          spin: [0, q * 2.6, 0],
          neck: [solta(-0.5, 1.15), solta(0.4, 0.7), 0],
          head: [solta(0, 0.3), 0, solta(0, 0.7)],
          jaw: [solta(0.9, 0.45), 0, 0],
          tail1: [solta(0.3, -0.05), 0, 0],
        };
      },
    },
  };
}

export { cachorroAnims, queixadaAnims, urubuAnims };
