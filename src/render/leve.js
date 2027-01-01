// Bonecos leves: a sombra e o contorno são desenhados com uma versão de menos triângulos. Na tela o boneco não muda.
import { estado } from '../core/state.js';
import { simplificar } from '../rules/otimizar.js';

/* um pouco menos que dois cubos de lado */
const CELULA = 0.062;
const prontas = new Set();

function indexar(g) {
  const { position, skinIndex, skinWeight } = g.attributes,
    n = position.count;
  /* osso que mais puxa o vértice: dois ossos nunca se juntam */
  const osso = (v) => {
    if (!skinIndex) return 0;
    let forte = 0;
    for (let k = 1; k < 4; k++) if (skinWeight.array[v * 4 + k] > skinWeight.array[v * 4 + forte]) forte = k;
    return skinIndex.array[v * 4 + forte];
  };
  const leve = simplificar(position.array, osso, CELULA);
  /* a malha inteira continua na frente, na mesma ordem: o desmembramento conta com isso */
  g.setIndex([...Array(n).keys(), ...leve]);
  g.setDrawRange(0, n);
  g.userData.faixas = [n, leve.length];
  prontas.add(g);
}
function faixa(g, leve) {
  const [n, m] = g.userData.faixas;
  /* cortado, a versão leve esticaria entre os pedaços: volta para a inteira */
  if (leve && estado.bonecosLeves && !g.userData.rasgada) g.setDrawRange(n, m);
  else g.setDrawRange(0, n);
}

/* chamar uma vez para cada boneco, antes do primeiro quadro dele */
function aliviar(raiz) {
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    /* peça pequena e fina (a lâmina) some se for simplificada: só o que é grande */
    if (!g.index && g.attributes.position.count >= 6000) indexar(g);
    if (!g.userData.faixas) return;
    o.onBeforeShadow = () => faixa(g, true);
    o.onAfterShadow = () => faixa(g, false);
  });
}
/* para o contorno, que é uma passada à parte */
const usarLeves = (v) => prontas.forEach((g) => faixa(g, v));

export { aliviar, usarLeves };
