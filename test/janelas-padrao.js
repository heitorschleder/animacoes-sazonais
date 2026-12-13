const D = (a, m, d) => new Date(a, m - 1, d);

// Janelas padrão de cada evento em 2026: [id, QUANDO, primeiro dia, último dia]
const JANELAS_PADRAO = [
  ['ano-novo', { de: '31/12', ate: '02/01' }, D(2026, 12, 31), D(2027, 1, 2)],
  ['carnaval', { regra: 'carnaval', diasAntes: 3, diasDepois: 1 }, D(2026, 2, 14), D(2026, 2, 18)],
  ['1-abril', { de: '01/04', ate: '01/04' }, D(2026, 4, 1), D(2026, 4, 1)],
  ['pascoa', { regra: 'pascoa', diasAntes: 3, diasDepois: 0 }, D(2026, 4, 2), D(2026, 4, 5)],
  ['maes', { regra: 'maes', diasAntes: 6, diasDepois: 0 }, D(2026, 5, 4), D(2026, 5, 10)],
  ['junina', { de: '01/06', ate: '30/06' }, D(2026, 6, 1), D(2026, 6, 30)],
  ['pais', { regra: 'pais', diasAntes: 6, diasDepois: 0 }, D(2026, 8, 3), D(2026, 8, 9)],
  ['programador', { regra: 'programador', diasAntes: 0, diasDepois: 0 }, D(2026, 9, 13), D(2026, 9, 13)],
  ['criancas', { de: '06/10', ate: '12/10' }, D(2026, 10, 6), D(2026, 10, 12)],
  ['halloween', { de: '27/10', ate: '31/10' }, D(2026, 10, 27), D(2026, 10, 31)],
  ['black-friday', { regra: 'black-friday', diasAntes: 4, diasDepois: 0 }, D(2026, 11, 23), D(2026, 11, 27)],
];
module.exports = { JANELAS_PADRAO };
