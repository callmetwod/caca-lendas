// Teste de fumaça: abre o jogo num navegador sem tela, roda todas as animações e falha se houver erro.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { abrir, encerrar, errors, jogo, root, url } from './navegador.js';

try {
  const page = await abrir({ viewport: { width: 390, height: 780 } });
  await jogo(page);
  // o arquivo único do build também precisa abrir sozinho e com o visual aplicado
  execFileSync(process.execPath, [join(root, 'scripts/build.js')]);
  await jogo(page, `${url}/dist/caca-lendas.html`);
  const height = await page
    .locator('#tabs button')
    .first()
    .evaluate((b) => b.getBoundingClientRect().height);
  if (height < 48) errors.push(`botão com ${height}px de altura (mínimo 48)`);
  await page.locator('#opts button', { hasText: 'Novidades' }).click();
  await page.locator('#news button', { hasText: 'Fechar' }).click();
  await jogo(page);
  for (const mode of ['cacador', 'saci', 'bichos']) {
    await page.evaluate((m) => window.__cm.setMode(m), mode);
    const names = await page.locator('#anims button').allInnerTexts();
    for (let i = 0; i < names.length; i++) {
      await page.locator('#anims button').nth(i).click();
      await page.evaluate(() => window.__cm.run(1.5));
    }
  }
  // cada cenário monta, e voltar devolve a mata de sempre
  await page.evaluate(() => window.__cm.setMode('cenarios'));
  for (let i = 0; i < 4; i++) {
    await page.locator('#anims button').nth(i).click();
    await page.evaluate(() => window.__cm.run(0.3));
  }
  // nenhum golpe pode passar o facão ou o braço por dentro do corpo, em nenhum quadro
  const dentro = await page.evaluate(async () => {
    window.__cm.setMode('cacador');
    const { medir } = await import('/tests/e2e/clip-probe.js');
    const ruins = [];
    for (const nome of ['talho', 'combo', 'golpe_pesado', 'tiro', 'carga', 'correr', 'esquiva', 'rolar']) {
      const soma = (await medir(nome)).reduce((s, q) => s + q.total, 0);
      if (soma > 0.05) ruins.push(`${nome}: arma dentro do corpo (${soma.toFixed(2)})`);
    }
    return ruins;
  });
  errors.push(...dentro);
  // nenhum bicho pode afundar no chão, em nenhum quadro de nenhuma animação
  const afundou = await page.evaluate(async () => {
    const { feras } = await import('/src/game/feras.js');
    const { estado } = await import('/src/core/state.js');
    const { Box3 } = await import('three');
    const ruins = [];
    for (const [id, bicho] of Object.entries(feras)) {
      estado.fera = id;
      window.__cm.setMode('bichos');
      const caixa = new Box3();
      for (const [nome, anim] of Object.entries(bicho.anims)) {
        let pior = 0;
        bicho.play(nome);
        for (let t = 0; t < anim.len - 0.05; t += 1 / 30) {
          bicho.update(1 / 30);
          bicho.holder.updateMatrixWorld(true);
          pior = Math.min(pior, caixa.setFromObject(bicho.holder, true).min.y);
        }
        // parado no chão, a pata apoiada tem que encostar nele: nem flutua, nem afunda
        if (anim.vel) {
          const v = bicho.holder.position.clone();
          let solta = 0;
          for (let t = 0; t < anim.len; t += 1 / 60) {
            bicho.update(1 / 60);
            bicho.holder.updateMatrixWorld(true);
            const baixa = Math.min(...['fl', 'fr', 'bl', 'br'].map((n) => bicho.j[n + 'Paw'].getWorldPosition(v).y));
            solta = Math.max(solta, baixa);
          }
          if (nome === 'caminhar' && solta > 0.1) ruins.push(`${id} ${nome}: nenhuma pata no chão (${solta.toFixed(2)})`);
        }
        if (pior < -0.09) ruins.push(`${id} ${nome}: afunda no chão (${pior.toFixed(2)})`);
      }
    }
    return ruins;
  });
  errors.push(...afundou);
  // pé e garra do caçador e do Saci não entram na terra
  const enterrado = await page.evaluate(async () => {
    const { hunter, saci } = await import('/src/game/actors.js');
    const ruins = [];
    for (const [modo, a, pontas] of [
      [
        'cacador',
        hunter,
        [
          ['footL', [0, -0.08, 0]],
          ['footR', [0, -0.08, 0]],
        ],
      ],
      [
        'saci',
        saci,
        [
          ['footC', [0, -0.04, 0.05]],
          ['handL', [0, -0.34, 0]],
          ['handR', [0, -0.34, 0]],
        ],
      ],
    ]) {
      window.__cm.setMode(modo);
      for (const [nome, anim] of Object.entries(a.anims)) {
        if (nome === 'morrer') continue;
        a.play(nome);
        let pior = 0;
        for (let t = 0; t < anim.len - 0.03; t += 1 / 60) {
          a.update(1 / 60);
          a.holder.updateMatrixWorld(true);
          for (const [j, p] of pontas) pior = Math.min(pior, a.j[j].localToWorld(a.holder.position.clone().set(...p)).y);
        }
        if (pior < -0.06) ruins.push(`${modo} ${nome}: entra na terra (${pior.toFixed(2)})`);
      }
    }
    return ruins;
  });
  errors.push(...enterrado);
  // a caçada começa, mostra o mapa, entra numa parada, chama o Saci pelo assobio e dá para sair
  await page.evaluate(() => window.__cm.setMode('rastro'));
  const toque = (texto) => page.locator('#hunt button', { hasText: texto }).first().click();
  await toque('Começar');
  await page.locator('#hunt .h-no:enabled').first().click();
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__cm.run(4));
  await page.locator('#hunt .h-pausa').click();
  await toque('Sair');
  await page.evaluate(() => window.__cm.setMode('rastro'));
  await toque('Começar');
  await toque('Assobiar');
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__cm.run(8));
  await page.locator('#hunt .h-pausa').click();
  await toque('Sair');
  await page.evaluate(() => {
    window.__cm.setMode('confronto');
    window.__cm.run(20);
    window.__cm.outline(true);
    window.__cm.run(1);
    window.__cm.outline(false);
  });
  await page.locator('#opts button', { hasText: 'Pausa' }).click();
  await page.locator('#opts button', { hasText: 'Quadro' }).click();
} finally {
  await encerrar();
}
