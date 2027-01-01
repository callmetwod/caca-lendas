// Pele contínua por código: volumes presos a ossos se fundem numa superfície só, com peso de osso em cada vértice.
import * as THREE from 'three';
import { rnd } from './toolkit.js';

const V3 = THREE.Vector3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* distância até um cone arredondado de a até b, achatado de lado por sx */
function distancia(q, x, y, z) {
  const px = (x - q.a[0]) / q.sx,
    py = y - q.a[1],
    pz = z - q.a[2];
  const h = clamp((px * q.d[0] + py * q.d[1] + pz * q.d[2]) / q.dd, 0, 1);
  const dx = px - q.d[0] * h,
    dy = py - q.d[1] * h,
    dz = pz - q.d[2] * h;
  return (Math.sqrt(dx * dx + dy * dy + dz * dz) - (q.ra + (q.rb - q.ra) * h)) * Math.min(1, q.sx);
}
/* união e corte macios: é o que dá cara de músculo em vez de peça encaixada */
function une(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

class Corpo {
  /* leve: malha mais grossa e menos mechas, para vários bichos na tela */
  constructor(leve = false) {
    this.leve = leve;
    this.root = new THREE.Group();
    this.j = {};
    this.ossos = [];
    this.bind = {};
    this.soma = [];
    this.corte = [];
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
  /* pano: grade de pontos com cor e peso; a peça balança pelos ossos, não por quadro-chave */
  pano(grade, cor, forro = cor) {
    const c0 = new THREE.Color(cor),
      c1 = new THREE.Color(forro);
    for (let i = 0; i < grade.length - 1; i++)
      for (let k = 0; k < grade[i].length - 1; k++) {
        const q = [grade[i][k], grade[i][k + 1], grade[i + 1][k + 1], grade[i + 1][k]],
          c = c0.clone().lerp(c1, k / (grade[i].length - 1));
        for (const t of [
          [q[0], q[1], q[2]],
          [q[0], q[2], q[3]],
        ]) {
          const tom = rnd(0.86, 1.12) * (i % 2 ? 0.88 : 1.06);
          for (const v of t)
            this.vertice(
              new V3(...v.p),
              c.clone().multiplyScalar(tom),
              v.w.map(([n, w]) => [this.j[n].userData.i, w]),
            );
        }
      }
  }
  prim(osso, a, b, ra, rb, cor, o = {}) {
    const sx = o.sx || 1,
      d = [(b[0] - a[0]) / sx, b[1] - a[1], b[2] - a[2]];
    const dd = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-6;
    return { osso: this.j[osso].userData.i, a, b, ra, rb, d, dd, sx, k: o.k ?? 0.05, cor: new THREE.Color(cor), pelo: o.pelo ?? 0 };
  }
  carne(...args) {
    this.soma.push(this.prim(...args));
  }
  corta(...args) {
    this.corte.push(this.prim(...args));
  }
  campo(x, y, z) {
    let d = 1e3;
    for (const q of this.soma) d = une(d, distancia(q, x, y, z), q.k);
    for (const q of this.corte) d = -une(-d, distancia(q, x, y, z), q.k);
    return d;
  }
  normal(x, y, z, e = 0.004) {
    return new V3(
      this.campo(x + e, y, z) - this.campo(x - e, y, z),
      this.campo(x, y + e, z) - this.campo(x, y - e, z),
      this.campo(x, y, z + e) - this.campo(x, y, z - e),
    ).normalize();
  }
  /* de quem é este ponto: cor, pelo e até quatro ossos */
  dono(x, y, z) {
    const ds = this.soma.map((q) => distancia(q, x, y, z)),
      m = Math.min(...ds),
      cor = new THREE.Color(0, 0, 0),
      peso = {};
    let s = 0,
      pelo = 0;
    ds.forEach((d, i) => {
      const q = this.soma[i],
        c = Math.exp(-(d - m) / 0.008),
        w = Math.exp(-(d - m) / 0.022);
      cor.r += q.cor.r * c;
      cor.g += q.cor.g * c;
      cor.b += q.cor.b * c;
      pelo += q.pelo * c;
      s += c;
      if (w > 0.01) peso[q.osso] = (peso[q.osso] || 0) + w;
    });
    cor.multiplyScalar(1 / s);
    pelo /= s;
    for (const q of this.corte) {
      const k = clamp(1 - Math.abs(distancia(q, x, y, z)) / 0.016, 0, 1);
      cor.lerp(q.cor, k);
      pelo *= 1 - k;
    }
    return { cor, pelo, peso: pesos(Object.entries(peso).map(([i, w]) => [+i, w])) };
  }
  vertice(p, cor, peso) {
    this.pos.push(p.x, p.y, p.z);
    this.cor.push(cor.r, cor.g, cor.b);
    for (let i = 0; i < 4; i++) {
      this.si.push(peso[i]?.[0] || 0);
      this.sw.push(peso[i]?.[1] || 0);
    }
  }
  /* superfície por redes ("surface nets"): um vértice por célula cortada, encostado na superfície */
  modela(cel = 0.026) {
    if (this.leve) cel *= 1.5;
    const lo = [1e3, 1e3, 1e3],
      hi = [-1e3, -1e3, -1e3];
    for (const q of this.soma)
      for (const [p, r] of [
        [q.a, q.ra],
        [q.b, q.rb],
      ])
        for (let i = 0; i < 3; i++) {
          lo[i] = Math.min(lo[i], p[i] - r - cel * 2);
          hi[i] = Math.max(hi[i], p[i] + r + cel * 2);
        }
    const n = lo.map((v, i) => Math.ceil((hi[i] - v) / cel) + 1),
      id = (i, j, k) => i + n[0] * (j + n[1] * k),
      f = new Float32Array(n[0] * n[1] * n[2]),
      cels = new Map();
    for (let k = 0; k < n[2]; k++)
      for (let j = 0; j < n[1]; j++)
        for (let i = 0; i < n[0]; i++) f[id(i, j, k)] = this.campo(lo[0] + i * cel, lo[1] + j * cel, lo[2] + k * cel);
    const cantos = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]),
      arestas = [];
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) arestas.push([a, a | b]);
    const noPonto = (i, j, k) => {
      const c = id(i, j, k);
      if (cels.has(c)) return cels.get(c);
      const p = new V3();
      let s = 0;
      for (const [a, b] of arestas) {
        const A = cantos[a],
          B = cantos[b],
          va = f[id(i + A[0], j + A[1], k + A[2])],
          vb = f[id(i + B[0], j + B[1], k + B[2])];
        if (va < 0 === vb < 0) continue;
        const t = va / (va - vb);
        p.add(new V3(i + A[0] + (B[0] - A[0]) * t, j + A[1] + (B[1] - A[1]) * t, k + A[2] + (B[2] - A[2]) * t));
        s++;
      }
      p.multiplyScalar(cel / s).add(new V3(...lo));
      const nn = this.normal(p.x, p.y, p.z);
      p.addScaledVector(nn, -clamp(this.campo(p.x, p.y, p.z), -cel * 0.5, cel * 0.5));
      const d = this.dono(p.x, p.y, p.z);
      /* sombra nas dobras, medida no próprio volume */
      const luz = clamp(0.5 + (this.campo(p.x + nn.x * 0.06, p.y + nn.y * 0.06, p.z + nn.z * 0.06) / 0.06) * 0.55, 0.35, 1);
      d.cor.multiplyScalar(luz * (0.94 + nn.y * 0.08));
      const v = { p, n: nn, ...d };
      cels.set(c, v);
      return v;
    };
    this.faces = [];
    const tri = (a, b, c) => {
      const tom = rnd(0.88, 1.1);
      for (const v of [a, b, c]) this.vertice(v.p, v.cor.clone().multiplyScalar(tom), v.peso);
      this.faces.push([a, b, c]);
    };
    for (let k = 1; k < n[2] - 1; k++)
      for (let j = 1; j < n[1] - 1; j++)
        for (let i = 1; i < n[0] - 1; i++) {
          const a = f[id(i, j, k)] < 0;
          for (let e = 0; e < 3; e++) {
            const s = [i + (e === 0), j + (e === 1), k + (e === 2)];
            if (a === f[id(...s)] < 0) continue;
            const u = (e + 1) % 3,
              w = (e + 2) % 3,
              v = [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ].map(([du, dw]) => {
                const c = [i, j, k];
                c[u] -= du;
                c[w] -= dw;
                return noPonto(...c);
              });
            if (a) {
              tri(v[0], v[1], v[2]);
              tri(v[0], v[2], v[3]);
            } else {
              tri(v[0], v[2], v[1]);
              tri(v[0], v[3], v[2]);
            }
          }
        }
  }
  /* mechas: lâminas finas que nascem na pele e seguem para trás; é o que quebra a silhueta lisa */
  mechas(quantas, comp, larg, rumo = [0, -0.35, -1]) {
    if (this.leve) [quantas, comp, larg] = [quantas * 0.3, comp * 1.15, larg * 1.9];
    const r = new V3(...rumo);
    for (let i = 0; i < quantas; i++) {
      const v = this.faces[Math.floor(rnd(0, this.faces.length))][0];
      if (v.pelo <= 0.02 || rnd() > v.pelo * 1.4) continue;
      const f = r.clone().addScaledVector(v.n, -r.dot(v.n)).normalize().addScaledVector(v.n, rnd(0.25, 0.6)).normalize();
      this.lamina(v.p, f, v.n, comp * v.pelo * rnd(0.7, 1.3), larg * rnd(0.7, 1.2), v.cor.clone().multiplyScalar(rnd(0.7, 1.15)), v.peso);
    }
  }
  lamina(p, rumo, n, comp, larg, cor, peso) {
    const l = new V3().crossVectors(rumo, n).normalize().multiplyScalar(larg),
      raiz = p.clone().addScaledVector(n, -0.006),
      ponta = raiz.clone().addScaledVector(rumo, comp),
      meio = raiz
        .clone()
        .addScaledVector(rumo, comp * 0.4)
        .addScaledVector(n, larg * 0.5);
    const a = raiz.clone().add(l),
      b = raiz.clone().sub(l),
      clara = cor.clone().multiplyScalar(1.15);
    for (const t of [
      [a, meio, ponta],
      [meio, b, ponta],
      [a, b, meio],
    ])
      for (const q of t) this.vertice(q, q === ponta ? clara : cor, peso);
  }
  /* pena: lâmina chata com nervura, presa a um osso */
  pena(osso, p, rumo, cima, comp, larg, cor, ponta = cor) {
    const P = new V3(...p),
      r = new V3(...rumo).normalize(),
      u = new V3(...cima).normalize(),
      l = new V3().crossVectors(r, u).normalize(),
      peso = [[this.j[osso].userData.i, 1]],
      c0 = new THREE.Color(cor),
      c1 = new THREE.Color(ponta);
    const ponto = (t, s, h) =>
      P.clone()
        .addScaledVector(r, comp * t)
        .addScaledVector(l, larg * s)
        .addScaledVector(u, h);
    const A = ponto(0, 0, 0),
      E = ponto(0.4, 1, 0),
      F = ponto(0.4, -1, 0),
      G = ponto(0.88, 0.75, 0),
      H = ponto(0.84, -0.8, 0),
      M = ponto(0.5, 0, larg * 0.3),
      Z = ponto(1, 0.1, 0);
    this.pontas.push({ b: this.j[osso], p: Z.clone().sub(new V3(...this.bind[osso])), r: 0 });
    for (const t of [
      [A, E, M],
      [A, M, F],
      [E, G, M],
      [F, M, H],
      [G, Z, M],
      [Z, H, M],
    ]) {
      const tom = rnd(0.85, 1.12);
      for (const q of t) this.vertice(q, (q === G || q === H || q === Z ? c1 : c0).clone().multiplyScalar(tom), peso);
    }
  }
  /* peça dura (dente, chifre, casco) soldada na mesma malha */
  duro(osso, geo, cor, p, rot = [0, 0, 0], esc = [1, 1, 1]) {
    const m = new THREE.Matrix4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new V3(...esc)),
      g = (geo.index ? geo.toNonIndexed() : geo).clone().applyMatrix4(m),
      a = g.attributes.position,
      c = new THREE.Color(cor),
      peso = [[this.j[osso].userData.i, 1]];
    for (let i = 0; i < a.count; i += 3) {
      const t = c.clone().multiplyScalar(rnd(0.85, 1.12));
      for (let q = 0; q < 3; q++) this.vertice(new V3().fromBufferAttribute(a, i + q), t, peso);
    }
  }
  /* espinho de a até b */
  espinho(osso, a, b, r, cor, seg = 5) {
    const d = new V3(...b).sub(new V3(...a)),
      g = new THREE.ConeGeometry(r, d.length(), seg, 1);
    g.translate(0, d.length() / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()));
    this.duro(osso, g, cor, a);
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
        r: r * Math.min(1, q.sx) + q.pelo * 0.015,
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

function pesos(lista) {
  const q = lista.sort((a, b) => b[1] - a[1]).slice(0, 4),
    s = q.reduce((t, x) => t + x[1], 0) || 1;
  return q.map(([i, w]) => [i, w / s]);
}

export { Corpo, copiar };
