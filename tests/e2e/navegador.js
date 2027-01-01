// Sobe o servidor e o navegador dos testes. O three.js vem do pacote instalado, para não depender de rede.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(import.meta.dirname, '../..');
const server = spawn(process.execPath, [join(root, 'scripts/serve.js')], {
  env: { ...process.env, PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
// porta 0: o sistema escolhe uma livre e o servidor avisa qual
const url = await new Promise((ok, fail) => {
  server.stdout.once('data', (d) => ok(String(d).match(/http:\S+/)[0]));
  server.once('exit', () => fail(new Error('o servidor não subiu')));
});
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];

async function abrir(opcoes) {
  const page = await browser.newPage(opcoes);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.route('https://cdn.jsdelivr.net/**', async (route) => {
    const name = route.request().url().split('/').pop();
    await route.fulfill({
      body: await readFile(join(root, 'node_modules/three/build', name)),
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  return page;
}
/* abre o jogo com o relógio na mão do teste: só anda com __cm.run */
async function jogo(page, endereco = url) {
  await page.goto(endereco);
  await page.waitForFunction(() => window.__cm, null, { timeout: 60000 });
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
  });
}
async function encerrar() {
  await browser.close();
  server.kill();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('ok: sem erros');
}

export { abrir, encerrar, errors, jogo, root, url };
