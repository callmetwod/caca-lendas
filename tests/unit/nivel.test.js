import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LADOS, bichosDaSala, gerarNivel } from '../../src/rules/nivel.js';
import { BACAMARTE, FACAO, carregar, danoDoTiro } from '../../src/rules/armas.js';

test('todo nível tem de 3 a 5 clareiras ligadas nos dois sentidos, com caminho até o fim', () => {
  for (let n = 0; n < 500; n++) {
    const { salas, fim, caminho, polvora } = gerarNivel();
    assert.ok(salas.length >= 3 && salas.length <= 5);
    assert.equal(new Set(salas.map((s) => `${s.x},${s.y}`)).size, salas.length);
    salas.forEach((s, i) => {
      for (const [lado, j] of Object.entries(s.portas)) {
        assert.equal(salas[j].portas[LADOS[lado].oposto], i);
        assert.equal(salas[j].x, s.x + LADOS[lado].dx);
        assert.equal(salas[j].y, s.y + LADOS[lado].dy);
      }
      assert.ok(s.y >= 0);
    });
    assert.ok(!('s' in salas[0].portas));
    assert.equal(caminho[0], 0);
    assert.equal(caminho.at(-1), fim);
    assert.ok(fim !== 0 && polvora !== 0 && polvora !== fim);
    for (let k = 1; k < caminho.length; k++) assert.ok(Object.values(salas[caminho[k - 1]].portas).includes(caminho[k]));
  }
});

test('a entrada de uma pista não tem bicho e a mata nunca passa de 5', () => {
  assert.equal(bichosDaSala('pista', 3, 0, 2), 0);
  assert.ok(bichosDaSala('mata', 0, 0, 2) > 0);
  assert.equal(bichosDaSala('mata', 9, 2, 2), 5);
});

test('o tiro pega em leque, mais forte de perto, e vai bem mais longe que o facão', () => {
  assert.equal(danoDoTiro(2, 1), 5);
  assert.equal(danoDoTiro(5.5, 1), 3);
  assert.equal(danoDoTiro(6.5, 1), 0);
  assert.equal(danoDoTiro(3, 0.2), 0);
  assert.equal(danoDoTiro(0.5, -1), 5);
  assert.ok(BACAMARTE.alcance > FACAO.alcance * 3);
});

test('a pólvora nunca passa do que cabe no bornal', () => {
  assert.equal(carregar(0), 1);
  assert.equal(carregar(2, 2), BACAMARTE.balas);
});
