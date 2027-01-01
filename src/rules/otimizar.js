// A parte pura da otimização: em que ladrilho do mapa um triângulo cai.

/** Chave do ladrilho pelo centro do triângulo. */
export const ladrilho = (x, z, lado) => `${Math.floor(x / lado)},${Math.floor(z / lado)}`;
