# Animações sazonais

Animações que seguem o mouse, uma por data comemorativa do calendário brasileiro. Cada uma é um bloco de JavaScript autossuficiente: você copia e cola em qualquer sistema, e ele aparece sozinho na data certa, todo ano.

## Como usar

1. Abra `index.html` no navegador (funciona direto do disco, sem servidor).
2. Escolha a data no calendário. O painel mostra a prévia e o código.
3. Copie o bloco e cole no sistema.

Há dois jeitos de colar:

- **Copiar com `<script>`**: para colar num HTML ou template (`index.html`, layout da aplicação).
- **Copiar só o JS**: para colar num arquivo `.js` do projeto, num gerenciador de tags ou num campo de "script customizado".

Se o sistema tem uma política de segurança (CSP) que bloqueia scripts escritos direto no HTML, a versão com `<script>` não roda. Nesse caso, cole a versão só JS num arquivo `.js` que o sistema já carrega.

O `todas.js` traz todas as datas num bloco só e troca de animação sozinho ao longo do ano.

## Mudando as datas

No topo de cada bloco fica o `QUANDO`:

```js
const QUANDO = { de: '01/12', ate: '25/12' };                    // data fixa
const QUANDO = { de: '31/12', ate: '02/01' };                    // atravessa o ano
const QUANDO = { regra: 'pascoa', diasAntes: 3, diasDepois: 0 }; // data móvel
const QUANDO = 'sempre';                                         // sempre ativa
```

Regras de datas móveis: `pascoa`, `carnaval` (a terça), `maes` (2º domingo de maio), `pais` (2º domingo de agosto), `black-friday` e `programador` (256º dia do ano). Os dias contam inteiros, em hora local.

No `todas.js`, o `QUANDO` tem uma chave por data. Se duas janelas se sobrepõem, vale a que vem primeiro.

Algumas datas têm extras em `OPCOES`, todos desligados por padrão:

- `natal`: `presentes: true` faz o Papai Noel soltar presentes quando a pessoa clica.
- `programador`: `pegarBugs: true` faz um bug clicado virar "✓ fix".

## Testando e dispensando

- `?anima=natal` na URL mostra a animação agora, fora da data e mesmo se tiver sido dispensada.
- `?anima=nenhuma` desliga tudo.
- **Esc duas vezes rápido** dispensa a animação até o ano seguinte. Fica lembrado no navegador, e Esc dentro de campos de texto não conta.

A animação não aparece em celular ou tablet (sem mouse), para quem tem "reduzir movimento" ligado no sistema nem dentro de iframes. Ela nunca bloqueia cliques, não faz chamadas de rede e só cria uma variável global (`window.__animaSazonal`), para não rodar duas vezes.

## Para quem mantém

```bash
npm test         # testes (node:test, sem dependências)
npm run build    # gera dist/*.js e index.html
```

- `src/datas.js`: cálculo das datas e janelas.
- `src/nucleo.js`: escolha do evento, dispensa, canvas, seguir o mouse e partículas.
- `src/eventos/<id>.js`: um arquivo por data, que chama `registrar({...})` com o desenho.
- `galeria/modelo.html`: modelo da galeria; o build preenche os dados.
- `dist/` e `index.html` são gerados. Rode o build e faça commit deles junto.

### Adicionando um evento

1. Crie `src/eventos/<id>.js` chamando `registrar({ id, nome, cor, descricao, quando, opcoes, ... })`. Use os outros eventos como modelo: `corrente` + `desenharSegmento` para algo que segue o mouse, ou `iniciar` + `quadro` com `mundo.objetos` para partículas.
2. Todos os eventos dividem o mesmo escopo no `todas.js`, então os nomes do topo precisam ser únicos (prefixe com o id). O build avisa se repetir.
3. Adicione o id em `ORDEM` no `build.js`, em `ESPERADOS` no `test/build.test.js` e a janela padrão em `test/janelas-padrao.js`.
4. Rode `npm run build && npm test`.
