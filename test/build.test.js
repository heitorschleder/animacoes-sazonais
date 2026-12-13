const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { raiz } = require('./carregar');
const { criarJanelaFalsa } = require('./falsos');
const build = require('../build.js');

build.construir({ silencioso: true });
const dist = id => fs.readFileSync(path.join(raiz, 'dist', id + '.js'), 'utf8');

// Cresce a cada task de eventos.
const ESPERADOS = ['natal', 'ano-novo', 'carnaval', '1-abril', 'pascoa', 'maes', 'junina', 'pais', 'programador', 'criancas', 'halloween', 'black-friday'];

for (const id of ESPERADOS) {
  test(`${id}: compila como script`, () => { new vm.Script(dist(id)); });

  test(`${id}: roda 30 quadros com ?anima=${id} sem erro`, () => {
    const j = criarJanelaFalsa({ busca: '?anima=' + id });
    j.executar(dist(id));
    j.dispararJanela('pointermove', { clientX: 300, clientY: 200 });
    j.rodarQuadros(30);
    j.dispararJanela('pointerdown', { clientX: 320, clientY: 210 });
    j.rodarQuadros(60);
    assert.deepEqual(j.erros, []);
    assert.equal(j.canvases().length, 1);
    assert.deepEqual(j.chavesNovas(), ['__animaSazonal']);
  });
}

test('natal: cabeçalho e QUANDO editável', () => {
  const t = dist('natal');
  assert.ok(t.startsWith('/* Natal · '), t.slice(0, 40));
  assert.ok(t.includes("const QUANDO = { de: '01/12', ate: '25/12' };"));
  assert.ok(t.includes('const OPCOES = { presentes: false };'));
});

test('natal: com presentes ligados, clicar não quebra', () => {
  const j = criarJanelaFalsa({ busca: '?anima=natal' });
  j.executar(dist('natal').replace('presentes: false', 'presentes: true'));
  j.rodarQuadros(10);
  for (let k = 0; k < 5; k++) j.dispararJanela('pointerdown', { clientX: 100 * k, clientY: 100 });
  j.rodarQuadros(400);
  assert.deepEqual(j.erros, []);
});

test('todas.js escolhe o Natal em 10/12 e nada em 10/07', () => {
  const dez = criarJanelaFalsa({ agora: new Date(2026, 11, 10) });
  dez.executar(dist('todas'));
  assert.equal(dez.canvases().length, 1);
  const jul = criarJanelaFalsa({ agora: new Date(2026, 6, 10, 12) });
  jul.executar(dist('todas'));
  assert.equal(jul.canvases().length, 0);
});

test('literal() gera objeto JS legível', () => {
  assert.equal(build.literal({ de: '01/12', ate: '25/12' }), "{ de: '01/12', ate: '25/12' }");
  assert.equal(build.literal({ regra: 'pascoa', diasAntes: 3, diasDepois: 0 }), "{ regra: 'pascoa', diasAntes: 3, diasDepois: 0 }");
  assert.equal(build.literal({}), '{}');
  assert.equal(build.literal({ 'ano-novo': 'sempre' }), "{ 'ano-novo': 'sempre' }");
});

test('galeria: index.html gerado com os blocos e scripts válidos', () => {
  const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  for (const id of ESPERADOS) assert.ok(html.includes(`"id":"${id}"`), id);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length >= 1);
  for (const s of scripts) new vm.Script(s);
  // Um </script> prematuro cortaria o script e ele não compilaria; o último script tem que conter o fim da galeria.
  assert.ok(scripts.at(-1).includes("escolher(DADOS.find(e => e.id === location.hash.slice(1)) || destaque)"));
});

test('cada evento usa a janela padrão do plano', () => {
  const { JANELAS_PADRAO } = require('./janelas-padrao');
  const evs = build.lerEventos();
  for (const [id, q] of JANELAS_PADRAO) {
    const ev = evs.find(e => e.id === id);
    if (ESPERADOS.includes(id)) assert.deepEqual(JSON.parse(JSON.stringify(ev && ev.quando)), q, id);
  }
});

test('programador: com pegarBugs ligado, clicar num bug não quebra', () => {
  const j = criarJanelaFalsa({ busca: '?anima=programador' });
  j.executar(dist('programador').replace('pegarBugs: false', 'pegarBugs: true'));
  j.rodarQuadros(20);
  for (let x = 0; x < 1200; x += 40) for (let y = 0; y < 800; y += 40) j.dispararJanela('pointerdown', { clientX: x, clientY: y });
  j.rodarQuadros(300);
  assert.deepEqual(j.erros, []);
});

test('build gera os 12 eventos do calendário, na ordem', () => {
  assert.deepEqual(build.lerEventos().map(e => e.id), build.ORDEM);
});

test('bloco fora da data colado antes não bloqueia o bloco da data', () => {
  const agora = new Date(2026, 11, 13);
  const a = criarJanelaFalsa({ agora });
  a.executar(dist('pascoa')); a.executar(dist('natal'));
  assert.equal(a.canvases().length, 1, 'pascoa + natal');
  const b = criarJanelaFalsa({ agora });
  b.executar(dist('pascoa')); b.executar(dist('todas'));
  assert.equal(b.canvases().length, 1, 'pascoa + todas');
  const c2 = criarJanelaFalsa({ agora });
  c2.executar(dist('natal')); c2.executar(dist('todas'));
  assert.equal(c2.canvases().length, 1, 'natal + todas');
});
