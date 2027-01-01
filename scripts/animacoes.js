// Converte animações prontas (glTF, CC0 do Quaternius) para os esqueletos do jogo.
// Os pacotes não ficam no repositório. Uso: node scripts/animacoes.js <pasta com Wolf.gltf, Bull.gltf, UAL1_Standard.glb e UAL2_Standard.glb>
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import * as THREE from 'three';

const pasta = process.argv[2],
  destino = resolve(import.meta.dirname, '../src/anim/prontas'),
  FPS = 30;
if (!pasta) throw new Error('diga a pasta onde estão os pacotes');
const V = (...a) => new THREE.Vector3(...a),
  Q = () => new THREE.Quaternion();

function abre(nome) {
  const b = readFileSync(join(pasta, nome));
  if (b.toString('ascii', 0, 4) === 'glTF') {
    const n = b.readUInt32LE(12);
    return { g: JSON.parse(b.toString('utf8', 20, 20 + n)), bin: [b.subarray(28 + n)] };
  }
  const g = JSON.parse(b.toString('utf8'));
  return { g, bin: g.buffers.map((x) => Buffer.from(x.uri.split(',')[1], 'base64')) };
}
function carrega(nome) {
  const { g, bin } = abre(nome);
  const nos = g.nodes.map((n) => {
    const o = new THREE.Object3D();
    o.name = n.name;
    if (n.translation) o.position.fromArray(n.translation);
    if (n.rotation) o.quaternion.fromArray(n.rotation);
    if (n.scale) o.scale.fromArray(n.scale);
    return o;
  });
  g.nodes.forEach((n, i) => (n.children || []).forEach((c) => nos[i].add(nos[c])));
  const raiz = new THREE.Object3D();
  g.scenes[0].nodes.forEach((i) => raiz.add(nos[i]));
  const no = {};
  g.skins[0].joints.forEach((i) => (no[nos[i].name] = nos[i]));
  const dados = (i) => {
    const a = g.accessors[i],
      v = g.bufferViews[a.bufferView],
      n = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type],
      o = (v.byteOffset || 0) + (a.byteOffset || 0);
    return Array.from({ length: a.count * n }, (_, k) => bin[v.buffer].readFloatLE(o + k * 4));
  };
  const clipe = (nomeClipe) => {
    const a = g.animations.find((x) => x.name === nomeClipe),
      trilhas = a.channels
        .filter((c) => c.target.path !== 'scale' && c.target.node !== undefined)
        .map((c) => {
          const s = a.samplers[c.sampler];
          return { o: nos[c.target.node], q: c.target.path === 'rotation', t: dados(s.input), v: dados(s.output) };
        });
    const fim = Math.max(...trilhas.map((t) => t.t.at(-1)));
    return {
      fim,
      vai(t) {
        for (const r of trilhas) {
          let i = 0;
          while (i < r.t.length - 2 && t > r.t[i + 1]) i++;
          const k = r.t.length < 2 ? 0 : Math.max(0, Math.min(1, (t - r.t[i]) / (r.t[i + 1] - r.t[i]))),
            j = Math.min(i + 1, r.t.length - 1);
          if (r.q)
            r.o.quaternion
              .fromArray(r.v, i * 4)
              .slerp(Q().fromArray(r.v, j * 4), k)
              .normalize();
          else r.o.position.fromArray(r.v, i * 3).lerp(V().fromArray(r.v, j * 3), k);
        }
        raiz.updateMatrixWorld(true);
      },
    };
  };
  raiz.updateMatrixWorld(true);
  const resto = {};
  for (const [n, o] of Object.entries(no)) resto[n] = { p: o.getWorldPosition(V()), q: o.getWorldQuaternion(Q()) };
  return { no, clipe, resto };
}
/* giro do osso em relação ao repouso, no espaço do mundo */
const giro = (f, n) => f.no[n].getWorldQuaternion(Q()).multiply(f.resto[n].q.clone().invert());
const num = (v) => +v.toFixed(4);

/* ---------- quadrúpedes: guarda onde cada pata pisa, não o ângulo de cada junta ---------- */
function bicho(arquivo, clipes) {
  const f = carrega(arquivo),
    saida = {};
  const PE = { fl: 'IKFrontLeg.L', fr: 'IKFrontLeg.R', bl: 'IKBackLeg.L', br: 'IKBackLeg.R' };
  const inclina = (q) => {
    const a = V(0, 0, 1).applyQuaternion(q);
    return Math.atan2(-a.y, Math.hypot(a.x, a.z));
  };
  const rumo = (q) => {
    const a = V(0, 0, 1).applyQuaternion(q);
    return Math.atan2(a.x, a.z);
  };
  for (const [nome, [origem, tipo]] of Object.entries(clipes)) {
    const c = f.clipe(origem),
      n = Math.round(c.fim * FPS),
      canais = {};
    const poe = (k, v) => (canais[k] ||= []).push(num(v));
    for (let i = 0; i <= n; i++) {
      c.vai((i / n) * c.fim);
      const corpo = f.no.Torso.getWorldPosition(V()),
        D = giro(f, 'Torso'),
        inv = D.clone().invert(),
        e = new THREE.Euler().setFromQuaternion(D, 'XYZ');
      poe('x', corpo.x - f.resto.Torso.p.x);
      poe('y', corpo.y - f.resto.Torso.p.y);
      poe('z', corpo.z - f.resto.Torso.p.z);
      poe('rx', e.x);
      poe('ry', e.y);
      poe('rz', e.z);
      /* os outros ossos ficam relativos ao corpo, para valer também quando ele tomba */
      const rel = (b) => inv.clone().multiply(giro(f, b));
      for (const [k, b] of [
        ['peito', 'Torso3'],
        ['anca', 'Back'],
        ['n1', 'Neck1'],
        ['n2', 'Neck3'],
        ['cab', 'Head'],
      ]) {
        poe(k, inclina(rel(b)));
        poe(k + 'Y', rumo(rel(b)));
      }
      poe('rabo', inclina(rel('Tail3').invert()) * -1);
      for (const [p, b] of Object.entries(PE)) {
        const mundo = f.no[b].getWorldPosition(V()),
          d = mundo.clone().sub(f.resto[b].p),
          l = mundo.clone().sub(corpo).applyQuaternion(inv),
          l0 = f.resto[b].p.clone().sub(f.resto.Torso.p),
          v = tipo === 'solto' ? l.sub(l0) : d;
        poe(p + 'x', v.x);
        poe(p + 'y', v.y);
        poe(p + 'z', v.z);
        poe(p + 'i', inclina(tipo === 'solto' ? inv.clone().multiply(giro(f, b)) : giro(f, b)));
        if (p[0] === 'b') {
          /* canela de trás: ângulo do jarrete até o pé */
          const h = f.no[`BackLowerLeg.${p[1] === 'l' ? 'L' : 'R'}`],
            r = f.resto[h.name].p,
            ang = (a, z) => Math.atan2(-(z.z - a.z), a.y - z.y),
            jar = h.getWorldPosition(V());
          const a1 =
            tipo === 'solto'
              ? ang(jar.clone().sub(corpo).applyQuaternion(inv), mundo.clone().sub(corpo).applyQuaternion(inv))
              : ang(jar, mundo);
          poe(p + 'c', Math.atan2(Math.sin(a1 - ang(r, f.resto[b].p)), Math.cos(a1 - ang(r, f.resto[b].p))));
        }
      }
    }
    const q = { len: num(c.fim), n, ...(tipo ? { [tipo]: true } : {}), c: canais };
    if (tipo === 'ciclo') {
      /* velocidade do chão: a da pata enquanto está baixa */
      const vs = [];
      for (const p of Object.keys(PE)) {
        const y = canais[p + 'y'],
          m = Math.min(...y);
        for (let i = 0; i < n; i++)
          if (y[i] < m + 0.05 && y[i + 1] < m + 0.05) vs.push(((canais[p + 'z'][i] - canais[p + 'z'][i + 1]) * n) / c.fim);
      }
      vs.sort((a, b) => a - b);
      q.vel = num(vs[vs.length >> 1]);
    }
    saida[nome] = q;
  }
  return { altura: num(f.resto.Torso.p.y), clipes: saida };
}

/* ---------- gente: giro local de cada junta, a partir dos braços abertos ---------- */
const MAPA = {
  hips: 'pelvis',
  torso: 'spine_02',
  head: 'Head',
  shL: 'upperarm_l',
  elL: 'lowerarm_l',
  handL: 'hand_l',
  shR: 'upperarm_r',
  elR: 'lowerarm_r',
  handR: 'hand_r',
  hipL: 'thigh_l',
  kneeL: 'calf_l',
  footL: 'foot_l',
  hipR: 'thigh_r',
  kneeR: 'calf_r',
  footR: 'foot_r',
};
const PAI = {
  torso: 'hips',
  head: 'torso',
  shL: 'torso',
  elL: 'shL',
  handL: 'elL',
  shR: 'torso',
  elR: 'shR',
  handR: 'elR',
  hipL: 'hips',
  kneeL: 'hipL',
  footL: 'kneeL',
  hipR: 'hips',
  kneeR: 'hipR',
  footR: 'kneeR',
};
/* espelha: troca direita e esquerda (o bacamarte fica na mão esquerda) */
function espelha(a) {
  const troca = (k) => k.replace(/[LR]$/, (l) => (l === 'L' ? 'R' : 'L'));
  a.pos = a.pos.map((v, i) => (i % 3 ? v : -v));
  a.q = Object.fromEntries(Object.entries(a.q).map(([k, l]) => [troca(k), l.map((v, i) => (i % 4 === 1 || i % 4 === 2 ? -v : v))]));
  return a;
}
function gente(clipes) {
  const f = { UAL1: carrega('UAL1_Standard.glb'), UAL2: carrega('UAL2_Standard.glb') },
    saida = {};
  const aberto = (n) => Q().setFromEuler(new THREE.Euler(0, 0, /^(sh|el|hand)/.test(n) ? (n.endsWith('L') ? 1 : -1) * (Math.PI / 2) : 0));
  for (const [nome, partes] of Object.entries(clipes)) {
    const juntas = Object.fromEntries(Object.keys(MAPA).map((k) => [k, []])),
      pos = [];
    let total = 0;
    /* uma animação pode juntar trechos: [biblioteca, clipe, início, fim, ritmo] */
    for (const [lib, origem, de = 0, ate, ritmo = 1] of partes) {
      const c = f[lib].clipe(origem),
        b = ate ?? c.fim,
        n = Math.round(((b - de) / ritmo) * FPS),
        p0 = f[lib].resto.pelvis.p;
      for (let i = total ? 1 : 0; i <= n; i++) {
        c.vai(de + ((b - de) * i) / n);
        const W = {};
        for (const [k, o] of Object.entries(MAPA)) W[k] = giro(f[lib], o).multiply(aberto(k));
        for (const k of Object.keys(MAPA)) {
          const q = (PAI[k] ? W[PAI[k]].clone().invert().multiply(W[k]) : W[k]).normalize(),
            l = juntas[k];
          /* mesmo lado da esfera do quadro anterior, para não girar pelo caminho longo */
          if (l.length && q.x * l.at(-4) + q.y * l.at(-3) + q.z * l.at(-2) + q.w * l.at(-1) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
          l.push(num(q.x), num(q.y), num(q.z), num(q.w));
        }
        const p = f[lib].no.pelvis.getWorldPosition(V()).sub(p0);
        pos.push(num(p.x), num(p.y), num(p.z));
      }
      total += n;
    }
    saida[nome] = { len: num(total / FPS), n: total, pos, q: juntas };
  }
  return saida;
}

const grava = (nome, dados) => {
  const t = `// Gerado por scripts/animacoes.js a partir dos pacotes CC0 do Quaternius (ver CREDITS.md). Não editar à mão.\nexport default JSON.parse('${JSON.stringify(dados)}');\n`;
  writeFileSync(join(destino, nome + '.js'), t);
  console.log(nome, Math.round(t.length / 1024) + ' KB');
};
grava(
  'lobo',
  bicho('Wolf.gltf', {
    parado: ['Idle_2_HeadLow', ''],
    caminhar: ['Walk', 'ciclo'],
    correr: ['Gallop', 'ciclo'],
    bote: ['Attack', ''],
    saltar: ['Gallop_Jump', ''],
    apanhar: ['Idle_HitReact_Left', ''],
    morrer: ['Death', 'solto'],
  }),
);
grava(
  'touro',
  bicho('Bull.gltf', {
    parado: ['Idle_Headlow', ''],
    caminhar: ['Walk', 'ciclo'],
    correr: ['Gallop', 'ciclo'],
    investida: ['Attack_Headbutt', ''],
    apanhar: ['Idle_HitReact_Right', ''],
    morrer: ['Death', 'solto'],
  }),
);
const u1 = (...a) => ['UAL1', ...a],
  u2 = (...a) => ['UAL2', ...a];
const g1 = gente({
  parado: [u1('Sword_Idle')],
  caminhar: [u1('Walk_Loop')],
  correr: [u1('Sprint_Loop')],
  talho: [u2('Sword_Regular_A'), u2('Sword_Regular_A_Rec')],
  combo: [u2('Sword_Regular_Combo')],
  golpe_pesado: [u2('Sword_Regular_C')],
  tiro: [u1('Pistol_Shoot')],
  esquiva: [u1('Roll', 0, undefined, 1.5)],
  apanhar: [u1('Hit_Chest'), u1('Sword_Idle', 0, 0.12)],
  morrer: [u1('Death01')],
});
espelha(g1.tiro);
/* a pistola deles é de duas mãos: o braço do facão fica como na guarda */
for (const k of ['shR', 'elR', 'handR']) g1.tiro.q[k] = Array.from({ length: g1.tiro.n + 1 }, () => g1.parado.q[k].slice(0, 4)).flat();
grava('espadachim', g1);
grava(
  'zumbi',
  gente({
    parado: [u2('Zombie_Idle_Loop')],
    garrada: [u2('Zombie_Scratch')],
    apanhar: [u1('Hit_Head'), u2('Zombie_Idle_Loop', 0, 0.1)],
  }),
);
