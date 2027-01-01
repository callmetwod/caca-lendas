// O mapa da noite: tela cheia, de baixo para cima. Toca num lugar para olhar, e só o botão leva até lá.
import { CAMADAS, TIPOS, horaTexto } from '../rules/noite.js';
import { posicao } from '../rules/mapa.js';
import { elIcone } from '../ui/icones.js';
import { fundoDoMapa } from '../ui/fundo.js';
import { acoes, el, hud } from './hud.js';

const NS = 'http://www.w3.org/2000/svg';
const tela = el('div', 'h-mapa-tela', '', hud);
tela.hidden = true;

function fecharMapa() {
  if (tela.hidden) return;
  tela.hidden = true;
  tela.textContent = '';
  hud.classList.remove('com-mapa');
  acoes.hidden = false;
}

const botao = (cls, texto, icone, pai, fn) => {
  const b = el('button', cls, '', pai);
  if (icone) elIcone(icone, b);
  el('b', '', texto, b);
  b.onclick = fn;
  return b;
};
/* sair e assobiar não têm volta: pedem um segundo toque */
function confirmar(b, texto, fn) {
  let certeza = false;
  b.onclick = () => {
    if (certeza) return fn();
    certeza = true;
    b.classList.add('certeza');
    b.querySelector('b').textContent = texto;
  };
}

function mostrarMapa({ camadas, camada, anterior, horas, escolher, assobiar, caderno, sair }) {
  fecharMapa();
  tela.hidden = false;
  acoes.hidden = true;
  hud.classList.add('com-mapa');
  tela.style.backgroundImage = fundoDoMapa();

  const alto = el('div', 'm-topo', '', tela);
  confirmar(botao('m-canto', 'Menu', 'sair', alto), 'Largar?', sair);
  const titulo = el('div', 'm-titulo', '', alto);
  el('h2', '', 'Mapa da noite', titulo);
  const relogio = el('p', '', '', titulo);
  elIcone('lua', relogio);
  el('b', '', horaTexto(horas), relogio);
  botao('m-canto', 'Caderno', 'caderno', alto, caderno);

  const quadro = el('div', 'm-quadro', '', tela),
    svg = document.createElementNS(NS, 'svg');
  quadro.appendChild(svg);

  const ficha = el('div', 'm-ficha', '', tela),
    nome = el('h3', '', '', ficha),
    desc = el('p', '', '', ficha);
  const rodape = el('div', 'm-rodape', '', ficha);
  if (camada < CAMADAS) {
    confirmar(botao('m-chamar', 'Assobiar', 'chefe', rodape), 'Chamar o Saci?', assobiar);
  }
  let escolhido = -1;
  const ir = botao('principal', 'Escolha um caminho', '', rodape, () => escolhido >= 0 && escolher(escolhido));
  ir.disabled = true;
  nome.textContent = camada === 0 ? 'Para onde?' : camada === CAMADAS ? 'Deu a hora' : 'Siga o rastro';
  desc.textContent =
    camada === 0
      ? 'Arraste o dedo para andar; o facão corta sozinho. Um peteleco esquiva. Cada parada gasta uma hora.'
      : 'Quanto mais tarde, mais forte ele chega.';

  /* o acampamento embaixo, as paradas no meio e o Saci no alto */
  const livres = camada === 0 ? camadas[0].map((_, i) => i) : camadas[camada - 1][anterior].segue,
    nos = [];
  const no = (cls, icone, rotulo, p) => {
    const b = el('button', `h-no ${cls}`, '', quadro),
      d = el('i', 'losango', '', b);
    elIcone(icone, d);
    b.setAttribute('aria-label', rotulo);
    b.style.left = `${p.x}%`;
    b.style.top = `${p.y}%`;
    b.disabled = true;
    return b;
  };
  const inicio = no('inicio', 'fogueira', 'Acampamento', posicao(-1, 0, 1, CAMADAS));
  camadas.forEach((linha, c) => {
    nos[c] = linha.map((p, i) => {
      const b = no(p.tipo, p.tipo, TIPOS[p.tipo].nome, posicao(c, i, linha.length, CAMADAS));
      if (p.passou) b.classList.add('passou');
      if (c === camada && livres.includes(i)) {
        b.disabled = false;
        b.onclick = () => marcar(i);
      }
      return b;
    });
  });
  const aqui = camada === 0 ? inicio : nos[camada - 1][anterior];
  aqui.classList.add('aqui');
  elIcone('chapeu', el('span', 'marca', '', aqui));

  const linhas = [];
  const ligar = (a, b, cls, i) => {
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', a.style.left);
    l.setAttribute('y1', a.style.top);
    l.setAttribute('x2', b.style.left);
    l.setAttribute('y2', b.style.top);
    l.setAttribute('class', cls);
    svg.appendChild(l);
    if (cls === 'adiante') linhas.push([i, l]);
  };
  camadas[0].forEach((p, i) => ligar(inicio, nos[0][i], p.passou ? 'passou' : camada === 0 ? 'adiante' : '', i));
  for (let c = 0; c < CAMADAS; c++)
    camadas[c].forEach((p, i) => {
      for (const j of p.segue) {
        const andou = p.passou && camadas[c + 1][j].passou,
          daqui = c === camada - 1 && i === anterior;
        ligar(nos[c][i], nos[c + 1][j], andou ? 'passou' : daqui ? 'adiante' : '', j);
      }
    });

  function marcar(i) {
    escolhido = i;
    nos[camada].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    for (const [j, l] of linhas) l.setAttribute('class', j === i ? 'adiante marcada' : 'adiante');
    const t = TIPOS[camadas[camada][i].tipo];
    nome.textContent = t.nome;
    desc.textContent = t.desc || 'A última parada da noite.';
    ir.disabled = false;
    ir.querySelector('b').textContent = 'Seguir';
  }
}

export { fecharMapa, mostrarMapa };
