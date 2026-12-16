import assert from "node:assert/strict";
import test from "node:test";
import { criarServidor } from "../src/servidor.ts";

test("servidor health, demo, playtest, protótipo e página", async () => {
  const srv = criarServidor();
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const porta = (srv.address() as { port: number }).port;
  const base = `http://127.0.0.1:${porta}`;
  try {
    const health = await (await fetch(`${base}/api/health`)).json() as any;
    assert.equal(health.ok, true);
    assert.equal(health.agente, "ara879");
    assert.equal(health.porta, 8790);
    const demo = await (await fetch(`${base}/api/demo`)).json() as any;
    assert.equal(demo.jogo.nome, "Rio Abaixo");
    assert.ok(demo.tabuleiroSvg.includes("<svg"));
    const pagina = await (await fetch(`${base}/`)).text();
    assert.ok(pagina.includes("caixa aberta") || pagina.includes("Rio Abaixo"));
    const pt = await (await fetch(`${base}/api/playtest`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ semente: 879 }),
    })).json() as any;
    assert.equal(pt.ok, true);
    assert.ok(pt.playtest.turnos > 0);
    const proto = await (await fetch(`${base}/api/prototipo`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ jogo: demo.jogo }),
    })).json() as any;
    assert.equal(proto.ok, true);
    assert.ok(proto.regras.includes("Rio Abaixo"));
    const nf = await fetch(`${base}/nada`);
    assert.equal(nf.status, 404);
  } finally {
    srv.close();
  }
});
