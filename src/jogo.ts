// Núcleo do ARA 879 — Board Games Design: tabuleiro paramétrico,
// lista de componentes com custo de produção, playtest simulado com
// semente e resumo de regras. Zero dependências.

export interface Jogo {
  nome: string;
  jogadores: number; // máximo
  formato: "trilha" | "grade";
  casas: number; // trilha: nº de casas; grade: lado x lado
  dado: number; // faces do dado de movimento
  componentes: { item: string; quantidade: number; material: string; custoUnitario: number }[];
  objetivo: string;
  regras: string[];
}

export function validarJogo(bruto: unknown): Jogo {
  const j = bruto as Jogo;
  if (!j || typeof j.nome !== "string" || !j.nome) throw new Error("jogo sem nome");
  if (!Number.isInteger(j.jogadores) || j.jogadores < 1 || j.jogadores > 12)
    throw new Error("jogadores deve ficar entre 1 e 12");
  if (j.formato !== "trilha" && j.formato !== "grade") throw new Error('formato deve ser "trilha" ou "grade"');
  if (!Number.isInteger(j.casas) || j.casas < 6 || j.casas > 400) throw new Error("casas deve ficar entre 6 e 400");
  if (j.formato === "grade" && (j.casas < 3 || j.casas > 20)) throw new Error("grade: casas é o lado, entre 3 e 20");
  if (!Number.isInteger(j.dado) || j.dado < 2 || j.dado > 100) throw new Error("dado deve ter entre 2 e 100 faces");
  if (!Array.isArray(j.componentes) || j.componentes.length === 0) throw new Error("jogo sem componentes");
  for (const c of j.componentes) {
    if (!c.item || !(c.quantidade > 0) || !(c.custoUnitario >= 0))
      throw new Error(`componente inválido: ${JSON.stringify(c)}`);
  }
  if (!Array.isArray(j.regras)) j.regras = [];
  if (typeof j.objetivo !== "string") j.objetivo = "vencer a partida";
  return j;
}

export function custoProducao(j: Jogo): { total: number; pecas: number; porItem: { item: string; subtotal: number }[] } {
  const porItem = j.componentes.map((c) => ({ item: c.item, subtotal: c.quantidade * c.custoUnitario }));
  return {
    total: porItem.reduce((s, p) => s + p.subtotal, 0),
    pecas: j.componentes.reduce((s, c) => s + c.quantidade, 0),
    porItem,
  };
}

// RNG determinístico (mulberry32) para o playtest ser auditável.
export function rng(semente: number): () => number {
  let a = (semente >>> 0) || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Playtest {
  semente: number;
  turnos: number;
  vencedor: number; // índice do jogador
  posicoesFinais: number[];
  historico: number[][]; // posição de cada jogador ao fim de cada turno
  duracaoEstimadaMin: number;
}

// Playtest simulado de trilha: jogadores rolam o dado e avançam; casas
// especiais a cada 7 (atalho +3) e a cada 11 (lama -2) testam o ritmo.
// Em grade, o alvo é casas*casa; o movimento é o mesmo (protótipo rápido).
export function playtest(j: Jogo, semente = 879, jogadores = Math.min(j.jogadores, 4)): Playtest {
  const alvo = j.formato === "grade" ? j.casas * j.casas : j.casas;
  const rand = rng(semente);
  const pos = Array.from({ length: jogadores }, () => 0);
  const historico: number[][] = [];
  let vencedor = -1;
  let turno = 0;
  while (vencedor < 0 && turno < 500) {
    turno++;
    for (let p = 0; p < jogadores; p++) {
      const rolagem = 1 + Math.floor(rand() * j.dado);
      pos[p] += rolagem;
      if (pos[p] % 7 === 0 && pos[p] < alvo) pos[p] += 3; // atalho da ponte
      if (pos[p] % 11 === 0 && pos[p] < alvo) pos[p] = Math.max(0, pos[p] - 2); // lama
      if (pos[p] >= alvo) { vencedor = p; break; }
    }
    historico.push([...pos]);
  }
  return {
    semente, turnos: turno, vencedor: Math.max(vencedor, 0),
    posicoesFinais: pos, historico,
    duracaoEstimadaMin: Math.round(turno * jogadores * 0.6),
  };
}

const PALETA = ["#e8dcc0", "#d9c9a3", "#b7c9a8", "#e5b98a", "#a8c3cf", "#d9a3a3"];

export function tabuleiroSvg(j: Jogo): string {
  if (j.formato === "grade") {
    const lado = j.casas, c = 44, margem = 30;
    const w = margem * 2 + lado * c, h = w + 54;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n<rect width="100%" height="100%" fill="#f3e9d2"/>\n`;
    s += `<text x="${margem}" y="34" font-family="Georgia,serif" font-size="19" font-weight="bold" fill="#33241a">${escapar(j.nome)} — grade ${lado}×${lado}</text>\n`;
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
      const cor = PALETA[(x + y * 2) % PALETA.length];
      s += `<rect x="${margem + x * c}" y="${48 + y * c}" width="${c}" height="${c}" fill="${cor}" stroke="#8a7355"/>\n`;
    }
    return s + "</svg>\n";
  }
  // trilha serpenteante
  const porLinha = 10, c = 62, margem = 30;
  const linhas = Math.ceil(j.casas / porLinha);
  const w = margem * 2 + porLinha * c, h = 70 + linhas * c + 16;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n<rect width="100%" height="100%" fill="#f3e9d2"/>\n`;
  s += `<text x="${margem}" y="36" font-family="Georgia,serif" font-size="19" font-weight="bold" fill="#33241a">${escapar(j.nome)} — trilha de ${j.casas} casas</text>\n`;
  for (let i = 0; i < j.casas; i++) {
    const linha = Math.floor(i / porLinha);
    const colunaBruta = i % porLinha;
    const coluna = linha % 2 === 0 ? colunaBruta : porLinha - 1 - colunaBruta;
    const x = margem + coluna * c, y = 56 + linha * c;
    const especial = i === 0 ? "#7fb069" : i === j.casas - 1 ? "#c0392b"
      : (i + 1) % 7 === 0 ? "#e8b34b" : (i + 1) % 11 === 0 ? "#8a7355" : PALETA[i % PALETA.length];
    s += `<rect x="${x + 3}" y="${y + 3}" width="${c - 6}" height="${c - 6}" rx="10" fill="${especial}" stroke="#33241a" stroke-width="1.5"/>\n`;
    s += `<text x="${x + c / 2}" y="${y + c / 2 + 5}" font-family="monospace" font-size="15" font-weight="bold" text-anchor="middle" fill="#33241a">${i + 1}</text>\n`;
  }
  return s + "</svg>\n";
}

export function resumoRegras(j: Jogo): string {
  const custo = custoProducao(j);
  const linhas = [
    `${j.nome} — resumo de regras (protótipo)`,
    `Jogadores: 2 a ${j.jogadores} · tabuleiro: ${j.formato === "grade" ? `grade ${j.casas}×${j.casas}` : `trilha de ${j.casas} casas`} · dado d${j.dado}`,
    `Objetivo: ${j.objetivo}`,
    "",
    "Preparação:",
    ...j.componentes.map((c) => `  - ${c.quantidade}× ${c.item} (${c.material})`),
    "",
    "Como joga:",
    ...(j.regras.length ? j.regras.map((r, i) => `  ${i + 1}. ${r}`) : ["  1. Role o dado, avance e resolva a casa."]),
    "",
    `Caixa: ${custo.pecas} peças · custo estimado de produção R$ ${custo.total.toFixed(2)} por cópia`,
  ];
  return linhas.join("\n") + "\n";
}

export function escapar(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export const JOGO_DEMO: Jogo = {
  nome: "Rio Abaixo",
  jogadores: 4,
  formato: "trilha",
  casas: 40,
  dado: 6,
  objetivo: "ser o primeiro barco a chegar à foz (casa 40)",
  componentes: [
    { item: "tabuleiro dobrável", quantidade: 1, material: "papelão rígido", custoUnitario: 18.5 },
    { item: "barquinhos de madeira", quantidade: 4, material: "pinus pintado", custoUnitario: 2.4 },
    { item: "dado d6", quantidade: 1, material: "resina", custoUnitario: 1.2 },
    { item: "cartas de correnteza", quantidade: 36, material: "couché 300g", custoUnitario: 0.18 },
    { item: "fichas de peixe", quantidade: 24, material: "papelão", custoUnitario: 0.09 },
    { item: "caixa com insert", quantidade: 1, material: "papelão", custoUnitario: 7.9 },
  ],
  regras: [
    "Na sua vez, role o d6 e avance o barquinho.",
    "Casa dourada (múltipla de 7): a ponte empurra você 3 casas rio abaixo.",
    "Casa de lama (múltipla de 11): volte 2 casas e perca o fôlego.",
    "Ao cruzar um adversário, roube 1 ficha de peixe dele.",
    "Quem chegar à foz primeiro vence; peixes desempatam.",
  ],
};

export function textoDemo(): string {
  const j = JOGO_DEMO;
  const pt = playtest(j, 879);
  const custo = custoProducao(j);
  const nomes = ["barco verde", "barco vermelho", "barco azul", "barco amarelo"];
  return [
    "ARA 879 · Board Games Design — demo (dados fictícios, 2026-12-16)",
    "",
    resumoRegras(j).trimEnd(),
    "",
    `Playtest simulado (semente 879, 4 jogadores): ${pt.turnos} turnos, venceu o ${nomes[pt.vencedor]} (posições finais ${pt.posicoesFinais.join(", ")}), duração estimada ~${pt.duracaoEstimadaMin} min`,
    `Produção: ${custo.pecas} peças, R$ ${custo.total.toFixed(2)} por cópia — a caixa cabe no orçamento do protótipo.`,
    "",
  ].join("\n");
}
