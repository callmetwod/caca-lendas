// Toca as animações prontas (src/anim/prontas) nos nossos esqueletos.
import { S_base } from './saci.js';
import { PATAS, ik, medir, perna } from './quadrupede.js';
import { pulso } from './curvas.js';

const { sin, max, min } = Math;
/* valor de um canal no tempo, com curva que passa pelos quadros vizinhos */
function canal(v, n, u, ciclo) {
  const x = u * n,
    i = Math.floor(x),
    k = x - i,
    em = (q) => v[ciclo ? ((q % n) + n) % n : max(0, min(n, q))];
  const a = em(i - 1),
    b = em(i),
    c = em(i + 1),
    d = em(i + 2);
  return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
}

/* extra(t, len) devolve o que a animação pronta não tem: boca, orelha, respiro */
function bichoPronto(modelo, dados, extras = {}) {
  const m = medir(modelo.bind),
    s = (m.centro[1] * 1.0) / dados.altura,
    saida = {};
  for (const [nome, d] of Object.entries(dados.clipes)) {
    const loop = !!d.ciclo || nome === 'parado';
    saida[nome] = {
      len: d.len,
      loop,
      vel: d.vel ? d.vel * s : 0,
      at(t) {
        const u = min(1, t / d.len),
          g = (k) => canal(d.c[k], d.n, u, loop),
          e = extras[nome]?.(t, d.len) || {};
        const pitch = g('rx') + (e.pitch || 0),
          peito = g('peito') + (e.flex || 0),
          anca = g('anca') - (e.flex || 0),
          x = g('x') * s + (e.x || 0),
          y = g('y') * s + (e.y || 0),
          z = g('z') * s;
        const n1 = g('n1') + (e.neck || 0) * 0.6,
          n2 = g('n2') + (e.neck || 0),
          cab = g('cab') + (e.neck || 0) + (e.head || 0);
        const p = {
          pos: [x, y, z],
          hips: [pitch, g('ry'), g('rz')],
          chest: [peito, g('peitoY'), 0],
          pelve: [anca, g('ancaY'), 0],
          neck1: [n1 - peito, g('n1Y') - g('peitoY') + (e.look || 0) * 0.45, 0],
          neck2: [n2 - n1, g('n2Y') - g('n1Y') + (e.look || 0) * 0.35, (e.tilt || 0) * 0.3],
          head: [cab - n2, g('cabY') - g('n2Y') + (e.look || 0) * 0.2, (e.tilt || 0) * 0.7],
          jaw: [e.jaw || 0, 0, 0],
          tail1: [e.rabo ?? -g('rabo'), (e.abana || 0) * 0.6, 0],
          earL: [-(e.orelha || 0), 0, 0],
          earR: [-(e.orelha || 0), 0, 0],
        };
        /* solto = corpo tombado: a pata é lida no espaço do corpo, não no chão */
        const base = d.solto ? { cy: m.centro[1], cz: m.centro[2], pitch: 0 } : { cy: m.centro[1] + y, cz: m.centro[2] + z, pitch };
        for (const n of PATAS) {
          const alto = g(n + 'y') * s;
          perna(
            m,
            n,
            p,
            { ...base, f: n[0] === 'f' ? peito : anca },
            {
              z: m.pes[n] + g(n + 'z') * s,
              y: d.solto ? alto : max(0, alto),
              inc: g(n + 'i'),
              dobra: max(0, min(1, alto * 7)),
              canela: n[0] === 'b' ? g(n + 'c') : undefined,
              abre: ((g(n + 'x') * s - (d.solto ? 0 : x)) / 0.6) * (d.solto ? 1 : 0.8),
            },
          );
        }
        if (d.solto) p.chao = [1, 0, 0];
        return p;
      },
    };
  }
  return saida;
}

/* gira q por x e depois z pequenos, no espaço do tronco */
function vezes([x, y, z, w], [ax, az]) {
  const a = Math.sin(ax / 2),
    b = Math.cos(ax / 2),
    c = Math.sin(az / 2),
    d = Math.cos(az / 2);
  const [X, Y, Z, W] = [b * x + a * w, b * y - a * z, b * z + a * y, b * w - a * x];
  return [d * X - c * Y, d * Y + c * X, d * Z + c * W, d * W - c * Z];
}
/* gente: quaternion por junta. metas = o que o jogo precisa saber de cada clipe (impacto, risco, arma) */
function gentePronta(modelo, dados, metas, altura = 0.92) {
  const s = modelo.j.hips.userData.base.y / altura,
    saida = {};
  for (const [nome, d] of Object.entries(dados)) {
    const { fim = 1, extra, ...meta } = metas[nome] || {},
      nomes = Object.keys(d.q);
    saida[nome] = {
      len: d.len * fim,
      pronta: true,
      ...meta,
      at(t) {
        const x = Math.min(1, t / d.len) * d.n,
          i = Math.min(d.n - 1, Math.floor(x)),
          k = x - i,
          quat = {};
        for (const n of nomes) {
          const l = d.q[n],
            q = [0, 1, 2, 3].map((c) => l[i * 4 + c] + (l[i * 4 + 4 + c] - l[i * 4 + c]) * k),
            m = Math.hypot(...q);
          quat[n] = q.map((v) => v / m);
        }
        /* nosso caçador é mais largo que o boneco da biblioteca: o braço do facão abre um pouco */
        const { braco, arma = [0, 0, 0] } = saida[nome];
        if (braco) quat.shR = vezes(quat.shR, braco);
        const e = extra?.(t) || {},
          [px, py, pz] = [0, 1, 2].map((c) => canal3(d.pos, d.n, x, c) * s);
        return { weapon: arma, chao: [1, 0, 0], ...e, quat, pos: [px + (e.desvio?.[0] || 0), py, pz + (e.desvio?.[2] || 0)] };
      },
    };
  }
  return saida;
}
/* o Saci só tem uma perna: o tronco vem da animação pronta e a perna é resolvida com o pé parado no chão */
function saciPronto(modelo, dados, metas) {
  const prontas = gentePronta(modelo, dados, metas),
    b = S_base,
    A = [0.41, 0.37, 0.18];
  const a1 = b.hipC[0],
    a2 = a1 + b.kneeC[0],
    a3 = a2 + b.ankC[0],
    Y0 = 0.86 + b.pos[1],
    pz = -(Math.sin(a1) * A[0] + Math.sin(a2) * A[1]),
    py = Y0 - Math.cos(a1) * A[0] - Math.cos(a2) * A[1];
  for (const an of Object.values(prontas)) {
    const at = an.at;
    an.at = (t) => {
      const p = at(t),
        q = p.quat.hips,
        /* inclinação do quadril de lado: a perna desconta para o pé não sair do lugar */
        inc = 2 * Math.atan2(q[0], q[3]),
        y = b.pos[1] + p.pos[1] * 0.8,
        z = p.pos[2] * 0.5,
        [u, rel] = ik(pz - z, py - 0.86 - y, A[0], A[1], 1);
      for (const k of ['hipL', 'kneeL', 'footL', 'hipR', 'kneeR', 'footR']) delete p.quat[k];
      return {
        ...p,
        chao: [0, 0, 0],
        plant: [0, 0, 0],
        pos: [p.pos[0] * 0.5, y, z],
        hipC: [u - inc, 0, 0],
        kneeC: [rel, 0, 0],
        ankC: [a3 - u - rel, 0, 0],
        footC: [-a3, 0, 0],
        jaw: [0.2 + Math.max(0, sin(t * 4)) * 0.12, 0, 0],
      };
    };
  }
  return prontas;
}

const canal3 = (v, n, x, c) => {
  const i = Math.min(n - 1, Math.floor(x));
  return v[i * 3 + c] + (v[i * 3 + 3 + c] - v[i * 3 + c]) * (x - i);
};

/* boca, orelha e respiro do cachorro e da queixada por cima das prontas */
const ofego = (t, r) => sin((t / r) * Math.PI * 2);
const extrasCachorro = {
  parado: (t) => ({
    flex: ofego(t, 0.5) * 0.012,
    jaw: 0.14 + max(0, ofego(t, 0.5)) * 0.12,
    look: sin((t / 4) * Math.PI * 2) * 0.22,
    tilt: pulso(t, 2.9, 3.1) * 0.6,
    orelha: 0.1,
    abana: sin(t * Math.PI) * 0.3,
  }),
  caminhar: (t, l) => ({
    jaw: 0.16 + max(0, ofego(t, l / 2)) * 0.1,
    neck: 0.22,
    head: -0.1,
    orelha: 0.1,
    look: sin((t / l) * Math.PI * 2) * 0.08,
  }),
  correr: (t, l) => ({ jaw: 0.34 + sin((t / l) * Math.PI * 2) * 0.1, orelha: 0.75, rabo: -0.5 - sin((t / l) * Math.PI * 2) * 0.25 }),
  bote: (t) => ({
    jaw: pulso(t, 0.02, 0.62) * 1.05 - (t > 0.4 && t < 0.85 ? 0.14 : 0),
    orelha: 0.9,
    tilt: pulso(t, 0.55, 0.72) * 0.4 - pulso(t, 0.68, 0.85) * 0.4,
    look: pulso(t, 0.55, 0.72) * 0.5 - pulso(t, 0.68, 0.85) * 0.5,
  }),
  saltar: (t) => ({ jaw: 0.3 + pulso(t, 0.3, 0.9) * 0.6, orelha: 0.8 }),
  apanhar: (t) => ({ jaw: pulso(t, 0, 0.4) * 0.8, orelha: pulso(t, 0, 0.66) }),
  morrer: (t) => ({ jaw: 0.9 * pulso(t, 0, 0.4) + min(0.4, t * 0.5), orelha: 0.5 }),
};
const extrasQueixada = {
  parado: (t) => {
    const r = t % 1.9 < 0.8 ? 1 : 0;
    return { flex: ofego(t, 1.11) * 0.012, jaw: Math.abs(sin(t * 21)) * 0.32 * r, orelha: r * 0.4, abana: sin(t * 12) * 0.4, rabo: -0.1 };
  },
  caminhar: () => ({ orelha: 0.1, jaw: 0.02, rabo: -0.1 }),
  correr: (t, l) => ({ jaw: 0.12 + sin((t / l) * Math.PI * 2) * 0.06, orelha: 0.7, rabo: -0.9 }),
  investida: (t) => ({ jaw: pulso(t, 0.35, 0.8) * 0.6, orelha: 0.9, rabo: -0.8 }),
  apanhar: (t) => ({ jaw: pulso(t, 0, 0.4) * 0.7, orelha: pulso(t, 0, 0.66) }),
  morrer: (t) => ({ jaw: 0.8 * pulso(t, 0, 0.4) + min(0.35, t * 0.5), orelha: 0.5 }),
};

export { bichoPronto, gentePronta, saciPronto, canal, extrasCachorro, extrasQueixada };
