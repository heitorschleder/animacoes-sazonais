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
