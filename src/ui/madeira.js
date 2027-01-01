// A tábua dos botões do menu, pintada em bloco grande.
function tabua(base, veio) {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 20;
  const x = c.getContext('2d');
  let s = 11;
  const sorte = () => (s = (s * 48271) % 2147483647) / 2147483647;
  x.fillStyle = base;
  x.fillRect(0, 0, 96, 20);
  for (let i = 0; i < 90; i++) {
    x.fillStyle = veio[i % veio.length];
    x.fillRect(Math.floor(sorte() * 96), Math.floor(sorte() * 20), 3 + Math.floor(sorte() * 14), 1);
  }
  x.fillStyle = '#0006';
  x.fillRect(0, 17, 96, 3);
  x.fillStyle = '#fff2';
  x.fillRect(0, 0, 96, 1);
  return `url(${c.toDataURL()})`;
}

export { tabua };
