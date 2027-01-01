// Teste da tela de jogo: nada cortado, pequeno ou encavalado em cada formato, e os controles com toque de verdade.
import { abrir, encerrar, errors, jogo } from './navegador.js';

const FORMATOS = [
  [360, 640],
  [390, 844],
  [844, 390],
];
/* roda na página: o que está cortado, pequeno demais ou por cima de outra coisa */
function conferir(seletores) {
  const ruins = [],
    vistos = [];
  for (const s of seletores)
    for (const e of document.querySelectorAll(`#hunt ${s}`)) {
      if (!e.checkVisibility({ visibilityProperty: true })) continue;
      const r = e.getBoundingClientRect(),
        rolagem = e.closest('.h-miolo')?.getBoundingClientRect(),
        nome = e.innerText.trim().split('\n')[0] || s;
      if (!rolagem && (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5))
        ruins.push(`${nome}: fora da tela`);
      if (e.tagName === 'BUTTON') {
        if (r.width < 47.5 || r.height < 47.5) ruins.push(`${nome}: ${r.width.toFixed(0)}x${r.height.toFixed(0)}, mínimo 48`);
        if (e.scrollWidth > e.clientWidth + 1) ruins.push(`${nome}: texto não cabe`);
        if (!rolagem) {
          const em = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (!e.contains(em)) ruins.push(`${nome}: coberto por ${em?.className}`);
        } else if (e.matches('.h-no:enabled') && (r.top < rolagem.top || r.bottom > rolagem.bottom + 1))
          ruins.push(`${nome}: escondido no mapa`);
      }
      for (const [outro, o] of vistos)
        if (r.left < o.right - 1 && o.left < r.right - 1 && r.top < o.bottom - 1 && o.top < r.bottom - 1)
          ruins.push(`${nome} em cima de ${outro}`);
      vistos.push([nome, r]);
    }
  return ruins;
}
const TELA = ['.h-eu .h-vida', '.h-noite', '.h-bolsa', '.h-mini', '.h-pausa', '.h-chefe', '.h-aviso', '.h-acoes button'];

try {
  for (const [width, height] of FORMATOS) {
    const page = await abrir({ viewport: { width, height }, hasTouch: true });
    await page.addInitScript(() => localStorage.setItem('cl-ajustes', JSON.stringify({ tamanho: 'g' })));
    await jogo(page);
    const ver = async (onde, seletores) =>
      errors.push(...(await page.evaluate(conferir, seletores)).map((r) => `${width}x${height}, ${onde}: ${r}`));
    const tocar = (texto) => page.locator('#hunt button', { hasText: texto }).first().tap();
    const andar = (s) => page.evaluate((t) => window.__cm.run(t), s);
    await page.evaluate(() => window.__cm.setMode('cenarios'));
    await ver('cenários', ['#tabs button', '#feras button', '#anims button']);
    await page.evaluate(() => window.__cm.setMode('menu'));
    await ver('menu', ['.h-menu button']);
    await tocar('Ajustes');
    await ver('ajustes do menu', ['.h-rodape button']);
    await tocar('Voltar');
    await tocar('Caçar');
    await ver('mapa', ['.h-mapa-tela button']);
    await page.locator('#hunt .h-no:enabled').first().tap();
    await ver('mapa com escolha', ['.h-mapa-tela button']);
    await tocar('Seguir');
    await page.waitForTimeout(400);
    await andar(0.5);
    await ver('caçada', TELA);
    await page.locator('.h-pausa').tap();
    await ver('pausa', ['.h-painel button']);
    await tocar('Sair');
    await page.evaluate(() => window.__cm.setMode('rastro'));
    await tocar('Assobiar');
    await tocar('Chamar o Saci?');
    await page.waitForTimeout(400);
    await andar(2.6);
    await page.evaluate(() => {
      window.__cm.cacada().S.boss.estado = 'caido';
      window.__cm.run(0.05);
    });
    await ver('chefe', TELA);
    await page.close();
  }

  // controles: manche, peteleco, segundo dedo, pausa e mão esquerda
  const page = await abrir({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await jogo(page);
  await page.evaluate(() => window.__cm.setMode('rastro'));
  await page.locator('#hunt .h-no:enabled').first().tap();
  await page.locator('#hunt button', { hasText: 'Seguir' }).tap();
  await page.waitForTimeout(400);
  const falhas = await page.evaluate(async () => {
    const { canvas } = await import('/src/core/renderer.js');
    const { hunter } = await import('/src/game/actors.js');
    const { mudar } = await import('/src/ui/ajustes.js');
    const { PADRAO } = await import('/src/rules/ajustes.js');
    const cm = window.__cm,
      { S, dir, pos } = cm.cacada(),
      ruins = [];
    const exige = (ok, texto) => ok || ruins.push(texto);
    const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
    canvas.setPointerCapture = () => {};
    const dedo = (tipo, id, x, y) =>
      canvas.dispatchEvent(new PointerEvent(`pointer${tipo}`, { pointerId: id, clientX: x, clientY: y, bubbles: true }));
    const esquivou = () => /esquiva|rolar/.test(hunter.name);
    S.fila = 0;
    S.bichos.length = 0;

    const x0 = pos.x;
    dedo('down', 1, 120, 600);
    dedo('move', 1, 180, 600);
    exige(dir.x > 0.9, 'manche não anda para a direita');
    cm.run(0.5);
    exige(pos.x > x0 + 0.5, 'caçador não saiu do lugar');
    dedo('move', 1, 150, 600);
    dedo('move', 1, 100, 600);
    exige(dir.x < -0.5, 'manche não vira depressa quando o dedo volta');

    dedo('down', 2, 250, 500);
    dedo('move', 2, 250, 440);
    exige(esquivou(), 'segundo dedo não esquiva');
    exige(dir.x < -0.5, 'esquivar com o segundo dedo soltou o manche');
    dedo('up', 2, 250, 440);
    await pausa(260);
    dedo('up', 1, 100, 600);
    exige(dir.x === 0, 'soltar o dedo não para');
    cm.run(3);
    exige(!esquivou(), 'soltar devagar esquivou');

    dedo('down', 3, 200, 600);
    dedo('move', 3, 200, 540);
    dedo('up', 3, 200, 540);
    exige(esquivou(), 'peteleco não esquiva');
    cm.run(3);

    document.querySelector('.h-pausa').click();
    const antes = pos.x;
    dedo('down', 4, 120, 600);
    dedo('move', 4, 180, 600);
    cm.run(0.5);
    exige(Math.abs(pos.x - antes) < 0.01, 'anda com o jogo em pausa');
    dedo('up', 4, 180, 600);
    [...document.querySelectorAll('#hunt button')].find((b) => b.innerText.includes('Continuar')).click();
    exige(S.rodando && document.querySelector('.h-painel').hidden, 'continuar não volta para a caçada');

    const meio = () => [...document.querySelectorAll('.h-acoes button')].find((b) => b.offsetWidth).getBoundingClientRect().left;
    exige(meio() > innerWidth / 2, 'botões deviam estar na direita');
    mudar('mao', 'esquerda');
    exige(meio() < innerWidth / 2, 'mão esquerda não troca o lado dos botões');
    mudar('mao', PADRAO.mao);
    return ruins;
  });
  errors.push(...falhas);
} finally {
  await encerrar();
}
