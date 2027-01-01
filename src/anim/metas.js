// O que o jogo precisa saber de cada animação pronta: laço, velocidade do passo, impacto e risco da lâmina.
const METAS_CACADOR = {
  parado: { loop: true },
  caminhar: { loop: true, vel: 0.95 },
  correr: { loop: true, vel: 4.2, arma: [0.5, 0, 0], passos: [0.05, 0.38] },
  talho: { smear: [[0.13, 0.27]], poeira: [0.26] },
  combo: {
    braco: [-0.15, 0.12],
    smear: [
      [0.13, 0.27],
      [0.65, 0.78],
      [1.47, 1.65],
    ],
    poeira: [0.26, 0.78],
    onda: [1.64],
  },
  golpe_pesado: { braco: [-0.3, 0], arma: [0.25, 0, 0], smear: [[0.57, 0.74]], onda: [0.74] },
  tiro: { tiro: 0.1 },
  esquiva: { arma: [0.5, 0, 0], vulto: [0.1, 0.5], poeira: [0.32, 0.55] },
  apanhar: {},
  morrer: { drop: 0.95, poeira: [1.05] },
};
const METAS_SACI = {
  parado: { loop: true },
  garrada: { smear: [[0.5, 0.64]], poeira: [0.62] },
  apanhar: {},
};

export { METAS_CACADOR, METAS_SACI };
