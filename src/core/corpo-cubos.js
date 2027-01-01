// Corpo esculpido em cubos: mesmo esqueleto da pele lisa, cada cubo preso a um osso.
import * as THREE from 'three';
import { Corpo } from './pele.js';
import { LADOS_CUBO, tom } from '../rules/voxel.js';
import { bloco, sombra } from '../rules/escultura.js';

class CorpoCubos extends Corpo {
  constructor(u) {
    super();
    this.u = u;
    this.blocos = new Map();
  }
  bloco(osso) {
    if (!this.blocos.has(osso)) this.blocos.set(osso, bloco(this.u));
    return this.blocos.get(osso);
  }
  /* volume que serve de apoio no chão (o mesmo papel das formas da pele lisa) */
  apoio(osso, a, b, ra, rb = ra) {
    this.soma.push(this.prim(osso, a, b, ra, rb, 0));
  }
  fecha() {
    const u = this.u,
      c = new THREE.Color(),
      v = new THREE.Vector3();
    for (const [osso, b] of this.blocos) {
      const peso = [[this.j[osso].userData.i, 1]];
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
            this.vertice(v, c.set(cel.cor).multiplyScalar(t * (0.55 + s[k] * 0.15)), peso);
          }
        }
      }
    }
    const r = super.fecha();
    r.malha.userData.cubo = true;
    return r;
  }
}

export { CorpoCubos };
