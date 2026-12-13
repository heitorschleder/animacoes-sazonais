/* ---------- Ano Novo: fogos de artifício saindo do cursor ---------- */

const CORES_FOGOS = ['#e63946', '#f4a261', '#2a9d8f', '#7b2cbf', '#ffb703', '#118ab2'];

registrar({
  id: 'ano-novo',
  nome: 'Ano Novo',
  cor: '#c9a227',
  descricao: 'Fogos de artifício saindo do cursor',
  quando: { de: '31/12', ate: '02/01' },
  opcoes: {},

  iniciar(mundo) { mundo.proximoFoguete = 0.3; },

  quadro(mundo) {
    const [x, y] = alvoAtual(mundo);
    // faíscas douradas no cursor
    if (Math.random() < 0.6) mundo.objetos.push(fogosFaisca(x + aleatorio(-3, 3), y + aleatorio(-3, 3), aleatorio(-1, 1), aleatorio(-1, 0.5), '#e0a800', 0.03));
    if (mundo.t >= mundo.proximoFoguete) {
      mundo.proximoFoguete = mundo.t + aleatorio(0.5, 0.9);
      mundo.objetos.push(fogosFoguete(x, y, mundo));
    }
  },
});

function fogosFaisca(x, y, vx, vy, cor, perda) {
  return {
    x, y, vx, vy, vida: 1, frente: true,
    passo() { this.vy += 0.06; this.vx *= 0.97; this.x += this.vx; this.y += this.vy; this.vida -= perda; return this.vida > 0; },
    desenhar(ctx) {
      ctx.globalAlpha = Math.max(this.vida, 0);
      ctx.fillStyle = cor;
      ctx.beginPath(); ctx.arc(this.x, this.y, 2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    },
  };
}

function fogosFoguete(x, y, mundo) {
  const cor = CORES_FOGOS[Math.floor(Math.random() * CORES_FOGOS.length)];
  return {
    x, y, vx: aleatorio(-1.2, 1.2), vy: aleatorio(-7, -5.5), tempo: 0,
    passo(m) {
      this.vy += 0.12; this.x += this.vx; this.y += this.vy; this.tempo++;
      m.objetos.push(fogosFaisca(this.x, this.y, aleatorio(-0.4, 0.4), aleatorio(0, 0.6), '#c98a00', 0.06));
      if (this.vy > -1 || this.y < 20) {
        const n = 36, forca = aleatorio(2.5, 4) * Math.max(m.escala, 0.7);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          m.objetos.push(fogosFaisca(this.x, this.y, Math.cos(a) * forca * aleatorio(0.7, 1), Math.sin(a) * forca * aleatorio(0.7, 1), cor, 0.018));
        }
        return false;
      }
      return true;
    },
    desenhar(ctx) {
      ctx.fillStyle = cor;
      ctx.beginPath(); ctx.arc(this.x, this.y, 3, 0, Math.PI * 2); ctx.fill();
    },
  };
}
