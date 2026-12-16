import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JOGO_DEMO, custoProducao, playtest, resumoRegras, tabuleiroSvg, textoDemo, validarJogo } from "../src/jogo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("validação aceita a demo e recusa absurdos", () => {
  assert.equal(validarJogo(structuredClone(JOGO_DEMO)).nome, "Rio Abaixo");
  assert.throws(() => validarJogo({ ...JOGO_DEMO, formato: "espiral" }));
  assert.throws(() => validarJogo({ ...JOGO_DEMO, casas: 2 }));
  assert.throws(() => validarJogo({ ...JOGO_DEMO, componentes: [] }));
});

test("custo de produção soma peças e reais", () => {
  const c = custoProducao(JOGO_DEMO);
  assert.equal(c.pecas, 67);
  assert.ok(Math.abs(c.total - 45.84) < 0.001, `total ${c.total}`);
});

test("playtest determinístico termina com vencedor na foz", () => {
  const a = playtest(JOGO_DEMO, 879);
  const b = playtest(JOGO_DEMO, 879);
  assert.deepEqual(a, b);
  assert.ok(a.posicoesFinais[a.vencedor] >= 40);
  assert.ok(a.turnos > 3 && a.turnos < 60);
  assert.equal(a.historico.length, a.turnos);
  const outro = playtest(JOGO_DEMO, 123);
  assert.notDeepEqual(a.historico, outro.historico);
});

test("tabuleiro trilha e grade em SVG", () => {
  const trilha = tabuleiroSvg(JOGO_DEMO);
  assert.ok(trilha.startsWith("<svg") && trilha.includes("trilha de 40 casas") && trilha.includes(">40<"));
  const grade = tabuleiroSvg({ ...JOGO_DEMO, formato: "grade", casas: 8 });
  assert.ok(grade.includes("grade 8×8"));
});

test("regras, demo e gráfico determinísticos", () => {
  assert.ok(resumoRegras(JOGO_DEMO).includes("Preparação:"));
  assert.equal(textoDemo(), textoDemo());
  assert.ok(textoDemo().includes("Playtest simulado"));
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().includes("barco verde"));
});

test("exemplo bate com o jogo demo", () => {
  const j = validarJogo(JSON.parse(readFileSync("exemplo/jogo-demo.json", "utf-8")));
  assert.equal(j.nome, JOGO_DEMO.nome);
  assert.equal(j.componentes.length, JOGO_DEMO.componentes.length);
  assert.equal(custoProducao(j).total, custoProducao(JOGO_DEMO).total);
});
