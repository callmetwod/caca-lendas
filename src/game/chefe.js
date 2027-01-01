// O Saci: como chega, ataca, cai e vai para a garrafa.
import { V, rnd } from '../core/toolkit.js';
import { estado } from '../core/state.js';
import { post } from '../render/pixel.js';
import { JUMP } from '../anim/saci.js';
import { puff, shock, spray } from '../fx/particles.js';
import { forcaDoChefe } from '../rules/noite.js';
import { saci } from './actors.js';
import { P, S, avisar, dist, firmar, frente, olhar, prenderNaArena, sabe } from './partida.js';
import { ferir } from './cacador.js';
import { terminar } from './cacada.js';

/* ---------- o chefe ---------- */
function chegarSaci() {
  const forca = forcaDoChefe(S.assobio ? S.horas : 5);
  if (!S.assobio) S.horas = 5;
  saci.holder.visible = true;
  saci.holder.position.set(rnd(-2, 2), 0, -4);
  olhar(saci, P().x, P().z);
  const max = Math.round(34 * forca);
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
/* o tiro segura o Saci no chão; no ar ou no redemoinho, não */
function atordoar() {
  const b = S.boss;
  if (!b || !['espera', 'garra', 'tonto'].includes(b.estado)) return;
  firmar(saci);
  b.estado = 'tonto';
  b.t = 1.6;
  saci.play('apanhar');
  saci.semAvanco();
  avisar('O tiro segurou o Saci. Avance!', 1.6);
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
      saci.semAvanco();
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
    if (!b.feito && saci.t >= saci.anims.garrada.hit) {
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

export { acertarChefe, atordoar, chegarSaci, passoChefe, peneirar, prender };
