// O que o jogo precisa saber de cada animação pronta.
// hit = instante do dano; solta = quando o jogador volta a mandar; smear = risco da lâmina; vel = velocidade do passo.
import { roteiro } from './curvas.js';

const rolamento = roteiro([
  [0, { z: 0 }],
  [0.12, { z: 0.25 }],
  [0.58, { z: 2 }],
  [0.95, { z: 2.1 }],
]);
const METAS_CACADOR = {
  parado: { loop: true },
  caminhar: { loop: true, vel: 0.95 },
  correr: { loop: true, vel: 4.2, arma: [0.5, 0, 0], passos: [0.05, 0.38] },
  talho: { hit: 0.22, solta: 0.72, smear: [[0.13, 0.27]], poeira: [0.26] },
  combo: {
    hit: 0.22,
    braco: [-0.15, 0.12],
    smear: [
      [0.13, 0.27],
      [0.65, 0.78],
      [1.47, 1.65],
    ],
    poeira: [0.26, 0.78],
    onda: [1.64],
  },
  golpe_pesado: { hit: 0.7, solta: 1.3, braco: [-0.3, 0], arma: [0.25, 0, 0], smear: [[0.57, 0.74]], onda: [0.74] },
  tiro: { hit: 0.1, solta: 0.5, tiro: 0.1 },
  rolar: { solta: 0.72, arma: [0.5, 0, 0], vulto: [0.1, 0.5], poeira: [0.32, 0.55], extra: (t) => ({ desvio: [0, 0, rolamento(t).z] }) },
};
const METAS_SACI = {
  parado: { loop: true },
  garrada: { hit: 0.75, smear: [[0.67, 0.77]], poeira: [0.64, 0.8] },
};

export { METAS_CACADOR, METAS_SACI };
