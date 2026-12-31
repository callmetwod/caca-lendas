// Roteiro do confronto automático.
import { clearBlood } from '../ui/ui.js';
import { hunter, saci } from './actors.js';
import { JUMP } from '../anim/saci.js';
import { V } from '../core/toolkit.js';
import { spray } from '../fx/particles.js';
import { estado } from '../core/state.js';
import { post } from '../render/pixel.js';

/* ---------- roteiro do confronto ---------- */

const Z = (a) => a.holder.position;
const steps = [
  [
    1.6,
    () => {
      clearBlood();
      Z(hunter).z = -1.7;
      Z(saci).z = 2.1;
      hunter.play('parado');
      saci.play('parado');
    },
  ],
  [
    JUMP.len,
    () => saci.play('pular'),
    (dt) => {
      if (saci.t > JUMP.off && saci.t < JUMP.land) Z(saci).z -= dt * 1.6;
    },
  ],
  [
    1.25,
    () => saci.play('garrada'),
    null,
    {
      at: 0.63,
      fn: () => {
        hunter.play('apanhar');
        impact(hunter, V(0, 1, -1.4), 26);
      },
    },
  ],
  [
    0.8,
    () => {
      hunter.play('esquiva');
      saci.play('parado');
    },
  ],
  [
    0.55,
    () => {
      Z(hunter).z += hunter.pose.pos?.[2] || 0;
      hunter.play('correr');
    },
    (dt) => {
      Z(hunter).z += dt * (Z(saci).z - 2 - Z(hunter).z) * 5;
    },
  ],
  [
    0.95,
    () => hunter.play('talho'),
    null,
    {
      at: 0.34,
      fn: () => {
        saci.play('apanhar');
        impact(saci, V(1.4, 0.6, 1.4), 40);
      },
    },
  ],
  [
    0.55,
    () => {
      saci.play('parado');
    },
  ],
  [
    1.5,
    () => hunter.play('golpe_pesado'),
    null,
    {
      at: 0.76,
      fn: () => {
        saci.play('morrer');
        impact(saci, V(0, 1, 1.6), 90);
      },
    },
  ],
  [3.2, () => hunter.play('parado')],
];
function impact(target, dir, n) {
  const at = target.holder.position.clone().add(V(0, 1.15 * target.size, 0));
  spray(at, dir, n, 1.5);
  estado.hitstop = 0.09;
  estado.shake = 0.16;
  if (target === hunter) estado.flash = 1;
  else post.uniforms.hitS.value = 0.9;
  if (n > 50) estado.hitstop = 0.14;
}
function runScript(dt) {
  const [len, start, tick, ev] = steps[estado.script];
  if (estado.scriptT === 0) start();
  const before = estado.scriptT;
  estado.scriptT += dt;
  tick?.(dt);
  if (ev && before < ev.at && estado.scriptT >= ev.at) ev.fn();
  if (estado.scriptT >= len) {
    estado.script = (estado.script + 1) % steps.length;
    estado.scriptT = 0;
  }
}

export { Z, runScript };
