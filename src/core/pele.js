// Corpo por código: o esqueleto, a malha presa aos ossos e a cópia de um bicho.
import * as THREE from 'three';

const V3 = THREE.Vector3;

class Corpo {
  constructor() {
    this.root = new THREE.Group();
    this.j = {};
    this.ossos = [];
    this.bind = {};
    this.soma = [];
    this.pos = [];
    this.cor = [];
    this.si = [];
    this.sw = [];
    this.pontas = [];
    this.rz = {};
  }
  /* as posições são sempre no espaço do modelo parado, nunca relativas ao osso pai.
     giro: o braço é modelado aberto, para a axila não colar, e volta para baixo no fecha() */
  osso(nome, pai, p, giro = 0) {
    const b = new THREE.Bone(),
      o = pai ? this.bind[pai] : [0, 0, 0],
      acc = pai ? this.rz[pai] : 0;
    b.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]).applyAxisAngle(new V3(0, 0, 1), -acc);
    b.rotation.z = giro;
    (pai ? this.j[pai] : this.root).add(b);
    b.userData.base = b.position.clone();
    b.userData.i = this.ossos.push(b) - 1;
    this.j[nome] = b;
    this.bind[nome] = p;
    this.rz[nome] = acc + giro;
    return b;
  }
  /* volume do corpo, guardado para ele deitar no chão sem afundar */
  prim(osso, a, b, ra, rb, sx = 1) {
    return { osso: this.j[osso].userData.i, a, b, ra, rb, sx };
  }
  vertice(p, cor, peso) {
    this.pos.push(p.x, p.y, p.z);
    this.cor.push(cor.r, cor.g, cor.b);
    for (let i = 0; i < 4; i++) {
      this.si.push(peso[i]?.[0] || 0);
      this.sw.push(peso[i]?.[1] || 0);
    }
  }
  /* peça solta com material próprio (olho aceso, carne molhada) */
  solta(osso, geo, material, p, rot = [0, 0, 0], esc = [1, 1, 1]) {
    const o = new THREE.Mesh(geo, material),
      b = this.bind[osso];
    o.position.set(p[0] - b[0], p[1] - b[1], p[2] - b[2]);
    o.rotation.set(...rot);
    o.scale.set(...esc);
    o.castShadow = true;
    this.j[osso].add(o);
    return o;
  }
  fecha() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.cor, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.computeVertexNormals();
    const m = new THREE.SkinnedMesh(
      g,
      new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82, side: THREE.DoubleSide }),
    );
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    this.root.add(m);
    this.root.updateMatrixWorld(true);
    m.bind(new THREE.Skeleton(this.ossos));
    this.malha = m;
    for (const b of this.ossos) b.rotation.set(0, 0, 0);
    /* bolas de contato: servem para o corpo deitar no chão sem afundar */
    const apoios = this.soma.flatMap((q) => {
      const b = this.ossos[q.osso],
        base = /^(foot|knee|hips|ank|.*Paw)/.test(Object.keys(this.j)[q.osso]);
      if (/tail|tripa|lingua|baba|papo|saia|capa|lenco/.test(Object.keys(this.j)[q.osso])) return [];
      const o = Object.values(this.bind)[q.osso],
        rz = Object.values(this.rz)[q.osso];
      return [
        [q.a, q.ra],
        [q.b, q.rb],
      ].map(([p, r]) => ({
        b,
        base,
        p: new V3(p[0] - o[0], p[1] - o[1], p[2] - o[2]).applyAxisAngle(new V3(0, 0, 1), -rz),
        r: r * Math.min(1, q.sx),
      }));
    });
    apoios.push(...this.pontas);
    return { apoios, contacts: [], root: this.root, j: this.j, bind: this.bind, malha: m };
  }
}

/* outro bicho igual: mesma geometria, esqueleto próprio */
function copiar(m) {
  const par = new Map(),
    clona = (o) => {
      let n;
      if (o.isSkinnedMesh) {
        n = new THREE.SkinnedMesh(o.geometry, o.material);
        n.frustumCulled = false;
      } else if (o.isMesh) n = new THREE.Mesh(o.geometry, o.material);
      else n = o.isBone ? new THREE.Bone() : new THREE.Group();
      n.position.copy(o.position);
      n.quaternion.copy(o.quaternion);
      n.scale.copy(o.scale);
      n.rotation.order = o.rotation.order;
      n.castShadow = o.castShadow;
      n.receiveShadow = o.receiveShadow;
      if (o.userData.base) {
        n.position.copy(o.userData.base);
        n.rotation.set(0, 0, 0);
        n.userData.base = o.userData.base.clone();
      }
      par.set(o, n);
      for (const c of o.children) n.add(clona(c));
      return n;
    };
  const root = clona(m.root),
    malha = par.get(m.malha);
  malha.bind(
    new THREE.Skeleton(
      m.malha.skeleton.bones.map((b) => par.get(b)),
      m.malha.skeleton.boneInverses,
    ),
    m.malha.bindMatrix,
  );
  return {
    ...m,
    root,
    malha,
    j: Object.fromEntries(Object.entries(m.j).map(([k, o]) => [k, par.get(o)])),
    apoios: m.apoios.map((a) => ({ ...a, b: par.get(a.b) })),
  };
}

export { Corpo, copiar };
