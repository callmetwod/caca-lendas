// Os bichos corrompidos na caçada: saem do mato, cercam, avisam e atacam, cada um do seu jeito.
import { V, rnd } from '../core/toolkit.js';
import { puff } from '../fx/particles.js';
import { BICHOS, sortearBicho } from '../rules/bichos.js';
import { RAIO } from '../world/arena.js';
import { P, S, dist, frente, olhar } from './partida.js';
import { ferir } from './cacador.js';
import { apagarOlhos, guardarFera, pegarFera } from './feras.js';

const descartar = (b) => guardarFera(b.a);
function criarBicho() {
  /* sai do mato na borda, nunca do nada no meio da clareira */
  const longe = Math.atan2(-P().x, -P().z),
    ang = longe + rnd(-1.6, 1.6),
    id = sortearBicho(S.camada - 1, Math.random),
    regra = BICHOS[id],
    a = pegarFera(id);
  a.holder.position.set(Math.sin(ang) * RAIO, 0, Math.cos(ang) * RAIO);
  S.bichos.push({
    a,
    regra,
    m: { root: a.holder },
    hp: regra.vida,
    flinch: 0,
    espera: rnd(0.2, 0.9),
    vel: regra.vel * rnd(0.92, 1.08),
    lado: rnd(-1, 1),
  });
}
function troca(b, nome) {
  if (b.a.name === nome) return;
  b.a.play(nome);
  b.a.semAvanco();
}
/* vivo e livre: chega perto, rodeia enquanto espera a vez e ataca quando dá */
function cacar(b, dt) {
  const { a, regra } = b,
    p = a.holder.position,
    d = dist(p, P());
  b.espera -= dt;
  if (d < regra.alcance && b.espera <= 0) {
    olhar(a, P().x, P().z);
    b.ataque = { feito: false };
    a.ritmo = 1;
    troca(b, regra.ataque);
    return;
  }
  const alvo = Math.atan2(P().x - p.x, P().z - p.z),
    longe = d > regra.alcance * 0.85,
    /* de perto não fica colado: anda de lado em volta do caçador */
    rumo = longe ? alvo : alvo + Math.sign(b.lado || 1) * 1.35,
    vel = longe ? b.vel : b.vel * 0.4;
  const giro = Math.atan2(Math.sin(rumo - a.holder.rotation.y), Math.cos(rumo - a.holder.rotation.y));
  a.holder.rotation.y += giro * Math.min(1, dt * 7);
  const f = frente(a);
  p.x += f.x * vel * dt;
  p.z += f.z * vel * dt;
  const nome = a.anims.correr ? (longe ? 'correr' : 'caminhar') : 'parado';
  troca(b, nome);
  const passo = a.anims[nome].vel;
  a.ritmo = passo ? Math.min(1.5, vel / passo) : 1;
}
function atacar(b) {
  const { a, regra } = b,
    [ini, fim] = regra.janela;
  if (!b.ataque.feito && a.t >= ini && a.t <= fim) {
    /* a boca vai na frente do corpo, que já avançou dentro da animação */
    const f = frente(a),
      z = (a.pose.pos?.[2] || 0) + regra.boca,
      c = { x: a.holder.position.x + f.x * z, z: a.holder.position.z + f.z * z };
    if (dist(c, P()) < regra.raio) {
      b.ataque.feito = true;
      ferir(regra.dano, regra.derruba);
    }
  }
  if (a.t >= a.anims[regra.ataque].len - 0.05) {
    b.ataque = null;
    b.espera = regra.descanso * rnd(0.8, 1.3);
    b.lado = rnd(-1, 1);
  }
}
/* um não entra no outro */
function separar(b) {
  const p = b.a.holder.position;
  for (const o of S.bichos) {
    if (o === b || o.hp <= 0) continue;
    const q = o.a.holder.position,
      d = dist(p, q);
    if (d > 0.01 && d < 1) {
      p.x += ((p.x - q.x) / d) * (1 - d) * 0.06;
      p.z += ((p.z - q.z) / d) * (1 - d) * 0.06;
    }
  }
  const r = Math.hypot(p.x, p.z);
  if (r > RAIO) p.multiplyScalar(RAIO / r);
}
function passoBichos(dt) {
  S.proximo -= dt;
  if (S.fila > 0 && S.proximo <= 0 && S.bichos.filter((b) => b.hp > 0).length < 5) {
    criarBicho();
    S.fila--;
    S.proximo = 1.4;
  }
  for (const b of S.bichos) {
    const { a } = b;
    if (b.hp <= 0) {
      if (a.name !== 'morrer') {
        a.ritmo = 1;
        troca(b, 'morrer');
      }
      b.morto += dt;
      if (b.morto > a.baque && b.morto - dt <= a.baque) puff(a.holder.localToWorld(V(0, 0, 0)), 8, 1.3);
      /* fica um pouco no chão e a terra engole */
      if (b.morto > a.anims.morrer.len + 0.6) a.holder.position.y = -(b.morto - a.anims.morrer.len - 0.6) * 0.5;
      if (a.t < a.anims.morrer.len) a.update(Math.min(dt, a.anims.morrer.len - a.t));
      apagarOlhos(a);
      continue;
    }
    if (b.flinch > 0) {
      b.flinch = 0;
      /* a queixada em plena carga não para por um golpe */
      if (!b.ataque || !b.regra.firme) {
        b.ataque = null;
        b.ferido = 0.5;
        a.ritmo = 1;
        a.play('apanhar');
        a.semAvanco();
      }
    }
    if (b.ferido > 0) b.ferido -= dt;
    else if (b.ataque) atacar(b);
    else cacar(b, dt);
    if (!b.ataque) separar(b);
    a.update(dt);
  }
  S.bichos = S.bichos.filter((b) => {
    const some = b.hp <= 0 && b.morto > b.a.anims.morrer.len + 2;
    if (some) descartar(b);
    return !some;
  });
}

export { descartar, passoBichos };
