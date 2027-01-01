// Curvas de animação: passam pelas poses sem frear em cada uma, e passos que mantêm a pata onde pisou.

/* hermite monotônica (PCHIP): só para de verdade nos extremos do movimento, não em toda pose */
function curva(ts, vs, t) {
  const n = ts.length;
  if (t <= ts[0]) return vs[0];
  if (t >= ts[n - 1]) return vs[n - 1];
  let i = 0;
  while (t > ts[i + 1]) i++;
  const h = ts[i + 1] - ts[i],
    inc = (k) => (k < 0 || k > n - 2 ? 0 : (vs[k + 1] - vs[k]) / (ts[k + 1] - ts[k])),
    tang = (k) => {
      const a = inc(k - 1),
        b = inc(k);
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    };
  const u = (t - ts[i]) / h,
    u2 = u * u,
    u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * tang(i) + (3 * u2 - 2 * u3) * vs[i + 1] + (u3 - u2) * h * tang(i + 1);
}

/* quadros = [[tempo, { canal: valor }]]; canal que falta numa pose usa o valor de repouso */
function roteiro(quadros, repouso = {}) {
  const canais = new Set(Object.keys(repouso));
  for (const [, o] of quadros) for (const k of Object.keys(o)) canais.add(k);
  const ts = quadros.map((q) => q[0]),
    vs = {};
  for (const k of canais) vs[k] = quadros.map(([, o]) => o[k] ?? repouso[k] ?? 0);
  return (t) => {
    const o = {};
    for (const k of canais) o[k] = curva(ts, vs[k], t);
    return o;
  };
}

/* passos = [[sai, chega, ondePisa, altura]]; entre um passo e outro a pata não se mexe */
function pisada(passos, z, t) {
  for (const [a, b, z1, h] of passos || []) {
    if (t <= a) break;
    if (t < b) {
      const k = (t - a) / (b - a),
        e = k * k * (3 - 2 * k),
        s = Math.sin(Math.PI * k);
      return { z: z + (z1 - z) * e, y: s * h, inc: s * (k < 0.5 ? 0.9 : 0.9 - (k - 0.5) * 2.2), dobra: s };
    }
    z = z1;
  }
  return { z, y: 0, inc: 0, dobra: 0 };
}

/* ciclo de corrida: no chão a pata anda na velocidade do solo; no ar passa do ponto e recua antes de pousar */
function passada(u, apoio, frente, tras, altura) {
  u = ((u % 1) + 1) % 1;
  if (u < apoio) {
    const k = u / apoio;
    return { z: frente + (tras - frente) * k, y: 0, inc: Math.max(0, k - 0.7) * 2, dobra: 0 };
  }
  const k = (u - apoio) / (1 - apoio),
    m = ((tras - frente) / apoio) * (1 - apoio),
    k2 = k * k,
    k3 = k2 * k,
    s = Math.sin(Math.PI * k);
  return {
    z: (2 * k3 - 3 * k2 + 1) * tras + (k3 - 2 * k2 + k) * m + (3 * k2 - 2 * k3) * frente + (k3 - k2) * m,
    y: Math.pow(s, 1.2) * altura,
    inc: k < 0.65 ? 0.6 + s * 0.6 : (1 - k) * 2.6 - 0.15 * s,
    dobra: s,
  };
}

const pulso = (t, a, b) => (t > a && t < b ? Math.sin(((t - a) / (b - a)) * Math.PI) ** 2 : 0);

export { curva, passada, pisada, pulso, roteiro };
