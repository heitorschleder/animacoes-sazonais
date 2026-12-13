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
