# Animações sazonais — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Um repositório que gera, a partir de um núcleo compartilhado, um bloco de JS autossuficiente por data comemorativa (mais um `todas.js`) e uma galeria com calendário para copiar cada bloco.

**Architecture:** `src/` tem scripts simples, sem `import`/`export`, que declaram funções no topo. O `build.js` concatena `datas.js + nucleo.js + eventos/<id>.js` dentro de uma IIFE com `QUANDO`/`OPCOES` editáveis no topo e grava em `dist/`. Os testes carregam os mesmos arquivos num contexto `vm`. A galeria é gerada a partir de um modelo HTML, com os blocos e o runtime embutidos.

**Tech Stack:** JavaScript puro, Canvas 2D, Node ≥ 18 (`node:test`, `node:vm`, `node:fs`), sem dependências.

**Spec:** `docs/superpowers/specs/2026-12-13-animacoes-sazonais-design.md`

**Ponto de partida do Natal:** `/Users/heitorschleder/projeto-natal/index.html` (`drawDeer`, `drawSleigh`, `drawReins`, `begin`, `local`, `ell`, `update`, rastro em `particles`).

## Global Constraints

- Sem dependências npm; sem bibliotecas, imagens, fontes ou chamadas de rede nos blocos.
- Bloco = IIFE com `try/catch`; única global permitida: `window.__animaSazonal` (marca de instância). `window.__animaSazonalErro` só é lida, nunca declarada.
- Canvas próprio: `position:fixed; inset:0; pointer-events:none; z-index:2147483646`, `aria-hidden="true"`, anexado a `document.documentElement`; nenhum CSS global.
- Só roda se `window.top === window`, `matchMedia('(pointer: fine)').matches` e não `matchMedia('(prefers-reduced-motion: reduce)').matches`.
- Dispensar: Esc duas vezes em < 600 ms; ignorado com foco em `input`, `textarea`, `select` ou `[contenteditable]`. Lembrado em `localStorage` até o fim da janela; se o storage falhar, só na sessão.
- `?anima=<id>` força o evento (fora da janela e mesmo dispensado); `?anima=nenhuma` desliga.
- `QUANDO`: `{de:'DD/MM', ate:'DD/MM'}` | `{regra, diasAntes, diasDepois}` | `'sempre'`. Regras: `pascoa`, `carnaval`, `maes`, `pais`, `black-friday`, `programador`.
- `dist/<id>.js` é JS puro (sem `<script>`). A galeria tem dois botões: "Copiar com `<script>`" e "Copiar só o JS".
- Código legível, sem minificar; ~8 KB por bloco é referência, não limite.
- Textos visíveis em português do Brasil.

## Review Focus

1. Bloco colado no `<head>`, antes de existir `document.body` / `documentElement` pronto → deve esperar `DOMContentLoaded` e rodar normalmente (teste na Task 3).
2. Página hospedeira com `transform`/`overflow` no `body` → o canvas fixo tem que ir para `document.documentElement`, não para `body` (teste na Task 3).
3. Bloco colado duas vezes, ou `todas.js` + um bloco único na mesma página → só uma animação roda (teste na Task 3).
4. `localStorage` que lança exceção (navegador anônimo, bloqueado) → anima normalmente e a dispensa vale só na sessão (teste na Task 2).
5. Limites de janela: o último dia é inteiro (25/12 23:59 ativo, 26/12 00:00 não) e janelas que atravessam o ano (Ano Novo) — sempre em hora local (testes na Task 1).

---

### Task 1: Repositório e cálculo de datas

**Files:**
- Create: `package.json` (só `"scripts": {"test": "node --test test/", "build": "node build.js"}`, sem dependências), `.gitignore` (`node_modules/`), `src/datas.js`, `test/carregar.js`, `test/datas.test.js`

**Interfaces:**
- Produces (em `src/datas.js`, funções no topo do arquivo):
  - `pascoa(ano: number) -> Date` (domingo de Páscoa, meia-noite local)
  - `nesimoDiaSemana(ano, mes0, diaSemana, n) -> Date` (`mes0` 0–11, `diaSemana` 0=domingo)
  - `somaDias(data: Date, n: number) -> Date` (meia-noite local)
  - `dataBase(regra: string, ano: number) -> Date` — `pascoa`; `carnaval` = Páscoa − 47 (terça); `maes` = 2º domingo de maio; `pais` = 2º domingo de agosto; `black-friday` = 4ª quinta de novembro + 1; `programador` = 1/1 + 255 dias
  - `janelas(quando, ano) -> Array<[Date inicio, Date fim]>` — janelas que **começam** em `ano`; `fim` é a meia-noite do último dia (o dia todo conta); `de > ate` atravessa para `ano+1`
  - `janelaAtiva(quando, data: Date) -> [Date, Date] | null` — olha as janelas de `ano-1` e `ano`; `'sempre'` devolve `[new Date(0), new Date(8.64e15)]`
- `test/carregar.js`: `carregar(...arquivos: string[]) -> vm.Context` — lê os arquivos (relativos à raiz), roda tudo num só contexto `vm` como um script e devolve o contexto (as funções do topo ficam acessíveis nele).

- [ ] **Step 1: `git init` e criar `package.json` e `.gitignore`**

- [ ] **Step 2: Escrever os testes que falham** em `test/datas.test.js` (datas comparadas por `toDateString()` local):
  - `pascoa`: 2000→23/04, 2024→31/03, 2025→20/04, 2026→05/04, 2027→28/03, 2038→25/04
  - `dataBase`: carnaval 2026→17/02; maes 2026→10/05; pais 2026→09/08; black-friday 2025→28/11, 2026→27/11; programador 2026→13/09, 2024→12/09
  - `janelaAtiva({de:'01/12',ate:'25/12'})`: 25/12/2026 23:59 → não nulo; 26/12/2026 00:00 → `null`; 01/12/2026 00:00 → não nulo
  - Ano Novo `{de:'31/12',ate:'02/01'}`: 31/12/2026 → ativo; 02/01/2027 12:00 → ativo e a janela começa em 31/12/2026; 03/01/2027 → `null`
  - `{regra:'pascoa',diasAntes:3,diasDepois:0}`: 02/04/2026 → ativo; 01/04/2026 → `null`; 06/04/2026 → `null`
  - `{regra:'carnaval',diasAntes:3,diasDepois:1}` em 2026: 14/02 e 18/02 ativos; 19/02 `null`
  - `'sempre'` → ativo em qualquer data

- [ ] **Step 3: Rodar** `node --test test/` — Esperado: FAIL (funções não definidas)

- [ ] **Step 4: Implementar `src/datas.js`** — Páscoa pelo algoritmo gregoriano anônimo (Meeus/Jones/Butcher); tudo com `new Date(ano, mes, dia)`, nunca com strings ISO.

- [ ] **Step 5: Rodar** `node --test test/` — Esperado: PASS

- [ ] **Step 6: Commit** `feat: cálculo de datas e janelas`

### Task 2: Lógica do núcleo (escolha, Esc, ambiente, dispensa)

**Files:**
- Create: `src/nucleo.js` (primeira parte), `test/nucleo-logica.test.js`

**Interfaces:**
- Consumes: `janelaAtiva` (Task 1)
- Produces (em `src/nucleo.js`):
  - `const EVENTOS = {}` e `registrar(evento) -> void` (guarda por `evento.id`)
  - `ambientePermite(win) -> boolean` — regras das Global Constraints; qualquer exceção → `false`
  - `chaveDispensa(id, janela) -> string` = `'animaSazonal:' + id`; valor guardado = `fim.toDateString()` da janela (ou `'sempre'`)
  - `estaDispensado(id, janela, armazenamento, sessao: Set) -> boolean`
  - `dispensar(id, janela, armazenamento, sessao: Set) -> void` — tenta `armazenamento.setItem`; em exceção, grava em `sessao`
  - `escolherItem(itens: Array<{id, quando, opcoes}>, data: Date, busca: string, dispensado: (id, janela) => boolean) -> {item, janela} | null` — `?anima=nenhuma` → `null`; `?anima=<id>` presente em `itens` → esse item com a janela `'sempre'`, ignorando a dispensa; senão, o primeiro item com `janelaAtiva` não nula e não dispensado
  - `criarDetectorEsc() -> (evento: {key, target, timeStamp}) => boolean` — `true` no segundo Esc em < 600 ms; ignora alvos `INPUT`, `TEXTAREA`, `SELECT` ou com `isContentEditable`

- [ ] **Step 1: Escrever os testes que falham** (carregar `src/datas.js` + `src/nucleo.js`):
  - `escolherItem` com natal+pascoa em 10/12/2026 e `''` → natal; com `'?anima=pascoa'` → pascoa; com `'?anima=nenhuma'` → `null`; com natal dispensado → `null`; com natal dispensado e `'?anima=natal'` → natal
  - `escolherItem` com duas janelas sobrepostas → o primeiro da lista
  - detector: Esc em t=0 → `false`; Esc em t=500 → `true`; Esc em 0 e 700 → `false`, `false`; Esc duplo com `target.tagName='INPUT'` → `false`; com `isContentEditable:true` → `false`; tecla `'a'` → `false`
  - `ambientePermite`: `top !== win` → `false`; pointer fine `false` → `false`; reduced motion `true` → `false`; `matchMedia` ausente → `false`; tudo ok → `true`
  - dispensa com storage normal: `dispensar` e depois `estaDispensado` → `true`; outra janela (outro ano) → `false`
  - **Review Focus 4:** storage cujo `getItem`/`setItem` lançam exceção → `dispensar` não lança e `estaDispensado` → `true` via `sessao`

- [ ] **Step 2: Rodar** `node --test test/` — Esperado: FAIL

- [ ] **Step 3: Implementar as funções acima em `src/nucleo.js`**

- [ ] **Step 4: Rodar** `node --test test/` — Esperado: PASS

- [ ] **Step 5: Commit** `feat: lógica do núcleo (escolha, Esc, dispensa)`

### Task 3: Motor de animação e `rodarBloco`

**Files:**
- Modify: `src/nucleo.js` (segunda parte)
- Create: `test/falsos.js`, `test/nucleo-motor.test.js`

**Interfaces:**
- Consumes: Tasks 1–2
- Produces:
  - Forma de um evento (usada pelas Tasks 4 e 6–9):
    ```
    {
      id, nome, descricao, cor,         // metadados para galeria e cabeçalho
      quando, opcoes,                   // padrões (o build copia para QUANDO/OPCOES)
      corrente?: number[],              // distâncias entre segmentos em px na escala 1; corrente[0] ignorado; vazio/ausente = sem corrente
      desenharSegmento?(ctx, i, mundo), // coordenadas locais, virado para +x, já escalado; i=0 é o líder
      iniciar?(mundo), quadro?(mundo), aoClicar?(x, y, mundo)
    }
    ```
  - `mundo = { ctx, largura, altura, escala, t, opcoes, mouse: {x, y, vx, vy, parado}, cadeia: Array<{x, y, a, f}>, objetos: Array<{passo(mundo) -> boolean, desenhar(ctx, mundo), frente?: boolean}> }` — `t` em segundos; `mouse.parado` = sem movimento há 5 s
  - Helpers globais do bloco: `elipse(ctx, x, y, rx, ry, rot, cor)`, `paraMundo(seg, lx, ly, escala) -> [x, y]` (o `local()` do Natal), `aleatorio(a, b)`
  - `animar(evento, opcoes, alvo?: HTMLElement) -> { parar() }` — sem `alvo`: canvas fixo em `document.documentElement`; com `alvo`: canvas `position:absolute; inset:0` dentro do alvo e mouse relativo ao `getBoundingClientRect()` dele. Escala = `clamp(min(largura/1300, altura/800), .55, 1.1)`
  - `rodarBloco(itens) -> void` — se `window.__animaSazonal` já existe, sai; senão marca. Se `document.readyState === 'loading'`, espera `DOMContentLoaded`. Checa `ambientePermite(window)`, chama `escolherItem` com `location.search` e a dispensa em `localStorage`, e então `animar`. Liga o detector de Esc (`keydown` no `window`) → `dispensar` + `parar`
- Comportamento da corrente, portado de `update()` do Natal: o líder persegue o alvo com lerp 0,07; os segmentos seguem a distância fixa `corrente[i]*escala`; a virada tem histerese no cosseno ±0,25; a inclinação é limitada a ±0,6 rad; o ângulo faz lerp 0,18; o piloto automático em 8 começa com `mouse.parado`; e o balanço é `sin(t*6+i)*2`. Ordem de desenho: objetos sem `frente`, segmentos do último ao primeiro, objetos com `frente`.
- Cada quadro roda em `try/catch`: com erro → `parar()` e `window.__animaSazonalErro?.(erro)`. Pausa com `document.hidden`. Listeners de `pointermove`/`pointerdown` com `{passive:true}`, sem `preventDefault`; `pointerdown` só é registrado se o evento tiver `aoClicar`. `parar()` remove o canvas, os listeners e o rAF.

- [ ] **Step 1: Escrever `test/falsos.js`** — `criarJanelaFalsa({busca, readyState, storage, pointerFine, reducao})` devolve um contexto `vm` com `window`/`document`/`location`/`localStorage`/`matchMedia`/`requestAnimationFrame` falsos. O contexto 2D é um `Proxy` que aceita qualquer chamada. O `rAF` só guarda o callback, e `rodarQuadros(n)` o executa. `document.documentElement.appendChild` e `document.body.appendChild` registram onde o canvas foi parar.

- [ ] **Step 2: Escrever os testes que falham** (com um evento de teste de 3 segmentos registrado no próprio teste):
  - `rodarBloco` com `?anima=teste`, `rodarQuadros(5)` → nenhum erro reportado em `__animaSazonalErro`; canvas anexado
  - **Review Focus 2:** o canvas foi anexado a `documentElement`, não a `body`
  - **Review Focus 1:** `readyState:'loading'` → nada anexado até disparar `DOMContentLoaded`; depois, anexado
  - **Review Focus 3:** `rodarBloco` chamado duas vezes → só um canvas
  - `pointerFine:false` → nenhum canvas
  - as chaves de `window` depois da execução, menos as de antes, são só `['__animaSazonal']`
  - Esc duplo despachado no `window` → canvas removido e `localStorage` com a chave `animaSazonal:teste`
  - um `desenharSegmento` que lança erro → `__animaSazonalErro` chamado uma vez e o loop parado (sem novos rAF)

- [ ] **Step 3: Rodar** `node --test test/` — Esperado: FAIL

- [ ] **Step 4: Implementar `animar`, `rodarBloco` e os helpers em `src/nucleo.js`**

- [ ] **Step 5: Rodar** `node --test test/` — Esperado: PASS

- [ ] **Step 6: Commit** `feat: motor de animação e rodarBloco`

### Task 4: Evento Natal e build dos blocos

**Files:**
- Create: `src/eventos/natal.js`, `build.js`, `test/build.test.js`
- Gera: `dist/natal.js`, `dist/todas.js`

**Interfaces:**
- Consumes: Tasks 1–3
- Produces:
  - `src/eventos/natal.js` chama `registrar({...})` com `id:'natal'`, `nome:'Natal'`, `cor:'#d62839'`, `descricao:'Trenó com renas e rastro de estrelas'`, `quando:{de:'01/12',ate:'25/12'}`, `opcoes:{presentes:false}`, `corrente:[0,58,58,82]` (3 renas + trenó), `desenharSegmento` (renas com Rudolph em i=0; trenó no último), `quadro` (rastro de estrelas e rédeas como objetos) e `aoClicar` (presente com física e confete, só se `mundo.opcoes.presentes`)
  - `build.js` exporta, via `module.exports` quando é `require`, e roda quando é `main`:
    - `lerEventos() -> Array<evento>` — carrega cada `src/eventos/*.js` num `vm` com um `registrar` que coleta os objetos; a ordem é a do calendário, por `ORDEM = ['ano-novo','carnaval','1-abril','pascoa','maes','junina','pais','programador','criancas','halloween','black-friday','natal']`, ignorando ids ainda ausentes
    - `montarBloco(evento) -> string` e `montarTodas(eventos) -> string`, no formato abaixo
    - `literal(valor) -> string` — objeto JS legível com aspas simples, ex.: `{ de: '01/12', ate: '25/12' }`
- Formato de `dist/<id>.js` (texto fixo do cabeçalho):
  ```
  /* <nome> · <descricao>
     Aparece sozinho na janela QUANDO, todo ano.
     Testar agora: abra a página com ?anima=<id>  ·  Dispensar: Esc duas vezes */
  (() => {
    const QUANDO = <literal(evento.quando)>;   // edite aqui
    const OPCOES = <literal(evento.opcoes)>;
    try {
      <src/datas.js><src/nucleo.js><src/eventos/<id>.js>
      rodarBloco([{ id: '<id>', quando: QUANDO, opcoes: OPCOES }]);
    } catch (e) { try { window.__animaSazonalErro && window.__animaSazonalErro(e); } catch (_) {} }
  })();
  ```
  `todas.js`: `QUANDO` e `OPCOES` são objetos com uma chave por id, na ordem do calendário; `rodarBloco(Object.keys(QUANDO).map(id => ({ id, quando: QUANDO[id], opcoes: OPCOES[id] || {} })))`.

- [ ] **Step 1: Escrever os testes que falham** em `test/build.test.js`: depois de `require('../build.js')` e de gerar:
  - cada `dist/*.js` compila com `new vm.Script(texto)`
  - `dist/natal.js` começa com `/* Natal · ` e contém `const QUANDO = { de: '01/12', ate: '25/12' };`
  - rodar `dist/natal.js` em `criarJanelaFalsa({busca:'?anima=natal'})` + `rodarQuadros(30)` → sem erro em `__animaSazonalErro` e com o canvas anexado
  - o mesmo com `opcoes.presentes` ligado e um `pointerdown` despachado → sem erro
  - `dist/todas.js` em 10/12 sem busca (data falsa injetada via `Date` do contexto) → escolhe natal

- [ ] **Step 2: Rodar** `node --test test/` — Esperado: FAIL

- [ ] **Step 3: Portar o Natal para `src/eventos/natal.js`** — os desenhos de `drawDeer`/`drawSleigh`/`drawReins` viram `desenharSegmento`, e o rastro e os presentes de `particles()` viram objetos de `mundo.objetos`. Sem céu, cenário ou árvore.

- [ ] **Step 4: Implementar `build.js`**

- [ ] **Step 5: Rodar** `node build.js && node --test test/` — Esperado: PASS; o build imprime o tamanho de cada arquivo em KB

- [ ] **Step 6: Verificação visual** — criar `/private/tmp/.../teste-natal.html` (fora do repositório) que carrega `dist/natal.js` com `?anima=natal`, tirar um screenshot com o Chrome headless (`--window-size=1000,600 --virtual-time-budget=3000`) e conferir que o trenó com as 3 renas aparece sobre o fundo branco.

- [ ] **Step 7: Commit** `feat: evento Natal e build dos blocos`

### Task 5: Galeria com calendário

**Files:**
- Create: `galeria/modelo.html` (a partir do rascunho aprovado: https://claude.ai/artifact/3u654gEc98AJSpdqsPdvit, layout e estilo idênticos)
- Modify: `build.js` (gera `index.html`), `test/build.test.js`

**Interfaces:**
- Consumes: `lerEventos`, `montarBloco`, `montarTodas` (Task 4); `janelas`, `janelaAtiva` (Task 1); `animar` (Task 3)
- Produces: `montarGaleria(eventos) -> string`. O modelo tem dois marcadores: `/*DADOS*/` vira `const DADOS = [{id, nome, descricao, cor, quando, kb, js}]` mais `const TODAS = {kb, js}`, e `/*RUNTIME*/` vira `datas.js + nucleo.js + todos os eventos`, com `</` escapado como `<\/` em todo o JSON e o código embutidos.
- Diferenças em relação ao rascunho:
  - o calendário usa `janelas(evento.quando, ano)`;
  - a prévia chama `animar(EVENTOS[id], evento.opcoes, caixaDaPrevia)`, com `parar()` na anterior ao trocar de data;
  - dois botões de cópia, "Copiar com `<script>`" (envolve em `<script>\n…\n</script>`) e "Copiar só o JS", também para o `todas.js`;
  - uma linha perto dos botões: "Se o sistema bloqueia scripts no HTML (CSP), cole a versão só JS num arquivo .js que ele já carrega.";
  - `#<id>` na URL seleciona a data (leitura no load e em `hashchange`);
  - o tamanho mostrado é real, em KB com uma casa;
  - a prévia respeita `prefers-reduced-motion` mostrando um quadro parado.

- [ ] **Step 1: Escrever os testes que falham:** `index.html` existe; cada `<script>` inline dele compila com `vm.Script`; contém `"natal"`; não contém `</script>` dentro do JSON embutido (o número de `</script>` é igual ao número de `<script>` abertos)

- [ ] **Step 2: Rodar** `node --test test/` — Esperado: FAIL

- [ ] **Step 3: Escrever `galeria/modelo.html` e `montarGaleria`**

- [ ] **Step 4: Rodar** `node build.js && node --test test/` — Esperado: PASS

- [ ] **Step 5: Verificação visual** — screenshot headless de `index.html#natal` (1400×1000): o calendário com dezembro pintado, o painel do Natal com a prévia mostrando o trenó (no piloto automático) e os dois botões. Também em 390×844: o painel abaixo do calendário, sem rolagem horizontal.

- [ ] **Step 6: Commit** `feat: galeria com calendário`

### Tasks 6–9: Demais eventos

Cada evento é um arquivo `src/eventos/<id>.js` que chama `registrar`, no estilo do trenó (Canvas 2D, formas simples e reconhecíveis, sem imagens). Para cada task:

- [ ] **Step 1:** Acrescentar o id ao teste parametrizado em `test/build.test.js` (o mesmo do Natal: compila, roda 30 quadros com `?anima=<id>` sem erro, e com `aoClicar`, se houver, despachando um `pointerdown`), mais a janela padrão no teste de datas: o 1º e o último dia ativos em 2026, e o dia seguinte `null`
- [ ] **Step 2:** Rodar — FAIL
- [ ] **Step 3:** Implementar os eventos da task
- [ ] **Step 4:** `node build.js && node --test test/` — PASS
- [ ] **Step 5:** Screenshot headless de `index.html#<id>` de cada evento e conferir que o personagem é reconhecível
- [ ] **Step 6:** Commit `feat: eventos <ids>`

| Task | id | nome | cor | quando | personagem |
|---|---|---|---|---|---|
| 6 | ano-novo | Ano Novo | `#c9a227` | `{de:'31/12', ate:'02/01'}` | sem corrente; `quadro` solta foguetes do cursor que estouram em fogos |
| 6 | carnaval | Carnaval | `#e0399b` | `{regra:'carnaval', diasAntes:3, diasDepois:1}` | máscara de Carnaval à frente; serpentinas onduladas e confete no rastro |
| 6 | 1-abril | 1º de abril | `#7a52d1` | `{de:'01/04', ate:'01/04'}` | `quadro` desenha um cursor falso (seta) que foge do mouse e volta, rindo ("hehe") quando o mouse chega perto; o cursor real não é alterado |
| 7 | pascoa | Páscoa | `#d98a2b` | `{regra:'pascoa', diasAntes:3, diasDepois:0}` | coelho que segue o mouse aos pulos (balanço vertical em arco); ovinhos coloridos que ficam no chão e somem |
| 7 | maes | Dia das Mães | `#e5566f` | `{regra:'maes', diasAntes:6, diasDepois:0}` | flor à frente; pétalas e corações flutuando no rastro |
| 7 | junina | Festa Junina | `#e8772e` | `{de:'01/06', ate:'30/06'}` | balão junino que segue o mouse com balanço lento; faíscas caindo |
| 8 | pais | Dia dos Pais | `#2f7fc1` | `{regra:'pais', diasAntes:6, diasDepois:0}` | gravata voando com um bigode na frente; rastro de pequenas estrelas azuis |
| 8 | programador | Dia do Programador | `#1f9d6b` | `{regra:'programador', diasAntes:0, diasDepois:0}` | sem corrente; ~8 bugs (besouros) andam pela tela e fogem do cursor; ao clicar perto de um, ele vira um "✓ fix" verde e some |
| 8 | criancas | Dia das Crianças | `#f2b705` | `{de:'06/10', ate:'12/10'}` | pipa losangular à frente com rabiola longa (corrente de laços) |
| 9 | halloween | Halloween | `#ef6a1a` | `{de:'27/10', ate:'31/10'}` | fantasminha à frente e um bando de morcegos batendo asas na corrente |
| 9 | black-friday | Black Friday | `#2b2b2b` | `{regra:'black-friday', diasAntes:4, diasDepois:0}` | carrinho de compras à frente; etiquetas de "%" caindo no rastro |

### Task 10: README e verificação final

**Files:**
- Create: `README.md`

- [ ] **Step 1: Escrever o `README.md`** em português, com:
  - como usar: abrir `index.html`, escolher a data e copiar;
  - os dois jeitos de colar e o aviso de CSP;
  - como editar o `QUANDO` (os três formatos, com exemplos), `?anima=<id>` e `?anima=nenhuma`;
  - Esc duas vezes;
  - para quem mantém: `npm test` e `npm run build`, onde cada coisa fica em `src/` e como adicionar um evento novo (criar o arquivo, adicionar o id em `ORDEM` e no teste).

- [ ] **Step 2: Rodar** `node build.js && node --test test/` — PASS; anotar o tamanho de cada `dist/*.js`

- [ ] **Step 3: Conferir** `grep -L "rodarBloco" dist/*.js` (esperado: vazio) e `grep -l -E "fetch\(|XMLHttpRequest|WebSocket|sendBeacon" dist/*.js` (esperado: vazio)

- [ ] **Step 4: Commit** `docs: README`
