// Os dois atores da cena.
import { actor } from '../anim/actor.js';
import { makeHunter } from '../models/hunter.js';
import { hunterAnims } from '../anim/hunter.js';
import { makeSaci } from '../models/saci.js';
import { saciAnims } from '../anim/saci.js';

const hunter = actor(makeHunter(), hunterAnims),
  saci = actor(makeSaci(), saciAnims);

export { hunter, saci };
