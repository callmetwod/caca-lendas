// Gera dist/caca-lendas.html, o jogo inteiro num arquivo só: npm run build
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const three = 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js';
const out = await build({
  entryPoints: [join(root, 'src/main.js')],
  bundle: true,
  format: 'esm',
  write: false,
  charset: 'utf8',
  plugins: [
    {
      name: 'three-cdn',
      setup(b) {
        b.onResolve({ filter: /^three$/ }, () => ({ path: three, external: true }));
      },
    },
  ],
});
const js = out.outputFiles[0].text;
// as fontes vão dentro do arquivo, para ele abrir sozinho
async function estilo(nome) {
  let t = await readFile(join(root, nome), 'utf8');
  for (const [tudo, arquivo] of t.matchAll(/url\('(assets\/[^']+)'\)/g)) {
    const dados = await readFile(join(root, arquivo), 'base64');
    t = t.replace(tudo, `url('data:font/woff2;base64,${dados}')`);
  }
  return t;
}
let html = await readFile(join(root, 'index.html'), 'utf8');
// troca um trecho do index.html e falha se ele não existir (senão o arquivo sai quebrado sem avisar)
function swap(pattern, value) {
  if (!pattern.test(html)) throw new Error(`build: trecho não encontrado no index.html: ${pattern}`);
  html = html.replace(pattern, () => value);
}
for (const nome of ['styles.css', 'hud.css'])
  swap(new RegExp(`<link rel="stylesheet" href="${nome}"\\s*/?>`), `<style>\n${await estilo(nome)}</style>`);
swap(/<script type="importmap">[\s\S]*?<\/script>\s*/, '');
swap(/<script type="module" src="src\/main.js"><\/script>/, `<script type="module">\n${js}</script>`);
await mkdir(join(root, 'dist'), { recursive: true });
await writeFile(join(root, 'dist/caca-lendas.html'), html);
console.log('dist/caca-lendas.html pronto');
