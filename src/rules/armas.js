// As armas: como cada uma ataca. Só números, para dar para testar e balancear.

const ARMAS = {
  facao: { nome: 'Facão', pesado: 'Golpe pesado', curto: 'Pesado', alcance: 1.5, recarga: 1.15, recargaPesado: 3.5 },
  bacamarte: { nome: 'Bacamarte', pesado: 'Carga dupla', curto: 'Carga', alcance: 4.2, recarga: 1.9, recargaPesado: 4 },
};

const sortearArma = (sorte = Math.random) => (sorte() < 0.5 ? 'facao' : 'bacamarte');
const outraArma = (id) => (id === 'facao' ? 'bacamarte' : 'facao');

/* o chumbo abre em leque: pega tudo que estiver no cone, mais forte de perto. Devolve 0 se não pega */
function danoDoTiro(dist, cos, cheio) {
  const alcance = cheio ? 6 : 5,
    abertura = cheio ? 0.74 : 0.84;
  if (dist > alcance || (cos < abertura && dist > 0.7)) return 0;
  const perto = dist < 2.6;
  if (cheio) return perto ? 5 : 3;
  return perto ? 2 : 1;
}

export { ARMAS, danoDoTiro, outraArma, sortearArma };
