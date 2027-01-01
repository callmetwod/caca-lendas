// Escultura em cubos: formas que enchem, cavam e pintam uma grade. Sem nada de tela.
const chave = (i, j, k) => `${i},${j},${k}`;

/* distância com sinal até um tubo de a até b (raios ra e rb), achatado de lado por sx */
const tubo =
  (a, b, ra, rb = ra, sx = 1) =>
  (x, y, z) => {
    const d = [(b[0] - a[0]) / sx, b[1] - a[1], b[2] - a[2]],
      p = [(x - a[0]) / sx, y - a[1], z - a[2]],
      h = Math.max(0, Math.min(1, (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-9)));
    return Math.hypot(p[0] - d[0] * h, p[1] - d[1] * h, p[2] - d[2] * h) - (ra + (rb - ra) * h);
  };
const bola = (c, rx, ry = rx, rz = rx) => {
  const f = (x, y, z) => (Math.hypot((x - c[0]) / rx, (y - c[1]) / ry, (z - c[2]) / rz) - 1) * Math.min(rx, ry, rz);
  return f;
};
const caixa = (min, max) => (x, y, z) => Math.max(min[0] - x, x - max[0], min[1] - y, y - max[1], min[2] - z, z - max[2]);

/* a grade de um osso. u é o lado do cubo; a célula entra se o centro dela cai dentro da forma */
function bloco(u) {
  const celulas = new Map();
  const varrer = (forma, lim, fn) => {
    const [min, max] = lim.map((p) => p.map((v) => Math.floor(v / u)));
    for (let i = min[0] - 1; i <= max[0] + 1; i++)
      for (let j = min[1] - 1; j <= max[1] + 1; j++)
        for (let k = min[2] - 1; k <= max[2] + 1; k++) if (forma((i + 0.5) * u, (j + 0.5) * u, (k + 0.5) * u) <= 0) fn(i, j, k);
  };
  const b = {
    u,
    celulas,
    encher(forma, lim, cor) {
      varrer(forma, lim, (i, j, k) => celulas.set(chave(i, j, k), { i, j, k, cor }));
      return b;
    },
    cavar(forma, lim) {
      varrer(forma, lim, (i, j, k) => celulas.delete(chave(i, j, k)));
      return b;
    },
    pintar(forma, lim, cor) {
      varrer(forma, lim, (i, j, k) => {
        const c = celulas.get(chave(i, j, k));
        if (c) c.cor = cor;
      });
      return b;
    },
    /* um cubo só, posto na mão: dente, brilho, pingo */
    ponto(x, y, z, cor) {
      const i = Math.floor(x / u),
        j = Math.floor(y / u),
        k = Math.floor(z / u);
      celulas.set(chave(i, j, k), { i, j, k, cor });
      return b;
    },
    tem: (i, j, k) => celulas.has(chave(i, j, k)),
  };
  return b;
}

/* sombra de canto: quantos vizinhos apertam este canto da face. 0 = apertado, 3 = livre */
function sombra(b, c, dir, canto) {
  const e = [0, 1, 2].filter((a) => !dir[a]),
    base = [c.i + dir[0], c.j + dir[1], c.k + dir[2]],
    lado = (a) => (canto[a] ? 1 : -1),
    ver = (eixos) => {
      const p = [...base];
      for (const a of eixos) p[a] += lado(a);
      return b.tem(...p) ? 1 : 0;
    };
  const s1 = ver([e[0]]),
    s2 = ver([e[1]]);
  return s1 && s2 ? 0 : 3 - s1 - s2 - ver(e);
}

export { bloco, bola, caixa, sombra, tubo };

/* contorno fechado num plano: dentro do contorno e na fatia de um cubo de grossura.
   eixo 0: chapa de lado, pontos [z, y]; eixo 1: chapa deitada, pontos [x, z] */
function poligono(eixo, onde, u, pontos) {
  return (x, y, z) => {
    const [a, b, c] = eixo === 0 ? [z, y, x] : [x, z, y];
    if (Math.abs(c - onde) > u * 0.5) return 1;
    let dentro = false;
    for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
      const [x1, y1] = pontos[i],
        [x2, y2] = pontos[j];
      if (y1 > b !== y2 > b && a < ((x2 - x1) * (b - y1)) / (y2 - y1) + x1) dentro = !dentro;
    }
    return dentro ? -1 : 1;
  };
}

export { poligono };
