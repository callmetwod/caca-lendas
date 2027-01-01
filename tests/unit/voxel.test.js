import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LADOS_CUBO, tom } from '../../src/rules/voxel.js';

test('os cantos de cada face apontam para fora', () => {
  for (const { dir, cantos } of LADOS_CUBO) {
    const [a, b, c] = cantos,
      u = b.map((v, i) => v - a[i]),
      w = c.map((v, i) => v - a[i]),
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    assert.ok(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] > 0, String(dir));
  }
});

test('cada cubo tem um tom próprio, sempre o mesmo e perto de 1', () => {
  assert.equal(tom(3, -2, 7), tom(3, -2, 7));
  const tons = new Set();
  for (let x = 0; x < 8; x++) {
    const t = tom(x, 0, 0);
    assert.ok(t >= 0.72 && t <= 1.28);
    tons.add(t.toFixed(3));
  }
  assert.ok(tons.size > 4);
});
