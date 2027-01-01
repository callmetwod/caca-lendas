// A Caçada: a noite em paradas. O mapa de caminhos, o que acontece em cada parada e o fim.
import { camera, scene } from '../core/scene.js';
import { drops, splats } from '../fx/particles.js';
import { ARMAS, sortearArma } from '../rules/armas.js';
import { MELHORIAS, PISTAS, gerarNoite, horaTexto } from '../rules/noite.js';
import { limparArena, mascate, montarArena, passoArena, pegadas } from '../world/arena.js';
import { hunter, saci } from './actors.js';
import * as tela from './hud.js';
import * as janelas from './janelas.js';
import { V } from '../core/toolkit.js';
import { estado } from '../core/state.js';
import { luzDaMata } from '../world/luz.js';
import { P, S, apagarCaderno, avisar, caderno, dist, sabe, salvar, tem, tocar, trocarPartida } from './partida.js';
import { dir, parar } from './toque.js';
import { esquivar, passoCacador, pesado } from './cacador.js';
import { descartar, passoBichos } from './bichos.js';
import { prepararFeras } from './feras.js';
import { chegarSaci, passoChefe, peneirar, prender } from './chefe.js';
import { entrarNivel, passoNivel } from './nivel.js';

/* ordem = do alto para o canto do polegar; o golpe forte é o maior */
const bPrender = tela.botao('Prender', 'garrafa', 'contexto', () => prender());
const bPeneira = tela.botao('Peneira', 'peneira', 'contexto', () => peneirar());
const bEsquiva = tela.botao('Esquiva', 'esquiva', 'esquiva', () => esquivar());
const bPesado = tela.botao('Pesado', 'facao', 'forte', () => pesado());
const ICONE_ARMA = { facao: 'facao', bacamarte: 'bacamarte' };
const ICONE_MELHORIA = { fio: 'facao', couro: 'couro', braco: 'braco', folego: 'folego' };

/* ---------- a noite ---------- */
function novaNoite() {
  limparArea();
  trocarPartida({
    arma: sortearArma(),
    rodando: false,
    camadas: gerarNoite(),
    camada: 0,
    anterior: 0,
    horas: 0,
    hp: 100,
    moedas: 3,
    melhorias: [],
    bichos: [],
    cd: { auto: 0, pesado: 0, esquiva: 0 },
    golpe: null,
    boss: null,
    avisoT: 0,
  });
  entrarArea('inicio');
  mostrarInicio();
}
function mostrarInicio() {
  /* enquanto o David escolhe, o visual e a luz trocam aqui mesmo */
  const q = tela.el('div', 'h-ajustes');
  for (const [k, nome, nomes] of [
    ['visual', 'Visual', { lampiao: 'Lampião', cordel: 'Cordel', prata: 'Prata' }],
    ['luz', 'Luz', { atual: 'Breu', luar: 'Luar', fogueira: 'Fogueira' }],
  ]) {
    const l = tela.el('div', 'linha', '', q);
    tela.el('span', '', nome, l);
    janelas.seletor(k, nomes, l);
  }
  janelas.janela(
    'Caçada ao Saci',
    `Arraste o dedo para andar; a arma ataca sozinha. Um peteleco na tela esquiva. Hoje você sai com o ${ARMAS[S.arma].nome.toLowerCase()}.`,
    [
      ['Caderno', () => abrirCaderno(mostrarInicio), { icone: 'caderno' }],
      ['Ajustes', () => janelas.mostrarAjustes(mostrarInicio), { icone: 'ajustes' }],
      ['Começar', abrirMapa],
    ],
    { corpo: q },
  );
}
function abrirCaderno(voltar) {
  janelas.mostrarCaderno(caderno, voltar, () => {
    apagarCaderno();
    abrirCaderno(voltar);
  });
}
function abrirMapa() {
  S.rodando = false;
  parar();
  janelas.mapa({
    camadas: S.camadas,
    camada: S.camada,
    anterior: S.anterior,
    horas: S.horas,
    escolher: (i) =>
      janelas.escurecer(() => {
        const no = S.camadas[S.camada][i];
        no.passou = true;
        S.anterior = i;
        S.camada++;
        entrarArea(no.tipo);
      }),
    assobiar: () => janelas.escurecer(() => entrarArea('chefe', true)),
    caderno: () => abrirCaderno(abrirMapa),
  });
}

/* limpa o que sobrou da clareira anterior */
function limparArea() {
  for (const b of S?.bichos || []) descartar(b);
  if (S) S.bichos = [];
  drops.length = 0;
  while (splats.length) scene.remove(splats.shift());
  limparArena();
}
function prepararCacador(x, z) {
  S.golpe = null;
  S.cd.auto = Math.max(S.cd.auto, 0);
  hunter.holder.position.set(x, 0, z);
  hunter.holder.rotation.y = Math.PI;
  hunter.legs = null;
  hunter.play('parado');
  tela.aviso.textContent = '';
}
function entrarArea(tipo, assobio) {
  limparArea();
  janelas.fecharJanela();
  parar();
  tela.minimapa(null);
  tela.setas([]);
  Object.assign(S, {
    tipo,
    rodando: tipo !== 'inicio',
    boss: null,
    nivel: null,
    fila: 0,
    proximo: 0,
    feito: 0,
    alvo: null,
    loja: null,
    bau: null,
    toco: null,
  });
  S.cd = { auto: 0, pesado: 0, esquiva: 0 };
  saci.holder.visible = false;
  saci.holder.position.set(0, -30, 0);
  saci.play('parado');
  if (tipo === 'mata' || tipo === 'pista') entrarNivel(tipo);
  else {
    montarArena(tipo);
    prepararCacador(0, tipo === 'inicio' ? 0 : 3.5);
    if (tipo === 'mascate') {
      mascate(0, -0.5);
      S.loja = { p: { x: 0, z: 0.4 }, aberta: false, vendidos: [] };
      avisar('Um mascate acampado. Chegue perto.');
    } else if (tipo === 'chefe') {
      S.proximo = 1;
      S.assobio = assobio;
      pegadas({ x: 0, z: 3 }, { x: 0, z: -4 });
    }
  }
  atualizarTela();
}

/* parada resolvida: espera um instante e mostra o que veio */
function concluir() {
  S.rodando = false;
  S.horas = Math.min(5, S.horas + 1);
  S.hp = Math.min(100, S.hp + 12); // fôlego entre uma parada e outra
  parar();
  hunter.legs = null;
  tocar(hunter, 'parado');
  tela.minimapa(null);
  tela.setas([]);
  abrirMapa();
}
function premio() {
  S.rodando = false;
  parar();
  const falta = MELHORIAS.filter((m) => !tem(m.id)).sort(() => Math.random() - 0.5);
  const opcoes = falta.slice(0, 2).map((m) => [
    m.nome,
    () => {
      S.melhorias.push(m.id);
      concluir();
    },
    { icone: ICONE_MELHORIA[m.id], desc: m.desc },
  ]);
  opcoes.push([
    'Arnica',
    () => {
      S.hp = Math.min(100, S.hp + 35);
      concluir();
    },
    { icone: 'arnica', desc: 'recupera 35 de vida' },
  ]);
  janelas.janela('A mata calou', 'Escolha uma coisa para levar.', opcoes, { travar: 600, semPrincipal: true });
}
function aprender() {
  const { pista, aro, g } = S.alvo;
  S.alvo = null;
  aro.visible = false;
  g.visible = false;
  caderno.pistas.push(pista.id);
  salvar();
  S.rodando = false;
  parar();
  janelas.janela(pista.nome, `${pista.texto} Anotado no caderno.`, [['Seguir', concluir]], { travar: 600 });
}
function loja() {
  S.rodando = false;
  parar();
  const itens = [
    { id: 'remedio', nome: 'Remédio', desc: 'recupera 40 de vida', preco: 3 },
    ...MELHORIAS.filter((m) => !tem(m.id) || S.loja.vendidos.includes(m.id)),
  ];
  const botoes = itens.map((m) => {
    const vendido = S.loja.vendidos.includes(m.id);
    return [
      m.nome,
      () => {
        S.moedas -= m.preco;
        S.loja.vendidos.push(m.id);
        if (m.id === 'remedio') S.hp = Math.min(100, S.hp + 40);
        else S.melhorias.push(m.id);
        atualizarTela();
        loja();
      },
      {
        icone: ICONE_MELHORIA[m.id] || 'remedio',
        desc: vendido ? 'já é seu' : m.desc,
        preco: vendido ? 0 : m.preco,
        desligado: vendido || S.moedas < m.preco || (m.id === 'remedio' && S.hp >= 100),
      },
    ];
  });
  botoes.push(['Seguir viagem', concluir]);
  janelas.janela('Mascate', `Você tem ${S.moedas} patacas.`, botoes);
}
function terminar(venceu) {
  S.fim = true;
  S.rodando = false;
  parar();
  if (venceu) {
    caderno.capturas++;
    salvar();
  }
  janelas.janela(
    venceu ? 'Saci na garrafa' : 'A mata ficou com você',
    `${horaTexto(S.horas)}. Pistas no caderno: ${caderno.pistas.length} de ${PISTAS.length}. ${venceu ? '' : 'O que você aprendeu continua anotado.'}`,
    [
      ['Sair da caçada', () => sairPara(), { icone: 'sair' }],
      ['Caderno', () => abrirCaderno(novaNoite), { icone: 'caderno' }],
      ['Caçar de novo', novaNoite],
    ],
    { travar: 1000 },
  );
}

/* ---------- passo ---------- */
function passoCacada(dt) {
  if (!S) return;
  passoArena(dt);
  if (S.alvo) S.alvo.aro.scale.setScalar(1 + Math.sin(performance.now() / 260) * 0.1);
  if (!S.rodando) return;
  S.avisoT -= dt;
  if (S.avisoT <= 0) tela.aviso.textContent = '';
  passoCacador(dt);
  if (!S.rodando) return;
  passoBichos(dt);
  if (S.tipo === 'chefe') {
    if (!S.boss && (S.proximo -= dt) <= 0) chegarSaci();
    passoChefe(dt);
  } else if (S.golpe?.tipo !== 'morto') {
    if (S.nivel) passoNivel(dt);
    else passoMascate();
  }
  atualizarTela();
}
function passoMascate() {
  if (S.loja && !S.loja.aberta && dist(S.loja.p, P()) < 1.4) {
    S.loja.aberta = true;
    loja();
  }
}
const naTela = V();
function atualizarTela() {
  tela.mostrarNoite(horaTexto(S.horas), S.horas);
  tela.mostrarMoedas(S.moedas);
  tela.mostrarVida(S.hp);
  const b = S.boss,
    arma = ARMAS[S.arma];
  tela.mostrarChefe(b);
  bPeneira.mostrar(!!(b && sabe('crina') && b.estado === 'gira'));
  bPrender.mostrar(b?.estado === 'caido' && dist(saci.holder.position, P()) < 4);
  bPesado.mudar(arma.curto, ICONE_ARMA[S.arma]);
  bPesado.recarga(S.cd.pesado / arma.recargaPesado);
  bEsquiva.recarga(S.cd.esquiva / (tem('folego') ? 0.6 : 1.1));
  /* bicho ou Saci fora do quadro ganha um aviso na borda */
  const fora = S.rodando ? S.bichos.filter((x) => x.hp > 0).map((x) => x.a.holder.position) : [];
  if (S.rodando && b && b.estado !== 'preso') fora.push(saci.holder.position);
  tela.alertar(
    fora.map((p) => {
      naTela.copy(p).setY(0.6).project(camera);
      return [naTela.x, naTela.y];
    }),
  );
}

/* ---------- pausa ---------- */
function pausar() {
  if (!S?.rodando || estado.paused) return;
  estado.paused = true;
  parar();
  const abrir = () =>
    janelas.mostrarPausa({
      continuar: () => {
        janelas.fecharJanela();
        estado.paused = false;
      },
      caderno: () => abrirCaderno(abrir),
      ajustar: () => janelas.mostrarAjustes(abrir),
      sair: () => {
        estado.paused = false;
        sairPara();
      },
    });
  abrir();
}
let sairPara = () => {};
tela.pausa.onclick = pausar;
document.addEventListener('visibilitychange', () => document.hidden && pausar());

/* ---------- entrar, sair e dedo na tela ---------- */
function entrarCacada() {
  tela.hud.hidden = false;
  document.body.classList.add('cacando');
  prepararFeras();
  luzDaMata(true);
  novaNoite();
}
function sairCacada() {
  if (tela.hud.hidden) return;
  tela.hud.hidden = true;
  estado.paused = false;
  luzDaMata(false);
  document.body.classList.remove('cacando');
  hunter.legs = null;
  hunter.ritmo = 1;
  limparArea();
  tela.minimapa(null);
  tela.setas([]);
  parar();
  trocarPartida(null);
}
function aoSair(fn) {
  sairPara = fn;
}
/* usado pelos testes para jogar sozinho */
const verCacada = () => ({
  S,
  dir,
  caderno,
  pos: P(),
  chefe: saci.holder.position,
  pesado,
  esquivar,
  prender,
  peneirar,
});

export { aoSair, aprender, concluir, entrarCacada, limparArea, passoCacada, premio, prepararCacador, sairCacada, terminar, verCacada };
