import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloco, bola, caixa, sombra, tubo } from '../../src/rules/escultura.js';

const lim = [
  [0, 0, 0],
  [3, 3, 3],
];

test('encher, cavar e pintar trabalham nas mesmas casas', () => {
  const b = bloco(1).encher(caixa(...lim), lim, 1);
  assert.equal(b.celulas.size, 27);
  b.cavar(bola([1.5, 1.5, 1.5], 0.4), lim);
  assert.equal(b.celulas.size, 26);
  assert.ok(!b.tem(1, 1, 1));
  b.pintar(caixa([0, 0, 0], [1, 1, 1]), lim, 2);
  assert.equal([...b.celulas.values()].filter((c) => c.cor === 2).length, 1);
});

test('tubo vai de uma ponta à outra', () => {
  const b = bloco(1).encher(
    tubo([0.5, 0.5, 0.5], [4.5, 0.5, 0.5], 0.4),
    [
      [0, 0, 0],
      [5, 1, 1],
    ],
    1,
  );
  assert.equal(b.celulas.size, 5);
});

test('canto apertado entre dois vizinhos fica escuro, canto livre fica claro', () => {
  const b = bloco(1).ponto(0, 0, 0, 1);
  const c = b.celulas.values().next().value;
  assert.equal(sombra(b, c, [0, 1, 0], [1, 1, 1]), 3);
  b.ponto(1, 1, 0, 1).ponto(0, 1, 1, 1);
  assert.equal(sombra(b, c, [0, 1, 0], [1, 1, 1]), 0);
});
