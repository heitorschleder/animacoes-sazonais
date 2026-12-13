/* ---------- datas: quando cada animação aparece ---------- */

function somaDias(data, n) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() + n);
}

// Domingo de Páscoa (algoritmo gregoriano anônimo, Meeus/Jones/Butcher).
function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const x = h + l - 7 * m + 114;
  return new Date(ano, Math.floor(x / 31) - 1, (x % 31) + 1);
}

// n-ésimo dia da semana do mês (mes0: 0-11, diaSemana: 0 = domingo).
function nesimoDiaSemana(ano, mes0, diaSemana, n) {
  const primeiro = new Date(ano, mes0, 1).getDay();
  return new Date(ano, mes0, 1 + ((diaSemana - primeiro + 7) % 7) + 7 * (n - 1));
}

function dataBase(regra, ano) {
  switch (regra) {
    case 'pascoa': return pascoa(ano);
    case 'carnaval': return somaDias(pascoa(ano), -47);
    case 'maes': return nesimoDiaSemana(ano, 4, 0, 2);
    case 'pais': return nesimoDiaSemana(ano, 7, 0, 2);
    case 'black-friday': return somaDias(nesimoDiaSemana(ano, 10, 4, 4), 1);
    case 'programador': return somaDias(new Date(ano, 0, 1), 255);
  }
  return null;
}

function lerDiaMes(texto, ano) {
  const [d, m] = String(texto).split('/').map(Number);
  return new Date(ano, m - 1, d);
}

// Janelas [início, fim] que começam em `ano`; fim = meia-noite do último dia (o dia todo conta).
function janelas(quando, ano) {
  if (!quando || quando === 'sempre') return [];
  if (quando.regra) {
    const base = dataBase(quando.regra, ano);
    if (!base) return [];
    return [[somaDias(base, -(quando.diasAntes || 0)), somaDias(base, quando.diasDepois || 0)]];
  }
  const inicio = lerDiaMes(quando.de, ano);
  let fim = lerDiaMes(quando.ate, ano);
  if (fim < inicio) fim = lerDiaMes(quando.ate, ano + 1);
  return [[inicio, fim]];
}

function janelaAtiva(quando, data) {
  if (quando === 'sempre') return [new Date(0), new Date(8.64e15)];
  const hoje = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  const ano = hoje.getFullYear();
  for (const j of [...janelas(quando, ano - 1), ...janelas(quando, ano)])
    if (hoje >= j[0] && hoje <= j[1]) return j;
  return null;
}
