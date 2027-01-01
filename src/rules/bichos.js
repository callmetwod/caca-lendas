// Os números de cada bicho corrompido e quem aparece em cada hora da noite.

/* janela = quando a mordida vale, na animação de ataque; boca = quanto ela vai à frente do corpo; firme = não para quando apanha no meio do ataque */
const BICHOS = {
  cachorro: {
    vida: 2,
    vel: 2.7,
    alcance: 1.9,
    ataque: 'bote',
    janela: [0.76, 0.95],
    boca: 0.7,
    raio: 0.75,
    dano: 6,
    derruba: false,
    descanso: 1.2,
  },
  queixada: {
    vida: 4,
    vel: 2.1,
    alcance: 2.6,
    ataque: 'investida',
    janela: [1.1, 1.72],
    boca: 0.55,
    raio: 0.8,
    dano: 10,
    derruba: true,
    descanso: 1.9,
    firme: true,
  },
  urubu: {
    vida: 2,
    vel: 2.1,
    alcance: 1.7,
    ataque: 'mergulho',
    janela: [0.82, 1.06],
    boca: 0.3,
    raio: 0.75,
    dano: 7,
    derruba: false,
    descanso: 1.6,
  },
};
/* a noite começa com cachorro e urubu; a queixada chega depois e fica mais comum */
function sortearBicho(camada, sorte = Math.random) {
  const queixada = camada < 1 ? 0 : Math.min(0.45, 0.15 + camada * 0.1),
    s = sorte();
  if (s < queixada) return 'queixada';
  return s < queixada + (1 - queixada) * 0.6 ? 'cachorro' : 'urubu';
}

export { BICHOS, sortearBicho };
