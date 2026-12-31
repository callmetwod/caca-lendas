// Modelo do Saci.
import * as THREE from 'three';
import { add, ball, box, cone, jitter, joint, limb, mat, rnd } from '../core/toolkit.js';
import { skull } from '../world/scenery.js';
import { cos } from '../anim/poses.js';

/* ---------- SACI ---------- */
let SACI_SOLE = 0;
function makeSaci() {
  const root = new THREE.Group(), j = {};
  const skin=0x3b3a42, skin2=0x29282f, raw=0x8c1c16, deep=0x3c0806, bone=0xcabd9c, cap=0xa5150f;
  const wet = mat(raw,{roughness:.3}), capM = mat(cap,{roughness:.4});
  const eye = mat(0xffffff,{emissive:0xf4f8ff,emissiveIntensity:3.5});
  j.hips = joint(root,0,.92,0);
  add(j.hips, ball(.15,0,.025).scale(1.1,.8,.8), skin2);
  add(j.hips, new THREE.CylinderGeometry(.17,.19,.07,9), 0x3a0c0a, 0,.02,0);
  j.skirt = [];
  for (let i=0;i<15;i++) { const a=i/15*6.28, len=rnd(.22,.44), g=joint(j.hips, Math.sin(a)*.17, .02, Math.cos(a)*.13); g.rotation.order='YXZ'; g.rotation.set(-.45,a,0);
    add(g, box(.085,len,.014,.028), rnd()<.35?0x54100c:0x8e1a12, 0,-len/2,0); j.skirt.push(g); }
  skull(j.hips, .17,-.08,.12, .7); j.hips.children.at(-1).scale.setScalar(.6);
  skull(j.hips, -.18,-.1,.08, -.8); j.hips.children.at(-1).scale.setScalar(.5);
  j.torso = joint(j.hips,0,.06,0);
  /* barriga aberta, costelas e tripas */
  add(j.torso, limb(.07,.085,.26,.02), skin2, 0,.26,-.06);
  for (let i=0;i<4;i++) add(j.torso, ball(.038,0,.006), bone, rnd(-.01,.01), .03+i*.07, -.02);
  add(j.torso, ball(.11,0,.03).scale(1,1.1,.55), wet, 0,.13,.0);
  for (let i=0;i<9;i++) add(j.torso, ball(rnd(.03,.05),0,.008), mat(i%2?0x9a3a34:0x6e1712,{roughness:.25}), rnd(-.08,.08), rnd(.02,.16), rnd(.03,.08));
  add(j.torso, ball(.22,1,.028).scale(1.15,1,.75), skin, 0,.38,-.02);
  add(j.torso, ball(.13,0,.02).scale(1,1.1,.5), deep, .02,.34,.12);
  for (let i=0;i<4;i++) for (const s of [-1,1]) {
    const r = add(j.torso, new THREE.TorusGeometry(.135-i*.008,.016,4,8,1.7), bone, s*.012, .45-i*.065, .075);
    r.rotation.set(1.45, 0, s>0 ? 0 : Math.PI-1.7);
  }
  add(j.torso, box(.03,.25,.025,.008), bone, 0,.36,.215);
  for (let i=0;i<6;i++) add(j.torso, cone(.035,.13,4,.008), bone, 0, .12+i*.085, -.19-Math.sin(i/5*3)*.04, -1.9,0,0);
  for (let i=0;i<9;i++) { const a=(i-4)*.26; add(j.torso, cone(.018,.085,4), bone, Math.sin(a)*.2, .5-cos(a)*.07, .12+Math.cos(a)*.08, Math.PI-.2,0,-a*.5); }
  j.head = joint(j.torso,0,.55,.04);
  add(j.head, limb(.05,.06,.13,.012), skin2, 0,.08,0);
  add(j.head, ball(.165,1,.018).scale(.95,1.05,1), skin, 0,.2,.02);
  add(j.head, box(.3,.055,.09,.015), skin2, 0,.245,.14, .2,0,0);
  for (const s of [-1,1]) {
    add(j.head, ball(.052,0), 0x0b0605, s*.065,.2,.155);
    add(j.head, ball(.038,0), eye, s*.068,.2,.19).castShadow=false;
    add(j.head, box(.013,.11,.012), wet, s*.075,.12,.175);
    add(j.head, cone(.038,.24,4,.008), skin, s*.21,.21,-.01, 0,0,-s*1.2);
  }
  /* boca rasgada de orelha a orelha */
  add(j.head, box(.25,.075,.09,.012), deep, 0,.105,.125);
  for (let i=0;i<8;i++) add(j.head, cone(.012,rnd(.035,.065),4), bone, -.1+i*.029, .122, .178, Math.PI,0,rnd(-.2,.2));
  j.jaw = joint(j.head,0,.09,.03);
  add(j.jaw, box(.22,.05,.17,.012), skin, 0,-.04,.07);
  add(j.jaw, box(.18,.02,.12), wet, 0,-.008,.08);
  for (let i=0;i<7;i++) add(j.jaw, cone(.012,rnd(.03,.055),4), bone, -.08+i*.027, .012, .155);
  /* cachimbo cravado no queixo */
  const pipe = joint(j.jaw,.08,.0,.15); pipe.rotation.set(.15,.35,0);
  add(pipe, box(.026,.026,.14), 0x2a1a10, 0,0,.06);
  add(pipe, box(.026,.026,.1), 0x2a1a10, 0,-.022,.155, .5,0,0);
  add(pipe, new THREE.CylinderGeometry(.045,.032,.09,6), 0x3a2414, 0,.02,.19);
  add(pipe, ball(.03), mat(0xff6a1a,{emissive:0xff5000,emissiveIntensity:3}), 0,.07,.19);
  j.ember = joint(pipe,0,.09,.19);
  /* carapuça de couro cru pregada no crânio */
  const c0 = joint(j.head,0,.3,0);
  add(c0, jitter(new THREE.CylinderGeometry(.12,.182,.13,8,2),.012), capM, 0,.01,0);
  let tip = joint(c0,0,.06,-.01); j.cap = [];
  for (let i=0;i<6;i++) { const r0=.13-i*.019, r1=.112-i*.019, g=new THREE.CylinderGeometry(Math.max(.006,r1),r0,.15,7,1); g.translate(0,.07,0);
    j.cap.push(tip); add(tip, jitter(g,.007), i%2?mat(0x7c100c,{roughness:.4}):capM); tip = joint(tip,0,.135,0); }
  for (let i=0;i<7;i++) { const a=i/7*6.28+.3; add(c0, box(.018,.018,.07), mat(0x55504a,{metalness:.6,roughness:.4}), Math.sin(a)*.175, -.04, Math.cos(a)*.175, 0,a,0); add(c0, box(.02,rnd(.06,.16),.012), wet, Math.sin(a+.15)*.172, -.09, Math.cos(a+.15)*.172, 0,a,0); }
  /* braços longos com garras; mão esquerda furada */
  for (const [s,x] of [['L',.27],['R',-.27]]) {
    j['sh'+s] = joint(j.torso,x,.45,0);
    add(j['sh'+s], ball(.075,0,.012), skin);
    add(j['sh'+s], limb(.058,.034,.47,.014), skin);
    j['el'+s] = joint(j['sh'+s],0,-.47,0);
    add(j['el'+s], ball(.048,0,.008), skin2);
    add(j['el'+s], limb(.042,.028,.48,.012), skin2);
    add(j['el'+s], new THREE.TorusGeometry(.04,.012,4,7), mat(0x55504a,{metalness:.6,roughness:.4}), 0,-.42,0, 1.57,0,0);
    if (s==='R') add(j['el'+s], limb(.014,.014,.2,.003,4), bone, .028,-.08,.02);
    j['hand'+s] = joint(j['el'+s],0,-.48,0);
    const h = j['hand'+s];
    if (s==='L') { add(h, new THREE.TorusGeometry(.062,.028,4,8), skin, 0,-.07,0); add(h, new THREE.TorusGeometry(.038,.01,4,8), wet, 0,-.07,0); }
    else add(h, box(.11,.12,.06,.012), skin, 0,-.06,0);
    for (let f=0;f<4;f++) {
      const fx = -.052+f*.035;
      const fj = joint(h,fx,-.12,0); fj.rotation.set(-.35,0,fx*2.5);
      add(fj, limb(.016,.01,.12,.003,4), skin2);
      add(fj, cone(.015,.17,4), 0x8d8578, 0,-.19,.02, Math.PI-.4,0,0);
    }
  }
  /* a única perna: digitígrada, como bicho */
  j.hipC = joint(j.hips,0,-.06,0);
  add(j.hipC, limb(.11,.062,.42,.018), skin);
  j.kneeC = joint(j.hipC,0,-.41,0);
  add(j.kneeC, ball(.065,0,.01), skin2);
  add(j.kneeC, limb(.058,.035,.38,.012), skin2);
  j.ankC = joint(j.kneeC,0,-.37,0);
  add(j.ankC, limb(.04,.035,.19,.008), skin);
  j.footC = joint(j.ankC,0,-.18,0);
  add(j.footC, box(.15,.07,.17,.015), skin2, 0,-.01,.06);
  for (let t=-1;t<=1;t++) add(j.footC, cone(.028,.14,4), 0x17100c, t*.05,-.015,.19, 1.65,0,-t*.25);
  /* coto da outra perna */
  j.stump = joint(j.hips,.13,-.06,-.02); j.stump.rotation.set(-.3,0,.5);
  add(j.stump, limb(.075,.055,.14,.018), skin);
  add(j.stump, ball(.055,0,.018), wet, 0,-.14,0);
  add(j.stump, limb(.022,.016,.12,.004,5), bone, .01,-.14,.01);
  const contacts = [['footC',SACI_SOLE]];
  return {root,j,bias:{torso:.45,head:-.45,shL:-.6,shR:-.6},contacts};
}

export { makeSaci };
