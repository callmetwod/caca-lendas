// O que a noite inteira compartilha: o estado da partida, o caderno e contas pequenas.
import { cadernoVazio, lerCaderno } from '../rules/noite.js';
import { RAIO } from '../world/arena.js';
import { hunter, saci } from './actors.js';
import * as tela from './hud.js';

const SAVE = 'cl-caderno';

let S = null;
const trocarPartida = (nova) => (S = nova);

let caderno = cadernoVazio();
try {
  caderno = lerCaderno(localStorage.getItem(SAVE));
} catch {}
function salvar() {
  try {
    localStorage.setItem(SAVE, JSON.stringify(caderno));
  } catch {}
}
function apagarCaderno() {
  caderno = cadernoVazio();
  salvar();
}
const sabe = (id) => caderno.pistas.includes(id);
const tem = (id) => S.melhorias.includes(id);

function avisar(msg, seg = 3.5) {
  tela.aviso.textContent = msg;
  S.avisoT = seg;
}
function prenderNaArena(p) {
  const r = Math.hypot(p.x, p.z);
  if (r > RAIO) p.multiplyScalar(RAIO / r);
}

const P = () => hunter.holder.position;
const frente = (a) => ({ x: Math.sin(a.holder.rotation.y), z: Math.cos(a.holder.rotation.y) });
const olhar = (a, x, z) => (a.holder.rotation.y = Math.atan2(x - a.holder.position.x, z - a.holder.position.z));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/* passa para a posição o avanço que a animação fez, para o boneco não voltar */
function firmar(a) {
  const z = a.pose.pos?.[2] || 0,
    f = frente(a);
  a.holder.position.x += f.x * z;
  a.holder.position.z += f.z * z;
}
function tocar(a, nome) {
  firmar(a);
  a.play(nome);
  if (a.from) a.from = { ...a.from, pos: [0, a.from.pos?.[1] || 0, 0] };
}
function alvos() {
  const v = S.bichos.filter((b) => b.hp > 0).map((b) => ({ p: b.m.root.position, raio: 0.4, bicho: b }));
  if (S.boss && S.boss.estado !== 'caido' && S.boss.estado !== 'preso') v.push({ p: saci.holder.position, raio: 1.1, chefe: true });
  return v;
}
const maisPerto = (max) =>
  alvos()
    .map((a) => ({ ...a, d: dist(a.p, P()) - a.raio }))
    .filter((a) => a.d < max)
    .sort((a, b) => a.d - b.d)[0];

export {
  P,
  S,
  alvos,
  apagarCaderno,
  avisar,
  caderno,
  dist,
  firmar,
  frente,
  maisPerto,
  olhar,
  prenderNaArena,
  sabe,
  salvar,
  tem,
  tocar,
  trocarPartida,
};
