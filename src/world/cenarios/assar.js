// Junta o cenário parado em blocos por ladrilho: menos chamadas de desenho, e o que sai da tela não é desenhado.
import * as THREE from 'three';
import { ladrilho } from '../../rules/otimizar.js';

const LADO = 4,
  /* só faz sombra o que está perto de onde se luta: longe, a névoa já escurece */
  SOMBRA = 5.5;

/* devolve um grupo novo com a mesma cena; o original fica como está, para poder comparar */
function assar(grupo) {
  grupo.updateMatrixWorld(true);
  const baldes = new Map(),
    materiais = new Map(),
    v = new THREE.Vector3(),
    n = new THREE.Vector3(),
    tri = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
    giro = new THREE.Matrix3();
  const perto = (p) => Math.abs(p.x) < SOMBRA && Math.abs(p.z + 1) < SOMBRA;
  grupo.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material,
      tipo = `${m.emissive.getHex()},${m.emissiveIntensity},${m.roughness}`;
    if (!materiais.has(tipo)) {
      materiais.set(tipo, m.clone());
    }
    const { position, normal, color } = o.geometry.attributes;
    giro.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < position.count; i += 3) {
      n.fromBufferAttribute(normal, i).applyMatrix3(giro).normalize();
      /* a câmera olha de cima: face virada para o chão nunca aparece */
      if (n.y < -0.9) continue;
      for (let k = 0; k < 3; k++) tri[k].fromBufferAttribute(position, i + k).applyMatrix4(o.matrixWorld);
      v.copy(tri[0]).add(tri[1]).add(tri[2]).divideScalar(3);
      const sombra = o.castShadow && perto(v),
        chave = `${ladrilho(v.x, v.z, LADO)}|${tipo}|${sombra}`;
      let b = baldes.get(chave);
      if (!b) baldes.set(chave, (b = { tipo, sombra, P: [], N: [], C: [] }));
      for (let k = 0; k < 3; k++) {
        b.P.push(tri[k].x, tri[k].y, tri[k].z);
        b.N.push(Math.round(n.x * 127), Math.round(n.y * 127), Math.round(n.z * 127), 0);
        b.C.push(color.getX(i + k), color.getY(i + k), color.getZ(i + k));
      }
    }
  });
  const pronto = new THREE.Group();
  for (const b of baldes.values()) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3));
    /* um byte por eixo e um sobrando: placa de celular sofre com vértice fora de múltiplo de 4 bytes */
    const direcao = new THREE.InterleavedBuffer(new Int8Array(b.N), 4);
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(direcao, 3, 0, true));
    g.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 3));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, materiais.get(b.tipo));
    m.castShadow = b.sombra;
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    pronto.add(m);
  }
  return pronto;
}

export { assar };
