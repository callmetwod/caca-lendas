// Bichos corrompidos: cachorro-do-mato, queixada e urubu. Bola e cilindro facetados, nada de caixa.
import * as THREE from 'three';
import { add, ball, cone, joint, limb, mat, rnd } from '../core/toolkit.js';

const osso = 0xbcae90,
  carne = 0x7a1e18,
  breu = 0x120d0c;
const brasa = (cor) => mat(cor, { emissive: cor, emissiveIntensity: 2.6 });
const ferida = mat(carne, { roughness: 0.35 });
const bola = (pai, r, cor, x, y, z, sx = 1, sy = 1, sz = 1, d = 1) => add(pai, ball(r, d, r * 0.08).scale(sx, sy, sz), cor, x, y, z);
/* cilindro afunilado deitado de a até b, para pescoço e focinho */
function tubo(pai, a, b, r1, r2, cor, seg = 7) {
  const A = new THREE.Vector3(...a),
    d = new THREE.Vector3(...b).sub(A);
  const o = add(pai, limb(r1, r2, d.length(), r2 * 0.12, seg), cor, ...a);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
  return o;
}

/* quatro patas em duas seções; os nomes são os que a pose de quadrúpede espera */
function patas(j, m, q) {
  for (const [nome, frente, lado] of [
    ['fl', true, 1],
    ['fr', true, -1],
    ['bl', false, 1],
    ['br', false, -1],
  ]) {
    const l = frente ? m.frente : m.tras,
      pai = frente ? j.chest : j.hips,
      up = (j[nome + 'Up'] = joint(pai, lado * l.x, l.y, l.z));
    bola(up, q.coxa * (frente ? 0.9 : 1.15), q.cor, 0, -0.02, 0, 0.75, 1.35, 1);
    add(up, limb(q.coxa * 0.7, q.canela * 1.15, l.l1, 0.01), q.cor);
    const low = (j[nome + 'Low'] = joint(up, 0, -l.l1, 0));
    bola(low, q.canela * 1.15, q.cor, 0, 0, 0);
    add(low, limb(q.canela, q.canela * 0.7, l.l2, 0.006), q.meia);
    const paw = (j[nome + 'Paw'] = joint(low, 0, -l.l2, 0));
    bola(paw, q.pe, breu, 0, -0.005, q.pe * 0.5, 1, 0.7, 1.35);
    for (const d of q.garras ? [-1, 0, 1] : [-0.5, 0.5])
      add(paw, cone(q.pe * 0.22, q.pe * 0.9, 4), q.garras ? osso : 0x050404, d * q.pe * 0.6, -0.02, q.pe * 1.5, 1.75);
  }
}

function makeCachorro() {
  const root = new THREE.Group(),
    j = {};
  const pelo = 0x6b3f28,
    escuro = 0x33201a,
    claro = 0x9a7a58;
  const m = {
    alto: 0.6,
    pata: 0.035,
    peito: [0.02, 0.2],
    frente: { x: 0.13, y: -0.06, z: 0.17, l1: 0.3, l2: 0.29, pe: 0.4 },
    tras: { x: 0.12, y: -0.04, z: -0.2, l1: 0.32, l2: 0.31, pe: -0.34 },
  };
  j.hips = joint(root, 0, m.alto, 0);
  /* anca, barriga funda com as costelas de fora e espinha furando o couro */
  bola(j.hips, 0.16, pelo, 0, 0.01, -0.18, 0.95, 1, 1.2);
  bola(j.hips, 0.12, escuro, 0, 0, 0.04, 0.85, 0.85, 1.4);
  bola(j.hips, 0.09, ferida, 0.06, -0.02, 0.08, 0.8, 0.9, 1.3, 0);
  for (let i = 0; i < 4; i++) {
    const r = add(j.hips, new THREE.TorusGeometry(0.115, 0.011, 4, 7, 1.9), osso, 0.015, 0.0, -0.01 + i * 0.055);
    r.rotation.set(0, 0, -0.75);
  }
  j.chest = joint(j.hips, 0, m.peito[0], m.peito[1]);
  bola(j.chest, 0.22, pelo, 0, 0.01, 0.08, 0.86, 1.02, 1.12);
  bola(j.chest, 0.13, claro, 0, -0.1, 0.16, 0.8, 0.8, 1);
  for (let i = 0; i < 4; i++) add(j.chest, cone(0.026, 0.17 - i * 0.02, 4), osso, 0, 0.23 - i * 0.012, 0.16 - i * 0.095, -0.6);
  for (let i = 0; i < 3; i++) add(j.hips, cone(0.022, 0.09, 4), osso, 0, 0.16 - i * 0.01, -0.02 - i * 0.1, -0.7);
  /* pescoço, juba eriçada e cabeça */
  j.neck = joint(j.chest, 0, 0.08, 0.22);
  tubo(j.neck, [0, -0.02, -0.05], [0, 0.08, 0.2], 0.125, 0.085, pelo);
  for (let i = 0; i < 9; i++)
    add(j.neck, cone(0.03, rnd(0.12, 0.18), 3), escuro, rnd(-0.06, 0.06), 0.11 + i * 0.006, -0.08 + i * 0.032, -1.0, 0, rnd(-0.3, 0.3));
  j.head = joint(j.neck, 0, 0.09, 0.22);
  bola(j.head, 0.12, pelo, 0, 0.01, 0.02, 1.05, 0.95, 1.05);
  tubo(j.head, [0, -0.005, 0.07], [0, -0.035, 0.29], 0.075, 0.034, escuro);
  bola(j.head, 0.03, breu, 0, -0.025, 0.295, 1, 0.9, 1, 0);
  for (const s of [-1, 1]) {
    add(j.head, ball(0.026, 0), brasa(0xff3a12), s * 0.062, 0.04, 0.115);
    add(j.head, cone(0.045, 0.06, 4), escuro, s * 0.066, 0.07, 0.1, 0.9, 0, s * -0.4);
    const orelha = add(j.head, cone(0.05, 0.17, 4), escuro, s * 0.085, 0.14, -0.03, -0.25, 0, s * -0.35);
    orelha.scale.z = 0.5;
    for (let i = 0; i < 4; i++)
      add(j.head, cone(0.009, 0.04 + (i === 3 ? 0.025 : 0), 3), osso, s * 0.032, -0.065, 0.12 + i * 0.045, Math.PI);
  }
  /* meia cara sem couro */
  bola(j.head, 0.055, ferida, -0.07, -0.015, 0.06, 0.7, 0.8, 1.2, 0);
  j.jaw = joint(j.head, 0, -0.07, 0.04);
  tubo(j.jaw, [0, 0, 0], [0, -0.01, 0.23], 0.05, 0.022, ferida);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(j.jaw, cone(0.008, 0.035, 3), osso, s * 0.024, 0.028, 0.1 + i * 0.038);
  /* rabo em três pedaços, o último pelado */
  let pai = j.hips;
  for (let i = 0; i < 3; i++) {
    const t = (j['tail' + (i + 1)] = joint(pai, 0, i ? 0 : 0.05, i ? -0.17 : -0.34));
    tubo(t, [0, 0, 0], [0, 0, -0.18], 0.055 - i * 0.016, 0.04 - i * 0.014, i === 2 ? ferida : i ? pelo : escuro, 6);
    if (i < 2) for (let k = 0; k < 3; k++) add(t, cone(0.035, 0.12, 3), pelo, rnd(-0.03, 0.03), rnd(-0.02, 0.03), -0.04 - k * 0.05, -1.75);
    pai = t;
  }
  patas(j, m, { cor: pelo, meia: escuro, coxa: 0.085, canela: 0.035, pe: 0.048, garras: true });
  return { root, j, contacts: [['hips', m.alto]], medidas: m };
}

function makeQueixada() {
  const root = new THREE.Group(),
    j = {};
  const pelo = 0x4a4440,
    escuro = 0x262120,
    queixo = 0xb4a288;
  const m = {
    alto: 0.52,
    pata: 0.035,
    peito: [0.02, 0.19],
    frente: { x: 0.15, y: -0.14, z: 0.12, l1: 0.2, l2: 0.2, pe: 0.32 },
    tras: { x: 0.14, y: -0.12, z: -0.18, l1: 0.22, l2: 0.21, pe: -0.32 },
  };
  j.hips = joint(root, 0, m.alto, 0);
  bola(j.hips, 0.22, pelo, 0, 0, -0.14, 0.95, 1, 1.15);
  bola(j.hips, 0.19, escuro, 0, -0.01, 0.07, 1, 1, 1.15);
  bola(j.hips, 0.1, ferida, -0.16, 0.02, -0.12, 0.6, 1, 1.2, 0);
  for (let i = 0; i < 3; i++)
    add(j.hips, new THREE.TorusGeometry(0.1, 0.013, 4, 6, 1.7), osso, -0.17, 0.0, -0.18 + i * 0.065, 0, 1.57, 0.7);
  /* barril que emenda a anca no peito */
  bola(j.hips, 0.235, pelo, 0, 0.01, 0.01, 0.9, 0.98, 1.25);
  j.chest = joint(j.hips, 0, m.peito[0], m.peito[1]);
  bola(j.chest, 0.27, pelo, 0, 0.03, 0.06, 0.92, 1.05, 1.05);
  /* crina dura no lombo */
  for (let i = 0; i < 16; i++) {
    const frente = i < 10;
    add(
      frente ? j.chest : j.hips,
      cone(0.026, frente ? 0.22 - Math.abs(i - 4) * 0.01 : 0.13, 3),
      i % 4 ? breu : escuro,
      rnd(-0.035, 0.035),
      frente ? 0.33 - Math.max(0, i - 6) * 0.03 : 0.22 - (i - 10) * 0.012,
      frente ? 0.22 - i * 0.043 : 0.02 - (i - 10) * 0.06,
      -0.75,
      0,
      rnd(-0.35, 0.35),
    );
  }
  j.neck = joint(j.chest, 0, 0.02, 0.22);
  tubo(j.neck, [0, 0.03, -0.08], [0, -0.01, 0.14], 0.2, 0.15, pelo);
  j.head = joint(j.neck, 0, -0.01, 0.14);
  bola(j.head, 0.15, pelo, 0, 0.01, 0.04, 1, 1, 1.05);
  tubo(j.head, [0, -0.01, 0.1], [0, -0.09, 0.36], 0.11, 0.07, escuro);
  add(j.head, new THREE.CylinderGeometry(0.075, 0.075, 0.035, 8), mat(0x8a4a40, { roughness: 0.4 }), 0, -0.095, 0.37, 1.85);
  for (const s of [-1, 1]) {
    bola(j.head, 0.018, breu, s * 0.028, -0.09, 0.39, 1, 1, 1, 0);
    add(j.head, ball(0.022, 0), brasa(0xffb020), s * 0.085, 0.055, 0.14);
    add(j.head, cone(0.055, 0.07, 4), escuro, s * 0.085, 0.095, 0.12, 0.9, 0, s * -0.4);
    add(j.head, cone(0.045, 0.11, 4), escuro, s * 0.11, 0.15, -0.02, -0.3, 0, s * -0.55);
    /* presas */
    add(j.head, cone(0.022, 0.14, 5), osso, s * 0.075, -0.1, 0.27, 2.75, 0, s * 0.35);
    bola(j.head, 0.07, queixo, s * 0.09, -0.075, 0.12, 0.6, 0.8, 1.3, 0);
  }
  j.jaw = joint(j.head, 0, -0.11, 0.08);
  tubo(j.jaw, [0, 0, 0], [0, -0.035, 0.24], 0.07, 0.04, queixo);
  for (const s of [-1, 1]) {
    add(j.jaw, cone(0.018, 0.12, 5), osso, s * 0.055, 0.04, 0.17, -0.25, 0, s * -0.3);
    for (let i = 0; i < 3; i++) add(j.jaw, cone(0.009, 0.03, 3), osso, s * 0.03, 0.02, 0.1 + i * 0.045);
  }
  j.tail1 = joint(j.hips, 0, 0.08, -0.38);
  tubo(j.tail1, [0, 0, 0], [0, -0.04, -0.09], 0.04, 0.015, escuro, 5);
  patas(j, m, { cor: escuro, meia: breu, coxa: 0.105, canela: 0.045, pe: 0.052, garras: false });
  return { root, j, contacts: [['hips', m.alto]], medidas: m };
}

function makeUrubu() {
  const root = new THREE.Group(),
    j = {};
  const pena = 0x24232e,
    pena2 = 0x35333f,
    pele = 0x8d3a36,
    bico = 0xc9b27c;
  const alto = 0.46;
  j.hips = joint(root, 0, alto, 0);
  bola(j.hips, 0.17, pena, 0, 0, 0, 0.9, 0.95, 1.4);
  bola(j.hips, 0.11, pena2, 0, 0.03, 0.14, 0.95, 1, 1);
  bola(j.hips, 0.07, ferida, 0.06, -0.08, 0.1, 0.9, 0.7, 1.2, 0);
  for (let i = 0; i < 3; i++) add(j.hips, new THREE.TorusGeometry(0.075, 0.009, 4, 6, 1.8), osso, 0.07, -0.05, 0.02 + i * 0.05, 0, 0, -0.9);
  /* rabo em leque */
  j.tail1 = joint(j.hips, 0, 0.02, -0.21);
  for (let i = -3; i <= 3; i++) {
    const p = add(j.tail1, cone(0.04, 0.3, 4), i % 2 ? pena : pena2, i * 0.035, 0, -0.13, -1.57, 0, i * -0.13);
    p.scale.z = 0.25;
  }
  /* pescoço pelado em S, colar de penas e cabeça careca */
  j.neck = joint(j.hips, 0, 0.07, 0.2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    add(j.neck, cone(0.03, 0.11, 3), pena2, Math.cos(a) * 0.065, Math.sin(a) * 0.065, -0.01, -1.9 + Math.sin(a) * 0.5, -Math.cos(a) * 0.5);
  }
  tubo(j.neck, [0, 0, 0], [0, 0.11, 0.07], 0.045, 0.034, pele, 6);
  tubo(j.neck, [0, 0.11, 0.07], [0, 0.14, 0.17], 0.035, 0.032, pele, 6);
  j.head = joint(j.neck, 0, 0.14, 0.17);
  bola(j.head, 0.062, pele, 0, 0.01, 0.02, 0.95, 0.95, 1.15);
  for (let i = 0; i < 5; i++) bola(j.head, 0.018, ferida, rnd(-0.045, 0.045), rnd(0, 0.06), rnd(-0.02, 0.05), 1, 1, 1, 0);
  tubo(j.head, [0, 0.012, 0.07], [0, -0.005, 0.16], 0.032, 0.018, bico, 5);
  add(j.head, cone(0.019, 0.06, 4), breu, 0, -0.025, 0.175, 2.7);
  for (const s of [-1, 1]) add(j.head, ball(0.017, 0), brasa(0xe8f0ff), s * 0.048, 0.025, 0.055);
  j.jaw = joint(j.head, 0, -0.015, 0.06);
  tubo(j.jaw, [0, 0, 0], [0, -0.012, 0.09], 0.02, 0.01, bico, 4);
  /* asas: braço, antebraço e dedos de pena; a esquerda com o osso à mostra */
  const pluma = (pai, x, z, comp, giro, cor) => {
    const p = add(pai, cone(0.042, comp, 4), cor, x, 0, z - comp / 2, -1.57, 0, giro);
    p.scale.z = 0.18;
  };
  for (const [l, s] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const ombro = (j['wing' + l] = joint(j.hips, s * 0.12, 0.08, 0.08));
    tubo(ombro, [0, 0, 0], [s * 0.3, 0, 0.02], 0.045, 0.032, pena2);
    for (let i = 0; i < 5; i++) pluma(ombro, s * (0.04 + i * 0.065), 0.01, 0.25 + i * 0.012, s * 0.05, i % 2 ? pena : pena2);
    const cot = (j['wingE' + l] = joint(ombro, s * 0.3, 0, 0.02));
    tubo(cot, [0, 0, 0], [s * 0.3, 0, -0.03], 0.032, 0.022, s > 0 ? osso : pena2);
    for (let i = 0; i < 5; i++) pluma(cot, s * (0.02 + i * 0.062), 0, s > 0 && i === 2 ? 0.14 : 0.3 + i * 0.008, s * 0.12, pena);
    const ponta = (j['wingT' + l] = joint(cot, s * 0.3, 0, -0.03));
    for (let i = 0; i < 5; i++) {
      const p = add(ponta, cone(0.028, 0.34 - i * 0.02, 4), i % 2 ? pena2 : pena, s * (0.12 - i * 0.012), 0, -i * 0.055);
      p.rotation.set(0, s * (0.15 + i * 0.28), s * -1.57);
      p.scale.z = 0.5;
    }
  }
  /* pernas finas com garra */
  for (const [l, s] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const coxa = (j['leg' + l] = joint(j.hips, s * 0.075, -0.1, -0.02));
    bola(coxa, 0.055, pena, 0, -0.03, 0, 0.8, 1.3, 1);
    add(coxa, limb(0.032, 0.018, 0.17, 0.004, 5), pele);
    const canela = (j['shin' + l] = joint(coxa, 0, -0.17, 0));
    add(canela, limb(0.018, 0.016, 0.17, 0.003, 5), 0xb7a79a);
    const pe = (j['foot' + l] = joint(canela, 0, -0.17, 0));
    for (const d of [-1, 0, 1, 2]) {
      const tras = d === 2,
        dx = tras ? 0 : d * 0.035;
      tubo(pe, [0, 0, 0], [dx, -0.015, tras ? -0.06 : 0.08], 0.013, 0.009, 0xb7a79a, 4);
      add(pe, cone(0.01, 0.045, 3), breu, dx * 1.25, -0.02, tras ? -0.075 : 0.1, tras ? -1.8 : 1.8);
    }
  }
  return { root, j, contacts: [['hips', alto]], medidas: { alto } };
}

export { makeCachorro, makeQueixada, makeUrubu };
