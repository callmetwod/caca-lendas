// Botões, modos e controle de giro.
import { estado } from '../core/state.js';
import { hunter, saci } from '../game/actors.js';
import { post, resize } from '../render/pixel.js';
import { drops, splats } from '../fx/particles.js';
import { aoMudar, mudar } from './ajustes.js';
import { moon, scene } from '../core/scene.js';
import { canvas } from '../core/renderer.js';
import { NEWS, VERSION } from '../core/version.js';
import { emCena, feraAtual, feras } from '../game/feras.js';
import { abrirCaderno, aoSair, entrarCacada, sairCacada } from '../game/cacada.js';
import { fecharJanela, mostrarAjustes } from '../game/janelas.js';
import { cobrirMenu, esconderMenu, mostrarMenu } from './menu.js';
import { comecarCena } from '../game/menu-cena.js';
import { medir, medidorLigado, ligarMedidor } from './medidor.js';
import { CENARIOS, mostrarCenario } from '../world/cenarios/index.js';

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
const tabs = {
  menu: 'Menu',
  rastro: 'Caçada',
  cacador: 'Caçador',
  saci: 'Saci',
  bichos: 'Bichos',
  cenarios: 'Cenários',
  confronto: 'Confronto',
};
const descs = {
  cacador: 'o caçador: facão numa mão, bacamarte na outra, lampião no cinto',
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
  if (estado.mode === 'cenarios')
    for (const [k, c] of Object.entries(CENARIOS))
      chip('anims', c.nome, estado.cenario === k, () => {
        estado.cenario = k;
        setMode('cenarios');
      });
  else if (estado.mode !== 'confronto' && estado.mode !== 'rastro') {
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
        ui();
      });
  }
  chip('opts', 'Perto', estado.perto, () => {
    estado.perto = !estado.perto;
    ui();
  });
  chip('opts', 'Câmera lenta', estado.slow, () => {
    estado.slow = !estado.slow;
    ui();
  });
  /* no cenário a câmera é sempre a do jogo */
  if (estado.mode !== 'cenarios')
    chip('opts', 'Câmera de jogo', estado.gameCam, () => {
      estado.gameCam = !estado.gameCam;
      resize();
      ui();
    });
  /* na aba Cenários o desempenho fica numa linha própria, à vista */
  const linha = estado.mode === 'cenarios' ? 'feras' : 'opts';
  chip(linha, 'Medidor', medidorLigado(), () => {
    ligarMedidor(!medidorLigado());
    ui();
  });
  if (estado.mode === 'cenarios') {
    chip(linha, 'Otimizado', estado.otimizado, () => {
      estado.otimizado = !estado.otimizado;
      mostrarCenario(estado.cenario);
      ui();
    });
    chip(linha, 'Luz simples', estado.luzSimples, () => {
      mudar('luzSimples', !estado.luzSimples);
      ui();
    });
    chip(linha, 'Bonecos leves', estado.bonecosLeves, () => {
      mudar('bonecosLeves', !estado.bonecosLeves);
      ui();
    });
    chip(linha, 'Testar aparelho', false, () => medir(setMode));
  }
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
  const textos = { bichos: feraAtual().desc, cenarios: CENARIOS[estado.cenario].desc };
  $('desc').textContent = textos[estado.mode] || descs[estado.mode];
}
function setOutline(v) {
  mudar('contorno', v);
}
aoMudar((a) => {
  estado.outline = a.contorno;
  post.uniforms.ol.value = a.contorno ? 1 : 0;
  moon.castShadow = a.sombra;
  estado.luzSimples = a.luzSimples;
  estado.bonecosLeves = a.bonecosLeves;
});
function clearBlood() {
  drops.length = 0;
  while (splats.length) scene.remove(splats.shift());
}
/* caderno e ajustes abrem por cima do menu, com o mesmo visual da caçada */
function janelaDoMenu(abrir) {
  cobrirMenu(true);
  abrir(() => {
    fecharJanela();
    cobrirMenu(false);
  });
}
function setMode(m) {
  sairCacada();
  fecharJanela();
  esconderMenu();
  estado.runA = 0;
  estado.mode = m;
  clearBlood();
  estado.script = 0;
  estado.scriptT = 0;
  const cena = m === 'menu';
  hunter.holder.visible = m !== 'saci' && m !== 'bichos';
  saci.holder.visible = m !== 'cacador' && m !== 'bichos';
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
  estado.yaw = m === 'confronto' ? 1.5 : m === 'bichos' ? 0.95 : 0.55;
  mostrarCenario(m === 'cenarios' ? estado.cenario : cena ? 'mata' : '');
  /* no cenário, os três aparecem juntos para comparar tamanho e leitura */
  if (m === 'cenarios') {
    estado.yaw = 0;
    hunter.holder.position.set(-0.2, 0, 0.7);
    hunter.holder.rotation.y = 2.75;
    saci.holder.position.set(1.5, 0, -0.8);
    saci.holder.rotation.y = -0.45;
    const bicho = feras.cachorro;
    bicho.holder.visible = true;
    bicho.holder.position.set(-1.6, 0, 0.2);
    bicho.holder.rotation.set(0, 0.9, 0);
  }
  /* no menu só o caçador, na beira da trilha */
  if (cena) {
    estado.yaw = 0;
    hunter.holder.position.set(0, 0, 0);
    hunter.holder.rotation.y = 0.35;
    saci.holder.visible = false;
    saci.holder.position.set(0, -30, 0);
    comecarCena();
    mostrarMenu({
      cacar: () => setMode('rastro'),
      caderno: () => janelaDoMenu(abrirCaderno),
      ajustar: () => janelaDoMenu(mostrarAjustes),
      atelie: () => setMode('cacador'),
      novidades: () => $('news').showModal(),
    });
  }
  if (m === 'rastro') {
    estado.yaw = 0;
    entrarCacada();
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

aoSair(() => setMode('menu'));

export { clearBlood, setMode, setOutline, tabs, ui };
