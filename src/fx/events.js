// O que cada animação dispara em cada instante (impacto, poeira, tremor).
import { V } from '../core/toolkit.js';
import { hunter } from '../game/actors.js';
import { ghost, puff, shock, spray } from './particles.js';
import { disparo } from './tiro.js';
import { estado } from '../core/state.js';
import { JUMP } from '../anim/saci.js';

function events(a, before) {
  const n = a.name,
    t = a.t,
    x = (v) => before < v && t >= v;
  const feet = () => a.holder.localToWorld(V(0, 0, a.pose.pos?.[2] || 0));
  if (a === hunter) {
    if (n === 'correr' && (x(0.01) || x(0.31))) {
      puff(feet(), 4, 0.8);
      estado.shake = Math.max(estado.shake, 0.03);
    }
    if (n === 'talho' && x(0.34)) puff(feet(), 6, 1.2);
    if (n === 'golpe_pesado' && x(0.76)) {
      shock(a.holder.localToWorld(V(0, 0, 1.35)));
      estado.shake = Math.max(estado.shake, 0.22);
    }
    if (n === 'tiro' && x(0.3)) disparo(a, false);
    if (n === 'carga' && x(0.58)) disparo(a, true);
    if (n === 'combo') {
      if (x(0.34) || x(0.74)) puff(feet(), 6, 1.2);
      if (x(1.46)) {
        shock(a.holder.localToWorld(V(0, 0, 2.1)));
        estado.shake = Math.max(estado.shake, 0.22);
      }
    }
    if (n === 'esquiva') {
      if (x(0.1) || x(0.36)) puff(feet(), 9, 1.4);
      for (let q = 0.09; q < 0.34; q += 0.045) if (x(q)) ghost(a);
    }
    if (n === 'morrer') {
      if (x(1.45)) puff(feet(), 7, 0.9);
      if (x(3.28)) {
        puff(a.holder.localToWorld(V(0, 0, 0.6)), 14, 1.5);
        estado.shake = Math.max(estado.shake, 0.12);
      }
    }
  } else if (a.bicho) {
    if (n === 'bote' && (x(0.52) || x(0.94))) puff(feet(), 9, 1.4);
    if (n === 'investida') {
      if (x(0.45) || x(0.78)) puff(a.holder.localToWorld(V(-0.1, 0, 0.2)), 5, 0.9);
      for (let q = 1.0; q < 1.45; q += 0.13) if (x(q)) puff(feet(), 6, 1.2);
      if (x(1.6)) estado.shake = Math.max(estado.shake, 0.14);
    }
    if (n === 'mergulho' && x(0.95)) puff(feet(), 12, 1.8);
    if (n === 'morrer') {
      const bate = a.j.wingL ? 0.82 : 1.3;
      if (x(bate)) {
        puff(feet(), 12, 1.6);
        estado.shake = Math.max(estado.shake, 0.08);
      }
    }
    if (n === 'apanhar' && x(0.05)) spray(a.j.hips.getWorldPosition(V()), V(0, 1.2, -1), 16, 0.7);
    if (n === 'morrer' && x(0.08)) spray(a.j.hips.getWorldPosition(V()), V(0, 1.6, -0.6), 40, 0.9);
  } else {
    if (n === 'pular') {
      if (x(JUMP.off)) {
        puff(feet(), 20, 2.2);
        estado.shake = Math.max(estado.shake, 0.1);
      }
      /* a queda do chefe: onda de choque, poeira e um quadro congelado */
      if (x(JUMP.land)) {
        shock(a.holder.position.clone());
        puff(feet(), 26, 3);
        estado.shake = Math.max(estado.shake, 0.34);
        estado.hitstop = 0.08;
      }
    }
    if (n === 'garrada' && x(0.62)) puff(feet(), 8, 1.4);
    if (n === 'redemoinho') {
      if (x(0.5)) puff(feet(), 16, 2);
      if (x(2.2)) {
        shock(a.holder.position.clone());
        estado.shake = Math.max(estado.shake, 0.2);
      }
    }
  }
}

export { events };
