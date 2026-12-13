const test = require('node:test');
const assert = require('node:assert/strict');
const { carregar } = require('./carregar');

const c = carregar('src/datas.js');
const dia = d => d.toDateString();
const D = (a, m, d, h = 0, min = 0) => new Date(a, m - 1, d, h, min);

test('pascoa em anos conhecidos', () => {
  for (const [ano, m, d] of [[2000, 4, 23], [2024, 3, 31], [2025, 4, 20], [2026, 4, 5], [2027, 3, 28], [2038, 4, 25]])
    assert.equal(dia(c.pascoa(ano)), dia(D(ano, m, d)), String(ano));
});

test('dataBase das regras móveis', () => {
  assert.equal(dia(c.dataBase('carnaval', 2026)), dia(D(2026, 2, 17)));
  assert.equal(dia(c.dataBase('maes', 2026)), dia(D(2026, 5, 10)));
  assert.equal(dia(c.dataBase('pais', 2026)), dia(D(2026, 8, 9)));
  assert.equal(dia(c.dataBase('black-friday', 2025)), dia(D(2025, 11, 28)));
  assert.equal(dia(c.dataBase('black-friday', 2026)), dia(D(2026, 11, 27)));
  assert.equal(dia(c.dataBase('programador', 2026)), dia(D(2026, 9, 13)));
  assert.equal(dia(c.dataBase('programador', 2024)), dia(D(2024, 9, 12)));
});

test('janela fixa inclui o último dia inteiro', () => {
  const q = { de: '01/12', ate: '25/12' };
  assert.notEqual(c.janelaAtiva(q, D(2026, 12, 25, 23, 59)), null);
  assert.equal(c.janelaAtiva(q, D(2026, 12, 26)), null);
  assert.notEqual(c.janelaAtiva(q, D(2026, 12, 1)), null);
});

test('janela que atravessa o ano (Ano Novo)', () => {
  const q = { de: '31/12', ate: '02/01' };
  assert.notEqual(c.janelaAtiva(q, D(2026, 12, 31)), null);
  const j = c.janelaAtiva(q, D(2027, 1, 2, 12));
  assert.notEqual(j, null);
  assert.equal(dia(j[0]), dia(D(2026, 12, 31)));
  assert.equal(c.janelaAtiva(q, D(2027, 1, 3)), null);
});

test('regra pascoa com diasAntes', () => {
  const q = { regra: 'pascoa', diasAntes: 3, diasDepois: 0 };
  assert.notEqual(c.janelaAtiva(q, D(2026, 4, 2)), null);
  assert.equal(c.janelaAtiva(q, D(2026, 4, 1)), null);
  assert.equal(c.janelaAtiva(q, D(2026, 4, 6)), null);
});

test('regra carnaval sábado a quarta', () => {
  const q = { regra: 'carnaval', diasAntes: 3, diasDepois: 1 };
  assert.notEqual(c.janelaAtiva(q, D(2026, 2, 14)), null);
  assert.notEqual(c.janelaAtiva(q, D(2026, 2, 18, 20)), null);
  assert.equal(c.janelaAtiva(q, D(2026, 2, 19)), null);
});

test("'sempre' está sempre ativa", () => {
  assert.notEqual(c.janelaAtiva('sempre', D(1999, 7, 7)), null);
  assert.notEqual(c.janelaAtiva('sempre', D(2099, 1, 1)), null);
});

const { JANELAS_PADRAO } = require('./janelas-padrao');
for (const [id, q, ini, fim] of JANELAS_PADRAO) {
  test(`janela padrão de ${id}`, () => {
    assert.notEqual(c.janelaAtiva(q, ini), null, 'primeiro dia');
    assert.notEqual(c.janelaAtiva(q, new Date(fim.getFullYear(), fim.getMonth(), fim.getDate(), 23, 59)), null, 'último dia');
    assert.equal(c.janelaAtiva(q, c.somaDias(fim, 1)), null, 'dia seguinte');
    assert.equal(c.janelaAtiva(q, c.somaDias(ini, -1)), null, 'dia anterior');
  });
}
