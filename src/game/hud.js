// Tudo que aparece por cima do jogo na Caçada: barras, botões, janelas, mapa da noite e o dedo.
import { CAMADAS, PISTAS, TIPOS, horaTexto } from '../rules/noite.js';

const el = (tag, cls, texto, pai) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto) e.textContent = texto;
  pai?.appendChild(e);
  return e;
};

const hud = el('div', 'hunt', '', document.body);
hud.id = 'hunt';
hud.hidden = true;
const manche = el('div', 'h-manche', '', hud);
const pino = el('i', '', '', manche);
manche.hidden = true;
const topo = el('div', 'h-topo', '', hud);
const relogio = el('b', 'h-relogio', '', topo);
const moedas = el('span', '', '', topo);
const sair = el('button', 'h-sair', 'Sair', topo);
const vida = el('i', '', '', el('div', 'h-barra', '', hud));
const barraChefe = el('div', 'h-barra h-chefe', '', hud);
const vidaChefe = el('i', '', '', barraChefe);
const aviso = el('div', 'h-aviso', '', hud);
const acoes = el('div', 'h-acoes', '', hud);
const botao = (texto, cls, fn) => {
  const b = el('button', cls, texto, acoes);
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    fn();
  });
  return b;
};
const painel = el('div', 'h-painel', '', hud);
painel.hidden = true;
const veu = el('div', 'h-veu', '', hud);

/* janela genérica: título, texto e botões. O principal é o último. */
function janela(titulo, texto, botoes, { travar = 0, corpo } = {}) {
  painel.textContent = '';
  el('h2', '', titulo, painel);
  if (texto) el('p', '', texto, painel);
  if (corpo) painel.appendChild(corpo);
  for (const [rotulo, fn, cls, desligado] of botoes) {
    const b = el('button', cls || '', rotulo, painel);
    b.disabled = !!desligado || travar > 0;
    /* na tela de fim, o toque que encerrou a partida não pode começar outra */
    if (travar > 0 && !desligado) setTimeout(() => (b.disabled = false), travar);
    b.onclick = fn;
  }
  painel.hidden = false;
  acoes.hidden = true;
  painel.scrollTop = 0;
}
const mini = el('div', 'h-mini', '', hud);
/* clareiras visitadas e as vizinhas delas, ainda como "?" */
function minimapa(nivel) {
  mini.textContent = '';
  mini.hidden = !nivel;
  if (!nivel) return;
  const { salas, atual, fim } = nivel,
    conhecida = (s, i) => s.vista || Object.values(s.portas).some((j) => salas[j].vista) || i === atual,
    xs = salas.map((s) => s.x),
    ys = salas.map((s) => s.y),
    x0 = Math.min(...xs),
    y1 = Math.max(...ys);
  mini.style.width = `${(Math.max(...xs) - x0 + 1) * 18}px`;
  mini.style.height = `${(y1 - Math.min(...ys) + 1) * 18}px`;
  salas.forEach((s, i) => {
    if (!conhecida(s, i)) return;
    const c = el('i', i === atual ? 'aqui' : s.vista ? 'vista' : 'nova', i === fim ? '★' : s.vista ? '' : '?', mini);
    c.style.left = `${(s.x - x0) * 18}px`;
    c.style.top = `${(y1 - s.y) * 18}px`;
  });
}
const setasEl = el('div', 'h-setas', '', hud);
/* quando o mato abre, uma seta na borda da tela aponta cada saída */
function setas(lados) {
  const chave = lados.join('');
  if (setasEl.dataset.lados === chave) return;
  setasEl.dataset.lados = chave;
  setasEl.textContent = '';
  for (const l of lados) el('i', l, '', setasEl);
}
const fecharJanela = () => {
  painel.hidden = true;
  acoes.hidden = false;
};

/* o mapa da noite, de baixo para cima */
function mapa({ camadas, camada, anterior, horas, escolher, assobiar, caderno }) {
  const quadro = el('div', 'h-mapa');
  const livres = camada === 0 ? camadas[0].map((_, i) => i) : camadas[camada - 1][anterior].segue;
  for (let c = CAMADAS; c >= 0; c--) {
    const linha = el('div', 'h-linha', '', quadro);
    el('small', '', c === CAMADAS ? '3h' : horaTexto(c), linha);
    camadas[c].forEach((no, i) => {
      const b = el('button', `h-no ${no.tipo}`, TIPOS[no.tipo].nome, linha);
      const pode = c === camada && livres.includes(i);
      b.disabled = !pode;
      if (no.passou) b.classList.add('passou');
      if (pode) b.onclick = () => escolher(i);
    });
  }
  const botoes = [['Caderno', caderno]];
  if (camada < CAMADAS) botoes.push(['Assobiar: chamar o Saci agora', assobiar]);
  janela(`Mapa da noite, ${horaTexto(horas)}`, 'Cada parada gasta uma hora. Quanto mais tarde, mais forte ele chega.', botoes, {
    corpo: quadro,
  });
  ligar(quadro, camadas, camada, livres);
}

/* as linhas entre uma parada e a próxima, medidas depois que os botões estão na tela */
function ligar(quadro, camadas, camada, livres) {
  const NS = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(NS, 'svg'),
    base = quadro.getBoundingClientRect(),
    nos = [...quadro.querySelectorAll('.h-linha')].reverse().map((l) => [...l.querySelectorAll('.h-no')]);
  for (let c = 0; c < CAMADAS; c++)
    camadas[c].forEach((no, i) => {
      for (const j of no.segue) {
        const a = nos[c][i].getBoundingClientRect(),
          b = nos[c + 1][j].getBoundingClientRect(),
          linha = document.createElementNS(NS, 'line');
        linha.setAttribute('x1', a.left + a.width / 2 - base.left);
        linha.setAttribute('y1', a.top - base.top);
        linha.setAttribute('x2', b.left + b.width / 2 - base.left);
        linha.setAttribute('y2', b.bottom - base.top);
        if (no.passou && camadas[c + 1][j].passou) linha.classList.add('passou');
        else if (c === camada && livres.includes(i)) linha.classList.add('adiante');
        svg.appendChild(linha);
      }
    });
  quadro.prepend(svg);
}

function mostrarCaderno(dados, voltar, apagar) {
  const quadro = el('div', 'h-caderno');
  for (const p of PISTAS) {
    const sabe = dados.pistas.includes(p.id);
    const item = el('div', sabe ? '' : 'falta', '', quadro);
    el('b', '', sabe ? p.nome : '???', item);
    el('span', '', sabe ? p.texto : 'Ainda não descoberto.', item);
  }
  let certeza = false;
  janela(
    'Caderno do caçador',
    `Sacis presos: ${dados.capturas}`,
    [
      [
        'Apagar caderno',
        (e) => {
          if (certeza) return apagar();
          certeza = true;
          e.target.textContent = 'Toque de novo para apagar';
        },
      ],
      ['Voltar', voltar],
    ],
    { corpo: quadro },
  );
}

function escurecer(meio) {
  veu.classList.add('cheio');
  setTimeout(() => {
    meio();
    veu.classList.remove('cheio');
  }, 260);
}

export {
  acoes,
  aviso,
  barraChefe,
  botao,
  escurecer,
  fecharJanela,
  hud,
  janela,
  manche,
  mapa,
  minimapa,
  moedas,
  mostrarCaderno,
  pino,
  relogio,
  sair,
  setas,
  vida,
  vidaChefe,
};
