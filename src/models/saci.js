// Modelo do Saci.
import * as THREE from 'three';
import { add, ball, box, cone, jitter, joint, limb, mat, rnd } from '../core/toolkit.js';
import { skull } from '../world/scenery.js';
import { cos } from '../anim/poses.js';

/* ---------- SACI ---------- */
let SACI_SOLE = 0;
function makeSaci() {
  const root = new THREE.Group(),
    j = {};
  const skin = 0x3b3a42,
    skin2 = 0x29282f,
    raw = 0x8c1c16,
    deep = 0x3c0806,
    bone = 0xcabd9c,
    cap = 0xa5150f;
  const wet = mat(raw, { roughness: 0.3 }),
    capM = mat(cap, { roughness: 0.4 });
  const eye = mat(0xffffff, { emissive: 0xf4f8ff, emissiveIntensity: 3.5 });
  j.hips = joint(root, 0, 0.92, 0);
  add(j.hips, ball(0.15, 0, 0.025).scale(1.1, 0.8, 0.8), skin2);
  add(j.hips, new THREE.CylinderGeometry(0.17, 0.19, 0.07, 9), 0x3a0c0a, 0, 0.02, 0);
  j.skirt = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * 6.28,
      len = rnd(0.22, 0.44),
      g = joint(j.hips, Math.sin(a) * 0.17, 0.02, Math.cos(a) * 0.13);
    g.rotation.order = 'YXZ';
    g.rotation.set(-0.45, a, 0);
    add(g, box(0.085, len, 0.014, 0.028), rnd() < 0.35 ? 0x54100c : 0x8e1a12, 0, -len / 2, 0);
    j.skirt.push(g);
  }
  skull(j.hips, 0.17, -0.08, 0.12, 0.7);
  j.hips.children.at(-1).scale.setScalar(0.6);
  skull(j.hips, -0.18, -0.1, 0.08, -0.8);
  j.hips.children.at(-1).scale.setScalar(0.5);
  j.torso = joint(j.hips, 0, 0.06, 0);
  /* barriga aberta, costelas e tripas */
  add(j.torso, limb(0.07, 0.085, 0.26, 0.02), skin2, 0, 0.26, -0.06);
  for (let i = 0; i < 4; i++) add(j.torso, ball(0.038, 0, 0.006), bone, rnd(-0.01, 0.01), 0.03 + i * 0.07, -0.02);
  add(j.torso, ball(0.11, 0, 0.03).scale(1, 1.1, 0.55), wet, 0, 0.13, 0.0);
  for (let i = 0; i < 9; i++)
    add(
      j.torso,
      ball(rnd(0.03, 0.05), 0, 0.008),
      mat(i % 2 ? 0x9a3a34 : 0x6e1712, { roughness: 0.25 }),
      rnd(-0.08, 0.08),
      rnd(0.02, 0.16),
      rnd(0.03, 0.08),
    );
  add(j.torso, ball(0.22, 1, 0.028).scale(1.15, 1, 0.75), skin, 0, 0.38, -0.02);
  add(j.torso, ball(0.13, 0, 0.02).scale(1, 1.1, 0.5), deep, 0.02, 0.34, 0.12);
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1]) {
      const r = add(j.torso, new THREE.TorusGeometry(0.135 - i * 0.008, 0.016, 4, 8, 1.7), bone, s * 0.012, 0.45 - i * 0.065, 0.075);
      r.rotation.set(1.45, 0, s > 0 ? 0 : Math.PI - 1.7);
    }
  add(j.torso, box(0.03, 0.25, 0.025, 0.008), bone, 0, 0.36, 0.215);
  for (let i = 0; i < 6; i++)
    add(j.torso, cone(0.035, 0.13, 4, 0.008), bone, 0, 0.12 + i * 0.085, -0.19 - Math.sin((i / 5) * 3) * 0.04, -1.9, 0, 0);
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.26;
    add(
      j.torso,
      cone(0.018, 0.085, 4),
      bone,
      Math.sin(a) * 0.2,
      0.5 - cos(a) * 0.07,
      0.12 + Math.cos(a) * 0.08,
      Math.PI - 0.2,
      0,
      -a * 0.5,
    );
  }
  j.head = joint(j.torso, 0, 0.55, 0.04);
  add(j.head, limb(0.05, 0.06, 0.13, 0.012), skin2, 0, 0.08, 0);
  add(j.head, ball(0.165, 1, 0.018).scale(0.95, 1.05, 1), skin, 0, 0.2, 0.02);
  add(j.head, box(0.3, 0.055, 0.09, 0.015), skin2, 0, 0.245, 0.14, 0.2, 0, 0);
  for (const s of [-1, 1]) {
    add(j.head, ball(0.052, 0), 0x0b0605, s * 0.065, 0.2, 0.155);
    add(j.head, ball(0.038, 0), eye, s * 0.068, 0.2, 0.19).castShadow = false;
    add(j.head, box(0.013, 0.11, 0.012), wet, s * 0.075, 0.12, 0.175);
    add(j.head, cone(0.038, 0.24, 4, 0.008), skin, s * 0.21, 0.21, -0.01, 0, 0, -s * 1.2);
  }
  /* boca rasgada de orelha a orelha */
  add(j.head, box(0.25, 0.075, 0.09, 0.012), deep, 0, 0.105, 0.125);
  for (let i = 0; i < 8; i++)
    add(j.head, cone(0.012, rnd(0.035, 0.065), 4), bone, -0.1 + i * 0.029, 0.122, 0.178, Math.PI, 0, rnd(-0.2, 0.2));
  j.jaw = joint(j.head, 0, 0.09, 0.03);
  add(j.jaw, box(0.22, 0.05, 0.17, 0.012), skin, 0, -0.04, 0.07);
  add(j.jaw, box(0.18, 0.02, 0.12), wet, 0, -0.008, 0.08);
  for (let i = 0; i < 7; i++) add(j.jaw, cone(0.012, rnd(0.03, 0.055), 4), bone, -0.08 + i * 0.027, 0.012, 0.155);
  /* cachimbo cravado no queixo */
  const pipe = joint(j.jaw, 0.08, 0.0, 0.15);
  pipe.rotation.set(0.15, 0.35, 0);
  add(pipe, box(0.026, 0.026, 0.14), 0x2a1a10, 0, 0, 0.06);
  add(pipe, box(0.026, 0.026, 0.1), 0x2a1a10, 0, -0.022, 0.155, 0.5, 0, 0);
  add(pipe, new THREE.CylinderGeometry(0.045, 0.032, 0.09, 6), 0x3a2414, 0, 0.02, 0.19);
  add(pipe, ball(0.03), mat(0xff6a1a, { emissive: 0xff5000, emissiveIntensity: 3 }), 0, 0.07, 0.19);
  j.ember = joint(pipe, 0, 0.09, 0.19);
  /* carapuça de couro cru pregada no crânio */
  const c0 = joint(j.head, 0, 0.3, 0);
  add(c0, jitter(new THREE.CylinderGeometry(0.12, 0.182, 0.13, 8, 2), 0.012), capM, 0, 0.01, 0);
  let tip = joint(c0, 0, 0.06, -0.01);
  j.cap = [];
  for (let i = 0; i < 6; i++) {
    const r0 = 0.13 - i * 0.019,
      r1 = 0.112 - i * 0.019,
      g = new THREE.CylinderGeometry(Math.max(0.006, r1), r0, 0.15, 7, 1);
    g.translate(0, 0.07, 0);
    j.cap.push(tip);
    add(tip, jitter(g, 0.007), i % 2 ? mat(0x7c100c, { roughness: 0.4 }) : capM);
    tip = joint(tip, 0, 0.135, 0);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.28 + 0.3;
    add(
      c0,
      box(0.018, 0.018, 0.07),
      mat(0x55504a, { metalness: 0.6, roughness: 0.4 }),
      Math.sin(a) * 0.175,
      -0.04,
      Math.cos(a) * 0.175,
      0,
      a,
      0,
    );
    add(c0, box(0.02, rnd(0.06, 0.16), 0.012), wet, Math.sin(a + 0.15) * 0.172, -0.09, Math.cos(a + 0.15) * 0.172, 0, a, 0);
  }
  /* braços longos com garras; mão esquerda furada */
  for (const [s, x] of [
    ['L', 0.27],
    ['R', -0.27],
  ]) {
    j['sh' + s] = joint(j.torso, x, 0.45, 0);
    add(j['sh' + s], ball(0.075, 0, 0.012), skin);
    add(j['sh' + s], limb(0.058, 0.034, 0.47, 0.014), skin);
    j['el' + s] = joint(j['sh' + s], 0, -0.47, 0);
    add(j['el' + s], ball(0.048, 0, 0.008), skin2);
    add(j['el' + s], limb(0.042, 0.028, 0.48, 0.012), skin2);
    add(
      j['el' + s],
      new THREE.TorusGeometry(0.04, 0.012, 4, 7),
      mat(0x55504a, { metalness: 0.6, roughness: 0.4 }),
      0,
      -0.42,
      0,
      1.57,
      0,
      0,
    );
    if (s === 'R') add(j['el' + s], limb(0.014, 0.014, 0.2, 0.003, 4), bone, 0.028, -0.08, 0.02);
    j['hand' + s] = joint(j['el' + s], 0, -0.48, 0);
    const h = j['hand' + s];
    if (s === 'L') {
      add(h, new THREE.TorusGeometry(0.062, 0.028, 4, 8), skin, 0, -0.07, 0);
      add(h, new THREE.TorusGeometry(0.038, 0.01, 4, 8), wet, 0, -0.07, 0);
    } else add(h, box(0.11, 0.12, 0.06, 0.012), skin, 0, -0.06, 0);
    for (let f = 0; f < 4; f++) {
      const fx = -0.052 + f * 0.035;
      const fj = joint(h, fx, -0.12, 0);
      fj.rotation.set(-0.35, 0, fx * 2.5);
      add(fj, limb(0.016, 0.01, 0.12, 0.003, 4), skin2);
      add(fj, cone(0.015, 0.17, 4), 0x8d8578, 0, -0.19, 0.02, Math.PI - 0.4, 0, 0);
    }
  }
  /* a única perna: digitígrada, como bicho */
  j.hipC = joint(j.hips, 0, -0.06, 0);
  add(j.hipC, limb(0.11, 0.062, 0.42, 0.018), skin);
  j.kneeC = joint(j.hipC, 0, -0.41, 0);
  add(j.kneeC, ball(0.065, 0, 0.01), skin2);
  add(j.kneeC, limb(0.058, 0.035, 0.38, 0.012), skin2);
  j.ankC = joint(j.kneeC, 0, -0.37, 0);
  add(j.ankC, limb(0.04, 0.035, 0.19, 0.008), skin);
  j.footC = joint(j.ankC, 0, -0.18, 0);
  add(j.footC, box(0.15, 0.07, 0.17, 0.015), skin2, 0, -0.01, 0.06);
  for (let t = -1; t <= 1; t++) add(j.footC, cone(0.028, 0.14, 4), 0x17100c, t * 0.05, -0.015, 0.19, 1.65, 0, -t * 0.25);
  /* coto da outra perna */
  j.stump = joint(j.hips, 0.13, -0.06, -0.02);
  j.stump.rotation.set(-0.3, 0, 0.5);
  add(j.stump, limb(0.075, 0.055, 0.14, 0.018), skin);
  add(j.stump, ball(0.055, 0, 0.018), wet, 0, -0.14, 0);
  add(j.stump, limb(0.022, 0.016, 0.12, 0.004, 5), bone, 0.01, -0.14, 0.01);
  const contacts = [['footC', SACI_SOLE]];
  return { root, j, bias: { torso: 0.45, head: -0.45, shL: -0.6, shR: -0.6 }, contacts };
}

export { makeSaci };
