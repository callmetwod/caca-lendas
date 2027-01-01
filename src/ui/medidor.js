// Medidor de desempenho: quadros por segundo na tela e um teste que compara os cenários no aparelho.
import { renderer } from '../core/renderer.js';
import { estado } from '../core/state.js';
import { CENARIOS } from '../world/cenarios/index.js';

renderer.info.autoReset = false;
const $ = (id) => document.getElementById(id);
const mil = (n) => `${Math.round(n / 1000)} mil`;
let quadros = 0,
  desde = 0;

const medidorLigado = () => !$('medidas').hidden;
function ligarMedidor(v) {
  $('medidas').hidden = !v;
  desde = 0;
}
/* chamado antes de cada quadro: a contagem soma sombra, cena e tela */
const contar = () => renderer.info.reset();
function mostrarMedidas(agora) {
  if (!medidorLigado()) return;
  if (!desde) [desde, quadros] = [agora, 0];
  quadros++;
  if (agora - desde < 500) return;
  const { triangles, calls } = renderer.info.render;
  $('medidas').textContent = `${Math.round((quadros * 1000) / (agora - desde))} qps\n${mil(triangles)} triângulos\n${calls} desenhos`;
  [desde, quadros] = [agora, 0];
}

const pausa = () => new Promise((ok) => setTimeout(ok, 60));
/* desenha vários quadros seguidos e espera a placa terminar: dá o custo real, sem o teto de 60 */
function cronometrar(vezes) {
  const gl = renderer.getContext(),
    px = new Uint8Array(4),
    esperar = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  estado.desenhar();
  estado.desenhar();
  esperar();
  const t = performance.now();
  for (let i = 0; i < vezes; i++) estado.desenhar();
  esperar();
  return (performance.now() - t) / vezes;
}

async function medir(setMode) {
  const antes = { cenario: estado.cenario, otimizado: estado.otimizado },
    linhas = ['ms por quadro (até 16,7 = 60 qps)', ''];
  $('teste-res').textContent = 'Testando, leva alguns segundos…';
  $('teste').showModal();
  for (const [id, c] of Object.entries(CENARIOS)) {
    linhas.push(c.nome);
    for (const otimizado of [false, true]) {
      Object.assign(estado, { cenario: id, otimizado });
      setMode('cenarios');
      await pausa();
      const ms = cronometrar(12);
      const { triangles, calls } = renderer.info.render;
      linhas.push(`  ${otimizado ? 'com ' : 'sem '} ${ms.toFixed(1)} ms · ${mil(triangles)} · ${calls} des.`);
      $('teste-res').textContent = linhas.join('\n');
    }
  }
  Object.assign(estado, antes);
  setMode('cenarios');
  linhas.push('', '"com" e "sem" = otimização');
  $('teste-res').textContent = linhas.join('\n');
}

export { contar, ligarMedidor, medidorLigado, medir, mostrarMedidas };
