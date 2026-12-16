// HTTP local do ARA 879, só em 127.0.0.1:8790. Sem log, no-store.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { JOGO_DEMO, custoProducao, playtest, resumoRegras, tabuleiroSvg, textoDemo, validarJogo } from "./jogo.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA_PADRAO = 8790;
const LIMITE = 512 * 1024;

function json(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const p of req) {
    const b = p as Buffer;
    total += b.length;
    if (total > LIMITE) throw new Error("corpo grande demais");
    pedacos.push(b);
  }
  const texto = Buffer.concat(pedacos).toString("utf-8");
  return texto ? JSON.parse(texto) : {};
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    void tratar(req, res).catch((e: Error) => json(res, 400, { ok: false, erro: e.message }));
  });
}

async function tratar(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const rota = (req.url ?? "/").split("?")[0];
  if (req.method === "GET" && rota === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(PAGINA_HTML);
  } else if (req.method === "GET" && rota === "/api/health") {
    json(res, 200, { ok: true, agente: "ara879", porta: PORTA_PADRAO });
  } else if (req.method === "GET" && rota === "/api/demo") {
    json(res, 200, {
      ok: true, jogo: JOGO_DEMO, tabuleiroSvg: tabuleiroSvg(JOGO_DEMO),
      regras: resumoRegras(JOGO_DEMO), custo: custoProducao(JOGO_DEMO), demo: textoDemo(),
    });
  } else if (req.method === "POST" && rota === "/api/playtest") {
    const corpo = await lerJson(req);
    const jogo = corpo.jogo ? validarJogo(corpo.jogo) : JOGO_DEMO;
    const semente = typeof corpo.semente === "number" ? corpo.semente : 879;
    json(res, 200, { ok: true, playtest: playtest(jogo, semente) });
  } else if (req.method === "POST" && rota === "/api/prototipo") {
    const corpo = await lerJson(req);
    const jogo = validarJogo(corpo.jogo ?? corpo);
    json(res, 200, {
      ok: true, regras: resumoRegras(jogo), custo: custoProducao(jogo),
      tabuleiroSvg: tabuleiroSvg(jogo), playtest: playtest(jogo, 879),
    });
  } else {
    json(res, 404, { ok: false, erro: "rota não encontrada" });
  }
}

export function servir(porta = PORTA_PADRAO): Server {
  const srv = criarServidor();
  srv.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 879 — caixa aberta em http://127.0.0.1:${porta} (só nesta máquina; Ctrl+C fecha a tampa)`);
  });
  return srv;
}
