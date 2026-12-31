// Roda dentro do navegador: mede quanto o facão e o braço entram no corpo do caçador, quadro a quadro.
// Volumes aproximados do modelo, no espaço de cada junta.
export async function medir(nome, passo = 1 / 60) {
  const THREE = await import('three');
  const { hunter } = await import('/src/game/actors.js');
  // tronco: [altura, meia largura, meia profundidade, desvio para a frente]
  const TRONCO = [
    [-0.02, 0.14, 0.11, 0],
    [0.09, 0.13, 0.1, 0],
    [0.22, 0.18, 0.13, 0],
    [0.36, 0.23, 0.155, 0],
    [0.47, 0.19, 0.11, -0.015],
    [0.53, 0.07, 0.06, -0.01],
  ];
  const v = new THREE.Vector3();
  const noTronco = (p) => {
    if (p.y < TRONCO[0][0] || p.y > 0.53) return 0;
    let i = 0;
    while (i < TRONCO.length - 2 && p.y > TRONCO[i + 1][0]) i++;
    const [a, b] = [TRONCO[i], TRONCO[i + 1]],
      k = (p.y - a[0]) / (b[0] - a[0]),
      m = (q) => a[q] + (b[q] - a[q]) * k;
    const d = Math.hypot(p.x / m(1), (p.z - m(3)) / m(2));
    return d < 1 ? (1 - d) * Math.min(m(1), m(2)) : 0;
  };
  const esfera = (p, c, r) => Math.max(0, r - p.distanceTo(c));
  const C = { cabeca: new THREE.Vector3(0, 0.14, 0), quadril: new THREE.Vector3(0, -0.02, 0) };
  const aba = (p) => {
    const d = Math.hypot(p.x / 0.27, (p.y - 0.23) / 0.06, p.z / 0.27);
    return d < 1 ? (1 - d) * 0.06 : 0;
  };
  const perna = (p) => {
    // coxa e canela como cilindros para baixo da junta
    if (p.y > 0 || p.y < -0.4) return 0;
    return Math.max(0, 0.072 - Math.hypot(p.x, p.z));
  };
  hunter.holder.position.set(0, 0, 0);
  hunter.holder.rotation.set(0, 0, 0);
  hunter.play('parado');
  for (let i = 0; i < 30; i++) hunter.update(1 / 60);
  hunter.play(nome);
  const len = hunter.anims[nome].len,
    j = hunter.j,
    quadros = [];
  for (let t = 0; t < len - 1e-6; t += passo) {
    hunter.update(passo);
    hunter.holder.updateMatrixWorld(true);
    const pts = [];
    const linha = (o, a, b, n, peso, tag) => {
      for (let i = 0; i <= n; i++) pts.push([o.localToWorld(v.copy(a).lerp(b, i / n)).clone(), peso, tag]);
    };
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    linha(j.weapon, V3(0, 0.02, 0.14), V3(0, 0.03, 0.8), 9, 1, 'facao');
    linha(j.weapon, V3(0, 0, -0.18), V3(0, 0, 0.1), 2, 0.6, 'cabo');
    linha(j.elR, V3(0, -0.05, 0), V3(0, -0.3, 0), 4, 1, 'braco');
    linha(j.elL, V3(0, -0.05, 0), V3(0, -0.3, 0), 4, 0.6, 'bracoE');
    let total = 0;
    const onde = {};
    for (const [p, peso, tag] of pts) {
      const lt = j.torso.worldToLocal(v.copy(p));
      let d = Math.max(noTronco(lt), tag === 'facao' ? aba(j.head.worldToLocal(p.clone())) * 0.5 : 0);
      d = Math.max(d, esfera(j.head.worldToLocal(p.clone()), C.cabeca, 0.125), esfera(j.hips.worldToLocal(p.clone()), C.quadril, 0.135));
      for (const n of ['hipL', 'hipR', 'kneeL', 'kneeR']) d = Math.max(d, perna(j[n].worldToLocal(p.clone())));
      if (d > 0.008) {
        total += d * peso;
        onde[tag] = Math.max(onde[tag] || 0, d);
      }
    }
    quadros.push({ t: +(t + passo).toFixed(3), total, onde });
  }
  return quadros;
}
