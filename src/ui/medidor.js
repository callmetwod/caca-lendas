// Medidor de desempenho: quadros por segundo na tela e um teste que compara os cenários no aparelho.
import { renderer } from '../core/renderer.js';
import { scene } from '../core/scene.js';
import { hunter, saci } from '../game/actors.js';
import { feras } from '../game/feras.js';
import { post, resize } from '../render/pixel.js';
import { estado } from '../core/state.js';
import { moon } from '../core/scene.js';
import { CENARIOS, esconderCenario } from '../world/cenarios/index.js';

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
function cronometrar(vezes, parado) {
  const gl = renderer.getContext(),
    px = new Uint8Array(4),
    esperar = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  estado.desenhar(parado);
  estado.desenhar(parado);
  esperar();
  const t = performance.now();
  for (let i = 0; i < vezes; i++) estado.desenhar(parado);
  esperar();
  return (performance.now() - t) / vezes;
}

/* cada linha tira uma coisa só: o quanto o tempo cai é o peso dela */
const pixels = (v) => {
  estado.pixelH = v;
  resize();
};
const PARTES = [
  ['tudo', () => {}],
  ['sem sombra', () => (moon.castShadow = false)],
  ['sem contorno', () => (post.uniforms.ol.value = 0)],
  ['troca a luz', () => (estado.luzSimples = !estado.luzSimples)],
  ['meia resol.', () => pixels(estado.pixelH / 2)],
  ['sem bonecos', () => bonecos(false)],
  ['bonecos leves', () => (estado.bonecosLeves = true)],
  ['sem cenário', () => esconderCenario()],
  ['sem lógica', () => {}, true],
  ['tela vazia', () => (scene.visible = false), true],
];
const bonecos = (v) => {
  for (const a of [hunter, saci, feras.cachorro]) a.holder.visible = v;
};

async function medir(setMode) {
  const antes = {
      luz: estado.luzSimples,
      leves: estado.bonecosLeves,
      pixelH: estado.pixelH,
      sombra: moon.castShadow,
      ol: post.uniforms.ol.value,
    },
    nome = CENARIOS[estado.cenario].nome,
    linhas = [`${nome} · ms por quadro`, '(até 16,7 = 60 qps)', ''];
  const voltar = () => {
    moon.castShadow = antes.sombra;
    post.uniforms.ol.value = antes.ol;
    scene.visible = true;
    estado.bonecosLeves = antes.leves;
    estado.luzSimples = antes.luz;
    pixels(antes.pixelH);
    setMode('cenarios');
  };
  $('teste-res').textContent = 'Testando, leva alguns segundos…';
  $('teste').showModal();
  for (const [parte, tirar, parado] of PARTES) {
    voltar();
    tirar();
    await pausa();
    const ms = cronometrar(16, parado);
    const rotulo = parte === 'troca a luz' ? (antes.luz ? 'luz cheia' : 'luz simples') : parte;
    linhas.push(`${rotulo.padEnd(13)} ${ms.toFixed(1)}`);
    $('teste-res').textContent = linhas.join('\n');
  }
  voltar();
  linhas.push('', 'cada linha tira uma coisa só');
  $('teste-res').textContent = linhas.join('\n');
}

export { contar, ligarMedidor, medidorLigado, medir, mostrarMedidas };
