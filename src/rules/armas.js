// As duas armas do caçador: o facão, que corta sozinho, e o bacamarte, com pouca bala. Só números.

const FACAO = { alcance: 1.5, recarga: 1.15, recargaPesado: 3.5 };
const BACAMARTE = { alcance: 6, recarga: 0.9, balas: 3 };

/* o chumbo abre em leque: pega tudo que estiver no cone, mais forte de perto. Devolve 0 se não pega */
function danoDoTiro(dist, cos) {
  if (dist > BACAMARTE.alcance || (cos < 0.74 && dist > 0.7)) return 0;
  return dist < 2.6 ? 5 : 3;
}
/* bala que entra no bornal: nunca passa do que cabe */
const carregar = (tem, quantas = 1) => Math.min(BACAMARTE.balas, tem + quantas);

export { BACAMARTE, FACAO, carregar, danoDoTiro };
