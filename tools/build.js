// Gera dist/caca-lendas.html, o jogo inteiro num arquivo só: npm run build
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const three = 'https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js';
const out = await build({
  entryPoints: [join(root, 'src/main.js')], bundle: true, format: 'esm', write: false, charset: 'utf8',
  plugins: [{ name: 'three-cdn', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: three, external: true })); } }],
});
const js = out.outputFiles[0].text;
const css = await readFile(join(root, 'styles.css'), 'utf8');
let html = await readFile(join(root, 'index.html'), 'utf8');
html = html
  .replace('<link rel="stylesheet" href="styles.css">', () => `<style>\n${css}</style>`)
  .replace(/<script type="importmap">[\s\S]*?<\/script>\n/, '')
  .replace('<script type="module" src="src/main.js"></script>', () => `<script type="module">\n${js}</script>`);
await mkdir(join(root, 'dist'), { recursive: true });
await writeFile(join(root, 'dist/caca-lendas.html'), html);
console.log('dist/caca-lendas.html pronto');
