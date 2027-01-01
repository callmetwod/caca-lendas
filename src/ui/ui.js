// Botões, modos e controle de giro.
import { estado } from '../core/state.js';
import { OPCOES } from '../rules/ajustes.js';
import { ajustes, mudar } from './ajustes.js';
import { hunter, saci, saciCubos } from '../game/actors.js';
import { post, resize } from '../render/pixel.js';
import { drops, splats } from '../fx/particles.js';
import { scene } from '../core/scene.js';
import { canvas } from '../core/renderer.js';
import { NEWS, VERSION } from '../core/version.js';
import { emCena, feraAtual, feras } from '../game/feras.js';
import { aoSair, entrarCacada, sairCacada } from '../game/cacada.js';

/* ---------- interface ---------- */
const labels = {
  parado: 'Parado',
  correr: 'Correr',
  talho: 'Talho',
  combo: 'Combo',
  golpe_pesado: 'Golpe pesado',
  tiro: 'Tiro',
  carga: 'Carga dupla',
  esquiva: 'Salto para trás',
  rolar: 'Rolar',
  apanhar: 'Apanhar',
  morrer: 'Morrer',
  bote: 'Bote',
  investida: 'Investida',
  mergulho: 'Mergulho',
  andar: 'No chão',
  caminhar: 'Andar',
  pular: 'Pular',
  garrada: 'Garrada',
  redemoinho: 'Redemoinho',
};
const tabs = { rastro: 'Caçada', cacador: 'Caçador', saci: 'Saci', comparar: 'A × B', bichos: 'Bichos', confronto: 'Confronto' };
const descs = {
  comparar: 'o Saci dos dois jeitos: liso à esquerda, esculpido em cubos à direita',
  cacador: 'o caçador: facão de gancho, bacamarte, chapéu de couro e a garrafa',
  saci: 'o Saci: uma perna, mão furada, carapuça pregada no crânio',
  bichos: 'bichos corrompidos',
  confronto: 'sequência automática de combate',
  rastro: 'protótipo da caçada',
};

const $ = (id) => document.getElementById(id);
function chip(parent, text, on, fn) {
  const b = document.createElement('button');
  b.textContent = text;
  b.setAttribute('aria-pressed', on);
  b.onclick = fn;
  $(parent).appendChild(b);
  return b;
}
function showVersion() {
  $('version').textContent = `versão ${VERSION}`;
  $('news-list').innerHTML = NEWS.map((n) => `<h3>${n.version}</h3><ul>${n.items.map((t) => `<li>${t}</li>`).join('')}</ul>`).join('');
}
showVersion();

function ui() {
  for (const id of ['tabs', 'feras', 'anims', 'opts']) $(id).textContent = '';
  for (const [k, v] of Object.entries(tabs)) chip('tabs', v, estado.mode === k, () => setMode(k));
  if (estado.mode !== 'confronto' && estado.mode !== 'rastro') {
    if (estado.mode === 'bichos')
      for (const [k, b] of Object.entries(feras))
        chip('feras', b.nome, estado.fera === k, () => {
          estado.fera = k;
          setMode('bichos');
        });
    const a = emCena(hunter, saci);
    for (const n of Object.keys(a.anims))
      chip('anims', labels[n], a.name === n, () => {
        clearBlood();
        a.play(n);
        if (estado.mode === 'comparar') saciCubos.play(n);
        ui();
      });
  }
  if (estado.mode !== 'comparar')
    chip('opts', `Modelo: ${ajustes.modelo === 'liso' ? 'liso' : `${ajustes.modelo} cubos`}`, ajustes.modelo !== 'liso', () => {
      const v = OPCOES.modelo;
      mudar('modelo', v[(v.indexOf(ajustes.modelo) + 1) % v.length]);
      ui();
    });
  chip('opts', 'Perto', estado.perto, () => {
    estado.perto = !estado.perto;
    ui();
  });
  chip('opts', 'Câmera lenta', estado.slow, () => {
    estado.slow = !estado.slow;
    ui();
  });
  chip('opts', 'Câmera de jogo', estado.gameCam, () => {
    estado.gameCam = !estado.gameCam;
    resize();
    ui();
  });
  chip('opts', 'Contorno', estado.outline, () => {
    setOutline(!estado.outline);
    ui();
  });
  chip('opts', 'Pausar', estado.paused, () => {
    estado.paused = !estado.paused;
    ui();
  });
  if (estado.paused)
    chip('opts', 'Quadro ›', false, () => {
      estado.avancar(1 / 30);
      ui();
    });
  chip('opts', 'Novidades', false, () => $('news').showModal());
  $('desc').textContent = estado.mode === 'bichos' ? feraAtual().desc : descs[estado.mode];
}
function setOutline(v) {
  estado.outline = v;
  post.uniforms.ol.value = v ? 1 : 0;
  try {
    localStorage.setItem('cm-ol', v ? '1' : '');
  } catch {}
}
function clearBlood() {
  drops.length = 0;
  while (splats.length) scene.remove(splats.shift());
}
function setMode(m) {
  sairCacada();
  /* a comparação abre de perto o bastante; o botão "Câmera de jogo" continua valendo */
  if (m === 'comparar') {
    estado.gameCam = false;
    resize();
  } else if (estado.mode === 'comparar') {
    estado.gameCam = true;
    resize();
  }
  estado.runA = 0;
  estado.mode = m;
  clearBlood();
  estado.script = 0;
  estado.scriptT = 0;
  hunter.holder.visible = m !== 'saci' && m !== 'bichos';
  saci.holder.visible = m !== 'cacador' && m !== 'bichos';
  saciCubos.holder.visible = m === 'comparar';
  hunter.holder.visible &&= m !== 'comparar';
  for (const b of Object.values(feras)) {
    b.holder.visible = m === 'bichos' && b === feraAtual();
    b.holder.position.set(0, 0, 0);
    b.play('parado');
  }
  hunter.holder.position.set(0, 0, m === 'confronto' ? -1.5 : 0);
  hunter.holder.rotation.y = 0;
  saci.holder.position.set(0, 0, m === 'confronto' ? 1.5 : 0);
  saci.holder.rotation.y = m === 'confronto' ? Math.PI : 0;
  hunter.play('parado');
  saci.play('parado');
  saciCubos.play('parado');
  /* de quase frente na comparação, para os dois caberem lado a lado */
  estado.yaw = m === 'confronto' ? 1.5 : m === 'bichos' ? 0.95 : m === 'comparar' ? 0.12 : 0.55;
  if (m === 'rastro') {
    estado.yaw = 0;
    entrarCacada();
  } else {
    try {
      localStorage.setItem('cm-mode', m);
    } catch {}
  }
  ui();
}
let drag = null;
canvas.addEventListener('pointerdown', (e) => {
  if (estado.mode === 'rastro') return;
  drag = e.clientX;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (drag !== null) {
    estado.yaw -= (e.clientX - drag) * 0.011;
    drag = e.clientX;
  }
});
canvas.addEventListener('pointerup', () => (drag = null));
canvas.addEventListener('pointercancel', () => (drag = null));

aoSair(() => setMode('cacador'));

export { clearBlood, setMode, setOutline, tabs, ui };
