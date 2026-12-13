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
