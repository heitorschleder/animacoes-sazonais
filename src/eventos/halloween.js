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
