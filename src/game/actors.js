// Os dois atores da cena.
import { actor } from '../anim/actor.js';
import { makeHunter } from '../models/hunter.js';
import { hunterAnims } from '../anim/hunter.js';
import { makeSaci } from '../models/saci.js';
import { saciAnims } from '../anim/saci.js';

/* chefe: bem maior que o caçador */
const BOSS = 1.55;

const hunter = actor(makeHunter(), hunterAnims),
  saci = actor(makeSaci(), saciAnims, BOSS);

export { BOSS, hunter, saci };
