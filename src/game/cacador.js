// O caçador na partida: andar, cortar sozinho, atirar, esquivar e apanhar.
import { V } from '../core/toolkit.js';
import { estado } from '../core/state.js';
import { spray, splat } from '../fx/particles.js';
import { BACAMARTE, FACAO, danoDoTiro } from '../rules/armas.js';
import { hunter } from './actors.js';
import { P, S, alvos, dist, frente, maisPerto, olhar, prenderNaArena, tem, tocar } from './partida.js';
import { acertarChefe, atordoar } from './chefe.js';
import { terminar } from './cacada.js';
import { dir } from './toque.js';
import { vibrar } from '../ui/ajustes.js';

const VEL = 3.3;

const ocupado = () => ['pesado', 'tiro', 'esquiva', 'ferido', 'morto'].includes(S.golpe?.tipo);
/* toque um pouco adiantado não se perde: espera até 0,3 s pela vez */
function guardar(fn, arg) {
  S.pedido = { fn, arg, t: 0.3 };
}
function cumprir(dt) {
  const p = S.pedido;
  if (!p) return;
  S.pedido = null;
  p.fn(p.arg);
  /* ainda não deu: fica na fila com o tempo que restava */
  if (S.pedido) S.pedido.t = p.t - dt;
  if (S.pedido?.t <= 0) S.pedido = null;
}
function pesado() {
  if (!S.rodando || S.golpe?.tipo === 'morto') return;
  if (ocupado() || S.cd.pesado > 0) return guardar(pesado);
  const a = maisPerto(3.5);
  if (a) olhar(hunter, a.p.x, a.p.z);
  hunter.legs = null;
  tocar(hunter, 'golpe_pesado');
  S.golpe = { tipo: 'pesado', bateu: false };
  S.cd.pesado = FACAO.recargaPesado;
}
/* o bacamarte: poucas balas, acerta de longe e para o Saci no lugar */
function tiro() {
  if (!S.rodando || S.golpe?.tipo === 'morto' || S.balas <= 0) return;
  if (ocupado() || S.cd.tiro > 0) return guardar(tiro);
  const a = maisPerto(BACAMARTE.alcance);
  if (a) olhar(hunter, a.p.x, a.p.z);
  hunter.legs = null;
  tocar(hunter, 'tiro');
  S.golpe = { tipo: 'tiro', bateu: false };
  S.cd.tiro = BACAMARTE.recarga;
  S.balas--;
}
function esquivar(para) {
  if (!S.rodando || S.golpe?.tipo === 'morto') return;
  if (S.cd.esquiva > 0 || S.golpe?.tipo === 'esquiva') return guardar(esquivar, para);
  hunter.legs = null;
  /* andando, rola para onde o dedo aponta; parado, salta para trás sem dar as costas */
  const r = para || dir,
    andando = r.x || r.z;
  tocar(hunter, andando ? 'rolar' : 'esquiva');
  if (andando) hunter.holder.rotation.y = Math.atan2(r.x, r.z);
  S.golpe = { tipo: 'esquiva' };
  S.cd.esquiva = tem('folego') ? 0.6 : 1.1;
}
function ferir(dano, forte) {
  const t = S.golpe?.tipo === 'esquiva' && hunter.t < 0.45;
  if (t || S.golpe?.tipo === 'morto' || !S.rodando) return;
  S.hp = Math.max(0, S.hp - Math.round(dano * (tem('couro') ? 0.8 : 1)));
  estado.flash = 0.7;
  vibrar(forte ? 60 : 25);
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
function disparar() {
  const f = frente(hunter);
  for (const a of alvos()) {
    const dx = a.p.x - P().x,
      dz = a.p.z - P().z,
      d = Math.hypot(dx, dz) || 1,
      dano = danoDoTiro(d - a.raio, (dx * f.x + dz * f.z) / d);
    if (!dano) continue;
    acertar(a, dano);
    if (a.chefe) atordoar();
  }
  estado.hitstop = 0.04;
}
function passoCacador(dt) {
  const g = S.golpe,
    andando = !!(dir.x || dir.z);
  for (const k in S.cd) S.cd[k] -= dt;
  cumprir(dt);
  /* o passo acompanha a velocidade, para o pé não deslizar */
  hunter.ritmo = hunter.name === 'correr' ? VEL / hunter.anims.correr.vel : 1;
  if (g) {
    const an = hunter.anims[hunter.name];
    if (g.tipo !== 'morto' && g.bateu === false && hunter.t >= an.hit) {
      g.bateu = true;
      if (g.tipo === 'tiro') disparar();
      else if (g.tipo === 'talho') bater(1.3, 0.9, tem('fio') ? 1.5 : 1);
      else bater(1.5, 1.6, tem('braco') ? 6 : 4);
    }
    const fim = an.solta || an.len;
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
    const a = S.cd.auto <= 0 && maisPerto(FACAO.alcance);
    if (a) {
      olhar(hunter, a.p.x, a.p.z);
      /* andando, o golpe usa o tronco do talho e as pernas da corrida */
      hunter.legs = andando ? 'correr' : null;
      tocar(hunter, 'talho');
      S.golpe = { tipo: 'talho', bateu: false };
      S.cd.auto = FACAO.recarga;
    }
  } else if (S.golpe.tipo === 'talho' && !andando) hunter.legs = null;
}

export { esquivar, ferir, passoCacador, pesado, tiro };
