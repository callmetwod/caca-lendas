import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LADOS, bichosDaSala, gerarNivel } from '../../src/rules/nivel.js';
import { ARMAS, danoDoTiro, outraArma, sortearArma } from '../../src/rules/armas.js';

test('todo nível tem de 3 a 5 clareiras ligadas nos dois sentidos, com caminho até o fim', () => {
  for (let n = 0; n < 500; n++) {
    const { salas, fim, caminho, arma } = gerarNivel();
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
    assert.ok(fim !== 0 && arma !== 0 && arma !== fim);
    for (let k = 1; k < caminho.length; k++) assert.ok(Object.values(salas[caminho[k - 1]].portas).includes(caminho[k]));
  }
});

test('a entrada de uma pista não tem bicho e a mata nunca passa de 5', () => {
  assert.equal(bichosDaSala('pista', 3, 0, 2), 0);
  assert.ok(bichosDaSala('mata', 0, 0, 2) > 0);
  assert.equal(bichosDaSala('mata', 9, 2, 2), 5);
});

test('o tiro pega em leque, mais forte de perto, e a carga dupla vai mais longe', () => {
  assert.equal(danoDoTiro(2, 1, false), 2);
  assert.equal(danoDoTiro(4, 1, false), 1);
  assert.equal(danoDoTiro(5.5, 1, false), 0);
  assert.equal(danoDoTiro(3, 0.2, false), 0);
  assert.equal(danoDoTiro(0.5, -1, false), 2);
  assert.ok(danoDoTiro(5.5, 1, true) > 0);
  assert.ok(danoDoTiro(2, 0.78, true) > 0);
  assert.equal(outraArma(sortearArma(() => 0.1)), 'bacamarte');
  assert.ok(ARMAS.bacamarte.alcance > ARMAS.facao.alcance);
});
