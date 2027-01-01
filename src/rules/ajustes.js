// Preferências do jogador: valores aceitos e leitura segura do que estava salvo.
const OPCOES = {
  esquiva: ['botao', 'deslizar'],
  mao: ['direita', 'esquerda'],
  tamanho: ['p', 'm', 'g'],
  tremor: [true, false],
  vibrar: [true, false],
  sombra: [true, false],
  contorno: [true, false],
  luzSimples: [true, false],
  bonecosLeves: [true, false],
  v: [2],
};
const PADRAO = {
  esquiva: 'botao',
  mao: 'direita',
  tamanho: 'm',
  tremor: true,
  vibrar: true,
  sombra: true,
  contorno: true,
  luzSimples: true,
  bonecosLeves: false,
  v: 2,
};
/* valor que não existe (versão antiga, arquivo estragado) volta ao padrão, um por um */
function lerAjustes(texto) {
  let lido = null;
  try {
    lido = JSON.parse(texto);
  } catch {}
  const a = { ...PADRAO };
  for (const k in OPCOES) if (OPCOES[k].includes(lido?.[k])) a[k] = lido[k];
  /* o contorno passou a vir ligado: vale também para quem já tinha ajuste salvo */
  if (lido && lido.v !== 2) a.contorno = PADRAO.contorno;
  return a;
}
/* arrastar rápido vira esquiva: longe o bastante e em pouco tempo */
const ehPeteleco = (px, seg) => px >= 38 && seg <= 0.22;
export { OPCOES, PADRAO, ehPeteleco, lerAjustes };
