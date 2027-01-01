// A parte pura dos cubos: as faces de um cubo e o tom de cada um.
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

export { LADOS_CUBO };

/** Pequena variação de tom, sempre a mesma para o mesmo cubo: sem ela uma peça reta vira uma viga lisa. */
export function tom(x, y, z, forca = 0.55) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return 1 + (((h >>> 16) & 255) / 255 - 0.5) * forca;
}
