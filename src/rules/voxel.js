// A parte pura dos voxels: juntar amostras em cubos e saber quais faces aparecem.
/* cada face: a direção do vizinho e os quatro cantos, no sentido anti-horário visto de fora */
const LADOS_CUBO = [
  {
    dir: [1, 0, 0],
    cantos: [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1],
    ],
  },
  {
    dir: [-1, 0, 0],
    cantos: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
  },
  {
    dir: [0, 1, 0],
    cantos: [
      [0, 1, 0],
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
    ],
  },
  {
    dir: [0, -1, 0],
    cantos: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  },
  {
    dir: [0, 0, 1],
    cantos: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  },
  {
    dir: [0, 0, -1],
    cantos: [
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  },
];

function grade() {
  const celulas = new Map(),
    cheias = new Set(),
    dentro = new Set();
  const chave = (x, y, z) => `${x},${y},${z}`;
  return {
    celulas,
    cheias,
    somar(x, y, z, area, cor) {
      const k = chave(x, y, z);
      let c = celulas.get(k);
      if (!c) celulas.set(k, (c = { x, y, z, area: 0, soma: [0, 0, 0] }));
      c.area += area;
      for (let i = 0; i < 3; i++) c.soma[i] += cor[i] * area;
    },
    tem: (c, d) => cheias.has(chave(c.x + d[0], c.y + d[1], c.z + d[2])),
    chave,
    oco: (c, d) => dentro.has(chave(c.x + d[0], c.y + d[1], c.z + d[2])),
    dentro,
  };
}

/* o miolo de uma peça fechada: vazio que não se alcança de fora. As faces voltadas para ele nunca aparecem */
function miolo(g, lista) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (const c of lista)
    [c.x, c.y, c.z].forEach((v, i) => {
      min[i] = Math.min(min[i], v - 1);
      max[i] = Math.max(max[i], v + 1);
    });
  const vol = max.reduce((t, v, i) => t * (v - min[i] + 1), 1);
  if (!lista.length || vol > 400000) return;
  const fora = new Set(),
    fila = [min];
  fora.add(g.chave(...min));
  while (fila.length) {
    const p = fila.pop();
    for (const { dir } of LADOS_CUBO) {
      const q = p.map((v, i) => v + dir[i]);
      if (q.some((v, i) => v < min[i] || v > max[i])) continue;
      const k = g.chave(...q);
      if (fora.has(k) || g.cheias.has(k)) continue;
      fora.add(k);
      fila.push(q);
    }
  }
  for (let x = min[0]; x <= max[0]; x++)
    for (let y = min[1]; y <= max[1]; y++)
      for (let z = min[2]; z <= max[2]; z++) {
        const k = g.chave(x, y, z);
        if (!fora.has(k) && !g.cheias.has(k)) g.dentro.add(k);
      }
}

/* vira cubo a célula com superfície suficiente: fio fino demais some em vez de engordar a silhueta.
   Uma peça minúscula (um olho) nunca some inteira: fica o cubo mais cheio. */
function cubos(g, minimo) {
  let lista = [...g.celulas.values()].filter((c) => c.area >= minimo);
  if (!lista.length && g.celulas.size) lista = [[...g.celulas.values()].reduce((a, b) => (b.area > a.area ? b : a))];
  for (const c of lista) {
    g.cheias.add(g.chave(c.x, c.y, c.z));
    c.cor = c.soma.map((s) => s / c.area || 0);
  }
  miolo(g, lista);
  return lista;
}

export { LADOS_CUBO, cubos, grade };

/** Pequena variação de tom, sempre a mesma para o mesmo cubo: sem ela uma peça reta vira uma viga lisa. */
export function tom(x, y, z, forca = 0.55) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return 1 + (((h >>> 16) & 255) / 255 - 0.5) * forca;
}
