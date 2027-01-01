import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ladrilho } from '../../src/rules/otimizar.js';

test('pontos vizinhos caem no mesmo ladrilho e o negativo não se mistura com o positivo', () => {
  assert.equal(ladrilho(0.1, 0.1, 4), ladrilho(3.9, 3.9, 4));
  assert.notEqual(ladrilho(-0.1, 0, 4), ladrilho(0.1, 0, 4));
});
