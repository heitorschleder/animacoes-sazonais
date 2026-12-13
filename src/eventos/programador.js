/* ---------- Dia do Programador: bugs fugindo do cursor ---------- */

registrar({
  id: 'programador',
  nome: 'Dia do Programador',
  cor: '#1f9d6b',
  descricao: 'Bugs andando pela tela e fugindo do cursor',
  quando: { regra: 'programador', diasAntes: 0, diasDepois: 0 },
  opcoes: { pegarBugs: false },

  iniciar(mundo) {
    const n = Math.round(8 * Math.max(mundo.escala, 0.6));
    for (let k = 0; k < n; k++) mundo.objetos.push(programadorBug(aleatorio(20, mundo.largura - 20), aleatorio(20, mundo.altura - 20)));
  },

  quadro(mundo) {
    const vivos = mundo.objetos.filter(o => o.bug && !o.pego).length;
    if (vivos < Math.round(8 * Math.max(mundo.escala, 0.6)) && Math.random() < 0.01) {
      const borda = Math.random() < 0.5;
      mundo.objetos.push(programadorBug(borda ? 5 : mundo.largura - 5, aleatorio(20, mundo.altura - 20)));
    }
  },

  aoClicar(x, y, mundo) {
    if (!mundo.opcoes.pegarBugs) return;
    const alvo = mundo.objetos.find(o => o.bug && !o.pego && Math.hypot(o.x - x, o.y - y) < 30 * mundo.escala);
    if (alvo) alvo.pego = 1;
  },
});

function programadorBug(x, y) {
  return {
    bug: true, x, y, ang: aleatorio(0, Math.PI * 2), vel: aleatorio(0.6, 1.1), passoPerna: aleatorio(0, 6), pego: 0, frente: true,
    passo(m) {
      if (this.pego) { this.pego += 0.02; this.y -= 0.6; return this.pego < 2; }
      const [mx, my] = alvoAtual(m);
      const dx = this.x - mx, dy = this.y - my, d = Math.hypot(dx, dy);
      let v = this.vel;
      if (d < 110 * Math.max(m.escala, 0.6) && !m.mouse.parado) {
        const fuga = Math.atan2(dy, dx);
        let da = fuga - this.ang;
        while (da > Math.PI) da -= 2 * Math.PI;
        while (da < -Math.PI) da += 2 * Math.PI;
        this.ang += da * 0.3; v = 3.2;
      } else this.ang += aleatorio(-0.15, 0.15);
      this.x += Math.cos(this.ang) * v; this.y += Math.sin(this.ang) * v;
      if (this.x < 8 || this.x > m.largura - 8) { this.ang = Math.PI - this.ang; this.x = limitar(this.x, 8, m.largura - 8); }
      if (this.y < 8 || this.y > m.altura - 8) { this.ang = -this.ang; this.y = limitar(this.y, 8, m.altura - 8); }
      this.passoPerna += v * 0.5;
      return true;
    },
    desenhar(ctx, m) {
      ctx.save();
      ctx.translate(this.x, this.y);
      const e = Math.max(m.escala, 0.6);
      if (this.pego) {
        ctx.globalAlpha = Math.max(0, 2 - this.pego);
        ctx.font = `700 ${Math.round(14 * e)}px system-ui, sans-serif`;
        ctx.fillStyle = '#1f9d6b';
        ctx.fillText('✓ fix', -14 * e, 0);
        ctx.restore();
        return;
      }
      ctx.rotate(this.ang); ctx.scale(e, e);
      ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      for (const [px, lado, fase] of [[-4, 1, 0], [0, 1, 2], [4, 1, 4], [-4, -1, 3], [0, -1, 5], [4, -1, 1]]) {
        const s = Math.sin(this.passoPerna + fase) * 2.5;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px + s, lado * 9); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(9, -2); ctx.lineTo(14, -6); ctx.moveTo(9, 2); ctx.lineTo(14, 6); ctx.stroke();
      elipse(ctx, 0, 0, 8, 6, 0, '#1f6e4a');
      ctx.strokeStyle = '#0f3d28'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(6, 0); ctx.stroke();
      elipse(ctx, 8, 0, 3.5, 3.5, 0, '#2b2b2b');
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.arc(-3, -3, 1.3, 0, Math.PI * 2); ctx.arc(-3, 3, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
  };
}
