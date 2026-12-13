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
