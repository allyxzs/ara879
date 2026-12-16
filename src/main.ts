#!/usr/bin/env node
// CLI do ARA 879 — Board Games Design (Node 22+, type stripping).
import { readFileSync, writeFileSync } from "node:fs";
import { graficoSvg } from "./grafico.ts";
import { JOGO_DEMO, playtest, resumoRegras, tabuleiroSvg, textoDemo, validarJogo } from "./jogo.ts";
import type { Jogo } from "./jogo.ts";
import { servir } from "./servidor.ts";

const USO = `ARA 879 · Board Games Design — do protótipo à caixa (local, sem nuvem)

Uso:
  ara879 demo                          demonstração determinística
  ara879 prototipo <jogo.json>         regras + componentes + custo + playtest
  ara879 tabuleiro [jogo.json] [--svg arquivo.svg]  tabuleiro paramétrico
  ara879 playtest [--semente N] [jogo.json]         partida simulada
  ara879 grafico [arquivo.svg]         gráfico determinístico
  ara879 serve [--porta N]             caixa web em 127.0.0.1:8790
  ara879 --version`;

function lerJogo(caminho?: string): Jogo {
  if (!caminho) return JOGO_DEMO;
  return validarJogo(JSON.parse(readFileSync(caminho, "utf-8")));
}
function flag(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}
function arquivoJson(args: string[]): string | undefined {
  return args.find((a) => a.endsWith(".json"));
}

const args = process.argv.slice(2);
const cmd = args[0] ?? "demo";
try {
  switch (cmd) {
    case "--version": case "-V": console.log("ara879 1.0.0"); break;
    case "--help": case "-h": case "ajuda": console.log(USO); break;
    case "demo": process.stdout.write(textoDemo()); break;
    case "prototipo": {
      const jogo = lerJogo(arquivoJson(args.slice(1)));
      const pt = playtest(jogo, 879);
      console.log(resumoRegras(jogo).trimEnd());
      console.log(`\nPlaytest (semente 879): ${pt.turnos} turnos, vencedor jogador ${pt.vencedor + 1}, posições ${pt.posicoesFinais.join(", ")}, ~${pt.duracaoEstimadaMin} min`);
      break;
    }
    case "tabuleiro": {
      const jogo = lerJogo(arquivoJson(args.slice(1)));
      const svg = tabuleiroSvg(jogo);
      const destino = flag(args, "--svg");
      if (destino) { writeFileSync(destino, svg); console.log(`tabuleiro de ${jogo.nome} gravado em ${destino}`); }
      else process.stdout.write(svg);
      break;
    }
    case "playtest": {
      const jogo = lerJogo(arquivoJson(args.slice(1)));
      const semente = Number(flag(args, "--semente") ?? 879);
      const pt = playtest(jogo, semente);
      console.log(`playtest de ${jogo.nome} (semente ${semente}): ${pt.turnos} turnos, vencedor jogador ${pt.vencedor + 1}, posições finais ${pt.posicoesFinais.join(", ")}, duração estimada ~${pt.duracaoEstimadaMin} min`);
      break;
    }
    case "grafico": {
      const svg = graficoSvg();
      if (args[1]) { writeFileSync(args[1], svg); console.log(`gráfico gravado em ${args[1]}`); }
      else process.stdout.write(svg);
      break;
    }
    case "serve": servir(Number(flag(args, "--porta") ?? 8790)); break;
    default: console.error(`comando desconhecido: ${cmd}\n`); console.log(USO); process.exit(1);
  }
} catch (e) {
  console.error(`erro: ${(e as Error).message}`);
  process.exit(1);
}
