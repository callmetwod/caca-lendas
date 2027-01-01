# Caça-Lendas

[![testes](https://github.com/callmetwod/caca-lendas/actions/workflows/ci.yml/badge.svg)](https://github.com/callmetwod/caca-lendas/actions/workflows/ci.yml)

Roguelite de horror com o folclore brasileiro. Celular primeiro, no navegador, em 3D com personagens em voxel esculpido e imagem pixelada, sem nenhum arquivo de arte: modelos, cenário e animações são feitos só com código.

Um jogo da **Pé Virado Jogos**.

| O caçador | O golpe | O Saci |
| --- | --- | --- |
| ![Caçador com chapéu de couro, sobretudo, facão de gancho e bacamarte](docs/media/cacador.jpg) | ![Golpe de facão visto pela câmera do jogo](docs/media/golpe.jpg) | ![Saci em versão de horror](docs/media/saci.jpg) |

## Em que pé está

**Protótipo.** A aba Caçada já dá para jogar em rascunho: escolha o caminho no mapa da noite, arraste o dedo para andar (ou WASD, espaço esquiva, J golpe pesado, K tiro), ataque com o facão sem apertar nada, guarde o tiro para segurar o Saci, junte pistas no caderno e prenda o Saci na garrafa. As outras abas mostram cada animação. Progressão e mais lendas são os próximos passos do [roadmap](ROADMAP.md).

## Rodar

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
git clone https://github.com/callmetwod/caca-lendas.git
cd caca-lendas
npm start          # abre em http://localhost:8080
```

O `npm start` não exige instalar nada. O three.js vem de CDN, então é preciso estar online.

```bash
npm install                      # ferramentas de teste e build
npx playwright install chromium  # navegador usado pelo teste, só na primeira vez
npm run check                    # formatação, lint, testes unitários e de navegador
npm run build                    # gera dist/caca-lendas.html, o jogo num arquivo só
```

## Como o código está organizado

```
src/
  core/    renderizador, cena, estado e ferramentas de modelagem
  world/   cenário
  models/  caçador, Saci e bichos, esculpidos em cubos sobre juntas
  anim/    poses, IK das pernas e o ator que dá vida aos modelos
  fx/      sangue, poeira, redemoinho e riscos dos golpes
  render/  passada pixelada e contorno opcional
  ui/      botões, ícones, ajustes e giro da câmera
  rules/   regras puras (mapa da noite, caderno, ajustes)
  game/    atores, roteiro do confronto, caçada e telas dela
assets/    fontes livres
scripts/   servidor local e build
tests/     unit (regras puras) e e2e (navegador)
docs/      design, arte, arquitetura e roadmap
```

Detalhes em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). A ideia do jogo em uma página: [docs/CONCEITO.md](docs/CONCEITO.md).

## Pode usar o código?

Pode, com uma condição simples: **use para fazer o seu jogo, não para vender o nosso**.

- ✅ Estudar, modificar e usar partes do código nos seus projetos, inclusive comerciais.
- ✅ Vender o **seu** jogo, com os créditos da Pé Virado.
- ❌ Vender, publicar ou redistribuir o Caça-Lendas como está ou com mudanças superficiais.
- ❌ Usar os nomes "Caça-Lendas" e "Pé Virado" como se fossem seus.

Crédito sugerido:

> Usa código de Caça-Lendas, da Pé Virado Jogos (https://github.com/callmetwod/caca-lendas)

O texto que vale é o da [LICENSE](LICENSE). Por ter essas restrições, o projeto é de **código disponível** (*source-available*), e não open source no sentido da OSI.

## Uso de IA

Este jogo é feito com ajuda de IA (Claude) na programação, na modelagem por código e na documentação. A direção e as decisões são do autor.

## In English

Caça-Lendas ("Legend Hunters") is a mobile-first horror roguelite built on Brazilian folklore, rendered as pixelated 3D with sculpted voxel characters, with all art generated in code. It is currently a prototype. The code is source-available: you may reuse and adapt it in your own distinct games, commercial ones included, with credit to Pé Virado Jogos. You may not sell or redistribute this game as it is. See [LICENSE](LICENSE).
