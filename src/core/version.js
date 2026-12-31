// Versão do jogo e o que mudou, em linguagem de quem joga. Manter igual ao package.json.
const VERSION = '0.4.0';

const NEWS = [
  {
    version: '0.4.0',
    items: [
      'Mapa da noite: escolha o caminho entre pista, mata fechada e mascate antes de encarar o Saci.',
      'Caderno do caçador: o que você aprende sobre o Saci continua anotado mesmo se morrer.',
      'Patacas, remédio e melhorias para a caçada.',
    ],
  },
  {
    version: '0.3.0',
    items: [
      'Caçada (rascunho): siga as pegadas, ache três sinais, assobie e prenda o Saci na garrafa.',
      'Saci maior, com cara de chefe, e um pulo novo.',
      'Corrida do caçador com o corpo todo; facão não atravessa mais o corpo nos golpes.',
    ],
  },
  {
    version: '0.2.0',
    items: [
      'Caçador com novo visual: sobretudo, chapéu de couro, facão de gancho e bacamarte.',
      'Botões maiores e esta tela de novidades.',
    ],
  },
  { version: '0.1.0', items: ['Primeiro teste de arte: caçador, Saci e confronto automático.'] },
];

export { NEWS, VERSION };
