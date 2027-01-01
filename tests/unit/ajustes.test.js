import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PADRAO, coracoes, ehPeteleco, lerAjustes } from '../../src/rules/ajustes.js';

test('ajuste estragado volta ao padrão sem perder os que estão certos', () => {
  assert.deepEqual(lerAjustes(null), PADRAO);
  assert.deepEqual(lerAjustes('{quebrado'), PADRAO);
  assert.deepEqual(lerAjustes('{"visual":"neon","mao":"esquerda","tremor":"sim"}'), { ...PADRAO, mao: 'esquerda' });
});

test('os corações somam a vida', () => {
  assert.deepEqual(coracoes(100), [1, 1, 1, 1, 1]);
  assert.deepEqual(coracoes(0), [0, 0, 0, 0, 0]);
  assert.deepEqual(coracoes(50), [1, 1, 0.5, 0, 0]);
});

test('andar não vira esquiva; peteleco vira', () => {
  assert.ok(ehPeteleco(60, 0.12));
  assert.ok(!ehPeteleco(60, 0.5));
  assert.ok(!ehPeteleco(12, 0.1));
});
