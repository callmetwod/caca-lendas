import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BICHOS, sortearBicho } from '../../src/rules/bichos.js';

test('a queixada só aparece depois da primeira parada e nunca é maioria', () => {
  for (let s = 0; s < 1; s += 0.01)
    assert.notEqual(
      sortearBicho(0, () => s),
      'queixada',
    );
  for (let c = 1; c < 9; c++) {
    let q = 0;
    for (let s = 0; s < 1; s += 0.01) q += sortearBicho(c, () => s) === 'queixada';
    assert.ok(q > 0 && q < 50);
  }
});

test('todo ataque dá tempo de ver e reagir', () => {
  for (const b of Object.values(BICHOS)) {
    assert.ok(b.janela[0] >= 0.7 && b.janela[1] > b.janela[0]);
    assert.ok(b.vel < 3.3, 'o caçador tem que conseguir fugir');
  }
});
