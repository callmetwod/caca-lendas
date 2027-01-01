// A parte pura da otimização: em que ladrilho do mapa um triângulo cai.

/** Chave do ladrilho pelo centro do triângulo. */
export const ladrilho = (x, z, lado) => `${Math.floor(x / lado)},${Math.floor(z / lado)}`;

/** Versão leve de uma malha sem mexer nos vértices: junta os que caem na mesma célula (e no mesmo osso)
 *  e devolve só os índices dos triângulos que sobram. */
export function simplificar(pos, osso, celula) {
  const dono = new Map(),
    feitos = new Set(),
    indices = [];
  const de = (v) => {
    const chave = `${osso(v)}|${[0, 1, 2].map((e) => Math.floor(pos[v * 3 + e] / celula)).join(',')}`;
    if (!dono.has(chave)) dono.set(chave, v);
    return dono.get(chave);
  };
  for (let t = 0; t < pos.length / 3; t += 3) {
    const [a, b, c] = [de(t), de(t + 1), de(t + 2)];
    if (a === b || b === c || a === c) continue;
    const igual = [a, b, c].sort((x, y) => x - y).join(',');
    if (feitos.has(igual)) continue;
    feitos.add(igual);
    indices.push(a, b, c);
  }
  return indices;
}
