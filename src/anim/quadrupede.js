// Pose de quadrúpede: diz onde está o corpo e onde cada pata pisa; as juntas saem por cinemática inversa.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* ângulo de um osso no plano de lado: 0 aponta para baixo, positivo para trás */
const angulo = (dz, dy) => Math.atan2(-dz, -dy);

/* duas juntas. s = +1 dobra para a frente (joelho de trás), -1 para trás (cotovelo) */
function ik(dz, dy, L1, L2, s) {
  const d = clamp(Math.hypot(dz, dy), Math.abs(L1 - L2) + 0.002, L1 + L2 - 0.002),
    al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)),
    dobra = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  return [angulo(dz, dy) - s * al, s * dobra];
}
const gira = (y, z, a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
const perto = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

const PATAS = ['fl', 'fr', 'bl', 'br'];

/* lê do modelo parado o comprimento e o ângulo de cada osso da perna */
function medir(bind) {
  const m = { centro: bind.hips, pes: {}, pernas: {} };
  for (const n of PATAS) {
    const p = ['Up', 'Mid', 'Low', 'Paw'].map((s) => bind[n + s]),
      raiz = n[0] === 'f' ? 'chest' : 'pelve';
    const seg = [0, 1, 2].map((i) => {
      const dy = p[i + 1][1] - p[i][1],
        dz = p[i + 1][2] - p[i][2];
      return { L: Math.hypot(dz, dy), a: angulo(dz, dy) };
    });
    m.pernas[n] = {
      raiz: [bind[raiz][1] - m.centro[1], bind[raiz][2] - m.centro[2]],
      junta: [p[0][1] - bind[raiz][1], p[0][2] - bind[raiz][2]],
      seg,
      dir: angulo(p[3][2] - p[0][2], p[3][1] - p[0][1]),
      chao: p[3][1],
      frente: n[0] === 'f',
    };
    m.pes[n] = p[3][2];
  }
  return m;
}

/* o: y, z, x, pitch, yaw, roll, flex (+ encolhe), curva (lado), neck, look, head, tilt, jaw, rabo, abana, orelha, mole
   pes: { fl: { z, y, inc, dobra } } em posição fixa no chão, não relativa ao corpo */
function posar(m, o, pes) {
  const pitch = o.pitch || 0,
    flex = o.flex || 0,
    cy = m.centro[1] + (o.y || 0),
    cz = m.centro[2] + (o.z || 0),
    mole = o.mole || 0;
  const p = {
    pos: [o.x || 0, o.y || 0, o.z || 0],
    hips: [pitch, o.yaw || 0, o.roll || 0],
    chest: [flex, (o.curva || 0) * 0.5, 0],
    pelve: [-flex, -(o.curva || 0) * 0.5, 0],
    neck1: [(o.neck || 0) * 0.6 - (pitch + flex) * 0.5, (o.look || 0) * 0.4, 0],
    neck2: [(o.neck || 0) * 0.4 - (pitch + flex) * 0.5, (o.look || 0) * 0.35, (o.tilt || 0) * 0.3],
    head: [o.head || 0, (o.look || 0) * 0.25, (o.tilt || 0) * 0.7],
    jaw: [o.jaw || 0, 0, 0],
    tail1: [o.rabo || 0, (o.abana || 0) * 0.6, 0],
    earL: [-(o.orelha || 0), 0, 0],
    earR: [-(o.orelha || 0), 0, 0],
  };
  for (const n of PATAS) perna(m, n, p, { cy, cz, pitch, f: n[0] === 'f' ? flex : -flex, mole }, pes[n]);
  return p;
}

/* resolve uma perna e escreve as quatro juntas em p */
function perna(m, n, p, { cy, cz, pitch, f, mole = 0 }, pe) {
  const l = m.pernas[n],
    sl = l.seg,
    sa = pitch + f;
  const [ry, rz] = gira(...l.junta, f),
    [wy, wz] = gira(l.raiz[0] + ry, l.raiz[1] + rz, pitch);
  const jz = cz + wz,
    jy = cy + wy,
    fy = l.chao + pe.y + Math.max(0, pe.inc) * 0.03;
  /* a canela acompanha a direção da perna e dobra no ar, a não ser que a animação já diga o ângulo */
  const dir = perto(angulo(pe.z - jz, fy - jy) - l.dir),
    c = pe.canela ?? clamp(dir, -0.9, 0.9) * (l.frente ? 0.75 : 0.55) + pe.dobra * (l.frente ? 1.35 : 0.45),
    a3 = sl[2].a + c;
  const tz = pe.z + Math.sin(a3) * sl[2].L,
    ty = fy + Math.cos(a3) * sl[2].L;
  const [a1, rel] = ik(tz - jz, ty - jy, sl[0].L, sl[1].L, l.frente ? -1 : 1),
    r1 = perto(a1 - sl[0].a),
    r2 = perto(a1 + rel - sl[1].a);
  const firme = [r1 - sa, r2 - r1, c - r2, pe.inc - c],
    solta = l.frente ? [0.25, -0.5, 0.9, 0.5] : [-0.35, 0.55, -0.35, 0.6],
    lado = n[1] === 'l' ? 1 : -1;
  ['Up', 'Mid', 'Low', 'Paw'].forEach((s, i) => {
    p[n + s] = [firme[i] * (1 - mole) + solta[i] * mole * (1 + lado * 0.3), 0, i ? 0 : (pe.abre || 0) - mole * lado * 0.16];
  });
}

export { PATAS, ik, medir, perna, posar };
