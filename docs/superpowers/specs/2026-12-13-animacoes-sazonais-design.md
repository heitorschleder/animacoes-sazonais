# Animações sazonais que seguem o mouse — design

Data: 2026-12-13

## Intenção

Um catálogo de animações que seguem o mouse, uma por data comemorativa do calendário brasileiro. O objetivo é surpreender os usuários internos dos sistemas da empresa. Cada animação é um bloco de JavaScript autossuficiente: a pessoa abre a galeria, copia o bloco da data e cola em qualquer sistema da empresa. A partir daí ele aparece sozinho na data certa, todo ano, e some depois.

Ponto de partida: o trenó de Natal já existente em `/Users/heitorschleder/projeto-natal/index.html` (funções `drawDeer`, `drawSleigh`, `drawReins`, `begin`, `local`, `ell`, a lógica de corrente em `update()` e o rastro de estrelas em `particles()`).

## Objetivos

- Um bloco por data, copiável e colável em qualquer página, sem dependências.
- O bloco decide sozinho quando aparecer, por regra de data (também em datas móveis). Colou uma vez, funciona nos anos seguintes.
- Janela de ativação visível e editável no topo do bloco, em linguagem simples.
- Uma home com calendário do ano que facilita achar a data, ver a prévia e copiar o código.
- Um `todas.js`: um bloco só com todas as datas, que troca sozinho ao longo do ano.

## Não objetivos

- Pacote npm, versões publicadas ou integração com framework. É copia e cola.
- Configuração central ou painel de controle. Cada sistema tem a sua cópia.
- Animações no celular ou em dispositivos de toque.

## Anti-objetivos (fracasso mesmo funcionando)

- Atrapalhar o trabalho: bloquear cliques, roubar foco, travar a página, deixar a tela lenta.
- Quebrar o sistema onde foi colado: erro que vaza, variável global que colide, CSS que vaza.
- Fazer qualquer chamada de rede ou coletar dados.
- Ser impossível de dispensar.

## Restrições

- JavaScript puro e Canvas 2D. Sem bibliotecas, sem imagens externas, sem fontes externas, sem rede.
- Tudo dentro de uma IIFE com `try/catch`. Nenhuma variável global, a não ser uma única marca para evitar instância duplicada (ex.: `window.__animaSazonal`).
- Canvas próprio, `position: fixed`, `pointer-events: none`, `aria-hidden="true"`, z-index alto. Nenhum CSS global injetado.
- Só roda na janela principal (`window.top === window`), só em dispositivo com mouse (`matchMedia('(pointer: fine)')`) e nunca com `prefers-reduced-motion: reduce`.
- Esc pressionado duas vezes em menos de 0,6 s dispensa a animação até o fim da janela daquele ano (lembrado em `localStorage`, com `try/catch`; se o storage falhar, dispensa só na sessão). Esc é ignorado quando o foco está em `input`, `textarea`, `select` ou elemento `contenteditable`. Um Esc sozinho não basta porque os sistemas usam Esc para fechar modais. Não há dica na tela: a surpresa é o ponto. *(Decisão do Claude.)*
- Parar o loop (`requestAnimationFrame`) quando a aba não está visível e quando a animação é dispensada.
- Tamanho: referência de ~8 KB por bloco, não um limite. Código legível, sem minificar; a galeria mostra o tamanho real de cada bloco. *(Decisão do Claude.)*
- O build é um script Node sem dependências (`node build.js`); a galeria gerada abre direto do disco (`file://`), sem servidor.

## Abordagens consideradas

- **A) Cada animação escrita do zero, num arquivo só.** Mais simples de entender, mas a parte comum fica copiada 12 vezes e diverge com o tempo.
- **B) Núcleo compartilhado + script de build que gera blocos autossuficientes.** Mantém a parte comum num lugar e entrega blocos únicos para copiar.
- **C) Só um bloco com todas as datas.** Cola uma vez, mas carrega ~70 KB para mostrar uma animação.

**Escolhida: B**, com a home exibindo cada data como se fosse A (um bloco completo por data). O `todas.js` (C) sai como mais um arquivo gerado pelo build.

## Estrutura do repositório

```
src/nucleo.js            parte comum
src/datas.js             cálculo de datas (Páscoa, n-ésimo dia da semana, janelas)
src/eventos/<id>.js      um arquivo por data: QUANDO padrão + personagem + rastro
build.js                 gera dist/ e a galeria
dist/<id>.js             bloco pronto para colar, um por data
dist/todas.js            todas as datas num bloco só
index.html               galeria (gerada), com os blocos embutidos
test/                    testes com node:test
```

## O bloco

Cada `dist/<id>.js` é **JavaScript puro**, sem a tag `<script>`, para poder entrar num arquivo JS do projeto, num gerenciador de tags ou num campo de "script customizado". A galeria oferece dois botões por data: **Copiar com `<script>`** (para colar num HTML ou template) e **Copiar só o JS**. *(Escolhido pelo usuário: os dois.)*

Atenção: em sistemas com CSP que bloqueia scripts inline, a versão com `<script>` não roda; ali o bloco tem que entrar num arquivo JS que o sistema já carrega. A galeria diz isso numa linha perto dos botões.

Forma do bloco (mostrada aqui já com a tag):

```js
<script>
/* Natal · trenó com renas e rastro de estrelas
   Para testar agora: abra a página com ?anima=natal */
(() => {
  const QUANDO = { de: '01/12', ate: '25/12' };   // edite aqui
  const OPCOES = { presentes: false };            // extras do evento
  try { /* núcleo + datas + personagem */ } catch (_) {}
})();
</script>
```

Formas aceitas de `QUANDO`:

- `{ de: 'DD/MM', ate: 'DD/MM' }` — data fixa; se `ate` vier antes de `de`, a janela atravessa o ano (Ano Novo).
- `{ regra: 'pascoa' | 'carnaval' | 'maes' | 'pais' | 'black-friday' | 'programador', diasAntes, diasDepois }` — data móvel calculada no próprio bloco.
- `'sempre'` — sempre ativa (testes, eventos internos).

`?anima=<id>` na URL força a animação daquele id, mesmo fora da janela e mesmo se dispensada. `?anima=nenhuma` desliga.

No `todas.js`, `QUANDO` vira uma lista com uma entrada por data, editável do mesmo jeito. Se duas janelas se sobrepuserem, vence a que vem primeiro na lista.

## Núcleo

Tudo que não é desenho: criar e redimensionar o canvas (com DPR), seguir o mouse com atraso, corrente de segmentos (cada um segue o anterior a uma distância fixa), inclinação e virada pela direção, piloto automático quando o mouse fica parado, partículas de rastro, ciclo de vida (`iniciar`, `parar`), Esc, visibilidade da aba e as checagens de ambiente das Restrições.

Cada evento entrega ao núcleo: o `QUANDO` padrão, a quantidade e o espaçamento dos segmentos, uma função que desenha cada segmento em coordenadas locais (virado para +x) e uma função de partícula de rastro. Opcionalmente, uma reação ao clique, que fica desligada por padrão e é ligada por `OPCOES`.

O núcleo aceita um elemento-alvo opcional no lugar da página inteira. A galeria usa isso para rodar a prévia dentro de uma caixa.

## Datas e janelas padrão

| id | Data | Janela padrão | Personagem |
|---|---|---|---|
| ano-novo | 1/1 | 31/12 a 02/01 | fogos de artifício estourando atrás do cursor |
| carnaval | terça de Carnaval (Páscoa − 47) | sábado a quarta de cinzas | serpentina e confete, máscara |
| 1-abril | 1/4 | 1/4 | um "rabinho" de cursor falso que foge do mouse (sem mexer no cursor real) |
| pascoa | Páscoa | quinta a domingo | coelho pulando, ovinhos pelo caminho |
| maes | 2º domingo de maio | segunda a domingo daquela semana | pétalas e corações |
| junina | junho | 01/06 a 30/06 | balão junino seguindo o mouse |
| pais | 2º domingo de agosto | segunda a domingo daquela semana | gravata voando com um bigode (escolha do builder, pode mudar) |
| programador | 256º dia do ano | o dia | bugs fugindo do cursor |
| criancas | 12/10 | 06/10 a 12/10 | pipa com rabiola |
| halloween | 31/10 | 27/10 a 31/10 | morcegos em bando e um fantasminha |
| black-friday | sexta após a 4ª quinta de novembro | segunda a sexta daquela semana | carrinho de compras soltando etiquetas de "%" |
| natal | 25/12 | 01/12 a 25/12 | trenó com 3 renas (Rudolph à frente) e rastro de estrelas; presentes ao clicar como opção |

As janelas foram estendidas para a semana útil porque o público está no trabalho: uma animação só no domingo ninguém veria.

## Galeria (home)

Conforme o rascunho aprovado (https://claude.ai/artifact/3u654gEc98AJSpdqsPdvit):

- Faixa no topo: data ativa hoje (ou a próxima) e botão para copiar `todas.js`.
- Calendário do ano com os 12 meses, dias de cada data pintados na cor dela, dia de hoje contornado, setas de ano. Datas móveis calculadas com o mesmo `src/datas.js` dos blocos.
- Painel ao clicar numa data: nome, personagem, janela padrão daquele ano, tamanho do bloco, parâmetro de teste, prévia ao vivo numa caixa (o núcleo com o alvo na caixa) e o bloco com botão Copiar.
- Gerada pelo build com o código dos blocos embutido. Abre direto do disco.

## Testes

- `node --test`: Páscoa conhecida de vários anos, n-ésimo domingo, Black Friday, 256º dia em ano bissexto, janelas que atravessam o ano, `diasAntes`/`diasDepois`.
- Cada `dist/<id>.js` (JS puro) passa em `node --check` e não declara nada global (rodar num contexto `vm` com um `window` falso e conferir as chaves).
- Verificação visual de cada personagem na galeria.

## O que fica com o builder

- O desenho exato de cada personagem, desde que reconhecível e no estilo do trenó (formas simples, Canvas 2D).
- Minificar ou não o `dist/` (o padrão é não minificar e manter os comentários do topo).
- Os detalhes internos da API do núcleo entre `src/` e o build.
- O versionamento (git) e onde o repositório vai ficar hospedado.
