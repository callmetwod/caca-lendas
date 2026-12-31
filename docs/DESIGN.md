# Design do jogo

Documento vivo. **Decidido** é o que já foi fechado; **Proposta** ainda pode mudar.

## Decidido
- Roguelite: cada caçada recomeça, mas parte do progresso fica.
- Um único Saci, como chefe. Os inimigos comuns são bichos da mata corrompidos.
- Celular primeiro, no navegador.
- Ataque básico automático; golpe pesado e esquiva em botões (a testar).
- Dano não mata a lenda: só a enfraquece, até dar para capturar.
- Capturada, a lenda volta para casa. O jogador escolhe se a leva na garrafa, e a garrafa pode quebrar.
- Rastro antes do chefe (a forma ainda será testada em jogo).
- A garrafa que quebra e solta a lenda (aprovada).
- Sons vindos de bancos com licença livre, nunca gerados por código.
- Publicar no GitHub Pages só na primeira versão jogável, com pelo menos 3 chefes.

## Propostas

### Mapa da noite
Quatro paradas, uma por hora a partir das 22h, em caminhos que se bifurcam; depois, o Saci. Não dá para ver tudo numa noite.

Pista e mata fechada são **níveis**: de 3 a 5 clareiras ligadas por trilhas, com minimapa. O mato fecha as saídas enquanto há bicho.

### Armas
- **Facão:** corta de perto, rápido. Pesado: salto com golpe de cima.
- **Bacamarte:** tiro em leque, de longe, recarga lenta. Pesado: carga dupla.

Uma é sorteada no começo da noite; a outra pode aparecer num toco no meio do nível. Ainda por fazer: foice e machado.

### Paradas
- **Pista:** ensina uma coisa do Saci (cachimbo: onde o salto cai; crina: peneira contra o redemoinho; leite: dano em dobro depois da garra).
- **Mata fechada:** mais bichos; no fim, uma melhoria ou arnica.
- **Mascate:** troca patacas por remédio e melhorias.

A escolha é entre ficar forte e saber como vencer. Morrendo, perdem-se patacas e melhorias; o **caderno** fica.

Um botão de **assobiar** chama o chefe na hora que o jogador quiser; quanto mais cedo, mais fraco. Se não assobiar, ele chega às 3h, na força máxima.

Ainda por testar: benzedeira (cura em troca de promessa) e encruzo de assombro (risco alto, prêmio raro).

### A garrafa
- Levar uma lenda dá um poder dela (o Saci: um redemoinho).
- A garrafa fica no cinto e racha quando você leva golpes pesados: três rachaduras visíveis.
- Quebrou, a lenda escapa e volta no meio da caçada, bem mais fraca. Dá para prender de novo com uma garrafa vazia.
- Dá para remendar com cera no caminho, gastando tempo.
- Deixar a lenda em casa é mais seguro e não dá poder.

### Superstições
Uma promessa escolhida antes da caçada. A regra precisa ser vista na tela e obedecida jogando, sem travar botão:

- **Não pisar em cova:** você bate mais forte. Pisou, o morto levanta e vem atrás.
- **Não tomar remédio até clarear:** o facão alcança mais longe. Curou, perde o bônus até o fim da noite.

### Época
Interior do Brasil por volta dos anos 1940, antes da luz elétrica chegar.
