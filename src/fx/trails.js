// Riscos dos golpes.
import * as THREE from 'three';
import { scene } from '../core/scene.js';
import { scenery } from '../world/scenery.js';
import { hunter, saci } from '../game/actors.js';
import { S_base } from '../anim/saci.js';
import { V } from '../core/toolkit.js';

scenery();
hunter.holder.traverse((o) => {
  if (o.isMesh) o.layers.enable(1);
});
/* calibra a sola do Saci pela pose parada */
saci.name = 'parado';
saci.setSole(S_base);
saci.holder.traverse((o) => {
  if (o.isMesh) o.layers.enable(2);
});

const SM = 18;
function makeSmear(tints) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SM + 1) * 9), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array((SM + 1) * 9), 3));
  const idx = [];
  for (let i = 0; i < SM; i++)
    for (let r = 0; r < 2; r++) {
      const a = i * 3 + r;
      idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
    }
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);
  return (actor, ends) => {
    const an = actor.anims[actor.name],
      t = actor.t;
    const win = actor.holder.visible && an.smear?.find(([u, v]) => t >= u + 0.02 && t < v + 0.17);
    mesh.visible = !!win;
    if (!win) return;
    const [u, v] = win,
      head = Math.min(t, v),
      k = Math.max(0, (t - v) / 0.17),
      from = actor.j.weapon ? u + (v - u) * 0.38 : u,
      tail = from + (Math.max(from, head) - from) * Math.min(0.92, k * 1.1);
    const pos = geo.attributes.position,
      col = geo.attributes.color,
      mid = V();
    for (let i = 0; i <= SM; i++) {
      const f = i / SM;
      actor.apply(actor.sample(tail + (Math.max(tail, head) - tail) * f), 0, tail + (Math.max(tail, head) - tail) * f);
      actor.holder.updateMatrixWorld(true);
      const [a, b] = ends();
      b.lerp(a, -0.28);
      a.lerp(b, 1 - Math.pow(f, 0.55));
      mid.lerpVectors(a, b, 0.6);
      [a, mid, b].forEach((p, r) => {
        pos.setXYZ(i * 3 + r, p.x, p.y, p.z);
        const g = f * (1 - k * 0.75);
        col.setXYZ(i * 3 + r, ...tints[r].map((c) => c * g));
      });
    }
    pos.needsUpdate = col.needsUpdate = true;
    actor.apply(actor.pose, 0, actor.st);
    actor.holder.updateMatrixWorld(true);
  };
}
const hSmear = makeSmear([
    [0.02, 0.03, 0.08],
    [0.22, 0.34, 0.6],
    [1, 1, 1],
  ]),
  sSmear = makeSmear([
    [0, 0, 0],
    [0.09, 0.005, 0.004],
    [0.55, 0.1, 0.06],
  ]);

export { hSmear, sSmear };
