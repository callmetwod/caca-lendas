// Sangue, fumaça, redemoinho, poeira e rastros.
import * as THREE from 'three';
import { scene } from '../core/scene.js';
import { V, add, ball, box, limb, rnd } from '../core/toolkit.js';
import { cos, sin } from '../anim/poses.js';

/* ---------- sangue, fumaça, redemoinho, rastro ---------- */
const MAXB = 420;
const drops = [], bloodMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.026,.026,.026), new THREE.MeshStandardMaterial({color:0x9c0b08, emissive:0x2a0000, roughness:.3}), MAXB);
bloodMesh.frustumCulled = false; scene.add(bloodMesh);
function spray(at, dir, n, spread=1.6) {
  for (let i=0;i<n;i++) { if (drops.length>=MAXB) drops.shift();
    drops.push({p:at.clone(), v:dir.clone().add(V(rnd(-1,1)*spread, rnd(0,1.4)*spread, rnd(-1,1)*spread)), s:rnd(.5,1.7)}); }
}
const splats = [], splatGeo = (() => { const s = new THREE.Shape(); for (let i=0;i<=17;i++) { const a=i/17*6.283, r=i%2?rnd(.5,.75):rnd(.8,1.4); s[i?'lineTo':'moveTo'](cos(a)*r, sin(a)*r); } const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI/2); return g; })();
const splatMat = new THREE.MeshStandardMaterial({color:0x4a0503, roughness:.85, polygonOffset:true, polygonOffsetFactor:-2});
function splat(at, r) {
  const m = new THREE.Mesh(splatGeo, splatMat); m.position.set(at.x, .016+rnd(0,.006), at.z); m.scale.setScalar(r); m.rotation.y = rnd(0,6); m.receiveShadow = true; scene.add(m); splats.push(m);
  while (splats.length>90) scene.remove(splats.shift());
}
const dummy = new THREE.Object3D();
function updateBlood(dt) {
  for (let i=drops.length-1;i>=0;i--) { const d = drops[i]; d.v.y -= 9.8*dt; d.p.addScaledVector(d.v,dt);
    if (d.p.y < .03) { if (rnd()<.35) splat(d.p, rnd(.03,.09)); drops.splice(i,1); } }
  drops.forEach((d,i)=>{ dummy.position.copy(d.p); dummy.scale.set(d.s,d.s*(1+Math.min(2,d.v.length()*.25)),d.s); dummy.lookAt(d.p.clone().add(d.v)); dummy.rotateX(1.57); dummy.updateMatrix(); bloodMesh.setMatrixAt(i,dummy.matrix); });
  bloodMesh.count = drops.length; bloodMesh.instanceMatrix.needsUpdate = true;
}
const whirl = new THREE.Group(); scene.add(whirl);
const debris = Array.from({length:150}, () => {
  const leaf = rnd()<.82;
  const m = add(whirl, leaf ? box(.11,.012,.06,.012) : limb(.014,.014,.13,.004,4), leaf ? (rnd()<.5?0x6a4a20:0x3f2c18) : 0xbfb296);
  m.castShadow = false; return {m, a:rnd(0,6.28), h:rnd(0,1), r:rnd(.7,1.25), s:rnd(7,12)};
});
const ribbons = Array.from({length:6}, (_,i) => {
  const N=40, pos=[], col=[], idx=[];
  for (let k=0;k<=N;k++) { const f=k/N, a=f*7+i*1.047, r=.14+f*f*.95+f*.15, y=f*2.5, w=.03+f*.14, fade=Math.sin(f*Math.PI)**.6;
    for (const dy of [0,w]) { pos.push(cos(a)*r, y+dy, sin(a)*r); const c = i%3===0 ? [.5,.08,.05] : [.34,.3,.26]; col.push(...c.map(v=>v*fade)); } }
  for (let k=0;k<N;k++) { const a=k*2; idx.push(a,a+1,a+2, a+1,a+3,a+2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors:true, transparent:true, opacity:.75, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, depthWrite:false}));
  whirl.add(m); return m;
});
let whirlK = 0, whirlTime = 0;
function updateWhirl(dt, at, k) {
  whirlK += (k-whirlK)*Math.min(1,dt*7); whirlTime += dt;
  whirl.visible = whirlK>.02; whirl.position.copy(at);
  ribbons.forEach((m,i)=>{ m.rotation.y -= dt*(11+i); m.scale.set(.5+whirlK*.55, whirlK, .5+whirlK*.55); m.material.opacity = .7*Math.max(0,(whirlK-.3)/.7); });
  for (const d of debris) { d.a += d.s*dt; const h = (d.h + whirlTime*.35)%1, r = (.18+h*.95)*d.r;
    d.m.position.set(cos(d.a)*r, h*2.3*whirlK+.05, sin(d.a)*r); d.m.rotation.set(d.a, -d.a, d.a*.7); d.m.scale.setScalar(whirlK); }
}
const smoke = Array.from({length:26}, (_,i) => { const m = new THREE.Mesh(ball(.04), new THREE.MeshBasicMaterial({color:0x8a8f86, transparent:true, depthWrite:false})); m.userData.t = i/26*2; scene.add(m); return m; });
function updateSmoke(dt, from, on) {
  for (const m of smoke) { m.userData.t += dt; if (m.userData.t>2) { m.userData.t -= 2; m.position.copy(from); m.userData.v = on; }
    const t = m.userData.t; m.position.y += dt*.28; m.position.x += sin(t*5)*dt*.08; m.scale.setScalar(.5+t*1.3); m.material.opacity = m.userData.v ? .35*(1-t/2) : 0; }
}
const dustGeo = ball(.09), dust = Array.from({length:70}, () => { const m = new THREE.Mesh(dustGeo, new THREE.MeshBasicMaterial({color:0x8d7a68, transparent:true, opacity:0, depthWrite:false})); m.visible=false; scene.add(m); return {m,t:9,v:V()}; });
let dustI = 0;
function puff(at, n, force) { for (let i=0;i<n;i++) { const d = dust[dustI++%dust.length], a = rnd(0,6.283);
  d.m.position.set(at.x+cos(a)*.1, .07, at.z+sin(a)*.1); d.v.set(cos(a)*force*rnd(.4,1), rnd(.1,.5), sin(a)*force*rnd(.4,1)); d.t = 0; d.m.visible = true; } }
const wave = new THREE.Mesh(new THREE.RingGeometry(.91,1,28).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:0xd8e4f0, transparent:true, depthWrite:false, side:THREE.DoubleSide}));
wave.visible = false; scene.add(wave); let waveT = 9;
function shock(at) { wave.position.set(at.x,.05,at.z); waveT = 0; puff(at, 22, 2.6); }
function updateDust(dt) {
  for (const d of dust) { if (!d.m.visible) continue; d.t += dt; d.m.position.addScaledVector(d.v,dt); d.v.multiplyScalar(1-Math.min(1,dt*3.5));
    d.m.scale.setScalar(.6+d.t*2.4); d.m.material.opacity = .42*Math.max(0,1-d.t/.7); if (d.t>.7) d.m.visible = false; }
  waveT += dt; wave.visible = waveT<.35; wave.scale.setScalar(.3+waveT*6); wave.material.opacity = .4*Math.max(0,1-waveT/.35);
}
const ghostMat = new THREE.MeshBasicMaterial({color:0x6f8fc0, transparent:true, opacity:.12, depthWrite:false});
const ghosts = [];
function ghost(a) { a.holder.updateMatrixWorld(true); const g = a.holder.clone(true); const rm=[];
  g.traverse(o=>{ if (o.isLight) rm.push(o); if (o.isMesh) { o.material = ghostMat.clone(); o.castShadow = o.receiveShadow = false; o.layers.set(0); } });
  rm.forEach(o=>o.parent.remove(o)); scene.add(g); ghosts.push({g,t:0}); }
function updateGhosts(dt) { for (let i=ghosts.length-1;i>=0;i--) { const q = ghosts[i]; q.t += dt; const o = Math.max(0,.11*(1-q.t/.22));
  q.g.traverse(m=>{ if (m.isMesh) m.material.opacity = o; }); if (q.t>.22) { q.g.traverse(m=>m.material?.dispose()); scene.remove(q.g); ghosts.splice(i,1); } } }

export { drops, ghost, puff, shock, splat, splats, spray, updateBlood, updateDust, updateGhosts, updateSmoke, updateWhirl };
