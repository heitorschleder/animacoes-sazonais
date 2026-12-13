// Gera dist/<id>.js, dist/todas.js e a galeria (index.html). Sem dependências: node build.js
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = __dirname;
const ORDEM = ['ano-novo', 'carnaval', '1-abril', 'pascoa', 'maes', 'junina', 'pais',
  'programador', 'criancas', 'halloween', 'black-friday', 'natal'];

const ler = rel => fs.readFileSync(path.join(RAIZ, rel), 'utf8').trim();
const NUCLEO = () => ler('src/datas.js') + '\n\n' + ler('src/nucleo.js');

function lerEventos() {
  const pasta = path.join(RAIZ, 'src/eventos');
  const eventos = [];
  for (const arq of fs.readdirSync(pasta).filter(a => a.endsWith('.js'))) {
    const codigo = fs.readFileSync(path.join(pasta, arq), 'utf8').trim();
    const ctx = vm.createContext({ registrar: ev => eventos.push(Object.assign(ev, { codigo, arquivo: arq })) });
    vm.runInContext(codigo, ctx, { filename: arq });
  }
  return eventos
    .filter(e => ORDEM.includes(e.id))
    .sort((a, b) => ORDEM.indexOf(a.id) - ORDEM.indexOf(b.id));
}

const IDENT = /^[A-Za-z_$][\w$]*$/;
function literal(v) {
  if (typeof v === 'string') return `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return `[${v.map(literal).join(', ')}]`;
  const chaves = Object.keys(v);
  if (!chaves.length) return '{}';
  return `{ ${chaves.map(k => `${IDENT.test(k) ? k : literal(k)}: ${literal(v[k])}`).join(', ')} }`;
}

const recuar = (texto, n) => texto.split('\n').map(l => (l ? ' '.repeat(n) + l : l)).join('\n');

function corpo(codigoEventos, chamada) {
  return `  try {
${recuar(NUCLEO(), 4)}

${recuar(codigoEventos, 4)}

    ${chamada}
  } catch (e) {
    try { if (window.__animaSazonalErro) window.__animaSazonalErro(e); } catch (_) {}
  }
})();
`;
}

function montarBloco(ev) {
  return `/* ${ev.nome} · ${ev.descricao}
   Aparece sozinho na janela QUANDO, todo ano.
   Testar agora: abra a página com ?anima=${ev.id}  ·  Dispensar: Esc duas vezes */
(() => {
  const QUANDO = ${literal(ev.quando)}; // edite aqui
  const OPCOES = ${literal(ev.opcoes || {})};
${corpo(ev.codigo, `rodarBloco([{ id: '${ev.id}', quando: QUANDO, opcoes: OPCOES }]);`)}`;
}

function montarTodas(eventos) {
  const q = eventos.map(e => `    ${literal(e.id)}: ${literal(e.quando)},`).join('\n');
  const o = eventos.filter(e => Object.keys(e.opcoes || {}).length)
    .map(e => `    ${literal(e.id)}: ${literal(e.opcoes)},`).join('\n');
  return `/* Animações sazonais · todas as datas num bloco só
   Cada animação aparece sozinha na sua janela em QUANDO, todo ano.
   Testar agora: abra a página com ?anima=<id>  ·  Dispensar: Esc duas vezes */
(() => {
  const QUANDO = { // edite aqui
${q}
  };
  const OPCOES = {
${o}
  };
${corpo(eventos.map(e => e.codigo).join('\n\n'),
    'rodarBloco(Object.keys(QUANDO).map(id => ({ id, quando: QUANDO[id], opcoes: OPCOES[id] || {} })));')}`;
}

// Todos os eventos dividem o mesmo escopo no todas.js: nomes do topo não podem se repetir.
function conferirNomes(eventos) {
  const vistos = new Map();
  const fontes = [['núcleo', NUCLEO()], ...eventos.map(e => [e.arquivo, e.codigo])];
  for (const [onde, codigo] of fontes) {
    for (const m of codigo.matchAll(/^(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)) {
      if (vistos.has(m[1])) throw new Error(`Nome "${m[1]}" repetido em ${onde} e ${vistos.get(m[1])}`);
      vistos.set(m[1], onde);
    }
  }
}

const kb = texto => +(Buffer.byteLength(texto) / 1024).toFixed(1);
const json = v => JSON.stringify(v).replace(/</g, '\\u003c');

function montarGaleria(eventos, blocos, todas) {
  const dados = eventos.map(e => ({
    id: e.id, nome: e.nome, descricao: e.descricao, cor: e.cor, quando: e.quando, opcoes: e.opcoes || {},
    kb: kb(blocos[e.id]), js: blocos[e.id],
  }));
  const runtime = `const { janelas, janelaAtiva, animar, EVENTOS } = (() => {
${NUCLEO()}

${eventos.map(e => e.codigo).join('\n\n')}

return { janelas, janelaAtiva, animar, EVENTOS };
})();`.replace(/<\/script/gi, '<\\/script');
  return ler('galeria/modelo.html')
    .replace('/*DADOS*/', () => `const DADOS = ${json(dados)};\nconst TODAS = ${json({ kb: kb(todas), js: todas })};`)
    .replace('/*RUNTIME*/', () => runtime) + '\n';
}

function construir({ silencioso = false } = {}) {
  const eventos = lerEventos();
  conferirNomes(eventos);
  const pasta = path.join(RAIZ, 'dist');
  fs.mkdirSync(pasta, { recursive: true });
  const saidas = eventos.map(e => [e.id + '.js', montarBloco(e)]);
  saidas.push(['todas.js', montarTodas(eventos)]);
  for (const [nome, texto] of saidas) {
    fs.writeFileSync(path.join(pasta, nome), texto);
    if (!silencioso) console.log(`dist/${nome.padEnd(18)} ${(Buffer.byteLength(texto) / 1024).toFixed(1)} KB`);
  }
  const blocos = Object.fromEntries(eventos.map(e => [e.id, montarBloco(e)]));
  fs.writeFileSync(path.join(RAIZ, 'index.html'), montarGaleria(eventos, blocos, montarTodas(eventos)));
  if (!silencioso) console.log('index.html (galeria)');
  return { eventos, saidas };
}

module.exports = { ORDEM, lerEventos, literal, montarBloco, montarTodas, montarGaleria, construir };
if (require.main === module) construir();
