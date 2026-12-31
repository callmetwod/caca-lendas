// Base da animação por poses: curvas, ciclos, IK das pernas e corrida.

/* ---------- animação por poses ---------- */
const ease = (t) => t * t * (3 - 2 * t);
/* quadros: [tempo, pose, curva]; juntas ausentes valem zero.
   snap: arranca devagar e chega com tudo; back: passa do ponto e volta; out: freia no fim */
const EASE = {
  linear: (t) => t,
  snap: (t) => t * t * t,
  out: (t) => 1 - (1 - t) ** 3,
  back: (t) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2,
};
function track(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [ta, a] = keys[i],
    [tb, b] = keys[i + 1];
  const u0 = Math.min(1, Math.max(0, (t - ta) / (tb - ta)));
  const k = (EASE[keys[i + 1][2]] || ease)(u0);
  const out = {};
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const u = a[n] || [0, 0, 0],
      v = b[n] || [0, 0, 0];
    out[n] = [0, 1, 2].map((q) => u[q] + (v[q] - u[q]) * k);
  }
  return out;
}
const sin = Math.sin,
  cos = Math.cos,
  TAU = Math.PI * 2;

/* perna por cinemática inversa: recebe onde o tornozelo deve estar (à frente, altura) */
function legIK(z, y, hipY, pitch = 0) {
  const L1 = 0.42,
    L2 = 0.4,
    dy = y - hipY,
    d = Math.min(0.819, Math.max(0.05, Math.hypot(z, dy)));
  const phi = Math.atan2(z, -dy),
    knee = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2))));
  const al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))),
    hip = -(phi + al);
  return { hip, knee, foot: pitch - hip - knee };
}
/* pernas com os dois pés apoiados: zL/zR = onde cada pé está; y = quanto o quadril desceu */
function legs(zL, zR, y) {
  const a = legIK(zL, 0.08, 0.9 + y),
    b = legIK(zR, 0.08, 0.9 + y);
  return {
    hipL: [a.hip, 0, 0.09],
    kneeL: [a.knee, 0, 0],
    footL: [a.foot, 0, 0],
    hipR: [b.hip, 0, -0.09],
    kneeR: [b.knee, 0, 0],
    footR: [b.foot, 0, 0],
  };
}
const RUN = { len: 0.62, stance: 0.36, front: 0.28, back: -0.4 };
RUN.speed = (RUN.front - RUN.back) / (RUN.stance * RUN.len);
/* tornozelo: [fase, z, y, inclinação do pé] no trecho em que a perna está no ar */
const SWING = [
  [0.36, -0.4, 0.2, 0.9],
  [0.48, -0.54, 0.4, 1.2],
  [0.62, -0.2, 0.47, 0.7],
  [0.76, 0.22, 0.36, 0],
  [0.9, 0.4, 0.2, -0.3],
  [1, 0.28, 0.08, -0.15],
];
function footPath(u) {
  if (u < RUN.stance) {
    const k = u / RUN.stance,
      off = Math.max(0, (k - 0.65) / 0.35);
    return [RUN.front + (RUN.back - RUN.front) * k, 0.08 + 0.12 * off * off, k < 0.2 ? -0.15 * (1 - k / 0.2) : 0.9 * off * off];
  }
  let i = 0;
  while (i < SWING.length - 2 && u > SWING[i + 1][0]) i++;
  const a = SWING[i],
    b = SWING[i + 1],
    p = SWING[Math.max(0, i - 1)],
    n = SWING[Math.min(SWING.length - 1, i + 2)],
    k = (u - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map(
    (q) =>
      0.5 *
      (2 * a[q] + (b[q] - p[q]) * k + (2 * p[q] - 5 * a[q] + 4 * b[q] - n[q]) * k * k + (3 * a[q] - p[q] - 3 * b[q] + n[q]) * k * k * k),
  );
}
/* altura do quadril: contato, afunda (peso), empurra, voa */
function runHip(u) {
  const s = (u % 0.5) / 0.5,
    K = [
      [0, -0.08],
      [0.28, -0.18],
      [0.58, -0.09],
      [0.84, -0.005],
      [1, -0.08],
    ];
  let i = 0;
  while (s > K[i + 1][0]) i++;
  const k = ease((s - K[i][0]) / (K[i + 1][0] - K[i][0]));
  return K[i][1] + (K[i + 1][1] - K[i][1]) * k;
}

/* poses do caçador. rotações em radianos; "pos" desloca o quadril; "spin" gira o corpo */

export { RUN, TAU, cos, ease, footPath, legIK, legs, runHip, sin, track };
