# Arquitetura

HTML, CSS e módulos ES, sem framework. A única dependência em tempo de execução é o [three.js](https://threejs.org), via import map.

## Fluxo de um quadro
`src/main.js` avança o tempo (`step`), atualiza os atores e efeitos, posiciona a câmera e chama a renderização.

## Modelos
Cada modelo (`src/models`) é uma árvore de juntas (`joint`) com peças primitivas penduradas. Devolve `{ root, j, contacts }`: a raiz, as juntas por nome e os pontos que encostam no chão.

As animações dependem desses nomes. Um modelo novo que mantenha os nomes e as proporções herda todas as animações.

## Animação
- Poses são dicionários `{ junta: [x, y, z] }`, interpolados por quadros-chave (`src/anim/poses.js`).
- A corrida usa IK de duas juntas para o pé não deslizar.
- `src/anim/actor.js` atrasa algumas juntas em relação às outras, mantém o contato com o chão e orienta a lâmina durante o golpe.

## Estado
O que mais de um módulo altera (modo, tremor de tela, pausa) fica em `src/core/state.js`.

## Sorteio
`rnd` usa semente fixa: o cenário sai igual a cada carregamento. A ordem dos imports em `main.js` define a ordem do sorteio.

## Testes
`npm run test:unit` testa as regras puras com `node:test`. `npm run test:e2e` abre o jogo e o arquivo do build em um Chromium sem tela e roda todas as animações. `window.__cm` expõe atalhos para testes e capturas.
