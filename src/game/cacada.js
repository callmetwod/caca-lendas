// A Caçada: a noite em paradas (mapa de caminhos), o caçador, os bichos e o Saci.
import { V, rnd } from '../core/toolkit.js';
import { scene } from '../core/scene.js';
import { canvas } from '../core/renderer.js';
import { estado } from '../core/state.js';
import { post } from '../render/pixel.js';
import { hunter, saci } from './actors.js';
import { JUMP } from '../anim/saci.js';
import { makeBicho } from '../models/bicho.js';
import { puff, shock, splat, splats, drops, spray } from '../fx/particles.js';
import { MELHORIAS, PISTAS, cadernoVazio, forcaDoChefe, gerarNoite, horaTexto, lerCaderno, proximaPista } from '../rules/noite.js';
import { RAIO, limparArena, mascate, montarArena, objetoPista, pegadas } from '../world/arena.js';
import * as tela from './hud.js';

const VEL = 3.05; // a mesma velocidade dos pés na corrida, para não deslizar
const SAVE = 'cl-caderno';

const bPrender = tela.botao('Prender na garrafa', 'h-prender', () => prender());
const bPeneira = tela.botao('Peneira', '', () => peneirar());
const bEsquiva = tela.botao('Esquiva', '', () => esquivar());
const bPesado = tela.botao('Golpe pesado', '', () => pesado());

let S = null;
const dir = { x: 0, z: 0 };

let caderno = cadernoVazio();
try {
  caderno = lerCaderno(localStorage.getItem(SAVE));
} catch {}
function salvar() {
  try {
    localStorage.setItem(SAVE, JSON.stringify(caderno));
  } catch {}
}
const sabe = (id) => caderno.pistas.includes(id);

function avisar(msg, seg = 3.5) {
  tela.aviso.textContent = msg;
  S.avisoT = seg;
}
function parar() {
  dir.x = dir.z = 0;
  toque = null;
  tela.manche.hidden = true;
}
function prenderNaArena(p) {
  const r = Math.hypot(p.x, p.z);
  if (r > RAIO) p.multiplyScalar(RAIO / r);
}

/* ---------- a noite ---------- */
function novaNoite() {
  S = {
    rodando: false,
    camadas: gerarNoite(),
    camada: 0,
    anterior: 0,
    horas: 0,
    hp: 100,
    moedas: 3,
    melhorias: [],
    bichos: [],
    cd: { auto: 0, pesado: 0, esquiva: 0 },
    golpe: null,
    boss: null,
    avisoT: 0,
  };
  entrarArea('inicio');
  tela.janela(
    'Caçada ao Saci',
    'Arraste o dedo para andar; o facão ataca sozinho. Escolha os caminhos antes das 3h. O que você aprende fica no caderno, mesmo se morrer.',
    [
      ['Caderno', () => abrirCaderno(novaTelaInicial)],
      ['Começar', abrirMapa],
    ],
  );
}
function novaTelaInicial() {
  novaNoite();
}
function abrirCaderno(voltar) {
  tela.mostrarCaderno(caderno, voltar, () => {
    caderno = cadernoVazio();
    salvar();
    abrirCaderno(voltar);
  });
}
function abrirMapa() {
  S.rodando = false;
  parar();
  tela.mapa({
    camadas: S.camadas,
    camada: S.camada,
    anterior: S.anterior,
    horas: S.horas,
    escolher: (i) =>
      tela.escurecer(() => {
        const no = S.camadas[S.camada][i];
        no.passou = true;
        S.anterior = i;
        S.camada++;
        entrarArea(no.tipo);
      }),
    assobiar: () => tela.escurecer(() => entrarArea('chefe', true)),
    caderno: () => abrirCaderno(abrirMapa),
  });
}

/* limpa o que sobrou da parada anterior e põe o caçador na entrada */
function limparArea() {
  for (const b of S?.bichos || []) descartar(b);
  if (S) S.bichos = [];
  drops.length = 0;
  while (splats.length) scene.remove(splats.shift());
  limparArena();
}
function entrarArea(tipo, assobio) {
  limparArea();
  tela.fecharJanela();
  parar();
  montarArena(tipo);
  Object.assign(S, { tipo, rodando: tipo !== 'inicio', golpe: null, boss: null, fila: 0, proximo: 0, feito: 0, alvo: null, loja: null });
  S.cd = { auto: 0, pesado: 0, esquiva: 0 };
  hunter.holder.position.set(0, 0, tipo === 'inicio' ? 0 : 3.5);
  hunter.holder.rotation.y = Math.PI;
  hunter.legs = null;
  hunter.play('parado');
  saci.holder.visible = false;
  saci.holder.position.set(0, -30, 0);
  saci.play('parado');
  tela.aviso.textContent = '';
  if (tipo === 'mata') {
    S.fila = 4 + S.camada;
    S.proximo = 0.8;
    avisar('Mata fechada. Limpe o lugar.');
  } else if (tipo === 'pista') {
    S.fila = 1 + Math.floor(S.camada / 2);
    S.proximo = 2.5;
    const pista = proximaPista(caderno);
    if (pista) {
      const p = { x: rnd(-4.5, 4.5), z: rnd(-4, -2.5) };
      S.alvo = { pista, p, ...objetoPista(pista.id, p.x, p.z) };
      pegadas({ x: 0, z: 3 }, p);
      avisar('Siga as pegadas de um pé só.');
    } else {
      S.fila += 2;
      avisar('Você já sabe tudo sobre ele. Só restou bicho aqui.');
    }
  } else if (tipo === 'mascate') {
    mascate(0, -0.5);
    S.loja = { p: { x: 0, z: 0.4 }, aberta: false, vendidos: [] };
    avisar('Um mascate acampado. Chegue perto.');
  } else if (tipo === 'chefe') {
    S.proximo = 1;
    S.assobio = assobio;
    pegadas({ x: 0, z: 3 }, { x: 0, z: -4 });
  }
  atualizarTela();
}

/* parada resolvida: espera um instante e mostra o que veio */
function concluir() {
  S.rodando = false;
  S.horas = Math.min(5, S.horas + 1);
  S.hp = Math.min(100, S.hp + 12); // fôlego entre uma parada e outra
  parar();
  hunter.legs = null;
  tocar(hunter, 'parado');
  abrirMapa();
}
function premio() {
  S.rodando = false;
  parar();
  const falta = MELHORIAS.filter((m) => !tem(m.id)).sort(() => Math.random() - 0.5);
  const opcoes = falta.slice(0, 2).map((m) => [
    `${m.nome}: ${m.desc}`,
    () => {
      S.melhorias.push(m.id);
      concluir();
    },
  ]);
  opcoes.push([
    'Arnica: recupera 35 de vida',
    () => {
      S.hp = Math.min(100, S.hp + 35);
      concluir();
    },
  ]);
  tela.janela('A mata calou', 'Escolha uma coisa para levar.', opcoes, { travar: 600 });
}
function aprender() {
  const { pista, aro, g } = S.alvo;
  S.alvo = null;
  aro.visible = false;
  g.visible = false;
  caderno.pistas.push(pista.id);
  salvar();
  S.rodando = false;
  parar();
  tela.janela(pista.nome, `${pista.texto} Anotado no caderno.`, [['Seguir', concluir]], { travar: 600 });
}
function loja() {
  S.rodando = false;
  parar();
  const itens = [
    { id: 'remedio', nome: 'Remédio', desc: 'recupera 40 de vida', preco: 3 },
    ...MELHORIAS.filter((m) => !tem(m.id) || S.loja.vendidos.includes(m.id)),
  ];
  const botoes = itens.map((m) => {
    const vendido = S.loja.vendidos.includes(m.id);
    return [
      vendido ? `${m.nome}: vendido` : `${m.nome} (${m.preco}): ${m.desc}`,
      () => {
        S.moedas -= m.preco;
        S.loja.vendidos.push(m.id);
        if (m.id === 'remedio') S.hp = Math.min(100, S.hp + 40);
        else S.melhorias.push(m.id);
        atualizarTela();
        loja();
      },
      '',
      vendido || S.moedas < m.preco || (m.id === 'remedio' && S.hp >= 100),
    ];
  });
  botoes.push(['Seguir viagem', concluir]);
  tela.janela('Mascate', `Você tem ${S.moedas} patacas.`, botoes);
}
function terminar(venceu) {
  S.fim = true;
  S.rodando = false;
  parar();
  if (venceu) {
    caderno.capturas++;
    salvar();
  }
  tela.janela(
    venceu ? 'Saci na garrafa' : 'A mata ficou com você',
    `${horaTexto(S.horas)}. Pistas no caderno: ${caderno.pistas.length} de ${PISTAS.length}. ${venceu ? '' : 'O que você aprendeu continua anotado.'}`,
    [
      ['Caderno', () => abrirCaderno(novaNoite)],
      ['Caçar de novo', novaNoite],
    ],
    { travar: 1000 },
  );
}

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
const tem = (id) => S.melhorias.includes(id);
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
  S.cd.esquiva = tem('folego') ? 0.6 : 1.1;
}
function ferir(dano, forte) {
  const t = S.golpe?.tipo === 'esquiva' && hunter.t < 0.45;
  if (t || S.golpe?.tipo === 'morto' || !S.rodando) return;
  S.hp = Math.max(0, S.hp - Math.round(dano * (tem('couro') ? 0.8 : 1)));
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
  if (a.chefe) return acertarChefe(dano);
  const b = a.bicho;
  b.hp -= dano;
  b.flinch = 0.22;
  spray(a.p.clone().add(V(0, 0.5, 0)), V(0, 1, 0), 14, 1.2);
  if (b.hp <= 0) {
    b.morto = 0;
    S.moedas++;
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
      bater(1.3, 0.9, tem('fio') ? 1.5 : 1);
    }
    if (g.tipo === 'pesado' && !g.bateu && hunter.t >= 0.76) {
      g.bateu = true;
      bater(1.5, 1.6, tem('braco') ? 6 : 4);
    }
    const fim = hunter.anims[hunter.name].len;
    if (g.tipo === 'morto') {
      if (hunter.t > 3 && !S.fim) terminar(false);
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
  prenderNaArena(P());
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
function descartar(b) {
  scene.remove(b.m.root);
  b.m.root.traverse((o) => o.geometry?.dispose());
}
function criarBicho() {
  /* sai do mato na borda, nunca do nada no meio da clareira */
  const longe = Math.atan2(-P().x, -P().z),
    a = longe + rnd(-1.6, 1.6),
    m = makeBicho();
  m.root.position.set(Math.sin(a) * RAIO, 0, Math.cos(a) * RAIO);
  S.bichos.push({ m, hp: 2, t: rnd(0, 3), flinch: 0, mordida: 0, vel: rnd(2.2, 2.8) });
}
function passoBichos(dt) {
  S.proximo -= dt;
  if (S.tipo !== 'chefe' && S.fila > 0 && S.proximo <= 0 && S.bichos.filter((b) => b.hp > 0).length < 5) {
    criarBicho();
    S.fila--;
    S.proximo = 1.4;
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
    if (some) descartar(b);
    return !some;
  });
}

/* ---------- o chefe ---------- */
function chegarSaci() {
  const forca = forcaDoChefe(S.assobio ? S.horas : 5);
  if (!S.assobio) S.horas = 5;
  saci.holder.visible = true;
  saci.holder.position.set(rnd(-2, 2), 0, -4);
  olhar(saci, P().x, P().z);
  const max = Math.round(40 * forca);
  S.boss = { forca, hp: max, max, estado: 'espera', t: 1.4, n: 0, aberto: 0 };
  saci.play('parado');
  shock(saci.holder.position.clone());
  estado.shake = 0.3;
  avisar(S.assobio ? 'O assobio respondeu.' : '3h. Ele veio, no auge.');
}
function acertarChefe(dano) {
  const b = S.boss;
  b.hp -= b.estado === 'tonto' || b.aberto > 0 ? dano * 2 : dano;
  post.uniforms.hitS.value = 0.9;
  spray(saci.holder.position.clone().add(V(0, 1.7, 0)), V(0, 1, 0), 18, 1.4);
  if (b.hp <= 0) {
    b.hp = 0;
    b.estado = 'caido';
    saci.play('apanhar');
    avisar('Ele caiu. Chegue perto e prenda na garrafa.', 8);
  }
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
    b.alvo = { x: P().x + rnd(-0.4, 0.4), z: P().z + rnd(-0.4, 0.4) };
    saci.play('pular');
    /* quem achou o cachimbo vê onde ele vai cair */
    if (sabe('cachimbo')) shock(V(b.alvo.x, 0, b.alvo.z));
  } else {
    b.estado = 'garra';
    saci.play('garrada');
  }
}
function passoChefe(dt) {
  const b = S.boss;
  if (!b) return;
  const sp = saci.holder.position,
    d = dist(sp, P()),
    passa = () => {
      firmar(saci);
      saci.play('parado');
      saci.from = { ...saci.from, pos: [0, saci.from?.pos?.[1] || 0, 0] };
      b.estado = 'espera';
      b.t = 1.1 - 0.5 * b.forca;
      prenderNaArena(sp);
    };
  b.t -= dt;
  b.aberto -= dt;
  if (b.estado === 'espera') {
    olhar(saci, P().x, P().z);
    if (b.t <= 0) agirChefe(b);
  } else if (b.estado === 'pula') {
    if (saci.t > JUMP.off && saci.t < JUMP.land) {
      const k = Math.min(1, dt / Math.max(dt, JUMP.land - saci.t));
      sp.x += (b.alvo.x - sp.x) * k;
      sp.z += (b.alvo.z - sp.z) * k;
    }
    if (sabe('cachimbo') && saci.t < JUMP.land) {
      b.marca = (b.marca || 0) - dt;
      if (b.marca <= 0) {
        b.marca = 0.35;
        shock(V(b.alvo.x, 0, b.alvo.z));
      }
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
      /* quem achou o leite sabe bater na hora certa */
      if (sabe('leite')) b.aberto = 1.6;
    }
    if (saci.t >= saci.anims.garrada.len) passa();
  } else if (b.estado === 'gira') {
    if (saci.t > 0.5 && saci.t < 2.15) {
      sp.x += ((P().x - sp.x) / (d || 1)) * 1.9 * dt;
      sp.z += ((P().z - sp.z) / (d || 1)) * 1.9 * dt;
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
    saci.holder.scale.multiplyScalar(Math.max(0.02, b.t / 1.4));
    sp.lerp(P(), dt * 2);
    saci.holder.rotation.y += dt * 14;
    puff(sp.clone(), 1, 1.4);
    if (b.t <= 0 && !S.fim) {
      saci.holder.visible = false;
      terminar(true);
    }
  }
}

/* ---------- passo ---------- */
function passoCacada(dt) {
  if (!S) return;
  if (S.alvo) S.alvo.aro.scale.setScalar(1 + Math.sin(performance.now() / 260) * 0.1);
  if (!S.rodando) return;
  S.avisoT -= dt;
  if (S.avisoT <= 0) tela.aviso.textContent = '';
  passoCacador(dt);
  if (!S.rodando) return;
  passoBichos(dt);
  if (S.tipo === 'chefe') {
    if (!S.boss && (S.proximo -= dt) <= 0) chegarSaci();
    passoChefe(dt);
  } else if (S.golpe?.tipo !== 'morto') passoParada(dt);
  atualizarTela();
}
function passoParada(dt) {
  if (S.tipo === 'mascate') {
    const d = dist(S.loja.p, P());
    if (d < 1.4 && !S.loja.aberta) {
      S.loja.aberta = true;
      loja();
    }
    return;
  }
  if (S.alvo && dist(S.alvo.p, P()) < 1.1) return aprender();
  const limpo = S.fila <= 0 && !S.bichos.some((b) => b.hp > 0);
  S.feito = limpo && !S.alvo ? S.feito + dt : 0;
  if (S.feito > 0.9) {
    if (S.tipo === 'mata') premio();
    else concluir();
  }
}
function atualizarTela() {
  tela.relogio.textContent = horaTexto(S.horas);
  tela.moedas.textContent = `${S.moedas} patacas`;
  tela.vida.style.width = `${S.hp}%`;
  const b = S.boss;
  tela.barraChefe.hidden = !b;
  if (b) tela.vidaChefe.style.width = `${(100 * b.hp) / b.max}%`;
  bPeneira.hidden = !(b && sabe('crina') && b.estado === 'gira');
  bPrender.hidden = !(b?.estado === 'caido' && dist(saci.holder.position, P()) < 4);
  bPesado.disabled = S.cd.pesado > 0;
  bEsquiva.disabled = S.cd.esquiva > 0;
}

/* ---------- entrar, sair e dedo na tela ---------- */
function entrarCacada() {
  tela.hud.hidden = false;
  document.body.classList.add('cacando');
  novaNoite();
}
function sairCacada() {
  if (tela.hud.hidden) return;
  tela.hud.hidden = true;
  document.body.classList.remove('cacando');
  hunter.legs = null;
  limparArea();
  parar();
  S = null;
}
function aoSair(fn) {
  tela.sair.onclick = fn;
}
let toque = null;
canvas.addEventListener('pointerdown', (e) => {
  if (!S?.rodando || toque) return;
  toque = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
  tela.manche.hidden = false;
  tela.manche.style.left = `${e.clientX}px`;
  tela.manche.style.top = `${e.clientY}px`;
  tela.pino.style.transform = '';
});
canvas.addEventListener('pointermove', (e) => {
  if (toque?.id !== e.pointerId) return;
  const x = e.clientX - toque.x,
    y = e.clientY - toque.y,
    d = Math.hypot(x, y),
    k = d > 46 ? 46 / d : 1;
  tela.pino.style.transform = `translate(${x * k}px, ${y * k}px)`;
  dir.x = d > 10 ? x / d : 0;
  dir.z = d > 10 ? y / d : 0;
});
const soltar = (e) => {
  if (toque?.id !== e.pointerId) return;
  toque = null;
  dir.x = dir.z = 0;
  tela.manche.hidden = true;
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
/* usado pelos testes para jogar sozinho */
const verCacada = () => ({
  S,
  dir,
  caderno,
  pos: P(),
  chefe: saci.holder.position,
  pesado,
  esquivar,
  prender,
  peneirar,
});

export { aoSair, entrarCacada, passoCacada, sairCacada, verCacada };
