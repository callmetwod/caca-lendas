// O dedo na tela (manche que nasce onde se toca), o peteleco que esquiva e o teclado.
import { canvas } from '../core/renderer.js';
import { estado } from '../core/state.js';
import { ehPeteleco } from '../rules/ajustes.js';
import * as tela from './hud.js';
import { S } from './partida.js';
import { esquivar, pesado, tiro } from './cacador.js';

const dir = { x: 0, z: 0 };
const RAIO = 48;
let toque = null,
  gesto = null;

const vale = () => S?.rodando && !estado.paused;
function parar() {
  dir.x = dir.z = 0;
  toque = gesto = null;
  tela.manche.hidden = true;
}
function porManche(x, y) {
  tela.manche.style.left = `${x}px`;
  tela.manche.style.top = `${y}px`;
}
canvas.addEventListener('pointerdown', (e) => {
  if (!vale()) return;
  if (toque) {
    /* segundo dedo: arrastar em qualquer lado esquiva para lá, sem soltar o manche */
    gesto = { id: e.pointerId, x: e.clientX, y: e.clientY };
    return;
  }
  toque = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp };
  canvas.setPointerCapture(e.pointerId);
  tela.manche.hidden = false;
  porManche(toque.x, toque.y);
  tela.pino.style.transform = '';
});
canvas.addEventListener('pointermove', (e) => {
  if (gesto?.id === e.pointerId) {
    const x = e.clientX - gesto.x,
      y = e.clientY - gesto.y,
      d = Math.hypot(x, y);
    if (d > 26) {
      gesto = null;
      esquivar({ x: x / d, z: y / d });
    }
    return;
  }
  if (toque?.id !== e.pointerId) return;
  let x = e.clientX - toque.x,
    y = e.clientY - toque.y;
  const d = Math.hypot(x, y);
  if (d > RAIO) {
    /* passou da borda: a base vem atrás do dedo, para virar depressa */
    toque.x += x * (1 - RAIO / d);
    toque.y += y * (1 - RAIO / d);
    porManche(toque.x, toque.y);
    x *= RAIO / d;
    y *= RAIO / d;
  }
  tela.pino.style.transform = `translate(${x}px, ${y}px)`;
  dir.x = d > 10 ? x / Math.min(d, RAIO) : 0;
  dir.z = d > 10 ? y / Math.min(d, RAIO) : 0;
});
const soltar = (e) => {
  if (gesto?.id === e.pointerId) gesto = null;
  if (toque?.id !== e.pointerId) return;
  /* com uma mão só: peteleco com o dedo do manche também esquiva */
  const x = e.clientX - toque.x0,
    y = e.clientY - toque.y0,
    d = Math.hypot(x, y),
    rapido = e.type === 'pointerup' && vale() && ehPeteleco(d, (e.timeStamp - toque.t) / 1000);
  parar();
  if (rapido) esquivar({ x: x / d, z: y / d });
};
canvas.addEventListener('pointerup', soltar);
canvas.addEventListener('pointercancel', soltar);

/* teclado: WASD ou setas, espaço esquiva, J golpe forte, K tiro */
const teclas = new Set();
addEventListener('keydown', (e) => {
  if (!vale()) return;
  const k = e.key.toLowerCase();
  if (k === ' ') esquivar();
  if (k === 'j') pesado();
  if (k === 'k') tiro();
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
