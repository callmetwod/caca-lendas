// O menu inicial: o nome do jogo sobre a tapera e os botões ao alcance do polegar.
import { VERSION } from '../core/version.js';
import { el, hud } from '../game/hud.js';
import { fotografar } from './icones-voxel.js';
import { vestirMoldura } from './moldura.js';

const menu = el('div', 'h-menu', '', hud);
menu.hidden = true;
const marca = el('div', 'mn-marca', '', menu);
el('h1', '', 'Caça-Lendas', marca);
el('p', '', 'A mata não dorme.', marca);
vestirMoldura();
const baixo = el('div', 'mn-baixo moldura', '', menu);
const fotos = fotografar();
const botao = (cls, texto, objeto, pai) => {
  const b = el('button', cls, '', pai);
  if (objeto) {
    const quadro = el('span', 'mn-quadro', '', b);
    if (fotos[objeto]) el('img', '', '', quadro).src = fotos[objeto];
    quadro.firstChild?.setAttribute('alt', '');
  }
  el('b', '', texto, b);
  return b;
};
const cacar = botao('principal', 'Caçar', '', baixo);
const linha = el('div', 'mn-linha', '', baixo);
const caderno = botao('', 'Caderno', 'caderno', linha),
  ajustar = botao('', 'Ajustes', 'ajustes', linha),
  atelie = botao('', 'Ateliê', 'caveira', linha),
  novidades = botao('mn-novidades', 'Novidades', 'carta', linha);
el('p', 'mn-rodape', `Pé Virado Jogos · ${VERSION}`, menu);

/* duas arrumações para o David escolher: as setas do alto trocam (some depois da escolha) */
const ESTILOS = ['Lista', 'Relíquias'];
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
    localStorage.setItem('cl-menu2', atual);
  } catch {}
}
volta.onclick = () => vestir(atual - 1);
vai.onclick = () => vestir(atual + 1);
let salvo = 1;
try {
  salvo = Number(localStorage.getItem('cl-menu2')) || 1;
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
