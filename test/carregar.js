const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');

// Roda os arquivos de src/ num único contexto vm (como o build faz) e devolve o contexto.
function carregar(...arquivos) {
  const ctx = vm.createContext({ console });
  const codigo = arquivos.map(a => fs.readFileSync(path.join(raiz, a), 'utf8')).join('\n;\n');
  // const/let do topo não viram propriedades do contexto: exporta o que estiver declarado.
  const nomes = [...codigo.matchAll(/^(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  vm.runInContext(codigo + '\n;' + nomes.map(n => `globalThis.${n} = ${n};`).join(''), ctx);
  return ctx;
}

module.exports = { carregar, raiz };
