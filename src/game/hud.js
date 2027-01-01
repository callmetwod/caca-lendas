// O que fica por cima do jogo durante a Caçada: vida, noite, patacas, chefe, botões, minimapa e avisos da borda.
import { coracoes } from '../rules/ajustes.js';
import { ajustes, aoMudar, vibrar } from '../ui/ajustes.js';
import { elIcone, trocarIcone } from '../ui/icones.js';
import { desenharLampiao } from '../ui/lampiao.js';

const el = (tag, cls, texto, pai) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (texto) e.textContent = texto;
  pai?.appendChild(e);
  return e;
};

const hud = el('div', '', '', document.body);
hud.id = 'hunt';
hud.hidden = true;
const sombra = el('div', 'h-perigo', '', hud);
const manche = el('div', 'h-manche', '', hud);
const pino = el('i', '', '', manche);
manche.hidden = true;

/* ---------- canto de cima: quem eu sou ---------- */
const topo = el('div', 'h-topo', '', hud),
  eu = el('div', 'h-eu', '', topo);
const lampada = el('canvas', 'h-lampada', '', eu);
lampada.width = 26;
lampada.height = 36;
const dados = el('div', 'h-dados', '', eu);
const barra = el('div', 'h-vida', '', dados),
  rastro = el('i', 'rastro', '', barra),
  cheia = el('i', 'cheia', '', barra);
const fila = el('div', 'h-coracoes', '', dados),
  cor = [0, 1, 2, 3, 4].map(() => {
    const c = el('span', 'c', '', fila);
    elIcone('coracao', c).classList.add('fundo');
    elIcone('coracao', c).classList.add('cheio');
    return c;
  });
const linha = el('div', 'h-linha2', '', dados);
const noite = el('div', 'h-noite', '', linha);
elIcone('lua', noite);
const relogio = el('b', '', '', noite),
  horas = el('span', 'horas', '', noite),
  marcas = [0, 1, 2, 3, 4, 5].map(() => el('i', '', '', horas));
const bolsa = el('div', 'h-bolsa', '', linha);
elIcone('pataca', bolsa);
const moedas = el('b', '', '', bolsa);
const pausa = el('button', 'h-pausa', '', topo);
elIcone('pausa', pausa);
pausa.setAttribute('aria-label', 'Pausa');

const chefe = el('div', 'h-chefe', '', hud);
el('b', '', 'Saci', chefe);
const barraC = el('div', 'h-vida', '', chefe),
  rastroC = el('i', 'rastro', '', barraC),
  cheiaC = el('i', 'cheia', '', barraC);
chefe.hidden = true;
const aviso = el('div', 'h-aviso', '', hud);

let hpVisto = 100;
function mostrarVida(hp) {
  if (hp === hpVisto && cheia.style.width) return;
  if (hp < hpVisto) {
    eu.classList.remove('doeu');
    void eu.offsetWidth; // recomeça a animação
    eu.classList.add('doeu');
  }
  hpVisto = hp;
  cheia.style.width = rastro.style.width = `${hp}%`;
  coracoes(hp).forEach((f, i) => cor[i].style.setProperty('--f', f));
  hud.classList.toggle('mal', hp <= 30);
  eu.setAttribute('aria-label', `Vida ${hp} de 100`);
}
function mostrarNoite(texto, n) {
  if (relogio.textContent !== texto) relogio.textContent = texto;
  marcas.forEach((m, i) => (m.className = i < n ? 'foi' : i === n ? 'agora' : ''));
}
function mostrarMoedas(n) {
  if (moedas.textContent === String(n)) return;
  moedas.textContent = n;
  bolsa.classList.remove('ganhou');
  void bolsa.offsetWidth;
  bolsa.classList.add('ganhou');
}
function mostrarChefe(b) {
  chefe.hidden = !b;
  if (b) cheiaC.style.width = rastroC.style.width = `${(100 * b.hp) / b.max}%`;
}
/* a chama do lampião vive mesmo com o jogo parado no menu */
let quadro = 0;
function animarHud(t) {
  if (hud.hidden || ajustes.visual !== 'lampiao' || t - quadro < 0.09) return;
  quadro = t;
  desenharLampiao(lampada, hpVisto / 100, t);
}

/* ---------- botões de ação ---------- */
const acoes = el('div', 'h-acoes', '', hud);
/* o dedo cobre o botão: o retorno vem de afundar, da borda que acende e da vibração */
function botao(nome, icone, cls, fn) {
  const b = el('button', `h-acao ${cls}`, '', acoes);
  el('i', 'carga', '', b);
  const ico = elIcone(icone, b),
    rot = el('span', 'nome', nome, b);
  let solta;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    b.classList.add('apertado');
    clearTimeout(solta);
    solta = setTimeout(() => b.classList.remove('apertado'), 130);
    vibrar(8);
    fn();
  });
  let falta = -1;
  return {
    b,
    mudar(n, i) {
      if (rot.textContent === n) return;
      rot.textContent = n;
      trocarIcone(ico, i);
    },
    /* k = quanto falta para poder usar de novo, de 1 a 0 */
    recarga(k) {
      k = Math.max(0, Math.min(1, k));
      if (k === falta) return;
      if (k === 0 && falta > 0) {
        b.classList.remove('pronto');
        void b.offsetWidth;
        b.classList.add('pronto');
      }
      falta = k;
      b.style.setProperty('--k', k);
      b.classList.toggle('gasto', k > 0);
    },
    mostrar: (v) => (b.hidden = !v),
  };
}

/* ---------- minimapa, saídas e quem vem de fora da tela ---------- */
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
    y1 = Math.max(...ys),
    L = 20;
  mini.style.width = `${(Math.max(...xs) - x0 + 1) * L - 5}px`;
  mini.style.height = `${(y1 - Math.min(...ys) + 1) * L - 5}px`;
  salas.forEach((s, i) => {
    if (!conhecida(s, i)) return;
    /* o caminho entre uma clareira e outra */
    if (s.vista && s.portas.l !== undefined)
      Object.assign(el('u', 'h', '', mini).style, { left: `${(s.x - x0) * L + 15}px`, top: `${(y1 - s.y) * L + 6}px` });
    if (s.vista && s.portas.o !== undefined)
      Object.assign(el('u', 'h', '', mini).style, { left: `${(s.x - x0) * L - 5}px`, top: `${(y1 - s.y) * L + 6}px` });
    if (s.vista && s.portas.n !== undefined)
      Object.assign(el('u', 'v', '', mini).style, { left: `${(s.x - x0) * L + 6}px`, top: `${(y1 - s.y) * L - 5}px` });
    const c = el('i', i === atual ? 'aqui' : s.vista ? 'vista' : 'nova', i === fim ? '★' : s.vista ? '' : '?', mini);
    c.style.left = `${(s.x - x0) * L}px`;
    c.style.top = `${(y1 - s.y) * L}px`;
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
const alertas = [0, 1, 2, 3, 4, 5].map(() => {
  const a = el('i', 'h-alerta', '', hud);
  a.hidden = true;
  return a;
});
/* lista de [x, y] na tela, de -1 a 1; quem está fora ganha uma marca na borda */
function alertar(pontos) {
  const fora = pontos.filter(([x, y]) => Math.abs(x) > 1.02 || Math.abs(y) > 1.02);
  alertas.forEach((a, i) => {
    a.hidden = !fora[i];
    if (!fora[i]) return;
    const [x, y] = fora[i],
      m = Math.max(Math.abs(x), Math.abs(y));
    a.style.left = `${Math.max(6, Math.min(94, 50 + (x / m) * 50))}%`;
    a.style.top = `${Math.max(20, Math.min(92, 50 - (y / m) * 50))}%`;
    a.style.rotate = `${Math.atan2(x, y)}rad`;
  });
}

aoMudar((a) => {
  hud.dataset.visual = a.visual;
  hud.dataset.mao = a.mao;
  hud.dataset.tamanho = a.tamanho;
  hud.dataset.esquiva = a.esquiva;
});

export {
  acoes,
  alertar,
  animarHud,
  aviso,
  botao,
  el,
  hud,
  manche,
  minimapa,
  mostrarChefe,
  mostrarMoedas,
  mostrarNoite,
  mostrarVida,
  pausa,
  pino,
  setas,
  sombra,
};
