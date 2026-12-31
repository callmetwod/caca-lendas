// Renderizador WebGL e aviso de erro.
import * as THREE from 'three';

const canvas = document.getElementById('view');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('err').textContent = 'Este aparelho não abriu o 3D (WebGL).';
  throw e;
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

export { canvas, renderer };
