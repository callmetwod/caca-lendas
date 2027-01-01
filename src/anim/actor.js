// Ator: aplica poses no modelo, atraso entre juntas, contato com o chão e desmembramento.
import * as THREE from 'three';
import { scene } from '../core/scene.js';
import { ease, sin, track } from './poses.js';
import { aliviar } from '../render/leve.js';
import { V, rnd } from '../core/toolkit.js';
import { splat, spray } from '../fx/particles.js';

/* pele única: ao arrancar um osso, cada triângulo fica inteiro de um lado do corte, senão a pele estica */
function rasga(malha, osso) {
  if (!malha) return;
  const g = malha.geometry,
    w = g.attributes.skinWeight,
    ix = g.attributes.skinIndex,
    fora = new Set();
  malha.userData.inteira ||= w.array.slice();
  g.userData.rasgada = true;
  osso.traverse((b) => b.isBone && fora.add(malha.skeleton.bones.indexOf(b)));
  for (let t = 0; t < w.count; t += 3) {
    let s = 0;
    for (let v = t; v < t + 3; v++) for (let k = 0; k < 4; k++) if (fora.has(ix.array[v * 4 + k])) s += w.array[v * 4 + k];
    const lado = s > 1.5;
    if (s < 0.001 || s > 2.999) continue;
    for (let v = t; v < t + 3; v++) {
      let soma = 0;
      for (let k = 0; k < 4; k++) if (fora.has(ix.array[v * 4 + k]) === lado) soma += w.array[v * 4 + k];
      for (let k = 0; k < 4; k++) {
        const i = v * 4 + k;
        if (soma > 0.001) w.array[i] = fora.has(ix.array[i]) === lado ? w.array[i] / soma : 0;
      }
    }
  }
  w.needsUpdate = true;
}
function costura(malha) {
  if (!malha?.userData.inteira) return;
  malha.geometry.attributes.skinWeight.array.set(malha.userData.inteira);
  malha.geometry.attributes.skinWeight.needsUpdate = true;
  malha.geometry.userData.rasgada = false;
}

/* tronco de uma animação com as pernas de outra; o tronco guarda a direção que tinha no mundo */
const qa = new THREE.Quaternion(),
  qb = new THREE.Quaternion();
function juntar(p, r) {
  const quat = { ...p.quat };
  for (const k of ['hips', 'hipL', 'kneeL', 'footL', 'hipR', 'kneeR', 'footR']) quat[k] = r.quat[k];
  qa.fromArray(r.quat.hips).invert().multiply(qb.fromArray(p.quat.hips)).multiply(qb.fromArray(p.quat.torso));
  quat.torso = qa.toArray();
  return { ...p, quat, pos: [r.pos[0], r.pos[1], 0] };
}

/* ---------- atores ---------- */
const LAG = { torso: 0.04, head: 0.11, shL: 0.08, shR: 0.09, elL: 0.14, elR: 0.15, handL: 0.18, hipL: 0.02 };
function actor(model, anims, size = 1) {
  const holder = new THREE.Group();
  scene.add(holder);
  holder.add(model.root);
  aliviar(model.root);
  holder.scale.setScalar(size);
  const joints = model.j,
    baseRot = {};
  for (const [n, o] of Object.entries(joints)) if (o.isObject3D) baseRot[n] = o.rotation.clone();
  const bias = model.bias || {};
  const a = {
    holder,
    size,
    j: joints,
    root: model.root,
    anims,
    name: '',
    t: 0,
    pose: {},
    from: null,
    blend: 1,
    detached: [],
    play(n) {
      if (this.detached.length) this.restore();
      /* fotografia da pose atual, para passar de uma animação para outra por quaternion */
      this.foto = { pos: joints.hips.position.clone(), q: {} };
      for (const k of Object.keys(baseRot)) this.foto.q[k] = joints[k].quaternion.clone();
      this.from = ['esquiva', 'apanhar'].includes(this.name) ? { ...this.pose, pos: [0, this.pose.pos?.[1] || 0, 0] } : this.pose;
      this.blend = 0;
      this.name = n;
      this.t = 0;
    },
    /* quem chama já passou o avanço da animação para a posição: a mistura não pode puxar de volta */
    semAvanco() {
      const b = joints.hips.userData.base;
      this.foto?.pos.setX(b.x).setZ(b.z);
      if (this.from) this.from = { ...this.from, pos: [0, this.from.pos?.[1] || 0, 0] };
    },
    ritmo: 1,
    update(dt) {
      dt *= this.ritmo;
      const an = this.anims[this.name];
      this.t += dt;
      if (an.loop) this.t %= an.len;
      if (this.legs) this.legT = (this.legT + dt) % this.anims[this.legs].len;
      else if (this.name === 'correr') this.legT = this.t;
      this.blend = Math.min(1, this.blend + dt / 0.09);
      let p = this.sample(this.stepped(an, this.t));
      if (this.from && this.blend < 1 && !p.quat && !this.from.quat)
        p = track(
          [
            [0, this.from],
            [1, p],
          ],
          this.blend,
        );
      this.pose = p;
      if (this.blend >= 1) this.from = null;
      this.mistura = this.from && (p.quat || this.from.quat) ? ease(this.blend) : 1;
      this.st = this.stepped(an, this.t);
      this.apply(p, dt, this.st);
    },
    stepped(an, t) {
      if (an.pronta || (!an.smear && !an.dismember)) return t;
      let q = Math.floor(t * 16 + 1e-4) / 16;
      /* não pula a pose de impacto */
      for (const [, v] of an.smear || []) if (t >= v && q < v) q = v;
      return q;
    },
    /* na caçada dá para golpear andando: tronco de uma animação, pernas de outra */
    legs: null,
    legT: 0,
    sample(t) {
      const p = this.sampleBody(t);
      if (!this.legs) return p;
      const r = this.anims[this.legs].at(this.legT);
      if (p.quat && r.quat) return juntar(p, r);
      const out = { ...p, pos: [r.pos[0], r.pos[1], 0] };
      for (const k of ['hips', 'hipL', 'kneeL', 'footL', 'hipR', 'kneeR', 'footR']) out[k] = r[k];
      return out;
    },
    sampleBody(t) {
      const an = this.anims[this.name];
      if (an.at) return an.at(t);
      const p = track(an.keys, Math.min(t, an.len));
      if (an.lag)
        for (const [n, d] of Object.entries(LAG)) if (p[n]) p[n] = track(an.keys, Math.max(0, Math.min(t - d, an.len)))[n] || p[n];
      return p;
    },
    pose3(p) {
      /* só rotações e quadril, para medir */
      for (const [n, o] of Object.entries(joints)) {
        if (!baseRot[n] || this.detached.some((d) => d.o === o)) continue;
        if (p.quat?.[n]) {
          o.quaternion.fromArray(p.quat[n]);
          continue;
        }
        const r = p[n] || [0, 0, 0],
          b = baseRot[n],
          e = bias[n] || 0;
        o.rotation.set(b.x + r[0] + e, b.y + r[1], b.z + r[2]);
      }
      joints.hips.position.copy(joints.hips.userData.base).add(V(...(p.pos || [0, 0, 0])));
    },
    setSole(p) {
      this.pose3(p);
      this.holder.updateMatrixWorld(true);
      model.contacts[0][1] = joints.footC.getWorldPosition(V()).y / size;
    },
    lowest() {
      this.holder.updateMatrixWorld(true);
      const w = V();
      return Math.min(...model.contacts.map(([n, r]) => joints[n].getWorldPosition(w).y - r * size));
    },
    plant(w) {
      joints.hips.position.y -= (this.lowest() * w) / this.holder.scale.y;
    },
    /* nada entra no chão. De pé, quem manda são pés, joelhos e quadril; caído, o corpo todo */
    assentar(caido) {
      this.holder.updateMatrixWorld(true);
      const w = V();
      let y = 0;
      const solto = (b) => this.detached.some((d) => d.o === b || d.o.getObjectById(b.id));
      for (const c of model.apoios)
        if ((caido || c.base) && !(this.detached.length && solto(c.b)))
          y = Math.min(y, w.copy(c.p).applyMatrix4(c.b.matrixWorld).y - c.r * size);
      if (y < 0) joints.hips.position.y -= y / this.holder.scale.y;
    },
    /* braço comprido: se a garra ia entrar na terra, o cotovelo abre até ela encostar */
    levantarMaos() {
      this.holder.updateMatrixWorld(true);
      for (const [cot, mao, ponta] of model.garras) {
        if (this.detached.length) return;
        const e = joints[cot].getWorldPosition(V()),
          g = joints[mao].localToWorld(V(...ponta)),
          d = g.clone().sub(e),
          L = d.length();
        if (g.y >= 0.04) continue;
        const plano = Math.hypot(d.x, d.z) || 1e-4,
          ny = Math.max(-L, Math.min(L, 0.04 - e.y)),
          h = Math.sqrt(Math.max(0, L * L - ny * ny)) / plano,
          novo = V(d.x * h, ny, d.z * h);
        const q = new THREE.Quaternion()
          .setFromUnitVectors(d.normalize(), novo.normalize())
          .multiply(joints[cot].getWorldQuaternion(new THREE.Quaternion()));
        joints[cot].quaternion.copy(joints[cot].parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));
      }
    },
    /* durante o corte, a lâmina segue o antebraço e o fio aponta pra onde o golpe vai */
    orient(p, t) {
      const an = this.anims[this.name];
      if (!an?.smear || an.pronta || !joints.weapon || this.detached.length) return;
      const win = an.smear.find(([u, v]) => t >= u - 0.12 && t < v + 0.3);
      if (!win) return;
      const [u, v] = win,
        w = ease(Math.min(1, (t - (u - 0.12)) / 0.09)) * (1 - ease(Math.max(0, Math.min(1, (t - v - 0.15) / 0.15))));
      const tv = Math.max(u + 0.02, Math.min(v, t)),
        at = (tt) => {
          this.pose3(this.sample(tt));
          this.holder.updateMatrixWorld(true);
          return joints.handR.getWorldPosition(V());
        };
      const vel = at(tv)
        .sub(at(tv - 0.02))
        .normalize();
      this.pose3(p);
      this.holder.updateMatrixWorld(true);
      const arm = joints.handR.getWorldPosition(V()).sub(joints.elR.getWorldPosition(V())).normalize();
      const out = joints.handR.getWorldPosition(V()).sub(joints.torso.getWorldPosition(V()));
      out.y = 0;
      out.normalize();
      const dir = arm.multiplyScalar(0.6).addScaledVector(out, 0.7).addScaledVector(vel, -0.25);
      dir.y = Math.max(-0.45, Math.min(0.35, dir.y));
      dir.normalize();
      const edge = vel.addScaledVector(dir, -vel.dot(dir)).normalize();
      const y = edge.negate(),
        x = V().crossVectors(y, dir).normalize();
      const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, dir));
      const pq = joints.handR.getWorldQuaternion(new THREE.Quaternion()).invert();
      joints.weapon.quaternion.slerp(pq.multiply(q), w);
    },
    apply(p, dt, t) {
      for (const [n, o] of Object.entries(joints)) {
        if (!baseRot[n] || this.detached.some((d) => d.o === o)) continue;
        /* redesenho sem passar o tempo (risco do golpe, pausa): o que está na mola fica onde está */
        if (!(dt > 0) && model.molas?.nomes.has(n)) continue;
        if (p.quat?.[n]) {
          o.quaternion.fromArray(p.quat[n]);
          continue;
        }
        const r = p[n] || [0, 0, 0],
          b = baseRot[n],
          e = bias[n] || 0;
        o.rotation.set(b.x + r[0] + e, b.y + r[1], b.z + r[2]);
      }
      this.clock = (this.clock || 0) + dt;
      joints.cap?.forEach((g, i) =>
        g.rotation.set(
          -0.2 - i * 0.17 + sin(this.clock * 2.6 - i * 0.8) * 0.09,
          0,
          0.06 + i * 0.05 + sin(this.clock * 1.9 - i * 0.9) * 0.1,
        ),
      );
      joints.skirt?.forEach((g, i) => (g.rotation.x = -0.45 - (p.spin?.[1] ? 0.9 : 0) + sin(this.clock * 4 + i * 1.7) * 0.09));
      const q = p.pos || [0, 0, 0];
      joints.hips.position.copy(joints.hips.userData.base).add(V(...q));
      if (dt > 0 && this.mistura < 1 && this.foto) {
        for (const [n, o] of Object.entries(joints))
          if (this.foto.q[n]) o.quaternion.slerpQuaternions(this.foto.q[n], o.quaternion.clone(), this.mistura);
        joints.hips.position.lerpVectors(this.foto.pos, joints.hips.position.clone(), this.mistura);
      }
      const sq = p.sq?.[0] || 0;
      this.holder.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5).multiplyScalar(size);
      /* molas: pano, chapéu e lamparina atrasam em relação ao corpo */
      if (dt > 0 && joints.coatB) {
        const vy = (q[1] - (this.py ?? q[1])) / dt,
          vz = (q[2] - (this.pz ?? q[2])) / dt,
          tw = ((p.torso?.[1] || 0) - (this.ptw ?? 0)) / dt;
        this.py = q[1];
        this.pz = q[2];
        this.ptw = p.torso?.[1] || 0;
        const sp2 = (this.sp ||= { x: 0, v: 0, z: 0, w: 0 }),
          h = Math.min(dt, 0.033);
        sp2.v += ((Math.max(-1, Math.min(1, vz * 0.25 - vy * 0.16)) - sp2.x) * 110 - sp2.v * 9) * h;
        sp2.x += sp2.v * h;
        sp2.w += ((Math.max(-0.8, Math.min(0.8, tw * 0.09)) - sp2.z) * 90 - sp2.w * 8) * h;
        sp2.z += sp2.w * h;
        joints.coatB.rotation.x += Math.max(-0.25, sp2.x);
        joints.lamp.rotation.x += sp2.x * 0.9;
        joints.lamp.rotation.z += sp2.z;
        joints.coatL.rotation.z += Math.abs(sp2.z) * 0.6;
        joints.coatR.rotation.z -= Math.abs(sp2.z) * 0.6;
        joints.hat.rotation.x = -0.08 - sp2.x * 0.22;
        joints.hat.rotation.z = -sp2.z * 0.2;
      }
      const sp = p.spin || [0, 0, 0];
      const c = joints.hips.userData.base.y + q[1];
      /* gira em torno do quadril */
      this.root.rotation.set(sp[0], sp[1], sp[2]);
      const pivot = V(0, c, 0),
        moved = pivot.clone().applyEuler(this.root.rotation);
      this.root.position.copy(pivot).sub(moved);
      if (p.plant?.[0]) this.plant(p.plant[0]);
      if (model.apoios) this.assentar(!!p.chao?.[0]);
      if (model.garras) this.levantarMaos();
      if (t !== undefined) this.orient(p, t);
      /* carapuça e saia atrasam no pulo */
      if (dt > 0 && joints.cap) {
        const y = joints.hips.position.y,
          vy = Math.max(-6, Math.min(6, (y - (this.cy ?? y)) / dt));
        this.cy = y;
        const c = (this.cs ||= { x: 0, v: 0 }),
          h = Math.min(dt, 0.033);
        c.v += ((vy * 0.09 - c.x) * 90 - c.v * 7) * h;
        c.x += c.v * h;
      }
      if (joints.cap && this.cs) {
        joints.cap.forEach((g, i) => (g.rotation.x += this.cs.x * (0.25 + i * 0.12)));
        joints.skirt.forEach((g) => (g.rotation.x += this.cs.x * 0.9));
      }
      model.molas?.(dt, holder);
    },
    sever(n, vel) {
      const o = joints[n];
      if (o.isBone) rasga(model.malha, o);
      const parent = o.parent,
        pos = o.position.clone(),
        rot = o.rotation.clone();
      scene.attach(o);
      this.detached.push({ o, parent, pos, rot, v: vel, w: V(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), rest: false });
    },
    restore() {
      for (const d of this.detached) {
        d.parent.add(d.o);
        d.o.position.copy(d.pos);
        d.o.rotation.copy(d.rot);
        d.o.scale.setScalar(1);
      }
      this.detached = [];
      costura(model.malha);
    },
    falling(dt) {
      for (const d of this.detached) {
        if (d.rest) continue;
        d.v.y -= 9.8 * dt;
        d.o.position.addScaledVector(d.v, dt);
        d.o.rotation.x += d.w.x * dt;
        d.o.rotation.z += d.w.z * dt;
        d.o.rotation.y += d.w.y * dt;
        if (d.o !== joints.weapon && rnd() < dt * 26) spray(d.o.position, V(0, 0, 0), 1, 0.3);
        if (d.o.position.y < 0.13) {
          d.o.position.y = d.o === joints.weapon ? 0.05 : 0.13;
          if (d.o !== joints.weapon) splat(d.o.position, rnd(0.16, 0.3));
          if (Math.abs(d.v.y) < 1.4) {
            d.rest = true;
            if (d.o === joints.weapon) d.o.rotation.set(0, rnd(0, 6), 1.57);
            else d.o.rotation.set(1.5, rnd(0, 6), rnd(-0.3, 0.3));
          } else {
            d.v.y *= -0.28;
            d.v.x *= 0.5;
            d.v.z *= 0.5;
            d.w.multiplyScalar(0.5);
          }
        }
      }
    },
  };
  return a;
}

export { actor };
