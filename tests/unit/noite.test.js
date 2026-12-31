import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAMADAS, PISTAS, cadernoVazio, forcaDoChefe, gerarNoite, horaTexto, lerCaderno, proximaPista } from '../../src/rules/noite.js';

test('todo caminho do mapa chega no Saci e todo ponto é alcançável', () => {
  for (let n = 0; n < 500; n++) {
    const m = gerarNoite();
    assert.equal(m.length, CAMADAS + 1);
    assert.equal(m[CAMADAS][0].tipo, 'chefe');
    for (let c = 0; c < CAMADAS; c++) {
      for (const no of m[c]) assert.ok(no.segue.length > 0);
      if (m[c + 1].length > 1) assert.ok(m[c].some((no) => no.segue.length > 1));
      m[c + 1].forEach((_, j) => assert.ok(m[c].some((no) => no.segue.includes(j))));
      assert.equal(new Set(m[c].map((no) => no.tipo)).size, m[c].length);
    }
    assert.ok(m[0].some((no) => no.tipo === 'pista'));
    assert.ok(!m[0].some((no) => no.tipo === 'mascate'));
  }
});

test('o chefe fica mais forte conforme a noite passa', () => {
  assert.equal(forcaDoChefe(0), 0.6);
  assert.equal(forcaDoChefe(5), 1);
  assert.equal(forcaDoChefe(9), 1);
  assert.equal(horaTexto(0), '22h');
  assert.equal(horaTexto(5), '3h');
});

test('o caderno aguenta save estragado e não repete pista', () => {
  for (const ruim of [null, '', 'x', '{}', '{"v":9,"pistas":[]}', '{"v":1,"pistas":"crina"}'])
    assert.deepEqual(lerCaderno(ruim), cadernoVazio());
  const c = lerCaderno('{"v":1,"pistas":["crina","crina","inventada"],"capturas":-2}');
  assert.deepEqual(c, { v: 1, pistas: ['crina'], capturas: 0 });
  assert.notEqual(proximaPista(c).id, 'crina');
  assert.equal(proximaPista({ ...c, pistas: PISTAS.map((p) => p.id) }), null);
});
