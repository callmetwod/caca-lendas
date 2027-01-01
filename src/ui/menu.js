// O menu inicial: o nome do jogo sobre a tapera e os botões ao alcance do polegar.
import { VERSION } from '../core/version.js';
import { el, hud } from '../game/hud.js';
import { iconeCor } from './icones-menu.js';
import { texturas } from './materiais.js';

const menu = el('div', 'h-menu', '', hud);
menu.hidden = true;
const marca = el('div', 'mn-marca', '', menu);
el('h1', '', 'Caça-Lendas', marca);
el('p', '', 'A mata não dorme.', marca);
const baixo = el('div', 'mn-baixo', '', menu);
const botao = (cls, texto, icone, pai) => {
  const b = el('button', cls, '', pai);
  if (icone) b.appendChild(iconeCor(icone));
  el('b', '', texto, b);
  return b;
};
const cacar = botao('principal', 'Caçar', 'facao', baixo);
const linha = el('div', 'mn-linha', '', baixo);
const caderno = botao('', 'Caderno', 'caderno', linha),
  ajustar = botao('', 'Ajustes', 'ajustes', linha),
  atelie = botao('', 'Ateliê', 'caveira', linha),
  novidades = botao('mn-novidades', 'Novidades', 'sino', linha);
el('p', 'mn-rodape', `Pé Virado Jogos · ${VERSION}`, baixo);

/* dez versões para o David escolher: as setas do alto trocam (some depois da escolha) */
const ESTILOS = ['Pergaminho', 'Musgo', 'Sangue', 'Lampião', 'Couro', 'Tábua', 'Esmalte', 'Rótulo', 'Oratório', 'Barro e cal'];
for (const [nome, url] of Object.entries(texturas())) menu.style.setProperty(`--tx-${nome}`, url);
const troca = el('div', 'mn-troca', '', menu);
const volta = botao('', '‹', '', troca),
  nome = el('span', '', '', troca),
  vai = botao('', '›', '', troca);
volta.setAttribute('aria-label', 'Estilo anterior');
vai.setAttribute('aria-label', 'Próximo estilo');
let atual = 1;
function vestir(n) {
  atual = ((n - 1 + ESTILOS.length) % ESTILOS.length) + 1;
  menu.dataset.estilo = atual;
  nome.textContent = `${atual}. ${ESTILOS[atual - 1]}`;
  try {
    localStorage.setItem('cl-menu', atual);
  } catch {}
}
volta.onclick = () => vestir(atual - 1);
vai.onclick = () => vestir(atual + 1);
let salvo = 1;
try {
  salvo = Number(localStorage.getItem('cl-menu')) || 1;
} catch {}
vestir(salvo);

function mostrarMenu(acoes) {
  cacar.onclick = acoes.cacar;
  caderno.onclick = acoes.caderno;
  ajustar.onclick = acoes.ajustar;
  atelie.onclick = acoes.atelie;
  novidades.onclick = acoes.novidades;
  hud.hidden = false;
  menu.hidden = false;
  document.body.classList.add('no-menu');
}
function esconderMenu() {
  if (menu.hidden) return;
  menu.hidden = true;
  hud.hidden = true;
  document.body.classList.remove('no-menu');
}
/* o menu dá lugar a uma janela (caderno, ajustes) e volta depois */
const cobrirMenu = (v) => (menu.hidden = v);

export { cobrirMenu, esconderMenu, mostrarMenu };
