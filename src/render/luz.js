// Luz simples: troca o material caro (PBR) pelo Lambert, que faz bem menos conta por pixel.
import * as THREE from 'three';
import { scene } from '../core/scene.js';

const simples = new WeakMap();

function lambert(m) {
  if (!simples.has(m)) {
    const {
      color,
      vertexColors,
      flatShading,
      emissive,
      emissiveIntensity,
      side,
      polygonOffset,
      polygonOffsetFactor,
      transparent,
      opacity,
      depthWrite,
    } = m;
    const novo = new THREE.MeshLambertMaterial({
      color,
      vertexColors,
      flatShading,
      emissive,
      emissiveIntensity,
      side,
      polygonOffset,
      polygonOffsetFactor,
      transparent,
      opacity,
      depthWrite,
    });
    novo.userData.caro = m;
    simples.set(m, novo);
  }
  return simples.get(m);
}

/* vale para o que já está na cena: o desenho chama a cada quadro, para pegar o que acabou de entrar */
function luzSimples(v) {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (v && m.isMeshStandardMaterial) o.material = lambert(m);
    else if (!v && m.userData.caro) o.material = m.userData.caro;
  });
}

export { luzSimples };
