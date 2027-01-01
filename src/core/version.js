// Versão do jogo e o que mudou, em linguagem de quem joga. Manter igual ao package.json.
const VERSION = '0.24.0';

const NEWS = [
  {
    version: '0.24.0',
    items: ['Menu com os quadros de objetos e o destaque em vermelho-sangue'],
  },
  {
    version: '0.23.0',
    items: ['Menu e janelas novos: filete de prata, facho dourado e quadros com objetos', 'Duas arrumações de menu para comparar'],
  },
  {
    version: '0.22.0',
    items: ['Dez estilos de botão no menu, com setas para trocar', 'Ícones coloridos'],
  },
  {
    version: '0.21.0',
    items: ['Menu na mata fechada, com o cachorro passando', 'Três estilos de botão para comparar (botão no canto)'],
  },
  {
    version: '0.20.0',
    items: ['Menu inicial', 'Mapa da noite novo, em tela cheia: toque para olhar e depois siga', 'Contorno agora vem ligado'],
  },
  {
    version: '0.19.0',
    items: ['Ajustes: Luz simples (já vem ligada) e Bonecos leves, para o jogo rodar mais liso'],
  },
  {
    version: '0.18.0',
    items: [
      'Ajustes: dá para desligar sombra e contorno em celular fraco',
      'Botão "Bonecos leves" na aba Cenários: sombra e contorno com menos triângulos',
    ],
  },
  {
    version: '0.17.0',
    items: [
      'O teste do aparelho agora mostra o que pesa',
      'Botão "Luz simples" para comparar',
      'Nome das abas não corta mais com letra grande',
    ],
  },
  {
    version: '0.16.0',
    items: [
      'A cor voltou como era antes',
      'Conserto da otimização, que deixava alguns cenários mais lentos no celular',
      'O teste do aparelho mede também sem sombra',
    ],
  },
  {
    version: '0.15.0',
    items: [
      'Visual sem cor, só o sangue fica vermelho (dá para voltar a cor no botão)',
      'Cenário otimizado: junta em blocos, só desenha o que está na tela e corta sombra de longe',
      'Medidor de desempenho e teste do aparelho na aba Cenários',
    ],
  },
  {
    version: '0.14.0',
    items: ['Aba "Cenários": bambuzal, tapera, cruzeiro e brejo em voxel, para escolher. A caçada ainda usa a mata antiga.'],
  },
  {
    version: '0.13.0',
    items: [
      'Caçador, Saci, cachorro-do-mato, queixada e urubu refeitos em cubos esculpidos, mais grotescos.',
      'Facão numa mão e bacamarte na outra: o facão ataca sozinho, o tiro é no botão.',
      'O tiro tem pouca munição e segura o Saci no chão. Bolsa de pólvora no toco e no mascate.',
      'Saiu a comparação entre liso e cubos.',
    ],
  },
  {
    version: '0.12.0',
    items: [
      'Aba "A × B": o Saci dos dois jeitos, lado a lado, com as mesmas animações.',
      'Saci liso com boca nova (gengiva e dentes tortos), costelas expostas e mais sangue.',
      'Saci em cubos esculpido do zero, dente por dente, com a mão furada e as costelas de fora.',
    ],
  },
  {
    version: '0.11.0',
    items: [
      'Modelos em cubos para comparar: Liso, 16, 32 e 64. Troque no começo da caçada ou nos Ajustes.',
      'Na vitrine, o botão Perto aproxima para ver os cubos.',
      'Visual oficial escolhido: luz Breu e tela gótica (Prata). Os outros saíram.',
    ],
  },
  {
    version: '0.10.0',
    items: [
      'Tela de jogo nova em três visuais para comparar: Lampião, Cordel e Prata. Troque no começo da caçada ou nos Ajustes.',
      'Três luzes para a mata: Breu, Luar e Fogueira.',
      'Controles novos: o manche segue o dedo, um peteleco na tela esquiva, e o segundo dedo esquiva sem parar de andar.',
      'Pausa e Ajustes: lado e tamanho dos botões, esquiva por botão ou deslizando, tremor e vibração.',
      'Seta vermelha avisa de bicho fora da tela.',
    ],
  },
  {
    version: '0.9.0',
    items: [
      'Cada personagem ficou com a melhor animação: as prontas onde ganharam, as nossas no resto.',
      'A caçada agora tem cachorro-do-mato, queixada e urubu de verdade, cada um com o seu ataque.',
      'Esquiva: andando, o caçador rola para onde você aponta; parado, salta para trás.',
      'O Saci encara você, e ninguém mais afunda na terra.',
    ],
  },
  {
    version: '0.8.0',
    items: [
      'Caçador e Saci refeitos com pele contínua. O casaco, o lenço e as tripas balançam de verdade.',
      'Teste com animações prontas: golpes, rolagem, tiro, corrida e morte do caçador; galope, andar e ataque dos bichos. O botão Animação pronta troca entre elas e as nossas.',
      'Patas novas no cachorro-do-mato e na queixada.',
    ],
  },
  {
    version: '0.7.0',
    items: [
      'Cachorro-do-mato, queixada e urubu refeitos do zero: pele contínua, pelo, penas e feridas de verdade.',
      'Animações novas: galope, bote, investida, mergulho e mortes com peso. Rabo, orelha, língua e tripa balançam sozinhos.',
    ],
  },
  {
    version: '0.6.0',
    items: [
      'Aba Bichos: cachorro-do-mato, queixada e urubu corrompidos, cada um com o seu ataque, o tombo e a morte.',
      'Os botões de animação passam de lado, para não cobrir o modelo.',
    ],
  },
  {
    version: '0.5.0',
    items: [
      'Pista e mata fechada viraram níveis: clareiras ligadas por trilhas, com minimapa. O mato só abre quando a clareira fica limpa.',
      'Bacamarte: atira em leque de longe. A noite começa com ele ou com o facão, e dá para trocar achando a outra arma.',
      'Com o celular em pé, a câmera fica mais afastada.',
    ],
  },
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
