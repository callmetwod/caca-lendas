// Texturas dos botões do menu, pintadas em bloco grande: tábua, couro e ferro.
function textura(w, h, riscos, comprimento, semente) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  let s = semente;
  const sorte = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < riscos; i++) {
    x.fillStyle = sorte() < 0.5 ? '#0004' : '#fff1';
    x.fillRect(Math.floor(sorte() * w), Math.floor(sorte() * h), 1 + Math.floor(sorte() * comprimento), 1);
  }
  return `url(${c.toDataURL()})`;
}

/* pingos que descem (sangue) ou tufos que caem por cima (musgo): colunas de blocos repetidas */
function franja(cor, alturas) {
  const c = document.createElement('canvas');
  c.width = alturas.length;
  c.height = Math.max(...alturas);
  const x = c.getContext('2d');
  x.fillStyle = cor;
  alturas.forEach((h, i) => x.fillRect(i, 0, 1, h));
  return `url(${c.toDataURL()})`;
}

const texturas = () => ({
  sangue: franja('#8f201b', [1, 1, 2, 5, 5, 2, 1, 1, 1, 3, 3, 1, 1, 1, 1, 4, 2, 1, 1, 1, 1, 2, 1, 1]),
  musgo: franja('#5f7a34', [3, 2, 2, 4, 3, 1, 1, 2, 5, 4, 2, 1, 1, 3, 3, 2, 1, 2, 4, 2, 1, 1, 2, 3]),
  madeira: textura(90, 30, 110, 18, 11),
  couro: textura(90, 40, 700, 2, 23),
  ferro: textura(90, 40, 260, 3, 47),
});

export { texturas };
