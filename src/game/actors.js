// Os dois atores da cena.
import { actor } from '../anim/actor.js';
import { makeHunter } from '../models/hunter.js';
import { hunterAnims } from '../anim/hunter.js';
import { gentePronta, saciPronto } from '../anim/prontas.js';
import { METAS_CACADOR, METAS_SACI } from '../anim/metas.js';
import zumbi from '../anim/prontas/zumbi.js';
import espadachim from '../anim/prontas/espadachim.js';
import { makeSaci } from '../models/saci.js';
import { saciAnims } from '../anim/saci.js';

/* chefe: bem maior que o caçador */
const BOSS = 1.55;

const hunter = actor(makeHunter(), hunterAnims),
  saci = actor(makeSaci(), saciAnims, BOSS);

hunter.minhas = hunter.anims;
hunter.prontas = { ...gentePronta(hunter, espadachim, METAS_CACADOR), carga: hunter.anims.carga };
saci.minhas = saci.anims;
saci.prontas = { ...saci.anims, ...saciPronto(saci, zumbi, METAS_SACI) };

export { BOSS, hunter, saci };
