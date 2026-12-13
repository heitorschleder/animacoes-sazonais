/* ---------- núcleo: escolha do evento, dispensa e ambiente ---------- */

const EVENTOS = {};
function registrar(evento) { EVENTOS[evento.id] = evento; }

function ambientePermite(win) {
  try {
    if (win.top !== win) return false;
    if (typeof win.matchMedia !== 'function') return false;
    if (!win.matchMedia('(pointer: fine)').matches) return false;
    if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  } catch (_) { return false; }
}

function chaveDispensa(id) { return 'animaSazonal:' + id; }
function valorDispensa(janela) {
  return janela[1].getTime() >= 8.64e15 ? 'sempre' : janela[1].toDateString();
}

function estaDispensado(id, janela, armazenamento, sessao) {
  const v = valorDispensa(janela);
  if (sessao.has(id + '|' + v)) return true;
  try { return armazenamento.getItem(chaveDispensa(id)) === v; } catch (_) { return false; }
}

function dispensar(id, janela, armazenamento, sessao) {
  const v = valorDispensa(janela);
  sessao.add(id + '|' + v);
  try { armazenamento.setItem(chaveDispensa(id), v); } catch (_) {}
}

function escolherItem(itens, data, busca, dispensado) {
  const m = /[?&]anima=([^&#]*)/.exec(busca || '');
  if (m) {
    const id = decodeURIComponent(m[1]);
    if (id === 'nenhuma') return null;
    const forcado = itens.find(i => i.id === id);
    if (forcado) return { item: forcado, janela: janelaAtiva('sempre', data) };
  }
  for (const item of itens) {
    const janela = janelaAtiva(item.quando, data);
    if (janela && !dispensado(item.id, janela)) return { item, janela };
  }
  return null;
}

function criarDetectorEsc() {
  let ultimo = -Infinity;
  return function (ev) {
    if (ev.key !== 'Escape') return false;
    const alvo = ev.target || {};
    if (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName || '')) return false;
    const duplo = ev.timeStamp - ultimo < 600;
    ultimo = duplo ? -Infinity : ev.timeStamp;
    return duplo;
  };
}
