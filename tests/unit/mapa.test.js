import { test } from 'node:test';
import assert from 'node:assert/strict';
import { posicao } from '../../src/rules/mapa.js';
import { CAMADAS, gerarNoite } from '../../src/rules/noite.js';

test('no mapa as paradas não se encostam nem saem da tela, e o Saci fica no alto', () => {
  for (let n = 0; n < 50; n++) {
    const camadas = gerarNoite(),
      todos = [posicao(-1, 0, 1, CAMADAS), ...camadas.flatMap((c, k) => c.map((_, i) => posicao(k, i, c.length, CAMADAS)))];
    for (const [i, a] of todos.entries()) {
      assert.ok(a.x > 8 && a.x < 92 && a.y > 4 && a.y < 96);
      /* em 336x390, o menor quadro testado */
      for (const b of todos.slice(i + 1)) assert.ok(Math.hypot(((a.x - b.x) / 100) * 336, ((a.y - b.y) / 100) * 390) >= 56);
    }
    assert.equal(Math.min(...todos.map((p) => p.y)), todos.at(-1).y);
  }
});
