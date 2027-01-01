// O lampião que mostra a vida: óleo no vidro e chama que encolhe, desenhados em blocos.
const P = (x, cor, a, b, l, h) => {
  x.fillStyle = cor;
  x.fillRect(a, b, l, h);
};
function desenharLampiao(c, vida, t) {
  const x = c.getContext('2d');
  x.clearRect(0, 0, 26, 36);
  const ferro = '#4a3c32',
    claro = '#8a7156',
    escuro = '#211914';
  /* alça e tampa */
  P(x, ferro, 9, 0, 8, 1);
  P(x, ferro, 7, 1, 2, 2);
  P(x, ferro, 17, 1, 2, 2);
  P(x, ferro, 6, 3, 1, 5);
  P(x, ferro, 19, 3, 1, 5);
  P(x, claro, 11, 3, 4, 2);
  P(x, ferro, 9, 5, 8, 2);
  P(x, claro, 7, 7, 12, 1);
  P(x, ferro, 6, 8, 14, 2);
  /* vidro */
  P(x, '#0d0a0a', 6, 10, 14, 18);
  P(x, ferro, 5, 10, 1, 18);
  P(x, ferro, 20, 10, 1, 18);
  /* óleo: nível exato da vida */
  const oleo = Math.round(vida * 16);
  const mal = vida <= 0.3;
  P(x, mal ? '#6a120c' : '#7a3a10', 6, 28 - oleo, 14, oleo);
  if (oleo) P(x, mal ? '#c22a18' : '#d07a1e', 6, 28 - oleo, 14, 1);
  /* chama: tamanho pela vida, tremendo mais quando está no fim */
  if (vida > 0) {
    const treme = Math.sin(t * 13) + Math.sin(t * 29) * 0.6,
      alt = Math.max(3, Math.round(4 + vida * 10 + treme * (mal ? 1.4 : 0.8))),
      base = 26,
      s = Math.round(Math.sin(t * 7));
    for (let i = 0; i < alt; i++) {
      const k = i / alt,
        l = Math.max(1, Math.round((1 - k) * (2.4 + vida * 2.4) * (k < 0.2 ? 0.8 : 1)));
      const d = k > 0.6 ? s : 0;
      P(x, mal ? '#e0401c' : '#ff8a1e', 13 - l + d, base - i, l * 2, 1);
      if (l > 1 && k < 0.7) P(x, mal ? '#ffa040' : '#ffe08a', 13 - l + 1 + d, base - i, l * 2 - 2, 1);
    }
  }
  /* grade e base */
  P(x, '#ffffff22', 8, 11, 1, 15);
  P(x, claro, 5, 28, 16, 1);
  P(x, ferro, 4, 29, 18, 4);
  P(x, escuro, 6, 30, 14, 1);
  P(x, claro, 3, 33, 20, 1);
  P(x, escuro, 4, 34, 18, 2);
}

export { desenharLampiao };
