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
