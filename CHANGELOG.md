# Mudanças

Segue o formato [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## 0.24.0
- Menu escolhido: Relíquias. O dourado virou vermelho-sangue no menu e nas janelas.

## 0.23.0
- Menu em duas arrumações (Lista e Relíquias), inspirado em interfaces góticas: filete de prata próprio, facho dourado e objetos em voxel.
- Janelas (ajustes, caderno e as da caçada) com o mesmo visual.

## 0.22.0
- Menu com a construção do Arcana (botão principal e quadrados com ícone colorido) em dez materiais, com setas temporárias para trocar.

## 0.21.0
- Menu numa mata fechada, só com o caçador; o cachorro atravessa a trilha de tempos em tempos.
- Três estilos de botão para escolher (Tábuas, Riscado, Losangos), com botão temporário de troca.

## 0.20.0
- Menu inicial sobre a tapera, com Caçar, Caderno, Ajustes, Ateliê (telas de teste) e Novidades.
- Mapa da noite em tela cheia: losangos, trilhas tracejadas, acampamento e marcador; toque escolhe, botão segue.
- Contorno ligado por padrão.

## 0.19.0
- Luz simples e Bonecos leves viram opções nos Ajustes. Luz simples vem ligada.

## 0.18.0
- Sombra e contorno nos Ajustes.
- Versão leve dos bonecos só na sombra e no contorno, com botão para comparar.

## 0.17.0
- Teste do aparelho por parte (sombra, contorno, luz, resolução, bonecos, cenário, lógica).
- Botão de luz simples (Lambert) na aba Cenários.
- Máscara do contorno só é desenhada quando usada.
- Abas quebram em duas linhas quando o nome não cabe.

## 0.16.0
- Saiu o filtro sem cor.
- Cenário assado: direção da face alinhada em 4 bytes e sombra de um lado só.
- Teste do aparelho também mede sem sombra.

## 0.15.0
- Visual sem cor com o vermelho preservado, e botão para alternar.
- Cenário assado em blocos por ladrilho, sem faces viradas para o chão, sombra só perto e bambu de longe mais grosso.
- Medidor de desempenho e teste do aparelho na aba Cenários.

## [0.14.0] - 2027-01-01

### Adicionado
- Aba "Cenários" com quatro opções em voxel: bambuzal, tapera de pau a pique, cruzeiro de beira de estrada e brejo, cada um com a própria luz. A caçada ainda usa a mata antiga.

## [0.13.0] - 2027-01-01

### Mudado
- Todos os personagens refeitos em cubos esculpidos por código, nos mesmos ossos, com mais gore. O mundo continua liso.
- Facão e bacamarte juntos: o facão ataca sozinho e o tiro é um botão (tecla K) com pouca munição, que segura o Saci no chão.
- O toco de arma virou bolsa de pólvora, e o mascate vende munição.

### Removido
- Modelos lisos, voxelizador automático, aba "A × B" e a troca de modelo. Continuam no histórico do git.

## [0.12.0] - 2027-01-01

### Adicionado
- Saci esculpido em cubos por código (não convertido), nos mesmos ossos do liso: animações, ataque e desmembramento valem para os dois.
- Aba "A × B" para comparar lado a lado no cenário liso.

### Mudado
- Saci liso: boca refeita com gengiva em arco e dentes com raiz, costelas expostas, carne no ombro e sangue; olhos menores e sem os riscos vermelhos na cara.

## [0.11.0] - 2027-01-01

### Adicionado
- Versão em voxel gerada por código, em três resoluções (16, 32 e 64 cubos de altura no caçador), trocável com o jogo rodando. Cada cubo segue um osso só, então as animações e o desmembramento continuam os mesmos.
- Cenário e chão em cubos, mais grossos que os personagens para pesar menos.
- Botão Perto na vitrine.

### Mudado
- Luz Breu e tela gótica (Prata) como visual oficial.

### Removido
- Visuais Lampião e Cordel, luzes Luar e Fogueira e as fontes que só eles usavam.

## [0.10.0] - 2027-01-01

### Adicionado
- Três visuais para a tela de jogo (Lampião, Cordel e Prata) e três luzes para a mata, trocáveis no jogo até a escolha final.
- Ícones próprios em 16x16, lampião desenhado em pixel e três fontes livres embutidas no arquivo único.
- Esquiva por peteleco e por segundo dedo; comando apertado cedo demais espera até 0,3 s.
- Pausa (também ao trocar de aba) e ajustes salvos: lado, tamanho, esquiva, tremor e vibração.
- Aviso de bicho fora da tela e trilhas no minimapa.
- Teste de navegador da tela em 360x640, 390x844 e 844x390, com toque de verdade.

### Mudado
- O manche segue o dedo quando ele passa da borda, para virar depressa.
- Janelas com um botão principal embaixo e layout próprio com o celular deitado.

## [0.9.0] - 2026-12-31

### Adicionado
- Cachorro-do-mato, queixada e urubu na caçada, em versão leve (5 a 6 mil triângulos), com vida, dano e aviso próprios (`src/rules/bichos.js`).
- Rolamento ao esquivar andando; parado continua o salto para trás.

### Mudado
- Uma animação por ação: saiu o botão de comparar e o que não foi escolhido.
- Garrada do Saci: movimento pronto com o recuo e o bote que já tínhamos.
- Queixada corre e investe com uma pata por vez.

### Corrigido
- Patas do cachorro flutuando ao andar e correr.
- Pé e garras do Saci, e o caçador na carga dupla, entrando na terra.

## [0.8.0] - 2026-12-31

### Adicionado
- Animações prontas (CC0, Quaternius) convertidas para os esqueletos do jogo por `scripts/animacoes.js`, com botão para comparar com as nossas.
- Andar para caçador, cachorro-do-mato e queixada; salto do cachorro.

### Mudado
- Caçador e Saci com malha única; casaco, capa e lenço com física.
- Patas do cachorro-do-mato e da queixada.

### Corrigido
- A cabeça do Saci crescia a cada vez que ele morria.

## [0.7.0] - 2026-12-31

### Mudado
- Bichos corrompidos refeitos com malha única, esqueleto e peso de osso por vértice, tudo gerado por código (`src/core/pele.js`).
- Animação dos bichos por roteiro de canais com curva contínua, passos com a pata presa no chão e molas nos ossos soltos.

## [0.6.0] - 2026-12-31

### Adicionado
- Aba Bichos com três corrompidos (cachorro-do-mato, queixada e urubu), com modelo e animações. Na caçada ainda entra o bicho de rascunho.

### Mudado
- Fileiras de botões da vitrine rolam de lado em vez de quebrar linha.

## [0.5.0] - 2026-12-31

### Adicionado
- Níveis exploráveis nas paradas de pista e mata: de 3 a 5 clareiras, minimapa, setas de saída e baú no fundo da mata.
- Bacamarte com tiro e carga dupla; arma sorteada no começo da noite e troca no meio do nível.

### Mudado
- Saci com um pouco menos de vida.
- Código da caçada dividido em partida, caçador, bichos, chefe, nível e toque.

## [0.4.0] - 2026-12-31

### Adicionado
- Mapa da noite com caminhos que se bifurcam: pista, mata fechada e mascate, uma hora por parada.
- Caderno do caçador, salvo no aparelho e validado na leitura.
- Patacas, remédio e quatro melhorias que valem até o fim da caçada.

### Mudado
- Com o celular em pé, a câmera recua e o caçador fica do mesmo tamanho que deitado.
- As pistas substituem os três sinais soltos numa clareira única; o que se aprende vale para as próximas noites.
- Caçada dividida em regras, cenário, telas e jogo.

## [0.3.0] - 2026-12-31

### Adicionado
- Protótipo da Caçada: andar com o dedo, rastro de pegadas, três sinais, bichos corrompidos, assobio, luta com o Saci e captura na garrafa.
- Teste que mede, quadro a quadro, se o facão ou o braço entram no corpo.

### Mudado
- Saci com porte de chefe e pulo refeito.
- Corrida do caçador com o tronco dobrando e torcendo.

### Corrigido
- Facão e braço atravessando o corpo no talho e no combo.

## [0.2.0] - 2026-12-31

### Mudado
- Caçador com formas orgânicas: tronco afinado, sobretudo em sino com barra rasgada, pelerine, chapéu curvo e botas arredondadas, na mesma linguagem do Saci.

### Adicionado
- Versão na tela e janela de Novidades.
- Lint, formatação e testes unitários; `npm run check`.

### Corrigido
- Botões com 48 px de altura.

## [0.1.0] - 2026-12-31

Primeiro teste de arte.

### Adicionado
- Caçador: chapéu de couro em meia-lua, sobretudo rasgado, bandoleiras, perneiras, facão de gancho, bacamarte, peneira, garrafa e lamparina.
- Saci em versão de horror.
- Animações: parado, correr, talho, combo, golpe pesado, esquiva, apanhar, morrer, e os ataques do Saci.
- Confronto automático, câmera de jogo, câmera lenta, pausa quadro a quadro e contorno opcional.
- Teste de fumaça, build em arquivo único e integração contínua.
