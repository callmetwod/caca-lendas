// As opções de cenário para escolher. Monta uma de cada vez e troca a luz junto.
import * as THREE from 'three';
import { ceu, fire, moon, rim, scene } from '../../core/scene.js';
import { cenario } from '../scenery.js';
import { bambuzal } from './bambuzal.js';
import { tapera } from './tapera.js';
import { assar } from './assar.js';
import { estado } from '../../core/state.js';
import { cruzeiro } from './cruzeiro.js';
import { brejo } from './brejo.js';
import { mata } from './mata.js';

const CENARIOS = { bambuzal, tapera, cruzeiro, brejo };
/* a mata é só do menu: não entra nas opções para escolher */
const TODOS = { ...CENARIOS, mata };
const prontos = {},
  assados = {};
const padrao = {
  fundo: scene.background.getHex(),
  cima: ceu.color.getHex(),
  baixo: ceu.groundColor.getHex(),
  ceu: ceu.intensity,
  lua: [moon.color.getHex(), moon.intensity],
  contra: [rim.color.getHex(), rim.intensity],
  fogo: [fire.color.getHex(), fire.position.clone()],
};
let forcaFogo = 1;

function luz(fundo, cima, baixo, f, lua, contra, fogo, pos) {
  scene.background.set(fundo);
  scene.fog.color.set(fundo);
  ceu.color.set(cima);
  ceu.groundColor.set(baixo);
  ceu.intensity = f;
  moon.color.set(lua[0]);
  moon.intensity = lua[1];
  rim.color.set(contra[0]);
  rim.intensity = contra[1];
  fire.color.set(fogo);
  fire.position.copy(pos);
}

/* id vazio volta para a mata de sempre */
function mostrarCenario(id) {
  for (const g of [...Object.values(prontos), ...Object.values(assados)]) g.visible = false;
  cenario.visible = !id;
  const c = TODOS[id];
  if (!c) {
    forcaFogo = 1;
    return luz(padrao.fundo, padrao.cima, padrao.baixo, padrao.ceu, padrao.lua, padrao.contra, ...padrao.fogo);
  }
  if (!prontos[id]) {
    prontos[id] = new THREE.Group();
    scene.add(prontos[id]);
    c.montar(prontos[id]);
    prontos[id].visible = false;
  }
  if (estado.otimizado && !assados[id]) {
    assados[id] = assar(prontos[id]);
    scene.add(assados[id]);
  }
  (estado.otimizado ? assados : prontos)[id].visible = true;
  forcaFogo = c.fogo.f;
  const { fundo, cima, baixo, f } = c.ceu;
  luz(fundo, cima, baixo, f, [c.lua.cor, c.lua.f], [c.contra.cor, c.contra.f], c.fogo.cor, new THREE.Vector3(...c.fogo.pos));
}
const fogoDoCenario = () => forcaFogo;
/* some com a cena parada sem mexer na luz: serve para medir o peso dela */
const esconderCenario = () => [...Object.values(prontos), ...Object.values(assados)].forEach((g) => (g.visible = false));

export { CENARIOS, esconderCenario, fogoDoCenario, mostrarCenario };
