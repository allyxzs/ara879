# ⛵ ARA 879 · Board Games Design

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo do ARA 879">

**Do protótipo à caixa — tabuleiro, componentes, playtest e regras desenhados na sua máquina, sem nuvem.**

O ARA 879 é a mesa local de quem projeta jogos de tabuleiro: tabuleiro paramétrico em SVG (trilha serpenteante ou grade), lista de componentes com peças e **custo de produção por cópia**, **playtest simulado com semente** (a partida inteira, turno a turno, para ver se a corrida fica apertada ou se alguém dispara) e resumo de regras pronto para colar no protótipo.

![print da caixa aberta](assets/print.png)

## O que ele faz

- **Tabuleiro paramétrico** — trilha de N casas em serpentina (com casas especiais douradas e de lama) ou grade lado×lado, em SVG para imprimir o protótipo.
- **Componentes e custo** — cada item com quantidade, material e custo unitário; total de peças e custo estimado da caixa por cópia.
- **Playtest simulado** — jogadores rolam o dado e avançam com atalhos e lamas; mesma semente, mesma partida. Devolve turnos, vencedor, posições finais e duração estimada.
- **Resumo de regras** — objetivo, preparação (a lista de componentes), como joga e o custo da caixa, num texto só.
- **Caixa web** — a caixa do jogo aberta sobre a mesa: tampa encostada, tabuleiro dentro, bandejas de componentes e os barquinhos de madeira, em `127.0.0.1:8790`.

![gráfico](assets/grafico.svg)

## Exemplo (saída real da demo)

```text
$ ./bin/ara879 demo
ARA 879 · Board Games Design — demo (dados fictícios, 2026-12-16)

Rio Abaixo — resumo de regras (protótipo)
Jogadores: 2 a 4 · tabuleiro: trilha de 40 casas · dado d6
Objetivo: ser o primeiro barco a chegar à foz (casa 40)

Preparação:
  - 1× tabuleiro dobrável (papelão rígido)
  - 4× barquinhos de madeira (pinus pintado)
  - 36× cartas de correnteza (couché 300g)
  …

Caixa: 67 peças · custo estimado de produção R$ 45.84 por cópia

Playtest simulado (semente 879, 4 jogadores): 9 turnos, venceu o barco azul (posições finais 38, 36, 40, 27), duração estimada ~22 min
```

## Como rodar

Pré-requisito: Node 22+ (TypeScript com type stripping nativo). Zero dependências, sem build.

```sh
./bin/ara879 demo                                   # demonstração determinística
./bin/ara879 prototipo exemplo/jogo-demo.json       # regras + custo + playtest
./bin/ara879 tabuleiro exemplo/jogo-demo.json --svg tabuleiro.svg
./bin/ara879 playtest --semente 879                 # partida simulada
./bin/ara879 grafico assets/grafico.svg             # gráfico determinístico
./bin/ara879 serve                                  # caixa em http://127.0.0.1:8790
make check                                          # testes + gráfico byte a byte
```

O jogo é um JSON com `nome`, `jogadores`, `formato` (`trilha` ou `grade`), `casas`, `dado`, `objetivo`, `componentes` e `regras` — veja `exemplo/jogo-demo.json`.

## API local

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara879","porta":8790}` |
| `GET /api/demo` | jogo demo + tabuleiro SVG + regras + custo |
| `POST /api/playtest` | `{"semente":879}` (e opcionalmente um `jogo`) → partida simulada |
| `POST /api/prototipo` | `{"jogo": {…}}` → regras, custo, tabuleiro e playtest |

## Testes

```sh
node --test tests/*.test.ts   # 7 testes: validação, custo, playtest, tabuleiro, demo/gráfico, exemplo e servidor
```

## Privacidade

Tudo local e privado: o servidor escuta **só em 127.0.0.1**, sem rede externa, sem CDN, sem telemetria e sem log de acesso. Seu protótipo fica na sua mesa.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
