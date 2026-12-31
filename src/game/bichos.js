// Os bichos corrompidos: saem do mato, cercam e mordem.
import { rnd } from '../core/toolkit.js';
import { scene } from '../core/scene.js';
import { makeBicho } from '../models/bicho.js';
import { RAIO } from '../world/arena.js';
import { P, S, dist } from './partida.js';
import { ferir } from './cacador.js';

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
  if (S.fila > 0 && S.proximo <= 0 && S.bichos.filter((b) => b.hp > 0).length < 5) {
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

export { descartar, passoBichos };
