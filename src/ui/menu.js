// O menu inicial: o nome do jogo sobre a tapera e os botões ao alcance do polegar.
import { VERSION } from '../core/version.js';
import { el, hud } from '../game/hud.js';
import { elIcone } from './icones.js';
import { tabua } from './madeira.js';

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

/* três estilos para o David escolher: o botão do alto troca */
const ESTILOS = { a: 'Tábuas', b: 'Riscado', c: 'Losangos' };
menu.style.setProperty('--tabua', tabua('#4a3322', ['#3a2618', '#5a4030', '#2c1c12']));
menu.style.setProperty('--tabua-sangue', tabua('#6a1c16', ['#551410', '#7e281e', '#3e0c0a']));
const troca = botao('mn-troca', '', '', menu);
function vestir(e) {
  menu.dataset.estilo = e;
  troca.querySelector('b').textContent = `${e.toUpperCase()} · ${ESTILOS[e]}`;
  try {
    localStorage.setItem('cl-menu', e);
  } catch {}
}
troca.onclick = () => {
  const v = Object.keys(ESTILOS);
  vestir(v[(v.indexOf(menu.dataset.estilo) + 1) % v.length]);
};
let salvo = 'a';
try {
  salvo = localStorage.getItem('cl-menu') || salvo;
} catch {}
vestir(ESTILOS[salvo] ? salvo : 'a');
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
