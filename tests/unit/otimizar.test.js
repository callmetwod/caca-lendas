import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ladrilho, simplificar } from '../../src/rules/otimizar.js';

test('pontos vizinhos caem no mesmo ladrilho e o negativo não se mistura com o positivo', () => {
  assert.equal(ladrilho(0.1, 0.1, 4), ladrilho(3.9, 3.9, 4));
  assert.notEqual(ladrilho(-0.1, 0, 4), ladrilho(0.1, 0, 4));
});

test('a versão leve junta vértices vizinhos e não mistura ossos', () => {
  const pos = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0.01, 0, 0, 1.01, 0, 0, 0, 1.01, 0];
  assert.equal(simplificar(pos, () => 0, 0.5).length, 3);
  assert.equal(simplificar(pos, (v) => Math.floor(v / 3), 0.5).length, 6);
});
