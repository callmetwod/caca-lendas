// Toca as animações prontas (src/anim/prontas) nos nossos esqueletos.
import * as THREE from 'three';
import { S_base } from './saci.js';
import { PATAS, ik, medir, perna } from './quadrupede.js';
import { pisada, roteiro } from './curvas.js';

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
    /* o lobo deles tem perna mais comprida: a passada encolhe até caber na nossa, e a velocidade junto */
    const { passo = 1, baixa = 0 } = extras[nome]?.medida || {};
    saida[nome] = {
      len: d.len,
      loop,
      vel: (d.vel || 0) * s * passo,
      at(t) {
        const u = min(1, t / d.len),
          g = (k) => canal(d.c[k], d.n, u, loop),
          e = extras[nome]?.(t, d.len) || {};
        const pitch = g('rx') + (e.pitch || 0),
          peito = g('peito') + (e.flex || 0),
          anca = g('anca') - (e.flex || 0),
          x = g('x') * s + (e.x || 0),
          y = g('y') * s - baixa,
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
        const base = { cy: m.centro[1] + y, cz: m.centro[2] + z, pitch };
        for (const n of PATAS) {
          const alto = g(n + 'y') * s;
          perna(
            m,
            n,
            p,
            { ...base, f: n[0] === 'f' ? peito : anca },
            {
              z: m.pes[n] + g(n + 'z') * s * passo,
              y: max(0, alto),
              inc: g(n + 'i'),
              dobra: max(0, min(1, alto * 7)),
              canela: n[0] === 'b' ? g(n + 'c') * passo : undefined,
              abre: ((g(n + 'x') * s - x) / 0.6) * 0.8,
            },
          );
        }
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
  /* garrada: o movimento é o pronto; o tempo e o bote são os nossos.
     Recua agachado, segura um instante e voa para a frente com a garra */
  const G = prontas.garrada,
    relogio = roteiro([
      [0, { t: 0 }],
      [0.42, { t: 0.45 }],
      [0.64, { t: 0.5 }],
      [0.8, { t: 0.68 }],
      [1.75, { t: 1.8 }],
    ]),
    avanco = roteiro([
      [0, { z: 0, y: 0, lean: 0 }],
      [0.4, { z: -0.17, y: -0.2, lean: 0.1 }],
      [0.62, { z: -0.24, y: -0.26, lean: 0.14 }],
      [0.77, { z: 0.72, y: -0.06, lean: -0.42 }],
      [0.98, { z: 0.84, y: -0.14, lean: -0.5 }],
      [1.3, { z: 0.62, y: -0.1, lean: -0.25 }],
      [1.75, { z: 0, y: 0, lean: 0 }],
    ]),
    passos = [
      [0.63, 0.78, 0.74, 0.2],
      [1.22, 1.6, 0, 0.16],
    ];
  G.len = 1.75;
  for (const [nome, an] of Object.entries(prontas)) {
    const at = an.at,
      golpe = nome === 'garrada';
    an.at = (t) => {
      const p = at(golpe ? relogio(t).t : t),
        v = golpe ? avanco(t) : { z: 0, y: 0, lean: 0 },
        pe = golpe ? pisada(passos, 0, t) : { z: 0, y: 0 },
        quat = p.quat;
      for (const k of ['hipL', 'kneeL', 'footL', 'hipR', 'kneeR', 'footR']) delete quat[k];
      if (v.lean) quat.torso = vezes(quat.torso, [v.lean, 0]);
      /* a cabeça fica no alvo, quase parada, enquanto o corpo balança */
      const sol = golpe ? 0.5 : 0.92,
        corpo = new THREE.Quaternion().fromArray(quat.hips).multiply(new THREE.Quaternion().fromArray(quat.torso)),
        mira = corpo
          .invert()
          .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.06, sin(t * 1.9) * 0.05, 0.1 + sin(t * 2.7) * 0.05)));
      quat.head = new THREE.Quaternion().fromArray(quat.head).slerp(mira, sol).toArray();
      const inc = 2 * Math.atan2(quat.hips[0], quat.hips[3]),
        y = b.pos[1] + p.pos[1] * 0.8 + v.y,
        z = p.pos[2] * 0.5 + v.z,
        c3 = a3 + pe.y * 1.6,
        [u, rel] = ik(pz + pe.z - z, py + pe.y - 0.86 - y, A[0], A[1], 1);
      return {
        ...p,
        chao: [0, 0, 0],
        pos: [p.pos[0] * 0.5, y, z],
        hipC: [u - inc, 0, 0],
        kneeC: [rel, 0, 0],
        ankC: [c3 - u - rel, 0, 0],
        footC: [-a3 + pe.y, 0, 0],
        jaw: [golpe ? 0.25 + (t > 0.3 && t < 0.8 ? 0.6 : 0) : 0.2 + Math.max(0, sin(t * 4)) * 0.12, 0, 0],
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
const com = (medida, fn) => Object.assign(fn, { medida });
const extrasCachorro = {
  caminhar: com({ passo: 0.85, baixa: 0.03 }, (t, l) => ({
    jaw: 0.16 + max(0, ofego(t, l / 2)) * 0.1,
    neck: 0.22,
    head: -0.1,
    orelha: 0.1,
    look: sin((t / l) * Math.PI * 2) * 0.08,
  })),
  correr: com({ passo: 0.78, baixa: 0.06 }, (t, l) => ({
    jaw: 0.34 + sin((t / l) * Math.PI * 2) * 0.1,
    orelha: 0.75,
    rabo: -0.5 - sin((t / l) * Math.PI * 2) * 0.25,
  })),
};
const extrasQueixada = {
  caminhar: com({ passo: 0.85, baixa: 0.02 }, () => ({ orelha: 0.1, jaw: 0.02, rabo: -0.1 })),
};

export { bichoPronto, gentePronta, saciPronto, canal, extrasCachorro, extrasQueixada };
