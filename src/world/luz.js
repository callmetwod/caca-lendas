// A luz da caçada: três climas para a mesma mata. Fora dela, vale a luz da vitrine.
import { ceu, key, moon, rim, scene } from '../core/scene.js';
import { clarearFeras } from '../game/feras.js';
import { ajustes, aoMudar } from '../ui/ajustes.js';

/* fera = quanto o pelo dos bichos clareia, para eles não sumirem no chão */
const CLIMAS = {
  atual: { ceu: 2.2, lua: 2.3, rim: 2.4, key: 5, raio: 5.5, fundo: 0x0b1016, fera: 1 },
  luar: { ceu: 7, lua: 10, rim: 4, key: 7, raio: 6.5, fundo: 0x14233a, fera: 1.7 },
  fogueira: { ceu: 2.6, lua: 2, rim: 3.4, key: 75, raio: 15, fundo: 0x140e0a, fera: 1.7 },
};
let naMata = false;
function aplicar() {
  const c = CLIMAS[naMata ? ajustes.luz : 'atual'];
  ceu.intensity = c.ceu;
  moon.intensity = c.lua;
  rim.intensity = c.rim;
  key.intensity = c.key;
  key.distance = c.raio;
  scene.background.setHex(c.fundo);
  scene.fog.color.setHex(c.fundo);
  clarearFeras(c.fera);
}
function luzDaMata(v) {
  naMata = v;
  aplicar();
}
aoMudar(aplicar);

export { luzDaMata };
