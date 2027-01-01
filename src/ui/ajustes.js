// Ajustes salvos no aparelho e aplicados na tela, na luz e no tremor.
import { lerAjustes } from '../rules/ajustes.js';

const CHAVE = 'cl-ajustes';
let texto = null;
try {
  texto = localStorage.getItem(CHAVE);
} catch {}
const ajustes = lerAjustes(texto);
/* o contorno era guardado à parte */
try {
  if (!texto?.includes('contorno') && localStorage.getItem('cm-ol')) ajustes.contorno = true;
} catch {}
const ouvintes = [];
function mudar(k, v) {
  ajustes[k] = v;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(ajustes));
  } catch {}
  for (const fn of ouvintes) fn(ajustes);
}
/* chama já e a cada mudança */
function aoMudar(fn) {
  ouvintes.push(fn);
  fn(ajustes);
}
function vibrar(ms) {
  if (ajustes.vibrar) navigator.vibrate?.(ms);
}

export { ajustes, aoMudar, mudar, vibrar };
