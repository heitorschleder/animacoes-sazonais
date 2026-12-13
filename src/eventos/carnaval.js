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
