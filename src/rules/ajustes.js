// Preferências do jogador: valores aceitos e leitura segura do que estava salvo.
const OPCOES = {
  modelo: ['liso', '16', '32', '64'],
  esquiva: ['botao', 'deslizar'],
  mao: ['direita', 'esquerda'],
  tamanho: ['p', 'm', 'g'],
  tremor: [true, false],
  vibrar: [true, false],
};
const PADRAO = { modelo: 'liso', esquiva: 'botao', mao: 'direita', tamanho: 'm', tremor: true, vibrar: true };
/* valor que não existe (versão antiga, arquivo estragado) volta ao padrão, um por um */
function lerAjustes(texto) {
  let lido = null;
  try {
    lido = JSON.parse(texto);
  } catch {}
  const a = { ...PADRAO };
  for (const k in OPCOES) if (OPCOES[k].includes(lido?.[k])) a[k] = lido[k];
  return a;
}
/* arrastar rápido vira esquiva: longe o bastante e em pouco tempo */
const ehPeteleco = (px, seg) => px >= 38 && seg <= 0.22;
export { OPCOES, PADRAO, ehPeteleco, lerAjustes };
