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
