// O disparo do bacamarte: clarão na boca, riscos do chumbo, fumaça e tranco.
import * as THREE from 'three';
import { scene } from '../core/scene.js';
import { V, ball, rnd } from '../core/toolkit.js';
import { estado } from '../core/state.js';
import { puff } from './particles.js';

const basico = (color) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false });
const clarao = new THREE.Mesh(ball(0.22), basico(0xffc060));
const luz = new THREE.PointLight(0xffa040, 0, 6, 2);
const riscos = Array.from({ length: 12 }, () => new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.7), basico(0xffe0a0)));
for (const o of [clarao, ...riscos]) o.visible = false;
scene.add(clarao, luz, ...riscos);
let t = 9;

function disparo(a, cheio) {
  a.holder.updateMatrixWorld(true);
  const boca = a.j.gun.localToWorld(V(0, 0.02, 0.6)),
    rumo = a.holder.rotation.y;
  clarao.position.copy(boca);
  luz.position.copy(boca);
  riscos.forEach((r, i) => {
    r.visible = cheio || i < 7;
    const ang = rumo + rnd(-1, 1) * (cheio ? 0.65 : 0.45);
    r.userData.v = V(Math.sin(ang), rnd(-0.08, 0.05), Math.cos(ang)).multiplyScalar(rnd(14, 20));
    r.position.copy(boca).addScaledVector(r.userData.v, 0.025);
    r.lookAt(r.position.clone().add(r.userData.v));
  });
  t = 0;
  clarao.userData.tam = cheio ? 1.7 : 1;
  puff(boca.clone(), cheio ? 16 : 9, 1.1);
  estado.shake = Math.max(estado.shake, cheio ? 0.26 : 0.13);
}
function updateTiro(dt) {
  t += dt;
  clarao.visible = t < 0.09;
  clarao.scale.setScalar(clarao.userData.tam * (1 - t * 6));
  luz.intensity = t < 0.14 ? 30 * (1 - t / 0.14) : 0;
  for (const r of riscos) {
    if (!r.visible) continue;
    r.position.addScaledVector(r.userData.v, dt);
    r.material.opacity = 1 - t / 0.22;
    if (t > 0.22) r.visible = false;
  }
}

export { disparo, updateTiro };
