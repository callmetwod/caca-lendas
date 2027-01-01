import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LADOS_CUBO, cubos, grade, tom } from '../../src/rules/voxel.js';

test('célula com pouca superfície não vira cubo', () => {
  const g = grade();
  g.somar(0, 0, 0, 1, [1, 0, 0]);
  g.somar(1, 0, 0, 0.01, [0, 1, 0]);
  assert.equal(cubos(g, 0.5).length, 1);
});

test('peça minúscula não some: fica o cubo mais cheio', () => {
  const g = grade();
  g.somar(0, 0, 0, 0.01, [1, 1, 1]);
  g.somar(1, 0, 0, 0.02, [1, 1, 1]);
  assert.deepEqual(
    cubos(g, 1).map((c) => c.x),
    [1],
  );
});

test('face encostada em outro cubo não é desenhada', () => {
  const g = grade();
  g.somar(0, 0, 0, 1, [1, 1, 1]);
  g.somar(1, 0, 0, 1, [1, 1, 1]);
  const [a] = cubos(g, 0.5);
  assert.equal(LADOS_CUBO.filter((f) => !g.tem(a, f.dir)).length, 5);
});

test('os cantos de cada face apontam para fora', () => {
  for (const { dir, cantos } of LADOS_CUBO) {
    const [a, b, c] = cantos,
      u = b.map((v, i) => v - a[i]),
      w = c.map((v, i) => v - a[i]),
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    assert.ok(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] > 0, String(dir));
  }
});

test('peça fechada não desenha as faces de dentro', () => {
  const g = grade();
  for (let x = 0; x < 3; x++)
    for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) if (x !== 1 || y !== 1 || z !== 1) g.somar(x, y, z, 1, [1, 1, 1]);
  const lista = cubos(g, 0.5),
    faces = lista.reduce((t, c) => t + LADOS_CUBO.filter((f) => !g.tem(c, f.dir) && !g.oco(c, f.dir)).length, 0);
  assert.equal(faces, 9 * 6);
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
