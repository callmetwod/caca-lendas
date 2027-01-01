// Onde cada parada fica no mapa, em porcentagem. O desvio é fixo por posição, para o desenho não dançar.
const DESVIO = [0, 4, -4, 3, -3];

/* camada -1 é o acampamento; a última é o Saci */
function posicao(camada, i, quantos, camadas) {
  const meio = camada < 0 || camada === camadas,
    x = meio ? 50 : ((i + 0.5) / quantos) * 88 + 6 + DESVIO[(camada * 2 + i) % DESVIO.length],
    passo = 84 / (camadas + 1),
    y = 92 - (camada + 1) * passo + (meio ? 0 : DESVIO[(camada + i * 3) % DESVIO.length] * 0.25);
  return { x, y };
}

export { posicao };
