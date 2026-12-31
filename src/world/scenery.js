// Cenário: chão, árvores mortas, cruzes, ossos e fogueira.
import * as THREE from 'three';
import { add, ball, box, cone, jitter, joint, limb, mat, rnd } from '../core/toolkit.js';
import { scene } from '../core/scene.js';

/* ---------- cenário ---------- */
function ground() {
  const g = new THREE.PlaneGeometry(40,40,110,110); g.rotateX(-Math.PI/2);
  const p = g.attributes.position, col = [];
  const tones = [0x2a2a22,0x322a20,0x222820,0x3a2b20,0x1e2120].map(c=>new THREE.Color(c));
  for (let i=0;i<p.count;i++) {
    const x = p.getX(i), z = p.getZ(i);
    const n = Math.sin(x*1.3+Math.sin(z*.9)*2)+Math.sin(z*1.7-x*.4)+rnd(-.8,.8);
    const c = tones[Math.max(0,Math.min(4,Math.floor((n+2.4)/1.1)))];
    col.push(c.r,c.g,c.b);
    p.setY(i, Math.hypot(x,z)>3.4 ? rnd(-.05,.09) : rnd(-.012,.012));
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col,3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors:true, flatShading:true, roughness:1}));
  m.receiveShadow = true; scene.add(m);
}
const trees = [];
function deadTree(x,z,h) {
  const t = new THREE.Group(); t.position.set(x,0,z); scene.add(t); trees.push(t);
  const wood = 0x1c1714;
  (function branch(p, len, r, depth) {
    const g = new THREE.CylinderGeometry(r*.6, r, len, 5, 2); g.translate(0,len/2,0);
    add(p, jitter(g, r*.3), wood);
    if (depth<=0) return;
    for (let i=0;i<(depth>2?3:2);i++) {
      const j = joint(p, 0, len*rnd(.55,1), 0);
      j.rotation.set(rnd(-.9,.9), rnd(0,6), rnd(-.9,.9));
      branch(j, len*rnd(.55,.75), r*.55, depth-1);
    }
  })(t, h, h*.11, 3);
}
function scenery() {
  ground();
  [[-4.6,-3.5,2.2],[3.9,-4.6,2.6],[-1.6,-6.5,2.4],[6,-1.5,1.8],[-6.5,.5,2],[1.6,-8,3],[-4,-8,2.6],[7,-7,2.8],[5,4,1.6],[-5.5,4.5,1.7]].forEach(a=>deadTree(...a));
  [[-9,-4,2.4],[9,-3,2],[-8,6,2.2],[8,7,1.9],[0,-12,3],[-11,-10,2.6],[11,-11,2.8],[-3,8,1.5],[3,9,1.7]].forEach(a=>deadTree(...a));
  for (let i=0;i<900;i++) { /* mato seco */
    const a = rnd(0,6.28), r = rnd(2.4,11), h = rnd(.08,.34);
    add(scene, cone(.025,h,3), rnd()<.5?0x4a4228:0x343826, Math.cos(a)*r, h/2, Math.sin(a)*r, rnd(-.3,.3),0,rnd(-.3,.3)).castShadow=false;
  }
  for (let i=0;i<46;i++) { const a=rnd(0,6.28), r=rnd(2.6,9); add(scene, ball(rnd(.05,.2),0,.04), 0x35373a, Math.cos(a)*r, .04, Math.sin(a)*r, rnd(0,3),rnd(0,3)); }
  [[-3.1,-2.2,.15],[2.7,-3,-.2],[3.6,-2.2,.05]].forEach(([x,z,t])=>{ const c=joint(scene,x,0,z); c.rotation.z=t; add(c,box(.11,1.05,.09,.012),0x3a2a1c,0,.5); add(c,box(.55,.1,.09,.012),0x3a2a1c,0,.78); });
  for (let i=0;i<14;i++) { const x=rnd(-3.6,3.6), z=rnd(-3.6,-2.1); add(scene, limb(.025,.025,rnd(.2,.4),.006,5), 0xb9ad93, x,.04,z, 1.57,0,rnd(0,6)); }
  [[-2.6,-2.6],[2.2,-3.4],[3.1,1.4]].forEach(([x,z])=>skull(scene,x,.1,z,rnd(0,6)));
  /* fogueira morrendo */
  for (let i=0;i<7;i++) add(scene, limb(.05,.04,.5,.01,5), 0x140d09, -2.1+Math.cos(i*.9)*.12, .12, -1.2+Math.sin(i*.9)*.12, 1.4, i*.9, 0);
  for (let i=0;i<9;i++) add(scene, ball(.06,0,.02), mat(0xff6a1a,{emissive:0xff4a08,emissiveIntensity:2}), -2.1+rnd(-.18,.18), .07, -1.2+rnd(-.18,.18));
}
function skull(p,x,y,z,ry) {
  const s = joint(p,x,y,z); s.rotation.y = ry;
  add(s, ball(.12,0,.01), 0xc4b8a0, 0,.02,0); add(s, box(.12,.08,.09), 0xb5a88e, 0,-.06,.05);
  for (const d of [-.045,.045]) add(s, ball(.028), 0x0a0807, d,.02,.1);
}

export { scenery, skull, trees };
