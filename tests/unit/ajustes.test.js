import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PADRAO, ehPeteleco, lerAjustes } from '../../src/rules/ajustes.js';

test('ajuste estragado volta ao padrão sem perder os que estão certos', () => {
  assert.deepEqual(lerAjustes(null), PADRAO);
  assert.deepEqual(lerAjustes('{quebrado'), PADRAO);
  assert.deepEqual(lerAjustes('{"visual":"neon","mao":"esquerda","tremor":"sim"}'), { ...PADRAO, mao: 'esquerda' });
});

test('andar não vira esquiva; peteleco vira', () => {
  assert.ok(ehPeteleco(60, 0.12));
  assert.ok(!ehPeteleco(60, 0.5));
  assert.ok(!ehPeteleco(12, 0.1));
});

test('o contorno passa a vir ligado até para quem já tinha ajuste salvo; depois respeita a escolha', () => {
  assert.equal(lerAjustes('{"contorno":false}').contorno, true);
  assert.equal(lerAjustes('{"contorno":false,"v":2}').contorno, false);
});
