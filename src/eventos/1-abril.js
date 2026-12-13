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
