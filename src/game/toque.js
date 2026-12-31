// O dedo na tela (manche) e o teclado, para testar no computador.
import { canvas } from '../core/renderer.js';
import * as tela from './hud.js';
import { S } from './partida.js';
import { esquivar, pesado } from './cacador.js';

const dir = { x: 0, z: 0 };

function parar() {
  dir.x = dir.z = 0;
  toque = null;
  tela.manche.hidden = true;
}
let toque = null;
canvas.addEventListener('pointerdown', (e) => {
  if (!S?.rodando || toque) return;
  toque = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
  tela.manche.hidden = false;
  tela.manche.style.left = `${e.clientX}px`;
  tela.manche.style.top = `${e.clientY}px`;
  tela.pino.style.transform = '';
});
canvas.addEventListener('pointermove', (e) => {
  if (toque?.id !== e.pointerId) return;
  const x = e.clientX - toque.x,
    y = e.clientY - toque.y,
    d = Math.hypot(x, y),
    k = d > 46 ? 46 / d : 1;
  tela.pino.style.transform = `translate(${x * k}px, ${y * k}px)`;
  dir.x = d > 10 ? x / d : 0;
  dir.z = d > 10 ? y / d : 0;
});
const soltar = (e) => {
  if (toque?.id !== e.pointerId) return;
  toque = null;
  dir.x = dir.z = 0;
  tela.manche.hidden = true;
};
canvas.addEventListener('pointerup', soltar);
canvas.addEventListener('pointercancel', soltar);
/* teclado, para testar no computador */
const teclas = new Set();
addEventListener('keydown', (e) => {
  if (!S?.rodando) return;
  const k = e.key.toLowerCase();
  if (k === ' ') esquivar();
  if (k === 'j') pesado();
  teclas.add(k);
  moverPorTecla();
});
addEventListener('keyup', (e) => {
  if (teclas.delete(e.key.toLowerCase()) && S) moverPorTecla();
});
function moverPorTecla() {
  const x = (teclas.has('d') || teclas.has('arrowright') ? 1 : 0) - (teclas.has('a') || teclas.has('arrowleft') ? 1 : 0),
    z = (teclas.has('s') || teclas.has('arrowdown') ? 1 : 0) - (teclas.has('w') || teclas.has('arrowup') ? 1 : 0),
    d = Math.hypot(x, z) || 1;
  dir.x = x / d;
  dir.z = z / d;
}

export { dir, parar };
