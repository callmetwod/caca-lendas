// Os objetos dos quadros do menu, feitos de cubinhos e fotografados uma vez num canvas próprio.
import * as THREE from 'three';
import { peca } from '../core/corpo-cubos.js';

const U = 0.034;
const OBJETOS = {
  caderno(f) {
    f.caixa([-0.46, -0.58, -0.14], [0.46, 0.58, 0.14], 0x5a2c1a);
    f.caixa([-0.36, -0.52, -0.1], [0.52, 0.52, 0.1], 0xcdbd92);
    f.caixa([-0.46, -0.58, 0.1], [0.44, 0.58, 0.16], 0x6e3620);
    f.caixa([-0.46, -0.58, -0.16], [-0.3, 0.58, 0.2], 0x3a1a0e);
    f.caixa([0.16, -0.58, 0.16], [0.28, 0.58, 0.2], 0x1e0f08);
    f.caixa([-0.08, -0.78, 0], [0.06, -0.52, 0.1], 0x8e1c16);
    f.bola([-0.06, 0.1, 0.18], [0.15, 0.15, 0.06], 0xc9a35a);
  },
  ajustes(f) {
    f.bola([0, 0, 0], [0.46, 0.46, 0.14], 0xa9813c);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2,
        x = Math.cos(a) * 0.52,
        y = Math.sin(a) * 0.52;
      f.caixa([x - 0.11, y - 0.11, -0.12], [x + 0.11, y + 0.11, 0.12], 0x8a6830);
    }
    f.cavar([0, 0, 0], [0.18, 0.18, 0.4]);
  },
  caveira(f) {
    f.bola([0, 0.16, 0], [0.54, 0.46, 0.42], 0xd6cdb2);
    f.caixa([-0.28, -0.56, -0.06], [0.28, -0.16, 0.34], 0xbcb196);
    for (const x of [-0.22, 0.22]) {
      f.cavar([x, 0.08, 0.42], [0.18, 0.16, 0.26]);
      f.bola([x, 0.08, 0.16], [0.14, 0.12, 0.05], 0x120a06);
    }
    f.cavar([0, -0.14, 0.42], [0.07, 0.11, 0.18]);
    f.caixa([-0.24, -0.4, 0.3], [0.24, -0.37, 0.37], 0x1c120a);
    for (const x of [-0.14, 0, 0.14]) f.caixa([x - 0.018, -0.54, 0.31], [x + 0.018, -0.28, 0.37], 0x1c120a);
  },
  carta(f) {
    f.caixa([-0.66, -0.44, -0.05], [0.66, 0.44, 0.05], 0xcdbd92);
    /* as dobras descem até o lacre */
    for (const lado of [-1, 1]) {
      f.risco([lado * 0.63, 0.41, 0.07], [0, -0.04, 0.07], 0x6e5c38);
      f.risco([lado * 0.63, -0.41, 0.07], [lado * 0.16, -0.12, 0.07], 0x8e7a50);
    }
    f.bola([0, -0.06, 0.08], [0.18, 0.18, 0.07], 0x9a1c14);
    f.bola([0, -0.06, 0.16], [0.07, 0.07, 0.03], 0x4e0a08);
  },
};

/* devolve { nome: endereço da imagem }; sem WebGL para isso, os quadros ficam só com o nome */
function fotografar() {
  const fotos = {};
  let tela;
  try {
    tela = new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true });
  } catch {
    return fotos;
  }
  tela.setSize(96, 96);
  const camera = new THREE.OrthographicCamera(-0.86, 0.86, 0.86, -0.86, 0.1, 10);
  camera.position.set(0, 0.5, 3);
  camera.lookAt(0, 0, 0);
  for (const [nome, desenho] of Object.entries(OBJETOS)) {
    const cena = new THREE.Scene(),
      grupo = new THREE.Group(),
      sol = new THREE.DirectionalLight(0xffe2b8, 2.2),
      contra = new THREE.DirectionalLight(0x6f9ac0, 1.6);
    sol.position.set(-2, 2, 3);
    contra.position.set(3, 0, -1);
    cena.add(new THREE.HemisphereLight(0xcfd8e6, 0x2a1c10, 0.7), sol, contra, grupo);
    const m = peca(grupo, desenho, { roughness: 0.6, metalness: 0.15 }, U);
    grupo.rotation.y = -0.22;
    tela.render(cena, camera);
    fotos[nome] = tela.domElement.toDataURL();
    m.geometry.dispose();
    m.material.dispose();
  }
  tela.dispose();
  tela.forceContextLoss();
  return fotos;
}

export { fotografar };
