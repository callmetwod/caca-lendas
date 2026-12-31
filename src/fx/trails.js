// Riscos dos golpes.
import * as THREE from 'three';
import { scene } from '../core/scene.js';
import { scenery } from '../world/scenery.js';
import { hunter, saci } from '../game/actors.js';
import { S_base } from '../anim/saci.js';
import { V } from '../core/toolkit.js';

function makeTrail(color) {
  const N = 8, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N*6),3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N*6),3));
  const idx = []; for (let i=0;i<N-1;i++) { const a=i*2; idx.push(a,a+1,a+2, a+1,a+3,a+2); } g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:.5, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, depthWrite:false}));
  m.frustumCulled = false; scene.add(m);
  const pts = [], c = new THREE.Color(color);
  return (a, b) => { /* sem argumentos: esvazia aos poucos */
    if (a) pts.unshift([a,b]); else pts.pop(); if (pts.length>N) pts.pop();
    const p = g.attributes.position, col = g.attributes.color;
    for (let i=0;i<N;i++) { const q = pts[Math.min(i,pts.length-1)]; const f = pts.length ? Math.max(0,1-i/pts.length) : 0;
      if (q) { p.setXYZ(i*2,q[0].x,q[0].y,q[0].z); p.setXYZ(i*2+1,q[1].x,q[1].y,q[1].z); }
      col.setXYZ(i*2,c.r*f*.25,c.g*f*.25,c.b*f*.25); col.setXYZ(i*2+1,c.r*f,c.g*f,c.b*f); }
    p.needsUpdate = col.needsUpdate = true; m.visible = pts.length>1; };
}

scenery();
const hTrail = makeTrail(0xcfe4ff), sTrail = makeTrail(0xff4030);
hunter.holder.traverse(o => { if (o.isMesh) o.layers.enable(1); });
/* calibra a sola do Saci pela pose parada */
saci.name='parado'; saci.setSole(S_base);
saci.holder.traverse(o => { if (o.isMesh) o.layers.enable(2); });

const SM = 18;
function makeSmear(tints) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SM+1)*9),3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array((SM+1)*9),3));
  const idx=[]; for (let i=0;i<SM;i++) for (let r=0;r<2;r++) { const a=i*3+r; idx.push(a,a+1,a+3, a+1,a+4,a+3); } geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({vertexColors:true, transparent:true, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, depthWrite:false}));
  mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  return (actor, ends) => {
    const an = actor.anims[actor.name], t = actor.t;
    const win = actor.holder.visible && an.smear?.find(([u,v])=>t>=u+.02 && t<v+.17);
    mesh.visible = !!win; if (!win) return;
    const [u,v] = win, head = Math.min(t,v), k = Math.max(0,(t-v)/.17), from = actor.j.weapon ? u+(v-u)*.38 : u, tail = from + (Math.max(from,head)-from)*Math.min(.92,k*1.1);
    const pos = geo.attributes.position, col = geo.attributes.color, mid = V();
    for (let i=0;i<=SM;i++) {
      const f = i/SM; actor.apply(actor.sample(tail+(Math.max(tail,head)-tail)*f), 0, tail+(Math.max(tail,head)-tail)*f); actor.holder.updateMatrixWorld(true);
      const [a,b] = ends(); b.lerp(a,-.28); a.lerp(b, 1-Math.pow(f,.55)); mid.lerpVectors(a,b,.6);
      [a,mid,b].forEach((p,r)=>{ pos.setXYZ(i*3+r,p.x,p.y,p.z); const g = f*(1-k*.75); col.setXYZ(i*3+r, ...tints[r].map(c=>c*g)); });
    }
    pos.needsUpdate = col.needsUpdate = true;
    actor.apply(actor.pose, 0, actor.st); actor.holder.updateMatrixWorld(true);
  };
}
const hSmear = makeSmear([[.02,.03,.08],[.22,.34,.6],[1,1,1]]), sSmear = makeSmear([[0,0,0],[.09,.005,.004],[.55,.1,.06]]);

export { hSmear, sSmear };
