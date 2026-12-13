const test = require('node:test');
const assert = require('node:assert/strict');
const { criarJanelaFalsa } = require('./falsos');

const SRC = ['src/datas.js', 'src/nucleo.js'];
const EVENTO_TESTE = `registrar({ id: 'teste', nome: 'Teste', quando: 'sempre', opcoes: {},
  corrente: [0, 30, 30], desenharSegmento(ctx) { ctx.fillRect(0, 0, 4, 4); } });`;
const RODAR = `rodarBloco([{ id: 'teste', quando: { de: '01/01', ate: '01/01' }, opcoes: {} }]);`;

function montar(op = {}, extraEvento = EVENTO_TESTE, rodar = RODAR) {
  const j = criarJanelaFalsa({ busca: '?anima=teste', ...op });
  j.executarSrc(SRC, extraEvento + rodar);
  return j;
}

test('roda quadros sem erro e anexa um canvas', () => {
  const j = montar();
  j.rodarQuadros(5);
  assert.deepEqual(j.erros, []);
  assert.equal(j.canvases().length, 1);
});

test('canvas vai para documentElement, não para body', () => {
  const j = montar();
  assert.equal(j.canvases()[0].onde, 'html');
});

test('colado no <head>: espera DOMContentLoaded', () => {
  const j = montar({ readyState: 'loading' });
  assert.equal(j.canvases().length, 0);
  j.dispararDocumento('DOMContentLoaded', {});
  assert.equal(j.canvases().length, 1);
});

test('bloco duplicado: só uma animação', () => {
  const j = montar();
  j.executarSrc(SRC, EVENTO_TESTE + RODAR);
  assert.equal(j.canvases().length, 1);
});

test('sem mouse (pointer coarse): não anima', () => {
  const j = montar({ pointerFine: false });
  assert.equal(j.canvases().length, 0);
});

test('não vaza variáveis globais além da marca', () => {
  const j = montar();
  j.rodarQuadros(3);
  assert.deepEqual(j.chavesNovas(), ['__animaSazonal']);
});

test('Esc duplo remove o canvas e salva a dispensa', () => {
  const j = montar();
  const alvo = { tagName: 'BODY' };
  j.dispararJanela('keydown', { key: 'Escape', timeStamp: 1000, target: alvo });
  j.dispararJanela('keydown', { key: 'Escape', timeStamp: 1200, target: alvo });
  assert.equal(j.canvases().length, 0);
  assert.notEqual(j.armazenamento.getItem('animaSazonal:teste'), null);
});

test('erro ao desenhar: reporta uma vez e para o loop', () => {
  const quebrado = `registrar({ id: 'teste', quando: 'sempre', opcoes: {}, corrente: [0, 30],
    desenharSegmento() { throw new Error('boom'); } });`;
  const j = montar({}, quebrado);
  j.rodarQuadros(3);
  assert.equal(j.erros.length, 1);
  assert.equal(j.rafPendentes(), 0);
  assert.equal(j.canvases().length, 0);
});

test('mouse e objetos: pointermove move o líder e objetos expiram', () => {
  const ev = `registrar({ id: 'teste', quando: 'sempre', opcoes: {}, corrente: [0, 30],
    desenharSegmento() {},
    quadro(m) { if (m.objetos.length === 0 && m.t < 0.05) m.objetos.push({ vida: 3, passo() { return --this.vida > 0; }, desenhar() {} }); globalThis.__m = m; } });`;
  const j = montar({}, ev);
  j.dispararJanela('pointermove', { clientX: 900, clientY: 300 });
  j.rodarQuadros(60);
  const m = j.g.__m;
  assert.ok(m.cadeia[0].x > 800, 'líder foi para perto do mouse: ' + m.cadeia[0].x);
  assert.equal(m.objetos.length, 0);
  delete j.g.__m;
});

test('objetos criados dentro de passo() sobrevivem', () => {
  const ev = `registrar({ id: 'teste', quando: 'sempre', opcoes: {},
    iniciar(m) {
      globalThis.__m = m;
      m.objetos.push({ passo(mm) { mm.objetos.push({ filho: true, passo: () => true, desenhar() {} }); return false; }, desenhar() {} });
    } });`;
  const j = montar({}, ev);
  j.rodarQuadros(2);
  const m = j.g.__m;
  assert.equal(m.objetos.filter(o => o.filho).length, 1);
  delete j.g.__m;
});

test('Esc é ouvido na fase de captura (host que para a propagação)', () => {
  const j = montar();
  const op = j.opcoesJanela('keydown');
  assert.ok(op && op.capture === true, JSON.stringify(op));
});

test('velocidade independe da taxa de quadros (60 Hz x 120 Hz)', () => {
  const ev = `registrar({ id: 'teste', quando: 'sempre', opcoes: {}, corrente: [0, 30],
    desenharSegmento() {}, iniciar(m) { globalThis.__m = m; } });`;
  const posicao = (n, ms) => {
    const j = montar({}, ev);
    j.dispararJanela('pointermove', { clientX: 1100, clientY: 300 });
    j.rodarQuadros(n, ms);
    return j.g.__m.cadeia[0].x;
  };
  const a = posicao(30, 1000 / 60), b = posicao(60, 1000 / 120);
  assert.ok(Math.abs(a - b) < 2, `60 Hz: ${a.toFixed(1)} · 120 Hz: ${b.toFixed(1)}`);
});
