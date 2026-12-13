const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { raiz } = require('./carregar');

// Contexto 2D que aceita qualquer chamada e devolve a si mesmo.
const nada = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nada),
  apply: () => nada,
  construct: () => nada,
  set: () => true,
});

function ouvintes() {
  const mapa = new Map();
  const opcoes = new Map();
  return {
    addEventListener(tipo, fn, op) { if (!mapa.has(tipo)) mapa.set(tipo, new Set()); mapa.get(tipo).add(fn); opcoes.set(tipo, op); },
    _opcoes(tipo) { return opcoes.get(tipo); },
    removeEventListener(tipo, fn) { mapa.get(tipo)?.delete(fn); },
    _disparar(tipo, ev) { for (const fn of [...(mapa.get(tipo) || [])]) fn(ev); },
    _quantos(tipo) { return mapa.get(tipo)?.size || 0; },
  };
}

function criarJanelaFalsa({ busca = '', readyState = 'complete', storage, pointerFine = true, reducao = false, agora } = {}) {
  const anexados = [];
  const erros = [];
  const pendentes = new Map();
  let proxRaf = 1;

  const criarElemento = tag => ({
    tagName: String(tag).toUpperCase(), style: {}, width: 0, height: 0, parentNode: null,
    setAttribute() {}, getContext: () => nada,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 600, height: 300 }),
  });
  const container = onde => ({
    tagName: onde.toUpperCase(),
    appendChild(el) { el.parentNode = this; anexados.push({ onde, el }); return el; },
    removeChild(el) { el.parentNode = null; const i = anexados.findIndex(a => a.el === el); if (i >= 0) anexados.splice(i, 1); return el; },
  });

  const docOuv = ouvintes();
  const document = {
    readyState, hidden: false,
    documentElement: container('html'), body: container('body'),
    createElement: criarElemento,
    addEventListener: docOuv.addEventListener, removeEventListener: docOuv.removeEventListener,
  };

  const winOuv = ouvintes();
  const armazenamento = storage || (() => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _mapa: m }; })();
  const g = {
    console, Math, JSON, Object, Array, Set, Map, Number, String, Boolean, Error, RegExp, Symbol, Promise,
    innerWidth: 1200, innerHeight: 800, devicePixelRatio: 1,
    document, location: { search: busca, hash: '' }, localStorage: armazenamento,
    matchMedia: q => ({ matches: q.includes('pointer') ? pointerFine : reducao }),
    requestAnimationFrame(cb) { const id = proxRaf++; pendentes.set(id, cb); return id; },
    cancelAnimationFrame(id) { pendentes.delete(id); },
    addEventListener: winOuv.addEventListener, removeEventListener: winOuv.removeEventListener,
    __animaSazonalErro: e => erros.push(e),
  };
  g.window = g; g.self = g; g.top = g; g.globalThis = g;
  if (agora !== undefined) {
    const Base = Date, t = +agora;
    g.Date = class extends Base { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } };
  } else g.Date = Date;
  const ctx = vm.createContext(g);
  const chavesAntes = new Set(Object.keys(g));
  let relogio = 0;

  return {
    ctx, g, document, anexados, erros, armazenamento,
    executar(codigo) { vm.runInContext(codigo, ctx); },
    // Roda os arquivos de src/ dentro de uma IIFE (como o bloco) mais um código extra.
    executarSrc(arquivos, extra = '') {
      const src = arquivos.map(a => fs.readFileSync(path.join(raiz, a), 'utf8')).join('\n;\n');
      vm.runInContext(`(() => {\n${src}\n;${extra}\n})();`, ctx);
    },
    rodarQuadros(n = 1, passoMs = 16) {
      for (let i = 0; i < n; i++) {
        relogio += passoMs;
        const cbs = [...pendentes.values()]; pendentes.clear();
        for (const cb of cbs) cb(relogio);
      }
    },
    rafPendentes: () => pendentes.size,
    dispararJanela: (tipo, ev) => winOuv._disparar(tipo, ev),
    opcoesJanela: tipo => winOuv._opcoes(tipo),
    dispararDocumento: (tipo, ev) => docOuv._disparar(tipo, ev),
    chavesNovas: () => Object.keys(g).filter(k => !chavesAntes.has(k)),
    canvases: () => anexados.filter(a => a.el.tagName === 'CANVAS'),
  };
}

module.exports = { criarJanelaFalsa };
