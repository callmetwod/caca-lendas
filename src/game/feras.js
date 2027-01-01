// Os bichos na vitrine: um ator de cada, escondido até a aba Bichos.
import { actor } from '../anim/actor.js';
import { cachorroAnims, queixadaAnims, urubuAnims } from '../anim/feras.js';
import { makeCachorro } from '../models/cachorro.js';
import { makeQueixada } from '../models/queixada.js';
import { makeUrubu } from '../models/urubu.js';
import { estado } from '../core/state.js';

function fera(nome, desc, olho, make, anims) {
  const model = make(),
    a = actor(model, anims(model));
  a.bicho = true;
  a.nome = nome;
  a.desc = desc;
  /* altura para onde a câmera olha */
  a.olho = olho;
  a.olhos = [];
  model.root.traverse((o) => o.material?.emissiveIntensity > 2 && a.olhos.push(o));
  /* instante em que o corpo bate no chão */
  a.baque = { Urubu: 0.64, Queixada: 1.19 }[nome] || 1.06;
  a.holder.visible = false;
  a.play('parado');
  return a;
}

const feras = {
  cachorro: fera('Cachorro-do-mato', 'anda em matilha: encolhe, salta e sacode a presa', 0.62, makeCachorro, cachorroAnims),
  queixada: fera('Queixada', 'bate os dentes, raspa o chão e vem em linha reta', 0.62, makeQueixada, queixadaAnims),
  urubu: fera('Urubu', 'fica no alto, grita e mergulha de garra', 0.95, makeUrubu, urubuAnims),
};

const feraAtual = () => feras[estado.fera] || feras.cachorro;
/* quem está em cena na vitrine: o caçador, o Saci ou o bicho escolhido */
const emCena = (hunter, saci) => (estado.mode === 'saci' ? saci : estado.mode === 'bichos' ? feraAtual() : hunter);

export { emCena, feraAtual, feras };
