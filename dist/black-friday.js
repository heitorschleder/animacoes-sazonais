/* Black Friday · Carrinho de compras soltando etiquetas de desconto
   Aparece sozinho na janela QUANDO, todo ano.
   Testar agora: abra a página com ?anima=black-friday  ·  Dispensar: Esc duas vezes */
(() => {
  const QUANDO = { regra: 'black-friday', diasAntes: 4, diasDepois: 0 }; // edite aqui
  const OPCOES = {};
  try {
    /* ---------- datas: quando cada animação aparece ---------- */

    function somaDias(data, n) {
      return new Date(data.getFullYear(), data.getMonth(), data.getDate() + n);
    }

    // Domingo de Páscoa (algoritmo gregoriano anônimo, Meeus/Jones/Butcher).
    function pascoa(ano) {
      const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
      const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
      const g = Math.floor((b - f + 1) / 3);
      const h = (19 * a + b - d - g + 15) % 30;
      const i = Math.floor(c / 4), k = c % 4;
      const l = (32 + 2 * e + 2 * i - h - k) % 7;
      const m = Math.floor((a + 11 * h + 22 * l) / 451);
      const x = h + l - 7 * m + 114;
      return new Date(ano, Math.floor(x / 31) - 1, (x % 31) + 1);
    }

    // n-ésimo dia da semana do mês (mes0: 0-11, diaSemana: 0 = domingo).
    function nesimoDiaSemana(ano, mes0, diaSemana, n) {
      const primeiro = new Date(ano, mes0, 1).getDay();
      return new Date(ano, mes0, 1 + ((diaSemana - primeiro + 7) % 7) + 7 * (n - 1));
    }

    function dataBase(regra, ano) {
      switch (regra) {
        case 'pascoa': return pascoa(ano);
        case 'carnaval': return somaDias(pascoa(ano), -47);
        case 'maes': return nesimoDiaSemana(ano, 4, 0, 2);
        case 'pais': return nesimoDiaSemana(ano, 7, 0, 2);
        case 'black-friday': return somaDias(nesimoDiaSemana(ano, 10, 4, 4), 1);
        case 'programador': return somaDias(new Date(ano, 0, 1), 255);
      }
      return null;
    }

    function lerDiaMes(texto, ano) {
      const [d, m] = String(texto).split('/').map(Number);
      return new Date(ano, m - 1, d);
    }

    // Janelas [início, fim] que começam em `ano`; fim = meia-noite do último dia (o dia todo conta).
    function janelas(quando, ano) {
      if (!quando || quando === 'sempre') return [];
      if (quando.regra) {
        const base = dataBase(quando.regra, ano);
        if (!base) return [];
        return [[somaDias(base, -(quando.diasAntes || 0)), somaDias(base, quando.diasDepois || 0)]];
      }
      const inicio = lerDiaMes(quando.de, ano);
      let fim = lerDiaMes(quando.ate, ano);
      if (fim < inicio) fim = lerDiaMes(quando.ate, ano + 1);
      return [[inicio, fim]];
    }

    function janelaAtiva(quando, data) {
      if (quando === 'sempre') return [new Date(0), new Date(8.64e15)];
      const hoje = new Date(data.getFullYear(), data.getMonth(), data.getDate());
      const ano = hoje.getFullYear();
      for (const j of [...janelas(quando, ano - 1), ...janelas(quando, ano)])
        if (hoje >= j[0] && hoje <= j[1]) return j;
      return null;
    }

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
        const alvo = (ev.composedPath && ev.composedPath()[0]) || ev.target || {};
        if (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName || '')) return false;
        const duplo = ev.timeStamp - ultimo < 600;
        ultimo = duplo ? -Infinity : ev.timeStamp;
        return duplo;
      };
    }

    /* ---------- núcleo: motor de animação ---------- */

    function aleatorio(a, b) { return a + Math.random() * (b - a); }
    function limitar(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function elipse(ctx, x, y, rx, ry, rot, cor) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
      if (cor) { ctx.fillStyle = cor; ctx.fill(); }
    }

    // Converte um ponto local de um segmento (virado para +x) em coordenadas da tela.
    function paraMundo(seg, lx, ly, escala) {
      const c = Math.cos(seg.a), s = Math.sin(seg.a), fy = c < 0 ? -ly : ly;
      return [seg.x + (lx * c - fy * s) * escala, seg.y + (lx * s + fy * c) * escala];
    }

    // Para onde a animação vai: o mouse ou, com ele parado há 5 s, um passeio em 8.
    function alvoAtual(mundo) {
      const W = mundo.largura, H = mundo.altura, t = mundo.t, m = mundo.mouse;
      if (m.parado) return [W / 2 + Math.cos(t * 0.5) * W * 0.32, H * 0.36 + Math.sin(t) * H * 0.13];
      return [m.x, limitar(m.y, 30, H - 30)];
    }

    function reportar(erro) {
      try { if (window.__animaSazonalErro) window.__animaSazonalErro(erro); } catch (_) {}
    }

    function animar(evento, opcoes, alvo) {
      const cv = document.createElement('canvas');
      const ctx = cv.getContext('2d');
      cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = alvo
        ? 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block'
        : 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483646;display:block';
      (alvo || document.documentElement).appendChild(cv);

      const gaps = evento.corrente || [];
      const mundo = {
        ctx, largura: 0, altura: 0, escala: 1, t: 0, opcoes: opcoes || {},
        mouse: { x: 0, y: 0, vx: 0, vy: 0, parado: true }, cadeia: [], objetos: [],
      };
      let vivo = true, raf = 0, ultimoTs = null, ultimoMov = -1e9, acumulado = 0;
      const PASSO = 1 / 60; // a simulação anda sempre em passos de 60 Hz, em qualquer tela

      function medir() {
        const r = alvo ? alvo.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        mundo.largura = r.width; mundo.altura = r.height;
        cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mundo.escala = alvo ? limitar(r.width / 700, 0.5, 0.8) : limitar(Math.min(r.width / 1300, r.height / 800), 0.55, 1.1);
      }
      medir();
      mundo.cadeia = gaps.map((_, i) => ({ x: mundo.largura / 2 - i * 40, y: mundo.altura * 0.35, a: 0, f: 1, px: 0, py: 0 }));

      function posicao(e) {
        let x = e.clientX, y = e.clientY;
        if (alvo) {
          const r = alvo.getBoundingClientRect();
          x -= r.left; y -= r.top;
          if (x < 0 || y < 0 || x > r.width || y > r.height) return null;
        }
        return [x, y];
      }
      function aoMover(e) {
        const p = posicao(e); if (!p) return;
        const m = mundo.mouse;
        m.vx = p[0] - m.x; m.vy = p[1] - m.y; m.x = p[0]; m.y = p[1];
        ultimoMov = mundo.t;
      }
      function aoClicar(e) {
        const p = posicao(e); if (!p) return;
        try { evento.aoClicar(p[0], p[1], mundo); } catch (erro) { parar(); reportar(erro); }
      }
      window.addEventListener('pointermove', aoMover, { passive: true });
      if (evento.aoClicar) window.addEventListener('pointerdown', aoClicar, { passive: true });
      window.addEventListener('resize', medir);

      function passoCadeia() {
        const c = mundo.cadeia; if (!c.length) return;
        const [tx, ty] = alvoAtual(mundo);
        const L = c[0];
        L.px = L.x; L.py = L.y;
        L.x += (tx - L.x) * 0.07; L.y += (ty - L.y) * 0.07;
        for (let i = 0; i < c.length; i++) {
          const p = c[i];
          let dx, dy;
          if (i === 0) {
            dx = p.x - p.px; dy = p.y - p.py;
            if (Math.hypot(dx, dy) < 0.4) { dx = p.f; dy = 0; }
          } else {
            const l = c[i - 1];
            dx = p.x - l.x; dy = p.y - l.y;
            const d = Math.hypot(dx, dy) || 1, g = gaps[i] * mundo.escala;
            p.x = l.x + dx / d * g; p.y = l.y + dy / d * g;
            dx = -dx; dy = -dy;
          }
          const cos = dx / (Math.hypot(dx, dy) || 1);
          if (cos > 0.25) p.f = 1; else if (cos < -0.25) p.f = -1;
          const incl = limitar(Math.atan2(dy, Math.abs(dx)), -0.6, 0.6);
          let da = (p.f > 0 ? incl : Math.PI - incl) - p.a;
          while (da > Math.PI) da -= 2 * Math.PI;
          while (da < -Math.PI) da += 2 * Math.PI;
          p.a += da * 0.18;
        }
      }

      function desenharObjetos(frente) {
        for (const o of mundo.objetos) if (!!o.frente === frente) o.desenhar(ctx, mundo);
      }

      function quadro(ts) {
        if (!vivo) return;
        try {
          raf = window.requestAnimationFrame(quadro);
          if (document.hidden) { ultimoTs = null; return; }
          const dt = ultimoTs === null ? PASSO : Math.min((ts - ultimoTs) / 1000, 0.05);
          ultimoTs = ts;
          acumulado += dt;
          let passos = 0;
          while (acumulado >= PASSO - 1e-6 && passos < 4) {
            acumulado -= PASSO; passos++;
            mundo.t += PASSO;
            mundo.mouse.parado = mundo.t - ultimoMov > 5;
            passoCadeia();
            if (evento.quadro) evento.quadro(mundo);
            // passo() pode criar objetos novos (explosões, confete): eles entram no fim da lista.
            const atuais = mundo.objetos;
            mundo.objetos = [];
            const vivos = atuais.filter(o => o.passo(mundo));
            mundo.objetos = vivos.concat(mundo.objetos);
            mundo.mouse.vx *= 0.9; mundo.mouse.vy *= 0.9;
          }
          if (passos === 4) acumulado = 0;
          ctx.clearRect(0, 0, mundo.largura, mundo.altura);
          desenharObjetos(false);
          if (evento.desenharSegmento) {
            for (let i = mundo.cadeia.length - 1; i >= 0; i--) {
              const s = mundo.cadeia[i];
              ctx.save();
              ctx.translate(s.x, s.y + Math.sin(mundo.t * 6 + i) * 2);
              ctx.rotate(s.a);
              if (Math.cos(s.a) < 0) ctx.scale(1, -1);
              ctx.scale(mundo.escala, mundo.escala);
              evento.desenharSegmento(ctx, i, mundo);
              ctx.restore();
            }
          }
          desenharObjetos(true);
        } catch (erro) { parar(); reportar(erro); }
      }

      function parar() {
        if (!vivo) return;
        vivo = false;
        window.cancelAnimationFrame(raf);
        window.removeEventListener('pointermove', aoMover);
        window.removeEventListener('pointerdown', aoClicar);
        window.removeEventListener('resize', medir);
        if (cv.parentNode) cv.parentNode.removeChild(cv);
      }

      if (evento.iniciar) evento.iniciar(mundo);
      raf = window.requestAnimationFrame(quadro);
      return { parar, mundo };
    }

    function rodarBloco(itens) {
      if (window.__animaSazonal) return;
      function iniciar() {
        try {
          if (window.__animaSazonal) return;
          if (!ambientePermite(window)) return;
          const sessao = new Set();
          let armazenamento = null;
          try { armazenamento = window.localStorage; } catch (_) {}
          if (!armazenamento) armazenamento = { getItem() { return null; }, setItem() {} };
          const busca = (window.location && window.location.search) || '';
          const escolha = escolherItem(itens, new Date(), busca, (id, j) => estaDispensado(id, j, armazenamento, sessao));
          if (!escolha) return;
          const evento = EVENTOS[escolha.item.id];
          if (!evento) return;
          // Só quem vai animar marca a página: um bloco fora da data não bloqueia os outros.
          window.__animaSazonal = true;
          const inst = animar(evento, Object.assign({}, evento.opcoes, escolha.item.opcoes));
          const detector = criarDetectorEsc();
          const aoTeclar = e => {
            if (!detector(e)) return;
            dispensar(escolha.item.id, escolha.janela, armazenamento, sessao);
            inst.parar();
            window.removeEventListener('keydown', aoTeclar, { capture: true });
          };
          // captura: funciona mesmo se o sistema parar a propagação do Esc
          window.addEventListener('keydown', aoTeclar, { capture: true });
        } catch (erro) { reportar(erro); }
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true });
      else iniciar();
    }

    /* ---------- Black Friday: carrinho de compras soltando etiquetas de desconto ---------- */

    const ETIQUETAS_BF = ['%', '-50%', '-70%', '%', '-30%'];

    registrar({
      id: 'black-friday',
      nome: 'Black Friday',
      cor: '#2b2b2b',
      descricao: 'Carrinho de compras soltando etiquetas de desconto',
      quando: { regra: 'black-friday', diasAntes: 4, diasDepois: 0 },
      opcoes: {},
      corrente: [0],

      quadro(mundo) {
        const c = mundo.cadeia[0], andando = Math.hypot(c.x - c.px, c.y - c.py) > 0.8;
        if (andando && Math.random() < 0.06) {
          const [x, y] = paraMundo(c, -6, -14, mundo.escala);
          mundo.objetos.push(blackFridayEtiqueta(x, y, mundo.escala));
        }
      },

      desenharSegmento(ctx, i, mundo) { blackFridayCarrinho(ctx, mundo.t); },
    });

    function blackFridayEtiqueta(x, y, escala) {
      const texto = ETIQUETAS_BF[Math.floor(Math.random() * ETIQUETAS_BF.length)];
      return {
        x, y, vx: aleatorio(-1.5, 1.5), vy: aleatorio(-3, -1.5), r: aleatorio(-0.5, 0.5), vr: aleatorio(-0.06, 0.06), vida: 1, frente: true,
        passo() { this.vy += 0.09; this.x += this.vx; this.y += this.vy; this.r += this.vr; this.vida -= 0.009; return this.vida > 0; },
        desenhar(ctx) {
          ctx.save();
          ctx.translate(this.x, this.y); ctx.rotate(this.r); ctx.scale(escala, escala);
          ctx.globalAlpha = Math.max(Math.min(this.vida * 2, 1), 0);
          ctx.font = '800 11px system-ui, sans-serif';
          const w = ctx.measureText(texto).width + 16;
          ctx.fillStyle = '#ffd60a';
          ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2 + 7, -9); ctx.lineTo(w / 2, -9); ctx.lineTo(w / 2, 9); ctx.lineTo(-w / 2 + 7, 9); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(-w / 2 + 6, 0, 1.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillText(texto, -w / 2 + 11, 4);
          ctx.restore();
        },
      };
    }

    function blackFridayCarrinho(ctx, t) {
      const gira = t * 10;
      ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // alça atrás
      ctx.beginPath(); ctx.moveTo(-30, -22); ctx.lineTo(-24, -22); ctx.lineTo(-18, -12); ctx.stroke();
      // cesto
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.moveTo(-20, -14); ctx.lineTo(22, -14); ctx.lineTo(16, 4); ctx.lineTo(-14, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (const x of [-8, 1, 10]) { ctx.moveTo(x, -13); ctx.lineTo(x - 1, 3); }
      ctx.moveTo(-17, -5); ctx.lineTo(19, -5);
      ctx.stroke();
      // compras saindo do cesto
      ctx.fillStyle = '#ffd60a'; ctx.fillRect(-10, -22, 9, 9);
      ctx.fillStyle = '#118ab2'; ctx.fillRect(2, -20, 11, 7);
      // base e rodas
      ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-12, 10); ctx.lineTo(16, 10); ctx.stroke();
      for (const x of [-9, 13]) {
        elipse(ctx, x, 14, 3.8, 3.8, 0, '#1b1b1b');
        ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x + Math.cos(gira) * 3, 14 + Math.sin(gira) * 3); ctx.stroke();
      }
    }

    rodarBloco([{ id: 'black-friday', quando: QUANDO, opcoes: OPCOES }]);
  } catch (e) {
    try { if (window.__animaSazonalErro) window.__animaSazonalErro(e); } catch (_) {}
  }
})();
