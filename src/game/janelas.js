// As janelas da Caçada: aviso com botões, mapa da noite, caderno, pausa e ajustes.
import { PISTAS } from '../rules/noite.js';
import { ajustes, mudar } from '../ui/ajustes.js';
import { elIcone } from '../ui/icones.js';
import { acoes, el, hud } from './hud.js';

const painel = el('div', 'h-painel', '', hud);
painel.hidden = true;
const veu = el('div', 'h-veu', '', hud);

/* botoes = [rótulo, função, { icone, desc, preco, desligado, classe }]. O último é o principal, a não ser que semPrincipal */
function janela(titulo, texto, botoes, { travar = 0, corpo, semPrincipal, classe = '' } = {}) {
  painel.textContent = '';
  painel.className = `h-painel ${classe}`;
  el('h2', '', titulo, painel);
  const miolo = el('div', 'h-miolo', '', painel);
  if (texto) el('p', '', texto, miolo);
  if (corpo) miolo.appendChild(corpo);
  const rodape = el('div', 'h-rodape', '', painel);
  botoes.forEach(([rotulo, fn, o = {}], i) => {
    const principal = !semPrincipal && i === botoes.length - 1,
      b = el('button', `${principal ? 'principal' : 'comum'} ${o.desc ? 'item' : ''} ${o.classe || ''}`, '', o.desc ? miolo : rodape);
    if (o.icone) elIcone(o.icone, b);
    const t = el('span', 'txt', '', b);
    el('b', '', rotulo, t);
    if (o.desc) el('small', '', o.desc, t);
    if (o.preco) {
      const p = el('span', 'preco', '', b);
      elIcone('pataca', p);
      el('b', '', String(o.preco), p);
    }
    b.disabled = !!o.desligado || travar > 0;
    /* na tela de fim, o toque que encerrou a partida não pode começar outra */
    if (travar > 0 && !o.desligado) setTimeout(() => (b.disabled = false), travar);
    b.onclick = fn;
  });
  painel.hidden = false;
  acoes.hidden = true;
  hud.classList.add('com-janela');
  miolo.scrollTop = 0;
}
function fecharJanela() {
  painel.hidden = true;
  acoes.hidden = false;
  hud.classList.remove('com-janela');
}
function escurecer(meio) {
  veu.classList.add('cheio');
  setTimeout(() => {
    meio();
    veu.classList.remove('cheio');
  }, 260);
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
          e.currentTarget.querySelector('b').textContent = 'Toque de novo para apagar';
        },
      ],
      ['Voltar', voltar],
    ],
    { corpo: quadro },
  );
}

/* ---------- ajustes ---------- */
const GRUPOS = [
  [
    'Controles',
    [
      ['esquiva', 'Esquiva', { botao: 'Botão', deslizar: 'Deslizar' }],
      ['mao', 'Botões', { esquerda: 'Esquerda', direita: 'Direita' }],
      ['tamanho', 'Tamanho', { p: 'P', m: 'M', g: 'G' }],
    ],
  ],
  /* em celular fraco, desligar os dois dá folga */
  [
    'Imagem',
    [
      ['sombra', 'Sombra', null],
      ['contorno', 'Contorno', null],
      ['luzSimples', 'Luz simples', null],
      ['bonecosLeves', 'Bonecos leves', null],
    ],
  ],
  [
    'Impacto',
    [
      ['tremor', 'Tremor', null],
      ['vibrar', 'Vibração', null],
    ],
  ],
];
function seletor(k, nomes, pai) {
  const g = el('div', 'h-opcoes', '', pai);
  const pinta = () => g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(ajustes[k]) === b.dataset.v));
  for (const [v, nome] of Object.entries(nomes)) {
    const b = el('button', '', nome, g);
    b.dataset.v = v;
    b.onclick = () => {
      mudar(k, v);
      pinta();
    };
  }
  pinta();
  return g;
}
function mostrarAjustes(voltar) {
  const q = el('div', 'h-ajustes');
  for (const [grupo, linhas] of GRUPOS) {
    el('h3', '', grupo, q);
    for (const [k, nome, nomes] of linhas) {
      const l = el('div', 'linha', '', q);
      el('span', '', nome, l);
      if (nomes) seletor(k, nomes, l);
      else {
        /* liga e desliga é chave quadrada, não texto */
        const c = el('button', 'chave', '', l);
        c.setAttribute('role', 'switch');
        c.setAttribute('aria-label', nome);
        c.setAttribute('aria-checked', ajustes[k]);
        el('i', '', '', c);
        c.onclick = () => {
          mudar(k, !ajustes[k]);
          c.setAttribute('aria-checked', ajustes[k]);
        };
      }
    }
  }
  janela('Ajustes', '', [['Voltar', voltar]], { corpo: q });
}
function mostrarPausa({ continuar, caderno, ajustar, sair }) {
  janela('Pausa', '', [
    ['Sair da caçada', sair, { icone: 'sair' }],
    ['Caderno', caderno, { icone: 'caderno' }],
    ['Ajustes', ajustar, { icone: 'ajustes' }],
    ['Continuar', continuar],
  ]);
}

export { escurecer, fecharJanela, janela, mostrarAjustes, mostrarCaderno, mostrarPausa, seletor };
