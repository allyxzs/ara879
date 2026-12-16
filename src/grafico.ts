// Gráfico determinístico: a corrida do playtest da demo, turno a turno.
import { JOGO_DEMO, escapar, playtest } from "./jogo.ts";

const CORES = ["#44583c", "#c0392b", "#33658a", "#d9a441"];
const NOMES = ["barco verde", "barco vermelho", "barco azul", "barco amarelo"];

export function graficoSvg(): string {
  const pt = playtest(JOGO_DEMO, 879);
  const w = 820, h = 460, x0 = 60, y0 = 392, largura = 700, altura = 300;
  const maxTurno = Math.max(pt.turnos, 1);
  const alvo = JOGO_DEMO.casas;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n<rect width="100%" height="100%" fill="#f3e9d2"/>\n`;
  s += `<text x="40" y="42" font-family="Georgia,serif" font-size="22" font-weight="bold" fill="#33241a">ARA 879 · Board Games — a corrida do Rio Abaixo no playtest</text>\n`;
  s += `<text x="40" y="66" font-family="Georgia,serif" font-size="13" fill="#6b543e">posição de cada barco por turno (semente 879) · a foz fica na casa ${alvo}</text>\n`;
  for (const casa of [0, 10, 20, 30, 40]) {
    const y = y0 - (casa / alvo) * altura;
    s += `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${x0 + largura}" y2="${y.toFixed(1)}" stroke="#c9b48a" stroke-dasharray="3 4"/>\n`;
    s += `<text x="${x0 - 8}" y="${(y + 4).toFixed(1)}" font-family="monospace" font-size="11" text-anchor="end" fill="#6b543e">${casa}</text>\n`;
  }
  for (let p = 0; p < 4; p++) {
    const pontos = pt.historico.map((pos, t) => {
      const x = x0 + ((t + 1) / maxTurno) * largura;
      const y = y0 - (Math.min(pos[p], alvo) / alvo) * altura;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");
    s += `<polyline points="${x0},${y0} ${pontos}" fill="none" stroke="${CORES[p]}" stroke-width="3" stroke-linejoin="round"/>\n`;
    const ultimo = pt.historico[pt.historico.length - 1][p];
    const yFim = y0 - (Math.min(ultimo, alvo) / alvo) * altura;
    s += `<circle cx="${x0 + largura}" cy="${yFim.toFixed(1)}" r="6" fill="${CORES[p]}" stroke="#33241a"/>\n`;
    s += `<text x="${x0 + largura + 12}" y="${(yFim + 4).toFixed(1)}" font-family="Georgia,serif" font-size="12" fill="#33241a">${escapar(NOMES[p])}</text>\n`;
  }
  s += `<line x1="${x0}" y1="${y0}" x2="${x0 + largura}" y2="${y0}" stroke="#33241a" stroke-width="2"/>\n`;
  s += `<text x="${x0}" y="${y0 + 26}" font-family="monospace" font-size="11" fill="#6b543e">turno 1</text>\n`;
  s += `<text x="${x0 + largura}" y="${y0 + 26}" font-family="monospace" font-size="11" text-anchor="end" fill="#6b543e">turno ${pt.turnos}</text>\n`;
  s += `<text x="40" y="${h - 14}" font-family="Georgia,serif" font-size="13" font-style="italic" fill="#6b543e">linhas que se cruzam até o fim = corrida apertada; se uma dispara cedo, o protótipo pede ajuste</text>\n`;
  return s + "</svg>\n";
}
