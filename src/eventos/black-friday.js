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
