// Pose de quadrúpede: diz onde cada pata deve estar e calcula as juntas, para a pata não escorregar nem atravessar o chão.
import { ease } from './poses.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* duas juntas no plano de lado. s = +1 dobra para a frente (mão), -1 para trás (jarrete) */
function ik(dz, dy, L1, L2, s) {
  const d = clamp(Math.hypot(dz, dy), Math.abs(L1 - L2) + 0.002, L1 + L2 - 0.002),
    phi = Math.atan2(-dz, -dy),
    al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)),
    dobra = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [phi - s * al, s * dobra];
}

const gira = (y, z, a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];

/* m = medidas do modelo. o = { y, z, pitch, flex, neck, head, jaw, tail, pes: {fl,fr,bl,br: [z, y, inclinação]} } */
function quadPose(m, o) {
  const y = o.y ?? m.alto,
    z = o.z || 0,
    pitch = o.pitch || 0,
    flex = o.flex || 0;
  const p = {
    pos: [o.x || 0, y - m.alto, z],
    hips: [pitch, o.yaw || 0, o.roll || 0],
    chest: [flex, o.twist || 0, 0],
    neck: [(o.neck || 0) - pitch - flex, o.look || 0, 0],
    head: [o.head || 0, 0, o.tilt || 0],
    jaw: [o.jaw || 0, 0, 0],
  };
  (o.tail || [0, 0, 0]).forEach((a, i) => (p['tail' + (i + 1)] = [a, (o.wag || 0) * (i + 1) * 0.4, 0]));
  for (const [nome, frente] of [
    ['fl', true],
    ['fr', true],
    ['bl', false],
    ['br', false],
  ]) {
    const l = frente ? m.frente : m.tras;
    let [ay, az] = [l.y, l.z],
      a = pitch;
    if (frente) {
      const [cy, cz] = gira(ay, az, flex);
      [ay, az] = [m.peito[0] + cy, m.peito[1] + cz];
      a += flex;
    }
    const [wy, wz] = gira(ay, az, pitch);
    const [pz, py = 0, inc = 0] = o.pes?.[nome] || [l.pe];
    const [up, low] = ik(z + pz - (z + wz), m.pata + py - (y + wy), l.l1, l.l2, frente ? 1 : -1);
    p[nome + 'Up'] = [up - a, 0, 0];
    p[nome + 'Low'] = [low, 0, 0];
    p[nome + 'Paw'] = [inc - up - low, 0, 0];
  }
  return p;
}

/* caminho de uma pata num ciclo: no chão vai para trás, no ar volta por cima */
function passada(u, apoio, frente, tras, altura) {
  u = ((u % 1) + 1) % 1;
  if (u < apoio) return [frente + (tras - frente) * (u / apoio), 0, 0];
  const k = (u - apoio) / (1 - apoio);
  return [tras + (frente - tras) * ease(k), Math.sin(Math.PI * k) * altura, Math.sin(Math.PI * k) * 0.9];
}

export { ik, passada, quadPose };
