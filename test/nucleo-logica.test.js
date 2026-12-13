const test = require('node:test');
const assert = require('node:assert/strict');
const { carregar } = require('./carregar');

const c = carregar('src/datas.js', 'src/nucleo.js');
const D = (a, m, d) => new Date(a, m - 1, d);
const itens = [
  { id: 'natal', quando: { de: '01/12', ate: '25/12' }, opcoes: {} },
  { id: 'pascoa', quando: { regra: 'pascoa', diasAntes: 3, diasDepois: 0 }, opcoes: {} },
];
const nunca = () => false;

test('escolherItem pega o evento ativo na data', () => {
  assert.equal(c.escolherItem(itens, D(2026, 12, 10), '', nunca).item.id, 'natal');
});
test('escolherItem: ?anima=<id> força o evento fora da janela', () => {
  const r = c.escolherItem(itens, D(2026, 12, 10), '?anima=pascoa', nunca);
  assert.equal(r.item.id, 'pascoa');
});
test('escolherItem: ?anima=nenhuma desliga', () => {
  assert.equal(c.escolherItem(itens, D(2026, 12, 10), '?anima=nenhuma', nunca), null);
});
test('escolherItem respeita a dispensa', () => {
  assert.equal(c.escolherItem(itens, D(2026, 12, 10), '', id => id === 'natal'), null);
});
test('escolherItem: ?anima=<id> ignora a dispensa', () => {
  assert.equal(c.escolherItem(itens, D(2026, 12, 10), '?x=1&anima=natal', () => true).item.id, 'natal');
});
test('escolherItem: janelas sobrepostas → vence a primeira da lista', () => {
  const dois = [{ id: 'a', quando: 'sempre', opcoes: {} }, { id: 'b', quando: 'sempre', opcoes: {} }];
  assert.equal(c.escolherItem(dois, D(2026, 5, 5), '', nunca).item.id, 'a');
});

const tecla = (key, timeStamp, target = { tagName: 'BODY' }) => ({ key, timeStamp, target });
test('detector: Esc duplo em menos de 600 ms dispensa', () => {
  const det = c.criarDetectorEsc();
  assert.equal(det(tecla('Escape', 0)), false);
  assert.equal(det(tecla('Escape', 500)), true);
});
test('detector: Esc espaçado não dispensa', () => {
  const det = c.criarDetectorEsc();
  assert.equal(det(tecla('Escape', 0)), false);
  assert.equal(det(tecla('Escape', 700)), false);
});
test('detector: ignora Esc em campos de texto', () => {
  const det = c.criarDetectorEsc();
  const inp = { tagName: 'INPUT' };
  det(tecla('Escape', 0, inp));
  assert.equal(det(tecla('Escape', 100, inp)), false);
  const ed = { tagName: 'DIV', isContentEditable: true };
  det(tecla('Escape', 1000, ed));
  assert.equal(det(tecla('Escape', 1100, ed)), false);
});
test('detector: outras teclas não contam', () => {
  const det = c.criarDetectorEsc();
  assert.equal(det(tecla('a', 0)), false);
  assert.equal(det(tecla('a', 100)), false);
});

function janelaFalsa({ top, fine = true, reduz = false, semMM = false } = {}) {
  const w = {};
  w.top = top === undefined ? w : top;
  if (!semMM) w.matchMedia = q => ({ matches: q.includes('pointer') ? fine : reduz });
  return w;
}
test('ambientePermite', () => {
  assert.equal(c.ambientePermite(janelaFalsa()), true);
  assert.equal(c.ambientePermite(janelaFalsa({ top: {} })), false);
  assert.equal(c.ambientePermite(janelaFalsa({ fine: false })), false);
  assert.equal(c.ambientePermite(janelaFalsa({ reduz: true })), false);
  assert.equal(c.ambientePermite(janelaFalsa({ semMM: true })), false);
});

function storage() { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)) }; }
const jNatal26 = [D(2026, 12, 1), D(2026, 12, 25)];
const jNatal27 = [D(2027, 12, 1), D(2027, 12, 25)];
test('dispensa fica salva até o fim da janela', () => {
  const s = storage(), ses = new Set();
  c.dispensar('natal', jNatal26, s, ses);
  assert.equal(c.estaDispensado('natal', jNatal26, s, ses), true);
  assert.equal(c.estaDispensado('natal', jNatal27, s, ses), false);
  assert.equal(c.chaveDispensa('natal', jNatal26), 'animaSazonal:natal');
});
test('storage que lança exceção: dispensa vale na sessão', () => {
  const ruim = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  const ses = new Set();
  assert.doesNotThrow(() => c.dispensar('natal', jNatal26, ruim, ses));
  assert.equal(c.estaDispensado('natal', jNatal26, ruim, ses), true);
});

test('detector: Esc vindo de um input dentro de shadow DOM é ignorado', () => {
  const det = c.criarDetectorEsc();
  const host = { tagName: 'MEU-COMPONENTE' }, input = { tagName: 'INPUT' };
  const ev = t => ({ key: 'Escape', timeStamp: t, target: host, composedPath: () => [input, host] });
  det(ev(0));
  assert.equal(det(ev(100)), false);
});
