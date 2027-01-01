// O menu inicial: o nome do jogo sobre a tapera e os botões ao alcance do polegar.
import { VERSION } from '../core/version.js';
import { el, hud } from '../game/hud.js';
import { elIcone } from './icones.js';

const menu = el('div', 'h-menu', '', hud);
menu.hidden = true;
const marca = el('div', 'mn-marca', '', menu);
el('h1', '', 'Caça-Lendas', marca);
el('p', '', 'A mata não dorme.', marca);
const baixo = el('div', 'mn-baixo', '', menu);
const botao = (cls, texto, icone, pai) => {
  const b = el('button', cls, '', pai);
  if (icone) elIcone(icone, b);
  el('b', '', texto, b);
  return b;
};
const cacar = botao('principal', 'Caçar', 'facao', baixo);
const linha = el('div', 'mn-linha', '', baixo);
const caderno = botao('', 'Caderno', 'caderno', linha),
  ajustar = botao('', 'Ajustes', 'ajustes', linha),
  atelie = botao('', 'Ateliê', 'caveira', linha);
const rodape = el('div', 'mn-rodape', '', baixo);
el('span', '', 'Pé Virado Jogos', rodape);
const novidades = botao('mn-novidades', `Novidades ${VERSION}`, '', rodape);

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
