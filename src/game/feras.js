// Os bichos: o modelo bom da vitrine, o modelo leve da caçada e a animação escolhida de cada um.
import { actor } from '../anim/actor.js';
import { cachorroAnims, queixadaAnims, urubuAnims } from '../anim/feras.js';
import { bichoPronto, extrasCachorro, extrasQueixada } from '../anim/prontas.js';
import lobo from '../anim/prontas/lobo.js';
import touro from '../anim/prontas/touro.js';
import { copiar } from '../core/pele.js';
import { molas } from '../anim/molas.js';
import { estado } from '../core/state.js';
import { makeCachorro } from '../models/cachorro.js';
import { makeQueixada } from '../models/queixada.js';
import { makeUrubu } from '../models/urubu.js';

/* baque = instante em que o corpo bate no chão ao morrer; olho = altura para onde a câmera olha */
const FICHAS = {
  cachorro: {
    nome: 'Cachorro-do-mato',
    desc: 'encolhe, salta e sacode a presa',
    olho: 0.62,
    baque: 1.06,
    make: makeCachorro,
    anims: (m) => ({ ...cachorroAnims(m), ...bichoPronto(m, lobo, extrasCachorro) }),
  },
  queixada: {
    nome: 'Queixada',
    desc: 'bate os dentes, raspa o chão e vem em linha reta',
    olho: 0.62,
    baque: 1.19,
    make: makeQueixada,
    anims: (m) => ({ ...queixadaAnims(m), ...bichoPronto(m, touro, extrasQueixada) }),
  },
  urubu: { nome: 'Urubu', desc: 'fica no alto, grita e mergulha de garra', olho: 0.95, baque: 0.64, make: makeUrubu, anims: urubuAnims },
};
function criar(id, model, anims) {
  const a = actor(model, anims),
    { nome, desc, olho, baque } = FICHAS[id];
  Object.assign(a, { id, bicho: true, nome, desc, olho, baque, olhos: [] });
  model.root.traverse((o) => o.material?.emissiveIntensity > 2 && a.olhos.push(o));
  a.holder.visible = false;
  a.play('parado');
  return a;
}

const feras = Object.fromEntries(
  Object.entries(FICHAS).map(([id, f]) => {
    const m = f.make();
    return [id, criar(id, m, f.anims(m))];
  }),
);

/* caçada: um molde leve por espécie, copiado quando precisa e guardado quando o bicho some */
const moldes = {},
  guardados = { cachorro: [], queixada: [], urubu: [] };
function molde(id) {
  if (!moldes[id]) {
    const m = FICHAS[id].make(true);
    m.malha.material.color.setScalar(claro);
    moldes[id] = { m, anims: FICHAS[id].anims(m) };
  }
  return moldes[id];
}
/* feito na tela de abertura, para não engasgar quando o primeiro bicho aparece */
const prepararFeras = () => Object.keys(FICHAS).forEach(molde);
/* na mata escura o pelo clareia, senão o bicho some no chão */
let claro = 1;
function clarearFeras(k) {
  claro = k;
  for (const { m } of Object.values(moldes)) m.malha.material.color.setScalar(k);
}
function pegarFera(id) {
  let a = guardados[id].pop();
  if (!a) {
    const { m, anims } = molde(id),
      c = copiar(m);
    c.molas = molas(c.j, c.soltos);
    a = criar(id, c, anims);
  }
  a.ritmo = 1;
  a.holder.visible = true;
  a.holder.position.set(0, 0, 0);
  a.holder.rotation.set(0, 0, 0);
  a.play('parado');
  return a;
}
function guardarFera(a) {
  a.holder.visible = false;
  guardados[a.id].push(a);
}
/* morto, o olho pisca e apaga */
function apagarOlhos(a) {
  const some = a.name === 'morrer' ? a.t - a.baque : -1;
  for (const o of a.olhos) o.visible = some < 0.5 || (some < 1.1 && Math.sin(some * 45) > some - 0.6);
}

const feraAtual = () => feras[estado.fera] || feras.cachorro;
/* quem está em cena na vitrine: o caçador, o Saci ou o bicho escolhido */
const emCena = (hunter, saci) => (estado.mode === 'saci' ? saci : estado.mode === 'bichos' ? feraAtual() : hunter);

export { apagarOlhos, clarearFeras, emCena, feraAtual, feras, guardarFera, pegarFera, prepararFeras };
