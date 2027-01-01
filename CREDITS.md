# Créditos

Caça-Lendas é um jogo da Pé Virado Jogos, feito com ajuda de IA (Claude).

Modelos e cenário são código próprio. Parte das animações é adaptada dos pacotes listados abaixo. O jogo ainda não tem música, efeitos sonoros ou imagens de terceiros. Os sons virão de bancos com licença livre, e cada um será listado aqui com autor e licença.

# Animações

De [Quaternius](https://quaternius.com), licença CC0 1.0 (domínio público; o crédito é por gratidão):

- [Ultimate Animated Animal Pack](https://quaternius.com/packs/ultimateanimatedanimals.html): andar e correr do lobo (cachorro-do-mato) e andar do touro (queixada).
- [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) 1 e 2, edição gratuita: caçador e tronco do Saci.

Os modelos desses pacotes não são usados. `scripts/animacoes.js` converte os movimentos para os esqueletos do jogo.

# Fontes

Licença SIL Open Font License 1.1 (texto em `assets/fontes/OFL-1.1.txt`), via [Fontsource](https://fontsource.org):

- [Almendra](https://fontsource.org/fonts/almendra), de Ana Sanfelippo: visual Lampião.
- [Alfa Slab One](https://fontsource.org/fonts/alfa-slab-one), de JM Solé: visual Cordel.
- [IM Fell English SC](https://fontsource.org/fonts/im-fell-english-sc), de Igino Marini: visual Prata.

# Componentes de terceiros

## three.js
Renderização 3D. Carregado de CDN no jogo e instalado via npm para os testes.
Licença MIT. Copyright © three.js authors. https://github.com/mrdoob/three.js

## Ferramentas de desenvolvimento
Não fazem parte do jogo: [esbuild](https://github.com/evanw/esbuild) (MIT) e
[Playwright](https://github.com/microsoft/playwright) (Apache-2.0).
