// Ateliê de cubos: o mesmo esqueleto de sempre, e cada cubo preso a um osso só.
import * as THREE from 'three';
import { Corpo } from './pele.js';
import { mat, rnd } from './toolkit.js';
import { LADOS_CUBO, tom } from '../rules/voxel.js';
import { bloco, bola, caixa, poligono, sombra, tubo } from '../rules/escultura.js';

/* lado do cubo: 1,9 m em 64. O chefe desconta a própria escala, para o cubo ser igual na tela */
const U = 1.9 / 64;
const V3 = THREE.Vector3;
/* ossos que balançam: não seguram o corpo */
const SOLTO = /tail|tripa|lingua|baba|papo|saia|capa|lenco/;

/* caixa que envolve uma lista de pontos, com folga */
const em = (pontos, folga) =>
  [0, 1].map((m) => [0, 1, 2].map((i) => Math[m ? 'max' : 'min'](...pontos.map((p) => p[i])) + (m ? 1 : -1) * folga));

/* formas para encher, cavar e pintar uma grade */
function formas(b) {
  const u = b.u,
    f = {
      b,
      u,
      /* tubo fino demais some entre os centros: o raio nunca é menor que o de uma fileira de cubos */
      tubo(a, c, ra, rb, cor, sx = 1) {
        const m = u * 0.62;
        b.encher(
          tubo(a, c, Math.max(ra, m), Math.max(rb, m), Math.max(sx, m / Math.max(ra, m))),
          em([a, c], Math.max(ra, rb, m) * Math.max(1, sx)),
          cor,
        );
        return f;
      },
      bola(p, r, cor) {
        const [x, y = x, z = x] = [r].flat();
        b.encher(bola(p, x, y, z), em([p], Math.max(x, y, z)), cor);
        return f;
      },
      caixa(min, max, cor) {
        b.encher(caixa(min, max), [min, max], cor);
        return f;
      },
      /* chapa de um cubo de grossura no plano do eixo dado, com o contorno em [z, y] (ou [x, z]) */
      chapa(eixo, onde, pontos, cor) {
        const lim = em(
          pontos.map(([p, q]) => (eixo === 0 ? [onde, q, p] : [p, onde, q])),
          u,
        );
        b.encher(poligono(eixo, onde, u, pontos), lim, cor);
        return f;
      },
      cavar(p, r) {
        b.cavar(bola(p, ...r), em([p], Math.max(...r)));
        return f;
      },
      pintar(p, r, cor) {
        b.pintar(bola(p, ...r), em([p], Math.max(...r)), cor);
        return f;
      },
      /* um cubo no ponto, e um cubo pelo número da casa */
      ponto(p, cor) {
        b.ponto(...p, cor);
        return f;
      },
      casa(i, j, k, cor) {
        b.ponto((i + 0.5) * u, (j + 0.5) * u, (k + 0.5) * u, cor);
        return f;
      },
      /* fileira de cubos de a até c: dente, garra, espinho, cerda */
      risco(a, c, cor, ponta = cor) {
        const n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / (u * 0.8)));
        for (let i = 0; i <= n; i++)
          b.ponto(
            a[0] + ((c[0] - a[0]) * i) / n,
            a[1] + ((c[1] - a[1]) * i) / n,
            a[2] + ((c[2] - a[2]) * i) / n,
            i > n * 0.65 ? ponta : cor,
          );
        return f;
      },
    };
  return f;
}

/* as faces de fora de uma grade, com tom por cubo e sombra nos cantos */
function faces(b, fn) {
  const u = b.u,
    c = new THREE.Color(),
    v = new V3();
  for (const cel of b.celulas.values()) {
    const t = tom(cel.i, cel.j, cel.k, 0.3);
    for (const face of LADOS_CUBO) {
      const d = face.dir;
      if (b.tem(cel.i + d[0], cel.j + d[1], cel.k + d[2])) continue;
      const s = face.cantos.map((k) => sombra(b, cel, d, k));
      /* a diagonal vai pelo lado mais claro, senão a sombra de canto risca a face */
      const ordem = s[0] + s[2] < s[1] + s[3] ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3];
      for (const k of ordem) {
        const q = face.cantos[k];
        v.set((cel.i + q[0]) * u, (cel.j + q[1]) * u, (cel.k + q[2]) * u);
        fn(v, c.set(cel.cor).multiplyScalar(t * (0.55 + s[k] * 0.15)));
      }
    }
  }
}

/* peça solta em cubos (arma, chapéu, lampião), presa a uma junta e desenhada nas coordenadas dela */
function peca(pai, desenho, opcoes = {}, u = U) {
  const b = bloco(u),
    P = [],
    C = [];
  desenho(formas(b));
  faces(b, (v, c) => {
    P.push(v.x, v.y, v.z);
    C.push(c.r, c.g, c.b);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82, ...opcoes }));
  m.castShadow = m.receiveShadow = true;
  pai.add(m);
  return m;
}

class CorpoCubos extends Corpo {
  constructor(u = U) {
    super();
    this.u = u;
    this.blocos = new Map();
    this.acesos = [];
  }
  em(osso) {
    if (!this.blocos.has(osso)) this.blocos.set(osso, formas(bloco(this.u)));
    return this.blocos.get(osso);
  }
  /* volume de carne: também serve de apoio no chão */
  carne(osso, a, b, ra, rb, cor, o = {}) {
    this.soma.push(this.prim(osso, a, b, ra, rb, o.sx));
    this.em(osso).tubo(a, b, ra, rb, cor, o.sx || 1);
  }
  /* volume que só segura o corpo em cima do chão */
  apoio(osso, a, b, ra, rb = ra) {
    this.soma.push(this.prim(osso, a, b, ra, rb));
  }
  /* ferida: abre um buraco em tudo que houver ali, com a borda pintada */
  corta(a, b, ra, rb, cor) {
    for (const f of this.blocos.values()) {
      const u = f.u;
      f.b.pintar(tubo(a, b, ra + u, rb + u), em([a, b], ra + rb + u), cor);
      f.b.cavar(tubo(a, b, ra * 0.62, rb * 0.62), em([a, b], ra + rb));
    }
  }
  /* cabelo, pelo e cerda: fiapos de um ou dois cubos saindo de onde há pele */
  tufos(osso, quantos, cor, rumo = [0, 0.4, -1], comp = 2) {
    const f = this.em(osso),
      cels = [...f.b.celulas.values()].filter((c) => !f.b.tem(c.i, c.j + 1, c.k));
    for (let n = 0; n < quantos && cels.length; n++) {
      const c = cels[Math.floor(rnd(0, cels.length))],
        a = [c.i + 0.5, c.j + 1.4, c.k + 0.5].map((v) => v * f.u),
        l = rnd(0.5, comp) * f.u;
      f.risco(
        a,
        a.map((v, i) => v + rumo[i] * l),
        cor,
      );
    }
  }
  /* pena: chapa fina de um cubo, presa a um osso */
  pena(osso, p, rumo, comp, larg, cor, ponta = cor) {
    const f = this.em(osso),
      r = new V3(...rumo).normalize(),
      l = new V3().crossVectors(r, new V3(0, 1, 0)).normalize(),
      u = f.u;
    for (let t = 0; t <= comp; t += u * 0.5)
      for (let s = -larg; s <= larg; s += u * 0.5) {
        if (Math.abs(s) > larg * Math.min(1, 1.7 - (1.5 * t) / comp) + u * 0.25) continue;
        f.ponto([p[0] + r.x * t + l.x * s, p[1] + r.y * t, p[2] + r.z * t + l.z * s], t > comp * 0.75 ? ponta : cor);
      }
    this.pontas.push({ b: this.j[osso], p: new V3(...p).addScaledVector(r, comp).sub(new V3(...this.bind[osso])), r: 0 });
  }
  /* cubo aceso (olho, brasa, lamparina): material próprio, na mesma grade */
  aceso(osso, p, cor, brilho = 3, tam = [1, 1, 1]) {
    const u = this.u,
      q = p.map((v, i) => (Math.round(v / u - tam[i] / 2) + tam[i] / 2) * u),
      m = this.solta(
        osso,
        new THREE.BoxGeometry(...tam.map((n) => n * u * 1.04)),
        mat(cor, { emissive: cor, emissiveIntensity: brilho }),
        q,
      );
    m.castShadow = false;
    return m;
  }
  /* o cubo mais saliente para cada lado também segura o corpo: presa e estaca de osso não entram na terra */
  extremos(osso, b) {
    const u = this.u,
      o = this.bind[osso],
      giro = new THREE.Vector3(0, 0, 1),
      cels = [...b.celulas.values()];
    for (const eixo of ['i', 'j', 'k'])
      for (const lado of [-1, 1]) {
        const c = cels.reduce((a, q) => (q[eixo] * lado > a[eixo] * lado ? q : a), cels[0]);
        if (!c) continue;
        const p = new V3((c.i + 0.5) * u - o[0], (c.j + 0.5) * u - o[1], (c.k + 0.5) * u - o[2]).applyAxisAngle(giro, -this.rz[osso]);
        this.pontas.push({ b: this.j[osso], p, r: u / 2 });
      }
  }
  fecha() {
    for (const [osso, f] of this.blocos) {
      const peso = [[this.j[osso].userData.i, 1]];
      faces(f.b, (v, c) => this.vertice(v, c, peso));
      if (!SOLTO.test(osso)) this.extremos(osso, f.b);
    }
    return super.fecha();
  }
}

export { CorpoCubos, U, peca };
