/* Animações sazonais · todas as datas num bloco só
   Cada animação aparece sozinha na sua janela em QUANDO, todo ano.
   Testar agora: abra a página com ?anima=<id>  ·  Dispensar: Esc duas vezes */
(() => {
  const QUANDO = { // edite aqui
    'ano-novo': { de: '31/12', ate: '02/01' },
    'carnaval': { regra: 'carnaval', diasAntes: 3, diasDepois: 1 },
    '1-abril': { de: '01/04', ate: '01/04' },
    'pascoa': { regra: 'pascoa', diasAntes: 3, diasDepois: 0 },
    'maes': { regra: 'maes', diasAntes: 6, diasDepois: 0 },
    'junina': { de: '01/06', ate: '30/06' },
    'pais': { regra: 'pais', diasAntes: 6, diasDepois: 0 },
    'programador': { regra: 'programador', diasAntes: 0, diasDepois: 0 },
    'criancas': { de: '06/10', ate: '12/10' },
    'halloween': { de: '27/10', ate: '31/10' },
    'black-friday': { regra: 'black-friday', diasAntes: 4, diasDepois: 0 },
    'natal': { de: '01/12', ate: '25/12' },
  };
  const OPCOES = {
    'programador': { pegarBugs: false },
    'natal': { presentes: false },
  };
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

    /* ---------- Ano Novo: fogos de artifício saindo do cursor ---------- */

    const CORES_FOGOS = ['#e63946', '#f4a261', '#2a9d8f', '#7b2cbf', '#ffb703', '#118ab2'];

    registrar({
      id: 'ano-novo',
      nome: 'Ano Novo',
      cor: '#c9a227',
      descricao: 'Fogos de artifício saindo do cursor',
      quando: { de: '31/12', ate: '02/01' },
      opcoes: {},

      iniciar(mundo) { mundo.proximoFoguete = 0.3; },

      quadro(mundo) {
        const [x, y] = alvoAtual(mundo);
        // faíscas douradas no cursor
        if (Math.random() < 0.6) mundo.objetos.push(fogosFaisca(x + aleatorio(-3, 3), y + aleatorio(-3, 3), aleatorio(-1, 1), aleatorio(-1, 0.5), '#e0a800', 0.03));
        if (mundo.t >= mundo.proximoFoguete) {
          mundo.proximoFoguete = mundo.t + aleatorio(0.5, 0.9);
          mundo.objetos.push(fogosFoguete(x, y, mundo));
        }
      },
    });

    function fogosFaisca(x, y, vx, vy, cor, perda) {
      return {
        x, y, vx, vy, vida: 1, frente: true,
        passo() { this.vy += 0.06; this.vx *= 0.97; this.x += this.vx; this.y += this.vy; this.vida -= perda; return this.vida > 0; },
        desenhar(ctx) {
          ctx.globalAlpha = Math.max(this.vida, 0);
          ctx.fillStyle = cor;
          ctx.beginPath(); ctx.arc(this.x, this.y, 2, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        },
      };
    }

    function fogosFoguete(x, y, mundo) {
      const cor = CORES_FOGOS[Math.floor(Math.random() * CORES_FOGOS.length)];
      return {
        x, y, vx: aleatorio(-1.2, 1.2), vy: aleatorio(-7, -5.5), tempo: 0,
        passo(m) {
          this.vy += 0.12; this.x += this.vx; this.y += this.vy; this.tempo++;
          m.objetos.push(fogosFaisca(this.x, this.y, aleatorio(-0.4, 0.4), aleatorio(0, 0.6), '#c98a00', 0.06));
          if (this.vy > -1 || this.y < 20) {
            const n = 36, forca = aleatorio(2.5, 4) * Math.max(m.escala, 0.7);
            for (let i = 0; i < n; i++) {
              const a = (i / n) * Math.PI * 2;
              m.objetos.push(fogosFaisca(this.x, this.y, Math.cos(a) * forca * aleatorio(0.7, 1), Math.sin(a) * forca * aleatorio(0.7, 1), cor, 0.018));
            }
            return false;
          }
          return true;
        },
        desenhar(ctx) {
          ctx.fillStyle = cor;
          ctx.beginPath(); ctx.arc(this.x, this.y, 3, 0, Math.PI * 2); ctx.fill();
        },
      };
    }

    /* ---------- Carnaval: máscara com serpentina e confete ---------- */

    const CORES_CARNAVAL = ['#e0399b', '#ffb703', '#2a9d8f', '#7b2cbf', '#118ab2', '#f94144'];

    registrar({
      id: 'carnaval',
      nome: 'Carnaval',
      cor: '#e0399b',
      descricao: 'Máscara de Carnaval com serpentina e confete',
      quando: { regra: 'carnaval', diasAntes: 3, diasDepois: 1 },
      opcoes: {},
      corrente: [0, 30, 22, 22, 22, 22, 22, 22, 22],

      iniciar(mundo) {
        // Serpentina: fita ondulada passando por todos os segmentos atrás da máscara.
        mundo.objetos.push({
          passo: () => true,
          desenhar(ctx, m) {
            const c = m.cadeia;
            ctx.lineCap = 'round';
            for (let i = 1; i < c.length; i++) {
              const a = c[i - 1], b = c[i];
              const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
              const nx = -(b.y - a.y), ny = b.x - a.x, d = Math.hypot(nx, ny) || 1;
              const onda = Math.sin(m.t * 8 + i * 1.3) * 10 * m.escala;
              ctx.strokeStyle = CORES_CARNAVAL[i % CORES_CARNAVAL.length];
              ctx.lineWidth = 5 * m.escala;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.quadraticCurveTo(mx + nx / d * onda, my + ny / d * onda, b.x, b.y);
              ctx.stroke();
            }
          },
        });
      },

      quadro(mundo) {
        const c = mundo.cadeia, cauda = c[c.length - 1];
        if (Math.random() < 0.7) mundo.objetos.push(carnavalConfete(cauda.x + aleatorio(-6, 6), cauda.y + aleatorio(-6, 6)));
      },

      desenharSegmento(ctx, i, mundo) {
        if (i === 0) carnavalMascara(ctx, mundo.t);
      },
    });

    function carnavalConfete(x, y) {
      return {
        x, y, vx: aleatorio(-1.5, 1.5), vy: aleatorio(-1.5, 0.5), r: aleatorio(0, 6), vr: aleatorio(-0.2, 0.2), vida: 1,
        cor: CORES_CARNAVAL[Math.floor(Math.random() * CORES_CARNAVAL.length)],
        passo() { this.vy += 0.08; this.vx *= 0.98; this.x += this.vx; this.y += this.vy; this.r += this.vr; this.vida -= 0.012; return this.vida > 0; },
        desenhar(ctx) {
          ctx.save();
          ctx.translate(this.x, this.y); ctx.rotate(this.r);
          ctx.globalAlpha = Math.max(this.vida, 0); ctx.fillStyle = this.cor;
          ctx.fillRect(-3.5, -1.8, 7, 3.6);
          ctx.restore();
        },
      };
    }

    function carnavalMascara(ctx, t) {
      // penas
      const penas = [['#2a9d8f', -0.5], ['#ffb703', -0.15], ['#e0399b', 0.2]];
      for (const [cor, ang] of penas) {
        ctx.save();
        ctx.translate(-4, -10);
        ctx.rotate(ang - 0.6 + Math.sin(t * 4 + ang * 5) * 0.08);
        elipse(ctx, 0, -18, 5, 18, 0, cor);
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
        ctx.restore();
      }
      // corpo da máscara
      ctx.fillStyle = '#7b2cbf';
      ctx.beginPath();
      ctx.moveTo(-26, -6);
      ctx.quadraticCurveTo(-24, -16, -10, -12);
      ctx.quadraticCurveTo(0, -9, 10, -12);
      ctx.quadraticCurveTo(24, -16, 26, -6);
      ctx.quadraticCurveTo(26, 8, 12, 8);
      ctx.quadraticCurveTo(4, 8, 0, 2);
      ctx.quadraticCurveTo(-4, 8, -12, 8);
      ctx.quadraticCurveTo(-26, 8, -26, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2; ctx.stroke();
      // olhos
      elipse(ctx, -11, -2, 6.5, 4, 0.15, '#1b1030');
      elipse(ctx, 11, -2, 6.5, 4, -0.15, '#1b1030');
      // brilhos
      ctx.fillStyle = '#ffb703';
      for (const [x, y] of [[-20, 2], [20, 2], [0, -6]]) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill(); }
    }

    /* ---------- 1º de abril: um cursor falso que foge do mouse ---------- */

    registrar({
      id: '1-abril',
      nome: '1º de abril',
      cor: '#7a52d1',
      descricao: 'Um cursor falso que acompanha o seu e foge quando você chega perto',
      quando: { de: '01/04', ate: '01/04' },
      opcoes: {},

      iniciar(mundo) {
        mundo.falso = { x: mundo.largura / 2, y: mundo.altura / 2, vx: 0, vy: 0, risada: 0 };
        mundo.objetos.push({ frente: true, passo: () => true, desenhar: (ctx, m) => abrilDesenhar(ctx, m) });
      },

      quadro(mundo) {
        const f = mundo.falso, [mx, my] = alvoAtual(mundo);
        const ang = mundo.t * 0.7;
        const casaX = mx + Math.cos(ang) * 70, casaY = my + Math.sin(ang) * 45;
        f.vx += (casaX - f.x) * 0.02; f.vy += (casaY - f.y) * 0.02;
        const dx = f.x - mx, dy = f.y - my, d = Math.hypot(dx, dy) || 1;
        if (d < 45 && !mundo.mouse.parado) {
          f.vx += dx / d * 9; f.vy += dy / d * 9;
          if (f.risada <= 0) f.risada = 1;
        }
        f.vx *= 0.8; f.vy *= 0.8;
        f.x = limitar(f.x + f.vx, 5, mundo.largura - 20);
        f.y = limitar(f.y + f.vy, 5, mundo.altura - 25);
        if (f.risada > 0) f.risada -= 0.012;
      },
    });

    function abrilDesenhar(ctx, mundo) {
      const f = mundo.falso;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, 17); ctx.lineTo(4, 13); ctx.lineTo(7, 20);
      ctx.lineTo(9.5, 19); ctx.lineTo(6.5, 12); ctx.lineTo(12, 12); ctx.closePath();
      ctx.fillStyle = '#111'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.stroke();
      if (f.risada > 0) {
        ctx.globalAlpha = Math.min(1, f.risada * 2);
        ctx.font = '600 15px system-ui, sans-serif';
        ctx.fillStyle = '#7a52d1';
        ctx.fillText('hehe', 14, -4 - (1 - f.risada) * 14);
      }
      ctx.restore();
    }

    /* ---------- Páscoa: coelho pulando e deixando ovinhos ---------- */

    const CORES_OVOS = [['#f4a261', '#fff3c4'], ['#90be6d', '#ffffff'], ['#4cc9f0', '#ffe5ec'], ['#c77dff', '#fff3c4'], ['#f28482', '#ffffff']];

    registrar({
      id: 'pascoa',
      nome: 'Páscoa',
      cor: '#d98a2b',
      descricao: 'Coelho pulando atrás do mouse e deixando ovinhos pelo caminho',
      quando: { regra: 'pascoa', diasAntes: 3, diasDepois: 0 },
      opcoes: {},
      corrente: [0],

      iniciar(mundo) { mundo.proximoOvo = 1; },

      quadro(mundo) {
        const c = mundo.cadeia[0], andando = Math.hypot(c.x - c.px, c.y - c.py) > 0.8;
        if (andando && mundo.t >= mundo.proximoOvo) {
          mundo.proximoOvo = mundo.t + aleatorio(0.45, 0.8);
          const [x, y] = paraMundo(c, -22, 16, mundo.escala);
          mundo.objetos.push(pascoaOvo(x, y, mundo.escala));
        }
      },

      desenharSegmento(ctx, i, mundo) {
        const c = mundo.cadeia[0], andando = Math.hypot(c.x - c.px, c.y - c.py) > 0.8;
        const pulo = andando ? Math.abs(Math.sin(mundo.t * 7)) : 0;
        ctx.translate(0, -pulo * 14);
        pascoaCoelho(ctx, pulo, mundo.t);
      },
    });

    function pascoaOvo(x, y, escala) {
      const [cor, faixa] = CORES_OVOS[Math.floor(Math.random() * CORES_OVOS.length)];
      const rot = aleatorio(-0.4, 0.4);
      return {
        vida: 1, idade: 0,
        passo() { this.idade++; if (this.idade > 200) this.vida -= 0.02; return this.vida > 0; },
        desenhar(ctx) {
          ctx.save();
          ctx.translate(x, y); ctx.rotate(rot); ctx.scale(escala, escala);
          ctx.globalAlpha = Math.max(this.vida, 0) * Math.min(1, this.idade / 8);
          elipse(ctx, 0, 0, 7, 9, 0, cor);
          ctx.strokeStyle = faixa; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-6.5, -1); ctx.quadraticCurveTo(0, 3, 6.5, -1); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-6, 3.5); ctx.quadraticCurveTo(0, 7, 6, 3.5); ctx.stroke();
          ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(0, 0, 7, 9, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        },
      };
    }

    function pascoaCoelho(ctx, pulo, t) {
      const pelo = '#f3efe7', borda = '#b9b0a2', rosa = '#f4a7b9';
      ctx.lineWidth = 1.5; ctx.strokeStyle = borda;
      // pés (esticam no ar)
      elipse(ctx, -12 - pulo * 6, 14, 9, 4, 0.2 * pulo, pelo); ctx.stroke();
      elipse(ctx, 10 + pulo * 4, 14, 5, 3.5, 0, pelo); ctx.stroke();
      // rabinho
      elipse(ctx, -24, -2, 6, 6, 0, '#ffffff'); ctx.stroke();
      // corpo
      elipse(ctx, -6, 2, 19, 14, -0.15, pelo); ctx.stroke();
      // orelhas
      for (const [x, ang] of [[12, -0.35], [18, -0.05]]) {
        ctx.save(); ctx.translate(x, -14); ctx.rotate(ang + Math.sin(t * 5 + x) * 0.06);
        elipse(ctx, 0, -14, 5, 15, 0, pelo); ctx.stroke();
        elipse(ctx, 0, -13, 2.5, 11, 0, rosa);
        ctx.restore();
      }
      // cabeça
      elipse(ctx, 16, -8, 11, 10, 0, pelo); ctx.stroke();
      ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(20, -10, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rosa; ctx.beginPath(); ctx.arc(26.5, -6, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = borda; ctx.lineWidth = 0.8; ctx.beginPath();
      ctx.moveTo(25, -5); ctx.lineTo(33, -7); ctx.moveTo(25, -4); ctx.lineTo(33, -3); ctx.stroke();
    }

    /* ---------- Dia das Mães: flor com pétalas e corações no rastro ---------- */

    registrar({
      id: 'maes',
      nome: 'Dia das Mães',
      cor: '#e5566f',
      descricao: 'Uma flor que segue o mouse soltando pétalas e corações',
      quando: { regra: 'maes', diasAntes: 6, diasDepois: 0 },
      opcoes: {},
      corrente: [0],

      quadro(mundo) {
        const c = mundo.cadeia[0];
        const [x, y] = paraMundo(c, -26, 0, mundo.escala);
        if (Math.random() < 0.12) mundo.objetos.push(maesCoracaoVoando(x, y, mundo.escala));
        if (Math.random() < 0.25) mundo.objetos.push(maesPetala(x, y, mundo.escala));
      },

      desenharSegmento(ctx, i, mundo) { maesFlor(ctx, mundo.t); },
    });

    function maesCoracao(ctx, s) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.3, -s * 0.5, -s, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.5, -s, s, -s * 0.3, 0, s * 0.35);
      ctx.fill();
    }

    function maesCoracaoVoando(x, y, escala) {
      const cor = Math.random() < 0.5 ? '#e5566f' : '#f28aa0', tam = aleatorio(7, 12) * escala, fase = aleatorio(0, 6);
      return {
        x, y, vida: 1, frente: true,
        passo() { this.y -= 0.7; this.x += Math.sin(this.vida * 8 + fase) * 0.6; this.vida -= 0.008; return this.vida > 0; },
        desenhar(ctx) {
          ctx.save(); ctx.translate(this.x, this.y);
          ctx.globalAlpha = Math.max(Math.min(this.vida * 1.5, 1), 0); ctx.fillStyle = cor;
          maesCoracao(ctx, tam);
          ctx.restore();
        },
      };
    }

    function maesPetala(x, y, escala) {
      return {
        x, y, vx: aleatorio(-0.8, 0.8), vy: aleatorio(0.2, 0.8), r: aleatorio(0, 6), vida: 1,
        passo() { this.x += this.vx + Math.sin(this.r) * 0.4; this.y += this.vy; this.r += 0.05; this.vida -= 0.01; return this.vida > 0; },
        desenhar(ctx) {
          ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.r);
          ctx.globalAlpha = Math.max(this.vida, 0);
          elipse(ctx, 0, 0, 5 * escala, 2.6 * escala, 0, '#f7a1b5');
          ctx.restore();
        },
      };
    }

    function maesFlor(ctx, t) {
      // caule e folha atrás da flor
      ctx.strokeStyle = '#4f9d4a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, 4); ctx.quadraticCurveTo(-20, 10, -34, 6); ctx.stroke();
      elipse(ctx, -22, 12, 7, 3.2, 0.5, '#6abf62');
      // pétalas
      ctx.save(); ctx.rotate(t * 0.8);
      for (let k = 0; k < 6; k++) {
        ctx.rotate(Math.PI / 3);
        elipse(ctx, 0, -11, 6.5, 10, 0, k % 2 ? '#e5566f' : '#f07a92');
      }
      ctx.restore();
      elipse(ctx, 0, 0, 7, 7, 0, '#ffc94a');
      ctx.fillStyle = '#e39b14';
      for (let k = 0; k < 6; k++) { const a = k * 1.05; ctx.beginPath(); ctx.arc(Math.cos(a) * 3.5, Math.sin(a) * 3.5, 1, 0, Math.PI * 2); ctx.fill(); }
    }

    /* ---------- Festa Junina: balão junino que segue o mouse ---------- */

    registrar({
      id: 'junina',
      nome: 'Festa Junina',
      cor: '#e8772e',
      descricao: 'Balão junino que segue o mouse devagar, soltando faíscas',
      quando: { de: '01/06', ate: '30/06' },
      opcoes: {},

      iniciar(mundo) {
        mundo.balao = { x: mundo.largura / 2, y: mundo.altura * 0.4 };
        mundo.objetos.push({ frente: true, passo: () => true, desenhar: (ctx, m) => juninaBalao(ctx, m) });
      },

      quadro(mundo) {
        const b = mundo.balao, [tx, ty] = alvoAtual(mundo);
        // o balão fica um pouco acima do cursor e anda devagar
        b.x += (tx - b.x) * 0.035;
        b.y += (ty - 40 * mundo.escala - b.y) * 0.035;
        if (Math.random() < 0.35) mundo.objetos.push(juninaFaisca(b.x + aleatorio(-3, 3), b.y + 34 * mundo.escala));
      },
    });

    function juninaFaisca(x, y) {
      return {
        x, y, vx: aleatorio(-0.5, 0.5), vy: aleatorio(0.5, 1.5), vida: 1,
        cor: Math.random() < 0.5 ? '#ff9f1c' : '#e85d04',
        passo() { this.x += this.vx; this.y += this.vy; this.vy += 0.03; this.vida -= 0.02; return this.vida > 0; },
        desenhar(ctx) {
          ctx.globalAlpha = Math.max(this.vida, 0); ctx.fillStyle = this.cor;
          ctx.fillRect(this.x - 1.2, this.y - 1.2, 2.4, 2.4);
          ctx.globalAlpha = 1;
        },
      };
    }

    function juninaBalao(ctx, mundo) {
      const b = mundo.balao, e = mundo.escala, t = mundo.t;
      const cores = ['#e63946', '#ffb703', '#2a9d8f', '#f77f00', '#118ab2', '#e63946'];
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.sin(t * 1.3) * 0.08);
      ctx.scale(e, e);
      // gomos: o balão é uma figura simétrica larga em cima e afunilada embaixo
      const L = 26, A = 30;
      const contorno = () => {
        ctx.beginPath();
        ctx.moveTo(0, -A);
        ctx.bezierCurveTo(L * 1.1, -A, L, 0, L * 0.6, A * 0.6);
        ctx.lineTo(L * 0.25, A * 0.95);
        ctx.lineTo(-L * 0.25, A * 0.95);
        ctx.lineTo(-L * 0.6, A * 0.6);
        ctx.bezierCurveTo(-L, 0, -L * 1.1, -A, 0, -A);
        ctx.closePath();
      };
      ctx.save();
      contorno(); ctx.clip();
      const n = cores.length, larg = (L * 2.4) / n;
      for (let k = 0; k < n; k++) { ctx.fillStyle = cores[k]; ctx.fillRect(-L * 1.2 + k * larg, -A - 2, larg + 0.5, A * 2.2); }
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fillRect(-L * 1.2, -4, L * 2.4, 5);
      ctx.restore();
      contorno(); ctx.strokeStyle = '#7a2e0e'; ctx.lineWidth = 1.5; ctx.stroke();
      // boca e chama
      ctx.fillStyle = '#7a2e0e'; ctx.fillRect(-L * 0.28, A * 0.95, L * 0.56, 3);
      const ch = 7 + Math.sin(t * 18) * 2;
      ctx.fillStyle = '#ffb703';
      ctx.beginPath(); ctx.moveTo(-4, A + 3); ctx.quadraticCurveTo(0, A + 3 + ch * 2, 4, A + 3); ctx.fill();
      ctx.fillStyle = '#e85d04';
      ctx.beginPath(); ctx.moveTo(-2, A + 3); ctx.quadraticCurveTo(0, A + 3 + ch, 2, A + 3); ctx.fill();
      ctx.restore();
    }

    /* ---------- Dia dos Pais: gravata voando com bigode ---------- */

    registrar({
      id: 'pais',
      nome: 'Dia dos Pais',
      cor: '#2f7fc1',
      descricao: 'Uma gravata voando com bigode, deixando estrelinhas azuis',
      quando: { regra: 'pais', diasAntes: 6, diasDepois: 0 },
      opcoes: {},
      corrente: [0],

      quadro(mundo) {
        const [x, y] = paraMundo(mundo.cadeia[0], -34, 0, mundo.escala);
        if (Math.random() < 0.5) mundo.objetos.push(paisEstrela(x + aleatorio(-4, 4), y + aleatorio(-4, 4)));
      },

      desenharSegmento(ctx, i, mundo) { paisGravata(ctx, mundo.t); },
    });

    function paisEstrela(x, y) {
      return {
        x, y, vx: aleatorio(-0.5, 0.5), vy: aleatorio(-0.2, 0.6), vida: 1, tam: aleatorio(2, 4),
        cor: Math.random() < 0.6 ? '#2f7fc1' : '#7fb3e6',
        passo() { this.x += this.vx; this.y += this.vy; this.vida -= 0.018; return this.vida > 0; },
        desenhar(ctx, m) {
          ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(m.t * 2);
          ctx.globalAlpha = Math.max(this.vida, 0); ctx.fillStyle = this.cor;
          ctx.beginPath();
          for (let k = 0; k < 10; k++) { const r = k % 2 ? this.tam * 0.45 : this.tam, a = k * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          ctx.fill();
          ctx.restore();
        },
      };
    }

    function paisGravata(ctx, t) {
      // lâmina da gravata ondulando para trás
      const onda = k => Math.sin(t * 9 - k * 0.12) * (k * 0.12);
      ctx.fillStyle = '#2f7fc1';
      ctx.beginPath();
      ctx.moveTo(8, -5);
      for (let k = 0; k <= 40; k += 5) ctx.lineTo(4 - k, -5 - k * 0.12 + onda(k));
      ctx.lineTo(-42, onda(46));
      for (let k = 40; k >= 0; k -= 5) ctx.lineTo(4 - k, 5 + k * 0.12 + onda(k));
      ctx.lineTo(8, 5);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#1d5a91'; ctx.lineWidth = 1.2; ctx.stroke();
      // listras
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
      for (let k = 6; k <= 36; k += 10) {
        ctx.beginPath(); ctx.moveTo(4 - k, -6 - k * 0.12 + onda(k)); ctx.lineTo(-2 - k, 6 + k * 0.12 + onda(k + 6)); ctx.stroke();
      }
      // nó
      ctx.fillStyle = '#1d5a91';
      ctx.beginPath(); ctx.moveTo(8, -7); ctx.lineTo(18, -5); ctx.lineTo(18, 5); ctx.lineTo(8, 7); ctx.closePath(); ctx.fill();
      // bigode
      ctx.fillStyle = '#3b2a20';
      for (const lado of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.bezierCurveTo(26, lado * 4, 30, lado * 13, 24, lado * 15);
        ctx.bezierCurveTo(28, lado * 11, 24, lado * 6, 20, lado * 5);
        ctx.closePath(); ctx.fill();
      }
      elipse(ctx, 23, 0, 3.5, 6, 0, '#3b2a20');
    }

    /* ---------- Dia do Programador: bugs fugindo do cursor ---------- */

    registrar({
      id: 'programador',
      nome: 'Dia do Programador',
      cor: '#1f9d6b',
      descricao: 'Bugs andando pela tela e fugindo do cursor',
      quando: { regra: 'programador', diasAntes: 0, diasDepois: 0 },
      opcoes: { pegarBugs: false },

      iniciar(mundo) {
        const n = Math.round(8 * Math.max(mundo.escala, 0.6));
        for (let k = 0; k < n; k++) mundo.objetos.push(programadorBug(aleatorio(20, mundo.largura - 20), aleatorio(20, mundo.altura - 20)));
      },

      quadro(mundo) {
        const vivos = mundo.objetos.filter(o => o.bug && !o.pego).length;
        if (vivos < Math.round(8 * Math.max(mundo.escala, 0.6)) && Math.random() < 0.01) {
          const borda = Math.random() < 0.5;
          mundo.objetos.push(programadorBug(borda ? 5 : mundo.largura - 5, aleatorio(20, mundo.altura - 20)));
        }
      },

      aoClicar(x, y, mundo) {
        if (!mundo.opcoes.pegarBugs) return;
        const alvo = mundo.objetos.find(o => o.bug && !o.pego && Math.hypot(o.x - x, o.y - y) < 30 * mundo.escala);
        if (alvo) alvo.pego = 1;
      },
    });

    function programadorBug(x, y) {
      return {
        bug: true, x, y, ang: aleatorio(0, Math.PI * 2), vel: aleatorio(0.6, 1.1), passoPerna: aleatorio(0, 6), pego: 0, frente: true,
        passo(m) {
          if (this.pego) { this.pego += 0.02; this.y -= 0.6; return this.pego < 2; }
          const [mx, my] = alvoAtual(m);
          const dx = this.x - mx, dy = this.y - my, d = Math.hypot(dx, dy);
          let v = this.vel;
          if (d < 110 * Math.max(m.escala, 0.6) && !m.mouse.parado) {
            const fuga = Math.atan2(dy, dx);
            let da = fuga - this.ang;
            while (da > Math.PI) da -= 2 * Math.PI;
            while (da < -Math.PI) da += 2 * Math.PI;
            this.ang += da * 0.3; v = 3.2;
          } else this.ang += aleatorio(-0.15, 0.15);
          this.x += Math.cos(this.ang) * v; this.y += Math.sin(this.ang) * v;
          if (this.x < 8 || this.x > m.largura - 8) { this.ang = Math.PI - this.ang; this.x = limitar(this.x, 8, m.largura - 8); }
          if (this.y < 8 || this.y > m.altura - 8) { this.ang = -this.ang; this.y = limitar(this.y, 8, m.altura - 8); }
          this.passoPerna += v * 0.5;
          return true;
        },
        desenhar(ctx, m) {
          ctx.save();
          ctx.translate(this.x, this.y);
          const e = Math.max(m.escala, 0.6);
          if (this.pego) {
            ctx.globalAlpha = Math.max(0, 2 - this.pego);
            ctx.font = `700 ${Math.round(14 * e)}px system-ui, sans-serif`;
            ctx.fillStyle = '#1f9d6b';
            ctx.fillText('✓ fix', -14 * e, 0);
            ctx.restore();
            return;
          }
          ctx.rotate(this.ang); ctx.scale(e, e);
          ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
          for (const [px, lado, fase] of [[-4, 1, 0], [0, 1, 2], [4, 1, 4], [-4, -1, 3], [0, -1, 5], [4, -1, 1]]) {
            const s = Math.sin(this.passoPerna + fase) * 2.5;
            ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px + s, lado * 9); ctx.stroke();
          }
          ctx.beginPath(); ctx.moveTo(9, -2); ctx.lineTo(14, -6); ctx.moveTo(9, 2); ctx.lineTo(14, 6); ctx.stroke();
          elipse(ctx, 0, 0, 8, 6, 0, '#1f6e4a');
          ctx.strokeStyle = '#0f3d28'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(6, 0); ctx.stroke();
          elipse(ctx, 8, 0, 3.5, 3.5, 0, '#2b2b2b');
          ctx.fillStyle = '#ffe066';
          ctx.beginPath(); ctx.arc(-3, -3, 1.3, 0, Math.PI * 2); ctx.arc(-3, 3, 1.3, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        },
      };
    }

    /* ---------- Dia das Crianças: pipa com rabiola ---------- */

    const CORES_PIPA = ['#e63946', '#ffb703', '#118ab2', '#2a9d8f'];

    registrar({
      id: 'criancas',
      nome: 'Dia das Crianças',
      cor: '#f2b705',
      descricao: 'Uma pipa colorida com rabiola seguindo o mouse',
      quando: { de: '06/10', ate: '12/10' },
      opcoes: {},
      corrente: [0, 30, 18, 18, 18, 18, 18, 18, 18, 18],

      iniciar(mundo) {
        // rabiola: linha fina passando pelos segmentos, atrás dos laços
        mundo.objetos.push({
          passo: () => true,
          desenhar(ctx, m) {
            const c = m.cadeia;
            ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(c[0].x, c[0].y);
            for (let i = 1; i < c.length; i++) ctx.lineTo(c[i].x, c[i].y + Math.sin(m.t * 6 + i) * 2);
            ctx.stroke();
          },
        });
      },

      desenharSegmento(ctx, i, mundo) {
        if (i === 0) criancasPipa(ctx, mundo.t);
        else criancasLaco(ctx, CORES_PIPA[i % CORES_PIPA.length], mundo.t + i);
      },
    });

    function criancasPipa(ctx, t) {
      // losango: ponta da frente em +x
      const P = [[26, 0], [0, -17], [-16, 0], [0, 17]];
      const meio = [0, 0];
      for (let k = 0; k < 4; k++) {
        const a = P[k], b = P[(k + 1) % 4];
        ctx.fillStyle = CORES_PIPA[k];
        ctx.beginPath(); ctx.moveTo(meio[0], meio[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-16, 0); ctx.moveTo(0, -17); ctx.lineTo(0, 17); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); P.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
    }

    function criancasLaco(ctx, cor, t) {
      const abre = 1 + Math.sin(t * 8) * 0.15;
      ctx.fillStyle = cor;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-5, -5 * abre); ctx.lineTo(-5, 5 * abre); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, -5 * abre); ctx.lineTo(5, 5 * abre); ctx.closePath(); ctx.fill();
    }

    /* ---------- Halloween: fantasminha e bando de morcegos ---------- */

    registrar({
      id: 'halloween',
      nome: 'Halloween',
      cor: '#ef6a1a',
      descricao: 'Um fantasminha seguido por um bando de morcegos',
      quando: { de: '27/10', ate: '31/10' },
      opcoes: {},
      corrente: [0, 38, 28, 28, 28, 28],

      desenharSegmento(ctx, i, mundo) {
        if (i === 0) halloweenFantasma(ctx, mundo.cadeia[0], mundo.t);
        else halloweenMorcego(ctx, mundo.t * 14 + i * 1.7);
      },
    });

    function halloweenFantasma(ctx, seg, t) {
      // desfaz a rotação do núcleo: o fantasma fica sempre em pé, só vira de lado
      if (Math.cos(seg.a) < 0) ctx.scale(1, -1);
      ctx.rotate(-seg.a);
      if (seg.f < 0) ctx.scale(-1, 1);
      ctx.rotate(Math.sin(t * 3) * 0.08);
      ctx.beginPath();
      ctx.moveTo(-15, 4);
      ctx.bezierCurveTo(-17, -30, 17, -30, 15, 4);
      ctx.lineTo(15, 16);
      for (let k = 0; k < 4; k++) {
        const x0 = 15 - k * 7.5, onda = Math.sin(t * 8 + k) * 2;
        ctx.quadraticCurveTo(x0 - 3.75, 22 + onda, x0 - 7.5, 16);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill();
      ctx.strokeStyle = '#9a9aa8'; ctx.lineWidth = 1.5; ctx.stroke();
      elipse(ctx, -5, -8, 2.6, 3.6, 0, '#26263a');
      elipse(ctx, 6, -8, 2.6, 3.6, 0, '#26263a');
      elipse(ctx, 1, 1, 2.6, 3.2 + Math.sin(t * 4) * 0.8, 0, '#26263a');
      elipse(ctx, -9, -2, 2.5, 1.5, 0, 'rgba(239,106,26,.35)');
      elipse(ctx, 10, -2, 2.5, 1.5, 0, 'rgba(239,106,26,.35)');
    }

    function halloweenMorcego(ctx, fase) {
      const bate = Math.sin(fase);
      ctx.fillStyle = '#2b2b3a';
      for (const lado of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.quadraticCurveTo(-4, lado * (8 + bate * 6), -6, lado * (16 + bate * 4));
        ctx.quadraticCurveTo(-1, lado * (12 + bate * 4), 1, lado * (15 + bate * 4));
        ctx.quadraticCurveTo(3, lado * (10 + bate * 4), 6, lado * (12 + bate * 3));
        ctx.quadraticCurveTo(4, lado * (6 + bate * 3), 4, 0);
        ctx.closePath(); ctx.fill();
      }
      elipse(ctx, 0, 0, 6, 3.5, 0, '#2b2b3a');
      elipse(ctx, 6, 0, 3, 3, 0, '#2b2b3a');
      ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(8, -5); ctx.lineTo(8.5, -1.5); ctx.moveTo(6, 2); ctx.lineTo(8, 5); ctx.lineTo(8.5, 1.5); ctx.fill();
      ctx.fillStyle = '#ffb703';
      ctx.beginPath(); ctx.arc(7.5, -1, 0.8, 0, Math.PI * 2); ctx.arc(7.5, 1, 0.8, 0, Math.PI * 2); ctx.fill();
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

    /* ---------- Natal: trenó com renas e rastro de estrelas ---------- */

    registrar({
      id: 'natal',
      nome: 'Natal',
      cor: '#d62839',
      descricao: 'Trenó com renas e rastro de estrelas',
      quando: { de: '01/12', ate: '25/12' },
      opcoes: { presentes: false },
      corrente: [0, 58, 58, 82], // 3 renas + trenó

      iniciar(mundo) {
        // Rédeas: do trenó até o peito de cada rena, atrás de tudo.
        mundo.objetos.push({
          passo: () => true,
          desenhar(ctx, m) {
            const c = m.cadeia, n = c.length - 1, e = m.escala, bob = i => Math.sin(m.t * 6 + i) * 2;
            const [hx, hy0] = paraMundo(c[n], 17, -22, e), hy = hy0 + bob(n);
            ctx.strokeStyle = 'rgba(255,209,102,.8)';
            ctx.lineWidth = 1.3;
            for (let i = 0; i < n; i++) {
              const [cx, cy0] = paraMundo(c[i], 14, -4, e), cy = cy0 + bob(i);
              ctx.beginPath();
              ctx.moveTo(hx, hy);
              ctx.quadraticCurveTo((hx + cx) / 2, (hy + cy) / 2 + 10 * e, cx, cy);
              ctx.stroke();
            }
          },
        });
      },

      quadro(mundo) {
        const treno = mundo.cadeia[mundo.cadeia.length - 1];
        const [ex, ey] = paraMundo(treno, -44, 8, mundo.escala);
        for (let k = 0; k < 2; k++) mundo.objetos.push(estrelinha(ex + aleatorio(-4, 4), ey + aleatorio(-4, 4)));
      },

      desenharSegmento(ctx, i, mundo) {
        if (i === mundo.cadeia.length - 1) desenharTreno(ctx);
        else desenharRena(ctx, i, mundo.t);
      },

      aoClicar(x, y, mundo) {
        if (!mundo.opcoes.presentes) return;
        const c = mundo.cadeia, treno = c[c.length - 1];
        const [gx, gy] = paraMundo(treno, -27, -24, mundo.escala);
        mundo.objetos.push(presente(gx, gy, (c[0].x - c[0].px) * 0.6, mundo));
      },
    });

    function estrelinha(x, y) {
      return {
        x, y, vx: aleatorio(-0.6, 0.6), vy: aleatorio(-0.2, 0.8), vida: 1, tam: aleatorio(1, 3),
        cor: Math.random() < 0.6 ? '245,180,0' : '90,160,230',
        passo() { this.x += this.vx; this.y += this.vy; this.vida -= 0.016; return this.vida > 0; },
        desenhar(ctx, m) {
          ctx.save();
          ctx.fillStyle = `rgba(${this.cor},${this.vida})`;
          if (this.tam > 2.4) {
            ctx.translate(this.x, this.y);
            ctx.rotate(m.t * 2);
            ctx.fillRect(-this.tam * 1.5, -0.6, this.tam * 3, 1.2);
            ctx.fillRect(-0.6, -this.tam * 1.5, 1.2, this.tam * 3);
          } else {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.tam, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        },
      };
    }

    const CORES_NATAL = ['#d62839', '#2f9e5a', '#4cc9f0', '#c77dff', '#ffd166'];
    const corNatal = () => CORES_NATAL[Math.floor(Math.random() * CORES_NATAL.length)];

    function presente(x, y, vx, mundo) {
      const s = aleatorio(16, 24) * mundo.escala;
      const cor = corNatal(), fita = corNatal();
      return {
        x, y, vx, vy: -2, rot: 0, vr: aleatorio(-0.15, 0.15), quiques: 0, parado: 0,
        passo(m) {
          const chao = m.altura - 12;
          if (this.parado) return ++this.parado < 600;
          this.vy += 0.35; this.x += this.vx; this.y += this.vy; this.vx *= 0.99; this.rot += this.vr;
          if (this.y > chao - s / 2) {
            this.y = chao - s / 2; this.vy *= -0.42; this.vx *= 0.6; this.vr *= 0.5; this.quiques++;
            if (this.quiques === 1) for (let i = 0; i < 46; i++) m.objetos.push(confete(this.x, this.y, i));
            if (this.quiques >= 3 || Math.abs(this.vy) < 1) { this.parado = 1; this.rot = 0; }
          }
          return true;
        },
        desenhar(ctx) {
          ctx.save();
          ctx.translate(this.x, this.y);
          ctx.rotate(this.rot);
          if (this.parado > 480) ctx.globalAlpha = Math.max(0, (600 - this.parado) / 120);
          ctx.fillStyle = cor; ctx.fillRect(-s / 2, -s / 2, s, s);
          ctx.fillStyle = fita === cor ? '#ffd166' : fita;
          ctx.fillRect(-s * 0.1, -s / 2, s * 0.2, s);
          ctx.fillRect(-s / 2, -s * 0.1, s, s * 0.2);
          ctx.beginPath();
          ctx.ellipse(-s * 0.18, -s / 2 - 3, s * 0.2, s * 0.12, 0.5, 0, Math.PI * 2);
          ctx.ellipse(s * 0.18, -s / 2 - 3, s * 0.2, s * 0.12, -0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        },
      };
    }

    function confete(x, y, i) {
      return {
        x, y, vx: aleatorio(-5, 5), vy: aleatorio(-9, -3), r: aleatorio(0, 6), vr: aleatorio(-0.3, 0.3),
        vida: 1, cor: CORES_NATAL[i % CORES_NATAL.length], frente: true,
        passo() { this.vy += 0.22; this.vx *= 0.98; this.x += this.vx; this.y += this.vy; this.r += this.vr; this.vida -= 0.01; return this.vida > 0; },
        desenhar(ctx) {
          ctx.save();
          ctx.translate(this.x, this.y); ctx.rotate(this.r);
          ctx.globalAlpha = Math.max(this.vida, 0); ctx.fillStyle = this.cor;
          ctx.fillRect(-4, -2, 8, 4);
          ctx.restore();
        },
      };
    }

    function desenharRena(ctx, i, t) {
      const g = t * 13 + i * 1.4;
      ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      for (const [lx, ph] of [[-15, 0], [-9, Math.PI], [11, Math.PI * 0.5], [17, Math.PI * 1.5]]) {
        const s = Math.sin(g + ph);
        ctx.beginPath(); ctx.moveTo(lx, 5); ctx.lineTo(lx + s * 8, 16); ctx.lineTo(lx + s * 11, 23); ctx.stroke();
      }
      elipse(ctx, -22, -5, 4.5, 3.5, 0, '#f4f8ff');
      elipse(ctx, 0, 0, 22, 11, 0, '#9a6634');
      elipse(ctx, 3, 4, 14, 5, 0, '#c99a64');
      ctx.strokeStyle = '#9a6634'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(13, -3); ctx.lineTo(23, -15); ctx.stroke();
      ctx.strokeStyle = '#e8d3a8'; ctx.lineWidth = 2.2; ctx.beginPath();
      ctx.moveTo(23, -22); ctx.lineTo(18, -38); ctx.moveTo(20, -31); ctx.lineTo(12, -36); ctx.moveTo(19, -35); ctx.lineTo(22, -42);
      ctx.moveTo(27, -23); ctx.lineTo(30, -38); ctx.moveTo(29, -32); ctx.lineTo(37, -36);
      ctx.stroke();
      elipse(ctx, 28, -18, 10, 6.5, -0.15, '#a8703a');
      elipse(ctx, 21, -24, 4.5, 2, -0.7, '#7a4f26');
      ctx.fillStyle = '#120a04'; ctx.beginPath(); ctx.arc(28, -20, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d62839'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(11, -9); ctx.lineTo(17, 3); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(15, 0, 2.6, 0, Math.PI * 2); ctx.fill();
      if (i === 0) { // Rudolph
        ctx.fillStyle = `rgba(255,60,60,${0.35 + Math.sin(t * 5) * 0.15})`;
        ctx.beginPath(); ctx.arc(37.5, -17, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff2b2b'; ctx.beginPath(); ctx.arc(37.5, -17, 3.8, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#2b1a0e'; ctx.beginPath(); ctx.arc(37, -17, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    function desenharTreno(ctx) {
      // saco de presentes
      elipse(ctx, -27, -24, 15, 17, -0.2, '#2f6b3a');
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-31, -41, 8, 4);
      // Papai Noel
      elipse(ctx, -6, -21, 14, 16, 0, '#d62839');
      ctx.fillStyle = '#f4f8ff'; ctx.fillRect(-9, -36, 6, 22);
      ctx.fillStyle = '#f2c7a5'; ctx.beginPath(); ctx.arc(-2, -42, 8, 0, Math.PI * 2); ctx.fill();
      elipse(ctx, 1, -35, 8, 8, 0, '#f4f8ff');
      ctx.fillStyle = '#d62839'; ctx.beginPath();
      ctx.moveTo(-10, -46); ctx.lineTo(7, -46); ctx.quadraticCurveTo(-4, -62, -17, -58); ctx.closePath(); ctx.fill();
      elipse(ctx, -1.5, -46, 9.5, 3.2, 0, '#f4f8ff');
      ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.arc(-17, -58, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#120a04'; ctx.beginPath(); ctx.arc(1, -43, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d62839'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(15, -22); ctx.stroke();
      ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(17, -22, 3.6, 0, Math.PI * 2); ctx.fill();
      // trenó
      const gr = ctx.createLinearGradient(0, -30, 0, 6);
      gr.addColorStop(0, '#ff4b5c'); gr.addColorStop(1, '#9c1424');
      ctx.fillStyle = gr; ctx.beginPath();
      ctx.moveTo(-44, -32); ctx.quadraticCurveTo(-48, 2, -28, 4); ctx.lineTo(22, 4);
      ctx.quadraticCurveTo(36, 4, 35, -9); ctx.quadraticCurveTo(34, -17, 26, -14);
      ctx.lineTo(14, -10); ctx.lineTo(-32, -10); ctx.lineTo(-34, -32); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(-28, 4); ctx.lineTo(-28, 14); ctx.moveTo(16, 4); ctx.lineTo(16, 14);
      ctx.moveTo(-42, 14); ctx.lineTo(32, 14); ctx.quadraticCurveTo(46, 14, 44, 3); ctx.quadraticCurveTo(42, -3, 37, 1);
      ctx.stroke();
    }

    rodarBloco(Object.keys(QUANDO).map(id => ({ id, quando: QUANDO[id], opcoes: OPCOES[id] || {} })));
  } catch (e) {
    try { if (window.__animaSazonalErro) window.__animaSazonalErro(e); } catch (_) {}
  }
})();
