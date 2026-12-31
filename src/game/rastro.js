// Protótipo da Caçada: seguir o rastro, achar três sinais e pegar o Saci. Rascunho para testar se diverte.
import * as THREE from 'three';
import { add, box, joint, limb, mat } from '../core/toolkit.js';
import { V, rnd } from '../core/toolkit.js';
import { scene } from '../core/scene.js';
import { canvas } from '../core/renderer.js';
import { estado } from '../core/state.js';
import { post } from '../render/pixel.js';
import { hunter, saci } from './actors.js';
import { JUMP } from '../anim/saci.js';
import { makeBicho } from '../models/bicho.js';
import { puff, shock, splat, spray } from '../fx/particles.js';

const HORA = 30; // segundos por hora de jogo: das 22h às 3h dá dois minutos e meio
const RAIO = 15; // até onde dá para andar
const VEL = 3.05; // a mesma velocidade dos pés na corrida, para não deslizar

/* ---------- tela ---------- */
const el = (tag, cls, texto, pai) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto) e.textContent = texto;
  pai?.appendChild(e);
  return e;
};
const hud = el('div', 'hunt', '', document.body);
hud.id = 'hunt';
const topo = el('div', 'h-topo', '', hud);
const relogio = el('b', 'h-relogio', '', topo);
const sinaisTxt = el('span', '', '', topo);
const sair = el('button', 'h-sair', 'Sair', topo);
const vida = el('i', '', '', el('div', 'h-barra', '', hud));
const barraChefe = el('div', 'h-barra h-chefe', '', hud);
const vidaChefe = el('i', '', '', barraChefe);
const aviso = el('div', 'h-aviso', '', hud);
const acoes = el('div', 'h-acoes', '', hud);
const botao = (texto, cls, fn) => {
  const b = el('button', cls, texto, acoes);
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    fn();
  });
  return b;
};
const bPrender = botao('Prender na garrafa', 'h-prender', () => prender());
const bPeneira = botao('Peneira', '', () => peneirar());
const bAssobio = botao('Assobiar', '', () => chamarSaci(true));
const bEsquiva = botao('Esquiva', '', () => esquivar());
const bPesado = botao('Golpe pesado', '', () => pesado());
const painel = el('div', 'h-painel', '', hud);
const titulo = el('h2', '', '', painel);
const texto = el('p', '', '', painel);
const bComecar = el('button', '', '', painel);
const manche = el('div', 'h-manche', '', hud);
const pino = el('i', '', '', manche);

/* ---------- estado da caçada ---------- */
let S = null;
const coisas = []; // tudo que a caçada põe na cena e precisa tirar depois
const dir = { x: 0, z: 0 };

function avisar(msg, seg = 3.5) {
  aviso.textContent = msg;
  S.avisoT = seg;
}
function abrirPainel(t, p, b) {
  titulo.textContent = t;
  texto.textContent = p;
  bComecar.textContent = b;
  painel.hidden = false;
}
function limpar() {
  for (const o of coisas.splice(0)) scene.remove(o);
  dir.x = dir.z = 0;
  manche.hidden = true;
}

/* ---------- rastro e sinais ---------- */
const chao = (cor, emissivo = 0) => mat(cor, { emissive: emissivo, emissiveIntensity: emissivo ? 1 : 0 });
function pegada(x, z, ang) {
  const g = joint(scene, x, 0.03, z);
  g.rotation.y = ang;
  add(g, box(0.11, 0.015, 0.2, 0.004), chao(0x7a1a12, 0x3a0a06), 0, 0, 0).castShadow = false;
  for (const d of [-0.04, 0, 0.04]) add(g, box(0.028, 0.015, 0.04, 0.002), chao(0x7a1a12, 0x3a0a06), d, 0, 0.14).castShadow = false;
  coisas.push(g);
  return g;
}
function trilha(a, b) {
  const passos = Math.floor(Math.hypot(b.x - a.x, b.z - a.z) / 0.75),
    ang = Math.atan2(b.x - a.x, b.z - a.z),
    out = [];
  for (let i = 1; i < passos; i++) {
    const k = i / passos,
      curva = Math.sin(k * Math.PI) * 1.4 + Math.sin(k * 19) * 0.12;
    out.push(pegada(a.x + (b.x - a.x) * k + Math.cos(ang) * curva, a.z + (b.z - a.z) * k - Math.sin(ang) * curva, ang));
  }
  return out;
}
const SINAIS = [
  {
    nome: 'Cachimbo ainda morno',
    msg: 'Cachimbo ainda morno. Ele passou faz pouco: o rastro continua.',
    monta(g) {
      add(g, limb(0.03, 0.03, 0.34, 0.004, 5), 0x3a2418, 0, 0.07, 0, 0, 0, 1.45);
      add(g, limb(0.08, 0.06, 0.13, 0.008, 6), 0x7a3a22, 0.18, 0.11, 0);
      add(g, box(0.05, 0.02, 0.05, 0.004), chao(0xff7a20, 0xff5a10), 0.18, 0.19, 0);
    },
  },
  {
    nome: 'Crina trançada',
    msg: 'Crina trançada: ele vai girar em redemoinho. Você pega uma peneira.',
    monta(g) {
      add(g, limb(0.035, 0.03, 0.8, 0.006, 5), 0x3a2a1c, 0, 0.4, 0);
      for (let i = 0; i < 6; i++) add(g, box(0.09, 0.09, 0.09, 0.02), 0xb59a6a, 0.08 + (i % 2) * 0.05, 0.74 - i * 0.09, 0, 0, 0.7, 0.7);
    },
  },
  {
    nome: 'Leite talhado',
    msg: 'Leite talhado: ele vem furioso. Mais rápido, mas erra mais.',
    monta(g) {
      add(g, limb(0.13, 0.11, 0.24, 0.01, 7), 0x6a7076, -0.16, 0.12, 0, 0, 0, 1.3);
      for (const [x, z, t] of [
        [0.1, 0, 0.17],
        [0.27, 0.09, 0.09],
        [0.22, -0.13, 0.07],
      ])
        add(g, limb(t, t, 0.012, 0.002, 9), 0x9a9684, x, 0.015, z).castShadow = false;
    },
  },
];
function criarSinais() {
  const base = rnd(0, 6.28);
  let de = { x: 0, z: 0 };
  S.sinais = SINAIS.map((s, i) => {
    const a = base + i * 2.2 + rnd(-0.3, 0.3),
      r = rnd(7.5, 11),
      p = { x: Math.cos(a) * r, z: Math.sin(a) * r };
    const g = joint(scene, p.x, 0, p.z);
    s.monta(g);
    const aro = add(g, new THREE.TorusGeometry(0.55, 0.025, 4, 20), chao(0xffc060, 0xa06018), 0, 0.04, 0, Math.PI / 2);
    aro.castShadow = false;
    coisas.push(g);
    const rastro = trilha(de, p);
    for (const q of rastro) q.visible = i === 0;
    de = p;
    g.visible = i === 0;
    return { ...s, p, g, aro, rastro, achado: false };
  });
}

/* ---------- começo e fim ---------- */
function preparar() {
  limpar();
  S = {
    rodando: false,
    t: 0,
    hp: 100,
    bichos: [],
    proximoBicho: 4,
    avisoT: 0,
    cd: { auto: 0, pesado: 0, esquiva: 0 },
    ferido: 0,
    golpe: null,
  };
  hunter.holder.position.set(0, 0, 0);
  hunter.holder.rotation.y = Math.PI;
  hunter.legs = null;
  hunter.play('parado');
  saci.holder.visible = false;
  saci.holder.position.set(0, -30, 0);
  saci.play('parado');
  S.boss = null;
  criarSinais();
  aviso.textContent = '';
  abrirPainel(
    'Caçada ao Saci',
    'Arraste o dedo para andar. Siga as pegadas de um pé só e ache os três sinais. O facão ataca sozinho. Ele chega às 3h no auge; assobie se quiser chamar antes, mais fraco.',
    'Começar',
  );
}
function terminar(venceu) {
  S.rodando = false;
  dir.x = dir.z = 0;
  manche.hidden = true;
  abrirPainel(
    venceu ? 'Saci na garrafa' : 'A mata ficou com você',
    venceu ? `Sinais achados: ${S.sinais.filter((s) => s.achado).length} de 3.` : 'Tente outro caminho, ou chame o Saci em outra hora.',
    'Caçar de novo',
  );
}
bComecar.onclick = () => {
  if (S.fim) preparar();
  painel.hidden = true;
  S.rodando = true;
  avisar('Siga as pegadas de um pé só.');
};

/* ---------- ações do caçador ---------- */
const P = () => hunter.holder.position;
const frente = (a) => ({ x: Math.sin(a.holder.rotation.y), z: Math.cos(a.holder.rotation.y) });
const olhar = (a, x, z) => (a.holder.rotation.y = Math.atan2(x - a.holder.position.x, z - a.holder.position.z));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/* passa para a posição o avanço que a animação fez, para o boneco não voltar */
function firmar(a) {
  const z = a.pose.pos?.[2] || 0,
    f = frente(a);
  a.holder.position.x += f.x * z;
  a.holder.position.z += f.z * z;
}
function tocar(a, nome) {
  firmar(a);
  a.play(nome);
  if (a.from) a.from = { ...a.from, pos: [0, a.from.pos?.[1] || 0, 0] };
}
function alvos() {
  const v = S.bichos.filter((b) => b.hp > 0).map((b) => ({ p: b.m.root.position, raio: 0.4, bicho: b }));
  if (S.boss && S.boss.estado !== 'caido' && S.boss.estado !== 'preso') v.push({ p: saci.holder.position, raio: 1.1, chefe: true });
  return v;
}
const maisPerto = (max) =>
  alvos()
    .map((a) => ({ ...a, d: dist(a.p, P()) - a.raio }))
    .filter((a) => a.d < max)
    .sort((a, b) => a.d - b.d)[0];
const ocupado = () => ['pesado', 'esquiva', 'ferido', 'morto'].includes(S.golpe?.tipo);
function pesado() {
  if (!S.rodando || ocupado() || S.cd.pesado > 0) return;
  const a = maisPerto(3.5);
  if (a) olhar(hunter, a.p.x, a.p.z);
  hunter.legs = null;
  tocar(hunter, 'golpe_pesado');
  S.golpe = { tipo: 'pesado', bateu: false };
  S.cd.pesado = 3.5;
}
function esquivar() {
  if (!S.rodando || S.cd.esquiva > 0 || ['esquiva', 'morto'].includes(S.golpe?.tipo)) return;
  hunter.legs = null;
  tocar(hunter, 'esquiva');
  /* o pulo da esquiva é para trás: vira de costas para onde o dedo aponta */
  if (dir.x || dir.z) hunter.holder.rotation.y = Math.atan2(-dir.x, -dir.z);
  S.golpe = { tipo: 'esquiva' };
  S.cd.esquiva = 1.1;
}
function ferir(dano, forte) {
  const t = S.golpe?.tipo === 'esquiva' && hunter.t < 0.45;
  if (t || S.golpe?.tipo === 'morto' || !S.rodando) return;
  S.hp = Math.max(0, S.hp - dano);
  estado.flash = 0.7;
  estado.shake = Math.max(estado.shake, forte ? 0.22 : 0.08);
  spray(
    P()
      .clone()
      .add(V(0, 1, 0)),
    V(0, 1, 0),
    forte ? 20 : 6,
    1.2,
  );
  if (S.hp <= 0) {
    hunter.legs = null;
    tocar(hunter, 'morrer');
    S.golpe = { tipo: 'morto' };
  } else if (forte) {
    hunter.legs = null;
    tocar(hunter, 'apanhar');
    S.golpe = { tipo: 'ferido' };
  }
}
function acertar(a, dano) {
  if (a.chefe) {
    const b = S.boss;
    b.hp -= b.estado === 'tonto' ? dano * 2 : dano;
    post.uniforms.hitS.value = 0.9;
    spray(saci.holder.position.clone().add(V(0, 1.7, 0)), V(0, 1, 0), 18, 1.4);
    if (b.hp <= 0) {
      b.hp = 0;
      b.estado = 'caido';
      saci.play('apanhar');
      avisar('Ele caiu. Chegue perto e prenda na garrafa.', 8);
    }
    return;
  }
  const b = a.bicho;
  b.hp -= dano;
  b.flinch = 0.22;
  spray(a.p.clone().add(V(0, 0.5, 0)), V(0, 1, 0), 14, 1.2);
  if (b.hp <= 0) {
    b.morto = 0;
    splat(a.p, 0.3);
  }
}
function bater(raio, avanco, dano) {
  const f = frente(hunter),
    c = { x: P().x + f.x * avanco, z: P().z + f.z * avanco };
  for (const a of alvos()) if (dist(a.p, c) < raio + a.raio) acertar(a, dano);
  estado.hitstop = 0.05;
}
function passoCacador(dt) {
  const g = S.golpe,
    andando = !!(dir.x || dir.z);
  for (const k in S.cd) S.cd[k] -= dt;
  if (g) {
    if (g.tipo === 'talho' && !g.bateu && hunter.t >= 0.34) {
      g.bateu = true;
      bater(1.3, 0.9, 1);
    }
    if (g.tipo === 'pesado' && !g.bateu && hunter.t >= 0.76) {
      g.bateu = true;
      bater(1.5, 1.6, 4);
    }
    const fim = hunter.anims[hunter.name].len;
    if (g.tipo === 'morto') {
      if (hunter.t > 4) {
        S.fim = true;
        terminar(false);
      }
      return;
    }
    if (hunter.t >= fim) {
      hunter.legs = null;
      tocar(hunter, andando ? 'correr' : 'parado');
      S.golpe = null;
    }
  }
  const livre = !S.golpe || S.golpe.tipo === 'talho';
  if (livre && andando) {
    P().x += dir.x * VEL * dt * (S.golpe ? 0.7 : 1);
    P().z += dir.z * VEL * dt * (S.golpe ? 0.7 : 1);
    if (!S.golpe) {
      const alvo = Math.atan2(dir.x, dir.z),
        d = Math.atan2(Math.sin(alvo - hunter.holder.rotation.y), Math.cos(alvo - hunter.holder.rotation.y));
      hunter.holder.rotation.y += d * Math.min(1, dt * 14);
    }
  }
  const r = Math.hypot(P().x, P().z);
  if (r > RAIO) P().multiplyScalar(RAIO / r);
  if (!S.golpe) {
    const nome = andando ? 'correr' : 'parado';
    if (hunter.name !== nome) tocar(hunter, nome);
    const a = S.cd.auto <= 0 && maisPerto(1.5);
    if (a) {
      olhar(hunter, a.p.x, a.p.z);
      /* andando, o golpe usa o tronco do talho e as pernas da corrida */
      hunter.legs = andando ? 'correr' : null;
      tocar(hunter, 'talho');
      S.golpe = { tipo: 'talho', bateu: false };
      S.cd.auto = 1.15;
    }
  } else if (S.golpe.tipo === 'talho' && !andando) hunter.legs = null;
}

/* ---------- bichos ---------- */
function criarBicho() {
  const a = rnd(0, 6.28),
    m = makeBicho();
  m.root.position.set(P().x + Math.cos(a) * 7.5, 0, P().z + Math.sin(a) * 7.5);
  coisas.push(m.root);
  S.bichos.push({ m, hp: 2, t: rnd(0, 3), flinch: 0, mordida: 0, vel: rnd(2.2, 2.8) });
}
function passoBichos(dt) {
  S.proximoBicho -= dt;
  if (!S.boss && S.proximoBicho <= 0 && S.bichos.length < 6) {
    criarBicho();
    S.proximoBicho = Math.max(2.2, 5 - S.t / 40);
  }
  for (const b of S.bichos) {
    const { root, corpo, patas, queixo, cabeca } = b.m;
    b.t += dt;
    if (b.hp <= 0) {
      b.morto += dt;
      root.rotation.z = Math.min(1.5, b.morto * 8);
      root.position.y = b.morto > 2 ? -(b.morto - 2) * 0.4 : 0;
      continue;
    }
    b.flinch -= dt;
    b.mordida -= dt;
    const d = dist(root.position, P());
    root.rotation.y = Math.atan2(P().x - root.position.x, P().z - root.position.z);
    const corre = d > 0.85 && b.flinch <= 0;
    if (corre) {
      root.position.x += ((P().x - root.position.x) / d) * b.vel * dt;
      root.position.z += ((P().z - root.position.z) / d) * b.vel * dt;
    } else if (b.flinch > 0) {
      root.position.x -= ((P().x - root.position.x) / d) * 3 * dt;
      root.position.z -= ((P().z - root.position.z) / d) * 3 * dt;
    } else if (b.mordida <= 0) {
      b.mordida = 1.4;
      b.bote = 0.35;
    }
    if (b.bote > 0) {
      b.bote -= dt;
      if (b.bote <= 0 && dist(root.position, P()) < 1.2) ferir(6, false);
    }
    patas.forEach((p, i) => (p.rotation.x = corre ? Math.sin(b.t * 13 + (i === 1 || i === 2 ? Math.PI : 0)) * 0.8 : 0));
    corpo.position.y = 0.46 + (corre ? Math.abs(Math.sin(b.t * 13)) * 0.07 : 0);
    corpo.rotation.x = b.bote > 0 ? -0.35 : b.flinch > 0 ? -0.5 : 0.05;
    cabeca.rotation.x = b.bote > 0 ? -0.3 : Math.sin(b.t * 5) * 0.08;
    queixo.rotation.x = b.bote > 0 ? 0.8 : 0.2 + Math.sin(b.t * 7) * 0.12;
  }
  S.bichos = S.bichos.filter((b) => {
    const some = b.hp <= 0 && b.morto > 3;
    if (some) scene.remove(b.m.root);
    return !some;
  });
}

/* ---------- o chefe ---------- */
const horas = () => Math.min(5, S.t / HORA);
function chamarSaci(assobio) {
  if (!S.rodando || S.boss) return;
  const forca = 0.6 + (0.4 * horas()) / 5,
    furioso = S.sinais[2].achado,
    a = Math.atan2(-P().x, -P().z) + rnd(-0.6, 0.6);
  saci.holder.visible = true;
  saci.holder.position.set(P().x + Math.sin(a) * 7, 0, P().z + Math.cos(a) * 7);
  olhar(saci, P().x, P().z);
  const max = Math.round(38 * forca);
  S.boss = { forca, furioso, hp: max, max, estado: 'espera', t: 1.2, n: 0 };
  saci.play('parado');
  shock(saci.holder.position.clone());
  estado.shake = 0.3;
  for (const b of S.bichos) if (b.hp > 0) acertar({ p: b.m.root.position, bicho: b }, 9);
  avisar(assobio ? 'O assobio respondeu.' : '3h. Ele veio, no auge.');
}
function peneirar() {
  const b = S.boss;
  if (!b || b.estado !== 'gira' || dist(saci.holder.position, P()) > 4) return;
  b.estado = 'tonto';
  b.t = 3;
  saci.play('apanhar');
  puff(saci.holder.position.clone(), 24, 3);
  avisar('A peneira segurou o redemoinho. Bata agora!');
}
function prender() {
  const b = S.boss;
  if (b?.estado !== 'caido' || dist(saci.holder.position, P()) > 4) return;
  b.estado = 'preso';
  b.t = 1.4;
}
function agirChefe(b) {
  const d = dist(saci.holder.position, P());
  b.n++;
  b.feito = false;
  olhar(saci, P().x, P().z);
  if (b.n % 3 === 0) {
    b.estado = 'gira';
    saci.play('redemoinho');
  } else if (d > 3) {
    b.estado = 'pula';
    /* furioso, ele erra a mira do pulo */
    const erro = b.furioso ? 1.6 : 0.4;
    b.alvo = { x: P().x + rnd(-erro, erro), z: P().z + rnd(-erro, erro) };
    saci.play('pular');
  } else {
    b.estado = 'garra';
    if (b.furioso) saci.holder.rotation.y += rnd(-0.6, 0.6);
    saci.play('garrada');
  }
}
function passoChefe(dt) {
  const b = S.boss;
  if (!b) return;
  const sp = saci.holder.position,
    vel = b.furioso ? 1.25 : 1,
    d = dist(sp, P()),
    passa = () => {
      firmar(saci);
      saci.play('parado');
      saci.from = { ...saci.from, pos: [0, saci.from?.pos?.[1] || 0, 0] };
      b.estado = 'espera';
      b.t = (1.1 - 0.5 * b.forca) / vel;
    };
  b.t -= dt;
  /* acelera a animação dele quando está furioso */
  if (b.furioso && ['pula', 'garra'].includes(b.estado)) saci.t += dt * 0.2;
  if (b.estado === 'espera') {
    olhar(saci, P().x, P().z);
    if (b.t <= 0) agirChefe(b);
  } else if (b.estado === 'pula') {
    if (saci.t > JUMP.off && saci.t < JUMP.land) {
      const k = Math.min(1, dt / Math.max(dt, JUMP.land - saci.t));
      sp.x += (b.alvo.x - sp.x) * k;
      sp.z += (b.alvo.z - sp.z) * k;
    }
    if (!b.feito && saci.t >= JUMP.land) {
      b.feito = true;
      if (d < 2.6) ferir(Math.round(24 * b.forca), true);
    }
    if (saci.t >= JUMP.len - 0.05) passa();
  } else if (b.estado === 'garra') {
    if (!b.feito && saci.t >= 0.62) {
      b.feito = true;
      const f = frente(saci),
        cos = ((P().x - sp.x) * f.x + (P().z - sp.z) * f.z) / (d || 1);
      if (d < 3.4 && cos > 0.55) ferir(Math.round(21 * b.forca), true);
    }
    if (saci.t >= saci.anims.garrada.len) passa();
  } else if (b.estado === 'gira') {
    if (saci.t > 0.5 && saci.t < 2.15) {
      sp.x += ((P().x - sp.x) / (d || 1)) * 1.9 * vel * dt;
      sp.z += ((P().z - sp.z) / (d || 1)) * 1.9 * vel * dt;
      b.tique = (b.tique || 0) - dt;
      if (d < 2 && b.tique <= 0) {
        b.tique = 0.5;
        ferir(Math.round(10 * b.forca), false);
      }
    }
    if (saci.t >= saci.anims.redemoinho.len) passa();
  } else if (b.estado === 'tonto') {
    saci.t = Math.min(saci.t, 0.2);
    if (b.t <= 0) passa();
  } else if (b.estado === 'caido') {
    saci.t = Math.min(saci.t, 0.12);
  } else if (b.estado === 'preso') {
    const k = Math.max(0.02, b.t / 1.4);
    saci.holder.scale.multiplyScalar(k);
    sp.lerp(P(), dt * 2);
    saci.holder.rotation.y += dt * 14;
    puff(sp.clone(), 1, 1.4);
    if (b.t <= 0) {
      saci.holder.visible = false;
      S.fim = true;
      terminar(true);
    }
  }
}

/* ---------- passo ---------- */
function passoRastro(dt) {
  if (!S) return;
  for (const s of S.sinais) s.aro.scale.setScalar(1 + Math.sin(performance.now() / 260) * 0.1);
  if (!S.rodando) return;
  S.t += dt;
  S.avisoT -= dt;
  if (S.avisoT <= 0) aviso.textContent = '';
  passoCacador(dt);
  if (!S.rodando) return;
  passoBichos(dt);
  passoChefe(dt);
  if (!S.boss && horas() >= 5) chamarSaci(false);
  S.sinais.forEach((s, i) => {
    if (s.achado || !s.g.visible || dist(s.p, P()) > 1.1) return;
    s.achado = true;
    s.aro.visible = false;
    avisar(s.msg, 5);
    const prox = S.sinais[i + 1];
    if (prox) {
      prox.g.visible = true;
      for (const q of prox.rastro) q.visible = true;
    }
  });
  atualizarTela();
}
function atualizarTela() {
  const min = 22 * 60 + Math.floor((horas() * 60) / 10) * 10;
  relogio.textContent = `${Math.floor(min / 60) % 24}h${String(min % 60).padStart(2, '0')}`;
  sinaisTxt.textContent = `sinais ${S.sinais.filter((s) => s.achado).length}/3`;
  vida.style.width = `${S.hp}%`;
  const b = S.boss;
  barraChefe.hidden = !b;
  if (b) vidaChefe.style.width = `${(100 * b.hp) / b.max}%`;
  bAssobio.hidden = !!b;
  bPeneira.hidden = !(b && S.sinais[1].achado && b.estado === 'gira');
  bPrender.hidden = !(b?.estado === 'caido' && dist(saci.holder.position, P()) < 4);
  bPesado.disabled = S.cd.pesado > 0;
  bEsquiva.disabled = S.cd.esquiva > 0;
}

/* ---------- entrar, sair e dedo na tela ---------- */
function entrarRastro() {
  hud.hidden = false;
  document.body.classList.add('cacando');
  preparar();
  atualizarTela();
}
function sairRastro() {
  if (hud.hidden) return;
  hud.hidden = true;
  document.body.classList.remove('cacando');
  hunter.legs = null;
  limpar();
  S = null;
}
function aoSair(fn) {
  sair.onclick = fn;
}
let toque = null;
canvas.addEventListener('pointerdown', (e) => {
  if (!S?.rodando || toque) return;
  toque = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
  manche.hidden = false;
  manche.style.left = `${e.clientX}px`;
  manche.style.top = `${e.clientY}px`;
  pino.style.transform = '';
});
canvas.addEventListener('pointermove', (e) => {
  if (toque?.id !== e.pointerId) return;
  const x = e.clientX - toque.x,
    y = e.clientY - toque.y,
    d = Math.hypot(x, y),
    k = d > 46 ? 46 / d : 1;
  pino.style.transform = `translate(${x * k}px, ${y * k}px)`;
  dir.x = d > 10 ? x / d : 0;
  dir.z = d > 10 ? y / d : 0;
});
const soltar = (e) => {
  if (toque?.id !== e.pointerId) return;
  toque = null;
  dir.x = dir.z = 0;
  manche.hidden = true;
};
canvas.addEventListener('pointerup', soltar);
canvas.addEventListener('pointercancel', soltar);
/* teclado, para testar no computador */
const teclas = new Set();
addEventListener('keydown', (e) => {
  if (!S?.rodando) return;
  const k = e.key.toLowerCase();
  if (k === ' ') esquivar();
  if (k === 'j') pesado();
  teclas.add(k);
  moverPorTecla();
});
addEventListener('keyup', (e) => {
  if (teclas.delete(e.key.toLowerCase()) && S) moverPorTecla();
});
function moverPorTecla() {
  const x = (teclas.has('d') || teclas.has('arrowright') ? 1 : 0) - (teclas.has('a') || teclas.has('arrowleft') ? 1 : 0),
    z = (teclas.has('s') || teclas.has('arrowdown') ? 1 : 0) - (teclas.has('w') || teclas.has('arrowup') ? 1 : 0),
    d = Math.hypot(x, z) || 1;
  dir.x = x / d;
  dir.z = z / d;
}
hud.hidden = true;
/* usado pelos testes para jogar sozinho */
const verRastro = () => ({ S, dir, pos: P(), chefe: saci.holder.position, pesado, esquivar, chamarSaci, prender, peneirar });

export { aoSair, entrarRastro, passoRastro, sairRastro, verRastro };
