import test from 'node:test';
import assert from 'node:assert/strict';
import { ik, passada } from '../../src/anim/quadrupede.js';

test('a pata chega onde foi pedida', () => {
  for (const s of [1, -1]) {
    const [a, b] = ik(0.12, -0.45, 0.3, 0.29, s);
    const z = -Math.sin(a) * 0.3 - Math.sin(a + b) * 0.29,
      y = -Math.cos(a) * 0.3 - Math.cos(a + b) * 0.29;
    assert.ok(Math.abs(z - 0.12) < 1e-6 && Math.abs(y + 0.45) < 1e-6);
  }
});

test('no apoio a pata fica no chão; no ar ela sobe', () => {
  assert.equal(passada(0.1, 0.4, 0.2, -0.2, 0.1)[1], 0);
  assert.ok(passada(0.7, 0.4, 0.2, -0.2, 0.1)[1] > 0.05);
});
