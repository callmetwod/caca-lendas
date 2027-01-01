import test from 'node:test';
import assert from 'node:assert/strict';
import { ik } from '../../src/anim/quadrupede.js';
import { curva, passada, pisada } from '../../src/anim/curvas.js';

test('a pata chega onde foi pedida', () => {
  for (const s of [1, -1]) {
    const [a, b] = ik(0.12, -0.45, 0.3, 0.29, s);
    const z = -Math.sin(a) * 0.3 - Math.sin(a + b) * 0.29,
      y = -Math.cos(a) * 0.3 - Math.cos(a + b) * 0.29;
    assert.ok(Math.abs(z - 0.12) < 1e-6 && Math.abs(y + 0.45) < 1e-6);
  }
});

test('na corrida, a pata no chão anda na velocidade do solo e não dá tranco ao pousar', () => {
  const v = (u) => (passada(u + 1e-4, 0.3, 0.2, -0.2, 0.1).z - passada(u - 1e-4, 0.3, 0.2, -0.2, 0.1).z) / 2e-4;
  assert.ok(Math.abs(v(0.05) - v(0.25)) < 1e-6);
  assert.ok(Math.abs(v(0.999) - v(0.05)) < 0.1);
  assert.equal(passada(0.1, 0.3, 0.2, -0.2, 0.1).y, 0);
  assert.ok(passada(0.65, 0.3, 0.2, -0.2, 0.1).y > 0.08);
});

test('a curva passa pela pose sem frear e não passa do valor no extremo', () => {
  const ts = [0, 1, 2, 3],
    vs = [0, 1, 2, 0];
  assert.ok(curva(ts, vs, 1.01) - curva(ts, vs, 0.99) > 0.015);
  for (let t = 0; t <= 3; t += 0.01) assert.ok(curva(ts, vs, t) <= 2 + 1e-9);
});

test('entre dois passos a pata não sai do lugar', () => {
  const p = [
    [0.1, 0.2, 1, 0.1],
    [0.5, 0.6, 2, 0.1],
  ];
  assert.equal(pisada(p, 0, 0.05).z, 0);
  assert.equal(pisada(p, 0, 0.25).z, 1);
  assert.equal(pisada(p, 0, 0.49).z, 1);
  assert.equal(pisada(p, 0, 1).z, 2);
});
