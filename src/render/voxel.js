// Versão em cubos: troca a malha de cada modelo por voxels, sem mexer em ossos nem em animação.
// Cada cubo segue um osso só, e o cubo tem o mesmo tamanho na tela em todos os modelos.
import * as THREE from 'three';
import { scene } from '../core/scene.js';
import { LADOS_CUBO, cubos, grade, tom } from '../rules/voxel.js';
import { ajustes } from '../ui/ajustes.js';
import { estado } from '../core/state.js';

/* altura do caçador parado: 16, 32 ou 64 cubos cabem nela */
const ALTURA = 1.9;
/* o fundo é mais grosso que os personagens: em cubos finos ele passa de 2 milhões de triângulos e trava */
const FUNDO_MIN = 0.1;
const V3 = THREE.Vector3;
const porGeo = new WeakMap();

/* onde cada osso fica com o modelo parado */
function repouso(no, cache) {
  if (!no.isBone) return new THREE.Matrix4();
  if (!cache.has(no))
    cache.set(
      no,
      repouso(no.parent, cache)
        .clone()
        .multiply(new THREE.Matrix4().makeTranslation(no.userData.base ?? no.position)),
    );
  return cache.get(no);
}

/* ida: do espaço da malha para o modelo parado, um por osso */
function transformos(malha, raiz) {
  const cache = new Map();
  if (malha.isSkinnedMesh) {
    const { bones, boneInverses } = malha.skeleton;
    return bones.map((b, i) => repouso(b, cache).clone().multiply(boneInverses[i]).multiply(malha.bindMatrix));
  }
  const m = new THREE.Matrix4();
  let o = malha;
  while (o && o !== raiz && !o.isBone) {
    o.updateMatrix();
    m.premultiply(o.matrix);
    o = o.parent;
  }
  return [o?.isBone ? repouso(o, cache).clone().multiply(m) : m];
}

function voxelizar(geo, idas, lado, corte) {
  const pos = geo.attributes.position,
    cor = geo.attributes.color,
    ix = geo.attributes.skinIndex,
    sw = geo.attributes.skinWeight,
    indice = geo.index,
    total = indice ? indice.count : pos.count,
    grupos = new Map(),
    p = [new V3(), new V3(), new V3()],
    c = [0, 0, 0],
    v = [0, 0, 0];
  for (let t = 0; t < total; t += 3) {
    const ids = [0, 1, 2].map((k) => (indice ? indice.getX(t + k) : t + k));
    /* o triângulo inteiro vai para o osso que mais pesa nele */
    let osso = 0;
    if (ix) {
      const soma = {};
      for (const i of ids)
        for (let k = 0; k < 4; k++) soma[ix.getComponent(i, k)] = (soma[ix.getComponent(i, k)] || 0) + sw.getComponent(i, k);
      for (const k in soma) if (!(soma[k] <= soma[osso])) osso = +k;
    }
    ids.forEach((i, k) => p[k].fromBufferAttribute(pos, i).applyMatrix4(idas[osso]));
    if (cor)
      for (let k = 0; k < 3; k++) c[k] = (cor.getComponent(ids[0], k) + cor.getComponent(ids[1], k) + cor.getComponent(ids[2], k)) / 3;
    if (!grupos.has(osso)) grupos.set(osso, grade());
    const g = grupos.get(osso),
      maior = Math.max(p[0].distanceTo(p[1]), p[1].distanceTo(p[2]), p[2].distanceTo(p[0])),
      n = Math.max(1, Math.ceil(maior / (lado * 0.5))),
      area = (v[0] = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).length() / 2) / (n * n);
    const amostra = (a, b) =>
      g.somar(
        Math.floor((p[0].x + (p[1].x - p[0].x) * a + (p[2].x - p[0].x) * b) / lado),
        Math.floor((p[0].y + (p[1].y - p[0].y) * a + (p[2].y - p[0].y) * b) / lado),
        Math.floor((p[0].z + (p[1].z - p[0].z) * a + (p[2].z - p[0].z) * b) / lado),
        area,
        c,
      );
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n - i; j++) {
        amostra((i + 1 / 3) / n, (j + 1 / 3) / n);
        if (j < n - i - 1) amostra((i + 2 / 3) / n, (j + 2 / 3) / n);
      }
  }

  const P = [],
    C = [],
    I = [],
    W = [],
    q = new V3();
  for (const [osso, g] of grupos) {
    const volta = idas[osso].clone().invert(),
      espelhado = volta.determinant() < 0;
    for (const cubo of cubos(g, corte * lado * lado)) {
      const t = tom(cubo.x, cubo.y, cubo.z);
      for (const face of LADOS_CUBO) {
        if (g.tem(cubo, face.dir) || g.oco(cubo, face.dir)) continue;
        for (const k of espelhado ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) {
          const canto = face.cantos[k];
          q.set((cubo.x + canto[0]) * lado, (cubo.y + canto[1]) * lado, (cubo.z + canto[2]) * lado).applyMatrix4(volta);
          P.push(q.x, q.y, q.z);
          if (cor) C.push(cubo.cor[0] * t, cubo.cor[1] * t, cubo.cor[2] * t);
          if (ix) {
            I.push(osso, 0, 0, 0);
            W.push(1, 0, 0, 0);
          }
        }
      }
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  if (cor) out.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  if (ix) {
    out.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4));
    out.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4));
  }
  out.computeVertexNormals();
  out.computeBoundingSphere();
  return out;
}

/* o chão vira um tabuleiro: um quadradinho por cubo, numa textura sem suavizar */
function chaoEmCubos(chao, lado) {
  const tam = 40,
    n = Math.min(1600, Math.round(tam / lado)),
    tela = document.createElement('canvas');
  tela.width = tela.height = n;
  const x = tela.getContext('2d'),
    img = x.createImageData(n, n),
    cor = chao.geometry.attributes.color,
    lados = 111,
    c = new THREE.Color();
  let s = 7;
  const sorte = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const v = Math.round((j / n) * (lados - 1)) * lados + Math.round((i / n) * (lados - 1));
      c.fromBufferAttribute(cor, v)
        .multiplyScalar(0.86 + sorte() * 0.28)
        .convertLinearToSRGB();
      img.data.set([c.r * 255, c.g * 255, c.b * 255, 255], (j * n + i) * 4);
    }
  x.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(tela);
  map.magFilter = map.minFilter = THREE.NearestFilter;
  map.generateMipmaps = false;
  map.colorSpace = THREE.SRGBColorSpace;
  const plano = new THREE.PlaneGeometry(tam, tam);
  plano.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(plano, new THREE.MeshStandardMaterial({ map, roughness: 1 }));
  m.receiveShadow = true;
  /* já é feito de cubos: não passa de novo pela troca */
  m.userData.cubo = true;
  return m;
}

function trocar(malha, raiz, res, fundo) {
  const u = malha.userData;
  u.liso ||= malha.geometry;
  u.res = res;
  /* desmembrado: costura antes de trocar, o peso guardado é da geometria antiga */
  delete u.inteira;
  if (res === 'liso') {
    malha.geometry = u.liso;
    return;
  }
  let lado = ALTURA / Number(res);
  if (fundo) lado = Math.max(lado, FUNDO_MIN);
  else lado /= raiz.scale.x || 1;
  const cache = malha.isSkinnedMesh ? porGeo : (u.cubos ||= new WeakMap()),
    chave = u.liso;
  let porRes = cache.get(chave);
  if (!porRes) cache.set(chave, (porRes = {}));
  porRes[res] ||= voxelizar(u.liso, transformos(malha, raiz), lado, fundo ? 0.06 : 0.16);
  malha.geometry = porRes[res];
}

function chao(no, res) {
  const u = no.userData;
  if (res !== 'liso') {
    u.tabuleiros ||= {};
    u.tabuleiros[res] ||= chaoEmCubos(no, Math.max(ALTURA / Number(res), FUNDO_MIN));
  }
  for (const [r, m] of Object.entries(u.tabuleiros || {})) {
    if (!m.parent) no.parent.add(m);
    m.visible = r === res;
  }
  no.visible = res === 'liso';
  u.res = res;
}

/* chamado antes de desenhar: o que ainda não está na resolução escolhida é trocado */
function vestir() {
  /* na comparação, o mundo e o Saci liso ficam lisos */
  const res = estado.mode === 'comparar' ? 'liso' : ajustes.modelo;
  const passa = (no, raiz, fundo) => {
    if (no.userData.voxel) [raiz, fundo] = [no, no.userData.voxel === 'cenario'];
    if (raiz && no.isMesh && !no.isInstancedMesh && (no.userData.res ?? 'liso') !== res && !no.userData.cubo) {
      if (no.userData.chao) chao(no, res);
      else if (!no.material.transparent) trocar(no, raiz, res, fundo);
    }
    for (const filho of no.children) passa(filho, raiz, fundo);
  };
  passa(scene, null, false);
}

export { vestir };
