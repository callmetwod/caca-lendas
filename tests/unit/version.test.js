import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { NEWS, VERSION } from '../../src/core/version.js';

test('versão do jogo igual à do package.json e anotada nas novidades', async () => {
  const pkg = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
  assert.equal(VERSION, pkg.version);
  assert.equal(NEWS[0].version, VERSION);
});
