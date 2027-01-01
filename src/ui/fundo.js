// Fundo do mapa e do menu: breu com manchas de tinta e a lua descendo, pintado em bloco grande.
let pronto = '';
function fundoDoMapa() {
  if (pronto) return pronto;
  const W = 96,
    H = 192,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  let s = 7;
  const sorte = () => (s = (s * 48271) % 2147483647) / 2147483647;
  x.fillStyle = '#0b0a10';
  x.fillRect(0, 0, W, H);
  const mancha = (cx, cy, r, cor) => {
    x.fillStyle = cor;
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) if (Math.hypot(i, j) < r * (0.7 + sorte() * 0.45)) x.fillRect(cx + i, cy + j, 1, 1);
  };
  for (let i = 0; i < 70; i++) mancha(sorte() * W, sorte() * H, 3 + Math.floor(sorte() * 11), i % 3 ? '#15131c55' : '#231a1c44');
  /* três fachos de luar vindos do alto */
  for (const [px, larg, fim] of [
    [9, 12, 70],
    [68, 9, 96],
    [84, 5, 58],
  ])
    for (let y = 0; y < fim; y++) {
      x.fillStyle = `rgba(196,188,214,${0.38 * (1 - y / fim)})`;
      for (let i = 0; i < larg; i++) if (sorte() < 0.85) x.fillRect(px + i + Math.floor(y / 11), y, 1, 1);
    }
  /* galhos secos nas beiradas */
  x.fillStyle = '#040306';
  const galho = (px, py, ang, n, g) => {
    for (let i = 0; i < n; i++) {
      px += Math.cos(ang);
      py += Math.sin(ang);
      ang += (sorte() - 0.5) * 0.5;
      x.fillRect(Math.round(px), Math.round(py), g, g);
      if (g > 1 && sorte() < 0.12) galho(px, py, ang + (sorte() < 0.5 ? -1 : 1), n - i - 2, g - 1);
    }
  };
  for (let y = 30; y < H; y += 34) {
    galho(0, y + sorte() * 20, -0.7, 10 + sorte() * 12, 3);
    galho(W - 2, y + sorte() * 30, Math.PI + 0.7, 10 + sorte() * 12, 3);
  }
  /* riscos de simpatia em vermelho, soltos pelas beiradas */
  x.fillStyle = '#8c1f1a';
  const riscos = [
    ['..#..', '#####', '..#..', '..#..', '..#..'],
    ['#...#', '#...#', '#...#', '.#.#.', '..#..'],
    ['.###.', '#.#.#', '.###.'],
  ];
  [
    [14, 38],
    [82, 66],
    [9, 104],
    [86, 130],
    [16, 152],
  ].forEach(([px, py], n) => riscos[n % 3].forEach((l, j) => [...l].forEach((p, i) => p === '#' && x.fillRect(px + i, py + j, 1, 1))));
  return (pronto = `url(${c.toDataURL()})`);
}

export { fundoDoMapa };
