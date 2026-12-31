// Base da animação por poses: curvas, ciclos, IK das pernas e corrida.

/* ---------- animação por poses ---------- */
const ease = t => t*t*(3-2*t);
/* quadros: [tempo, pose, curva]; juntas ausentes valem zero.
   snap: arranca devagar e chega com tudo; back: passa do ponto e volta; out: freia no fim */
const EASE = { linear:t=>t, snap:t=>t*t*t, out:t=>1-(1-t)**3, back:t=>1+2.9*(t-1)**3+1.9*(t-1)**2 };
function track(keys, t) {
  let i = 0; while (i < keys.length-2 && t > keys[i+1][0]) i++;
  const [ta,a] = keys[i], [tb,b] = keys[i+1];
  const u0 = Math.min(1,Math.max(0,(t-ta)/(tb-ta)));
  const k = (EASE[keys[i+1][2]] || ease)(u0);
  const out = {};
  for (const n of new Set([...Object.keys(a),...Object.keys(b)])) {
    const u = a[n]||[0,0,0], v = b[n]||[0,0,0];
    out[n] = [0,1,2].map(q => u[q]+(v[q]-u[q])*k);
  }
  return out;
}
const sin = Math.sin, cos = Math.cos, TAU = Math.PI*2;

/* ciclo suave (Catmull-Rom) por poses igualmente espaçadas */
function cycle(poses, len, t) {
  const n = poses.length, x = ((t%len)/len)*n, i = Math.floor(x), k = x-i;
  const P = [-1,0,1,2].map(o=>poses[(i+o+n*2)%n]), out = {};
  for (const name of new Set(P.flatMap(Object.keys))) out[name] = [0,1,2].map(q => {
    const [a,b,c,d] = P.map(p=>p[name]?.[q]||0);
    return .5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k); });
  return out;
}

/* perna por cinemática inversa: recebe onde o tornozelo deve estar (à frente, altura) */
function legIK(z, y, hipY, pitch=0) {
  const L1=.42, L2=.40, dy=y-hipY, d=Math.min(.819, Math.max(.05, Math.hypot(z,dy)));
  const phi=Math.atan2(z,-dy), knee=Math.PI-Math.acos(Math.max(-1,Math.min(1,(L1*L1+L2*L2-d*d)/(2*L1*L2))));
  const al=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))), hip=-(phi+al);
  return { hip, knee, foot: pitch-hip-knee };
}
/* pernas com os dois pés apoiados: zL/zR = onde cada pé está; y = quanto o quadril desceu */
function legs(zL, zR, y) { const a=legIK(zL,.08,.90+y), b=legIK(zR,.08,.90+y);
  return { hipL:[a.hip,0,.09], kneeL:[a.knee,0,0], footL:[a.foot,0,0], hipR:[b.hip,0,-.09], kneeR:[b.knee,0,0], footR:[b.foot,0,0] }; }
const RUN = { len:.62, stance:.36, front:.28, back:-.40 };
RUN.speed = (RUN.front-RUN.back)/(RUN.stance*RUN.len);
/* tornozelo: [fase, z, y, inclinação do pé] no trecho em que a perna está no ar */
const SWING = [[.36,-.40,.20,.9],[.48,-.54,.40,1.2],[.62,-.20,.47,.7],[.76,.22,.36,0],[.90,.40,.20,-.3],[1,.28,.08,-.15]];
function footPath(u) {
  if (u < RUN.stance) { const k=u/RUN.stance, off=Math.max(0,(k-.65)/.35);
    return [RUN.front+(RUN.back-RUN.front)*k, .08+.12*off*off, k<.2 ? -.15*(1-k/.2) : .9*off*off]; }
  let i=0; while (i<SWING.length-2 && u>SWING[i+1][0]) i++;
  const a=SWING[i], b=SWING[i+1], p=SWING[Math.max(0,i-1)], n=SWING[Math.min(SWING.length-1,i+2)], k=(u-a[0])/(b[0]-a[0]);
  return [1,2,3].map(q=>.5*(2*a[q]+(b[q]-p[q])*k+(2*p[q]-5*a[q]+4*b[q]-n[q])*k*k+(3*a[q]-p[q]-3*b[q]+n[q])*k*k*k));
}
/* altura do quadril: contato, afunda (peso), empurra, voa */
function runHip(u) { const s=(u%.5)/.5, K=[[0,-.08],[.28,-.18],[.58,-.09],[.84,-.005],[1,-.08]];
  let i=0; while (s>K[i+1][0]) i++; const k=ease((s-K[i][0])/(K[i+1][0]-K[i][0])); return K[i][1]+(K[i+1][1]-K[i][1])*k; }

/* poses do caçador. rotações em radianos; "pos" desloca o quadril; "spin" gira o corpo */

export { RUN, TAU, cos, ease, footPath, legIK, legs, runHip, sin, track };
