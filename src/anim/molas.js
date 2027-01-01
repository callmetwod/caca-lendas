// Molas nos ossos soltos (rabo, orelha, língua, tripa): a ponta tem inércia e chega atrasada, sem quadro-chave.
import * as THREE from 'three';

const V = () => new THREE.Vector3();
/* lista = [{ osso, ponta: [x,y,z] no espaço do osso, dureza, freio, peso }], do pai para o filho */
function molas(j, lista, fora = []) {
  const ms = lista.map((m) => ({
    ...m,
    o: j[m.osso],
    eixo: V()
      .set(...m.ponta)
      .normalize(),
    L: V()
      .set(...m.ponta)
      .length(),
    at: null,
    an: null,
  }));
  const raiz = V(),
    alvo = V(),
    pa = V(),
    pb = V(),
    pc = V(),
    q = new THREE.Quaternion(),
    qp = new THREE.Quaternion();
  const passo = (dt, holder) => {
    if (!(dt > 0)) return;
    holder.updateMatrixWorld(true);
    const h = Math.min(dt, 1 / 30),
      esc = holder.scale.y;
    for (const m of ms) {
      const o = m.o;
      o.updateWorldMatrix(false, false);
      raiz.setFromMatrixPosition(o.matrixWorld);
      o.getWorldQuaternion(q);
      alvo.copy(m.eixo).applyQuaternion(q);
      const L = m.L * esc;
      if (!m.at || m.at.distanceTo(raiz) > L * 6) {
        m.at = raiz.clone().addScaledVector(alvo, L);
        m.an = m.at.clone();
      }
      const novo = m.at
        .clone()
        .add(
          m.at
            .clone()
            .sub(m.an)
            .multiplyScalar(Math.pow(1 - m.freio, h * 60)),
        )
        .addScaledVector(alvo, m.dureza * L * h * h)
        .addScaledVector(m.at.clone().sub(raiz).normalize(), -m.dureza * L * h * h);
      novo.y -= m.peso * 9.8 * h * h;
      /* pano não atravessa a perna */
      if (m.pano)
        for (const [x, y, r] of fora) {
          j[x].getWorldPosition(pa);
          j[y].getWorldPosition(pb).sub(pa);
          const k = Math.max(0, Math.min(1, pc.copy(novo).sub(pa).dot(pb) / pb.lengthSq()));
          pc.copy(pa).addScaledVector(pb, k);
          const dist = novo.distanceTo(pc);
          if (dist < r * esc)
            novo
              .sub(pc)
              .multiplyScalar((r * esc) / Math.max(dist, 1e-4))
              .add(pc);
        }
      const d = novo.sub(raiz).normalize();
      /* não dobra além do que o bicho dobraria */
      const ang = alvo.angleTo(d),
        max = m.max || 1.1;
      if (ang > max) d.lerp(alvo, 1 - max / ang).normalize();
      m.an = m.at;
      m.at = raiz.clone().addScaledVector(d, L);
      if (m.at.y < 0.02) m.at.y = 0.02;
      d.copy(m.at).sub(raiz).normalize();
      q.premultiply(new THREE.Quaternion().setFromUnitVectors(alvo, d));
      o.parent.getWorldQuaternion(qp);
      o.quaternion.copy(qp.invert().multiply(q));
      o.updateWorldMatrix(false, true);
    }
  };
  passo.nomes = new Set(lista.map((m) => m.osso));
  return passo;
}

export { molas };
