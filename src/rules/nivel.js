// O desenho de um nível sem nada de tela: clareiras numa grade, ligadas por trilhas.

/* y cresce para o norte (o fundo da tela); o ângulo é o da porta na clareira */
const LADOS = {
  n: { dx: 0, dy: 1, ang: Math.PI, oposto: 's' },
  s: { dx: 0, dy: -1, ang: 0, oposto: 'n' },
  l: { dx: 1, dy: 0, ang: Math.PI / 2, oposto: 'o' },
  o: { dx: -1, dy: 0, ang: -Math.PI / 2, oposto: 'l' },
};

/* de 3 a 5 clareiras em árvore: começa embaixo, nunca desce além da entrada, e o fim é a mais longe */
function gerarNivel(sorte = Math.random) {
  const total = 3 + Math.floor(sorte() * 3),
    salas = [{ x: 0, y: 0, portas: {}, pai: -1, fundo: 0 }];
  while (salas.length < total) {
    const livres = [];
    salas.forEach((sala, i) => {
      for (const lado of ['n', 'l', 'o']) {
        const x = sala.x + LADOS[lado].dx,
          y = sala.y + LADOS[lado].dy;
        if (!salas.some((s) => s.x === x && s.y === y)) livres.push({ i, lado, x, y });
      }
    });
    /* prefere crescer a partir da última, para o nível ter comprimento */
    const ponta = livres.filter((l) => l.i === salas.length - 1),
      grupo = ponta.length && sorte() < 0.7 ? ponta : livres,
      v = grupo[Math.floor(sorte() * grupo.length)];
    salas.push({ x: v.x, y: v.y, portas: { [LADOS[v.lado].oposto]: v.i }, pai: v.i, fundo: salas[v.i].fundo + 1 });
    salas[v.i].portas[v.lado] = salas.length - 1;
  }
  const fim = salas.reduce((m, s, i) => (s.fundo > salas[m].fundo ? i : m), 0);
  /* o caminho da entrada até o fim, para as pegadas */
  const caminho = [fim];
  while (salas[caminho[0]].pai >= 0) caminho.unshift(salas[caminho[0]].pai);
  const meio = salas.map((_, i) => i).filter((i) => i !== 0 && i !== fim),
    polvora = meio.length ? meio[Math.floor(sorte() * meio.length)] : -1;
  return { salas, fim, caminho, polvora };
}

/* quantos bichos cada clareira solta, pelo tipo de parada e pela hora */
function bichosDaSala(tipo, camada, indice, fim) {
  if (tipo === 'pista') return indice === 0 ? 0 : 1 + Math.floor(camada / 2);
  return Math.min(5, 2 + Math.floor(camada / 2) + (indice === fim ? 1 : 0));
}

export { LADOS, bichosDaSala, gerarNivel };
