// Uma parada explorável: clareiras ligadas por trilhas, o mato que fecha enquanto há bicho e o que há no fim.
import { rnd } from '../core/toolkit.js';
import { ARMAS, outraArma } from '../rules/armas.js';
import { LADOS, bichosDaSala, gerarNivel } from '../rules/nivel.js';
import { proximaPista } from '../rules/noite.js';
import { RAIO, abrirPortas, armaNoToco, bau, montarArena, objetoPista, pegadas } from '../world/arena.js';
import { hunter } from './actors.js';
import * as tela from './hud.js';
import * as janelas from './janelas.js';
import { P, S, avisar, caderno, dist } from './partida.js';
import { parar } from './toque.js';
import { aprender, concluir, limparArea, premio, prepararCacador } from './cacada.js';

function entrarNivel(tipo) {
  const nivel = gerarNivel();
  nivel.tipo = tipo;
  nivel.pista = tipo === 'pista' ? proximaPista(caderno) : null;
  nivel.salas.forEach((s, i) => {
    s.bichos = bichosDaSala(tipo, S.camada - 1, i, nivel.fim);
    /* quem já sabe tudo encontra mais bicho no lugar da pista */
    if (tipo === 'pista' && !nivel.pista && i === nivel.fim) s.bichos += 2;
    s.limpa = false;
    s.vista = false;
  });
  S.nivel = nivel;
  entrarSala(0);
  avisar(tipo === 'mata' ? 'Mata fechada. O prêmio está no fundo.' : 'Siga as pegadas de um pé só.');
}

/* o ponto da porta, um pouco para dentro */
const naPorta = (lado, r) => ({ x: Math.sin(LADOS[lado].ang) * r, z: Math.cos(LADOS[lado].ang) * r });

function entrarSala(i, de) {
  const n = S.nivel,
    sala = n.salas[i];
  limparArea();
  parar();
  n.atual = i;
  sala.vista = true;
  if (!sala.bichos) sala.limpa = true;
  montarArena(n.tipo, Object.keys(sala.portas), sala.limpa);
  Object.assign(S, { rodando: true, fila: sala.limpa ? 0 : sala.bichos, proximo: 0.7, feito: 0, alvo: null, bau: null, toco: null });
  const entrada = de ? naPorta(de, RAIO - 1.3) : { x: 0, z: 3.5 };
  prepararCacador(entrada.x, entrada.z);
  if (de) hunter.holder.rotation.y = LADOS[de].ang + Math.PI;

  const passo = n.caminho.indexOf(i);
  if (n.tipo === 'pista' && passo >= 0 && i !== n.fim) {
    const lado = Object.keys(sala.portas).find((l) => sala.portas[l] === n.caminho[passo + 1]);
    pegadas(entrada, naPorta(lado, RAIO - 0.6));
  }
  if (i === n.fim) {
    if (n.tipo === 'mata') S.bau = { p: { x: 0, z: -1.5 }, aberto: false, ...bau(0, -1.5) };
    else if (n.pista) {
      const p = { x: rnd(-3, 3), z: rnd(-3, -1) };
      S.alvo = { pista: n.pista, p, ...objetoPista(n.pista.id, p.x, p.z) };
      pegadas(entrada, p);
    }
  }
  if (i === n.arma) {
    const p = { x: 3.2, z: -2.2 },
      arma = outraArma(S.arma);
    S.toco = { p, arma, oferecido: false, ...armaNoToco(arma, p.x, p.z) };
  }
  tela.minimapa(n);
  tela.setas(sala.limpa ? Object.keys(sala.portas) : []);
}

function oferecerArma() {
  const t = S.toco,
    nova = ARMAS[t.arma].nome,
    atual = ARMAS[S.arma].nome;
  S.rodando = false;
  parar();
  const fechar = () => {
    janelas.fecharJanela();
    S.rodando = true;
  };
  const texto = t.arma === 'bacamarte' ? 'Atira de longe, em leque, mas demora a recarregar.' : 'Corta de perto, rápido, sem parar.';
  janelas.janela(
    `${nova} esquecido`,
    `${texto} Você está com o ${atual.toLowerCase()}.`,
    [
      [`Ficar com o ${atual.toLowerCase()}`, fechar, { icone: S.arma }],
      [
        `Pegar o ${nova.toLowerCase()}`,
        () => {
          t.arma = S.arma;
          S.arma = outraArma(S.arma);
          S.cd.auto = S.cd.pesado = 0;
          t.trocar(t.arma);
          fechar();
        },
        { icone: t.arma },
      ],
    ],
    { travar: 500 },
  );
}

function passoNivel(dt) {
  const n = S.nivel,
    sala = n.salas[n.atual],
    semBicho = S.fila <= 0 && !S.bichos.some((b) => b.hp > 0);
  if (semBicho && !sala.limpa) {
    sala.limpa = true;
    abrirPortas();
    tela.setas(Object.keys(sala.portas));
    tela.minimapa(n);
    if (n.atual !== n.fim) avisar('O mato abriu.', 2);
  }
  if (S.toco) {
    const d = dist(S.toco.p, P());
    if (d > 2.2) S.toco.oferecido = false;
    else if (d < 1.1 && sala.limpa && !S.toco.oferecido) {
      S.toco.oferecido = true;
      return oferecerArma();
    }
  }
  if (!sala.limpa) return;
  if (n.atual === n.fim) {
    if (S.bau) {
      if (!S.bau.aberto && dist(S.bau.p, P()) < 1.2) {
        S.bau.aberto = true;
        S.bau.abrir();
        premio();
      }
    } else if (S.alvo) {
      if (dist(S.alvo.p, P()) < 1.1) aprender();
    } else if ((S.feito += dt) > 0.9) concluir();
  }
  /* passar pela porta leva à clareira vizinha */
  const r = Math.hypot(P().x, P().z);
  if (!S.rodando || r < RAIO - 0.45) return;
  for (const [lado, j] of Object.entries(sala.portas)) {
    const porta = naPorta(lado, 1);
    if ((P().x * porta.x + P().z * porta.z) / r > 0.965) {
      S.rodando = false;
      parar();
      const partida = S;
      janelas.escurecer(() => {
        /* se o jogador saiu durante o escurecer, não há mais para onde ir */
        if (S === partida) entrarSala(j, LADOS[lado].oposto);
      });
      return;
    }
  }
}

export { entrarNivel, passoNivel };
