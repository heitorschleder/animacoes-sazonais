const D = (a, m, d) => new Date(a, m - 1, d);

// Janelas padrão de cada evento em 2026: [id, QUANDO, primeiro dia, último dia]
const JANELAS_PADRAO = [
  ['ano-novo', { de: '31/12', ate: '02/01' }, D(2026, 12, 31), D(2027, 1, 2)],
  ['carnaval', { regra: 'carnaval', diasAntes: 3, diasDepois: 1 }, D(2026, 2, 14), D(2026, 2, 18)],
  ['1-abril', { de: '01/04', ate: '01/04' }, D(2026, 4, 1), D(2026, 4, 1)],
];
module.exports = { JANELAS_PADRAO };
