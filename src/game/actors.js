// Os dois atores da cena.
import { actor } from '../anim/actor.js';
import { makeHunter } from '../models/hunter.js';
import { hunterAnims } from '../anim/hunter.js';
import { gentePronta, saciPronto } from '../anim/prontas.js';
import { METAS_CACADOR, METAS_SACI } from '../anim/metas.js';
import zumbi from '../anim/prontas/zumbi.js';
import espadachim from '../anim/prontas/espadachim.js';
import { makeSaci } from '../models/saci.js';
import { makeSaciCubos } from '../models/saci-cubos.js';
import { saciAnims } from '../anim/saci.js';

/* chefe: bem maior que o caçador */
const BOSS = 1.55;

const modeloCacador = makeHunter(),
  modeloSaci = makeSaci(),
  modeloCubos = makeSaciCubos();
/* o conjunto que o David escolheu: prontas onde ganharam, nossas no resto */
const hunter = actor(modeloCacador, {
    ...gentePronta(modeloCacador, espadachim, METAS_CACADOR),
    ...hunterAnims,
  }),
  saci = actor(modeloSaci, { ...saciPronto(modeloSaci, zumbi, METAS_SACI), ...saciAnims }, BOSS);

/* o Saci desenhado em cubos, só na tela de comparação */
const saciCubos = actor(modeloCubos, { ...saciPronto(modeloCubos, zumbi, METAS_SACI), ...saciAnims }, BOSS);
saciCubos.holder.visible = false;

export { BOSS, hunter, saci, saciCubos };
