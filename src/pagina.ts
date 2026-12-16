// UI-objeto do ARA 879: a caixa do jogo aberta sobre a mesa — tampa
// encostada atrás, tabuleiro dentro, bandejas de componentes e os
// barquinhos de madeira esperando. Tudo inline, sem CDN.
export const PAGINA_HTML = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 879 · Board Games Design — a caixa aberta</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#1c140d;color:#f3e9d2;font-family:Georgia,serif;padding:18px}
.caixa{max-width:1020px;margin:0 auto}
.tampa{background:linear-gradient(160deg,#33658a,#274b66);border:5px solid #16283a;border-radius:14px 14px 4px 4px;
padding:20px 26px 14px;transform:perspective(700px) rotateX(9deg);transform-origin:bottom;box-shadow:0 14px 30px #000a}
.tampa h1{margin:0;font-size:30px;letter-spacing:.5px}
.tampa .sub{color:#cfe0ec;font-style:italic;font-size:14px;margin-top:4px}
.fundo{background:#e8dcc0;color:#33241a;border:5px solid #8a7355;border-top:none;border-radius:4px 4px 14px 14px;
padding:18px;box-shadow:inset 0 14px 26px #0005,0 22px 44px #000c}
.grade{display:grid;grid-template-columns:1.7fr 1fr;gap:16px}
@media(max-width:760px){.grade{grid-template-columns:1fr}}
.tabuleiro{background:#f7efdb;border:2px solid #c9b48a;border-radius:8px;padding:8px}
.tabuleiro svg{width:100%;height:auto;display:block}
.bandeja{background:#d9c9a3;border:2px inset #b39b6d;border-radius:8px;padding:12px 14px;margin-bottom:12px}
.bandeja h3{margin:0 0 8px;font-size:14px;letter-spacing:1px;text-transform:uppercase;color:#6b543e}
.bandeja ul{margin:0;padding-left:18px;font-size:13.5px;line-height:1.55}
.barcos{display:flex;gap:12px;justify-content:center;padding:6px 0 2px}
.barco{width:44px;height:44px;clip-path:polygon(50% 0,88% 78%,12% 78%);border:none;position:relative;
filter:drop-shadow(0 4px 3px #0007);transition:transform .3s}
.barco:hover{transform:translateY(-6px) rotate(-4deg)}
.controles{display:flex;gap:14px;flex-wrap:wrap;align-items:end;margin-top:16px}
button{background:#c0392b;color:#f7efdb;border:2px solid #5e1a12;border-radius:8px;padding:11px 18px;
font:inherit;font-weight:bold;cursor:pointer;box-shadow:0 4px 0 #5e1a12}
button:active{transform:translateY(3px);box-shadow:0 1px 0 #5e1a12}
input{background:#fffaf0;color:#33241a;border:1px solid #8a7355;border-radius:5px;padding:8px;font:inherit}
label{font-size:13px;color:#6b543e;display:flex;flex-direction:column;gap:4px}
#registro{background:#fffaf0;border:1px dashed #8a7355;border-radius:6px;padding:12px 14px;margin-top:14px;
font-family:monospace;font-size:13.5px;white-space:pre-wrap;min-height:70px;color:#33241a}
.rodape{margin-top:12px;color:#d8b978;font-size:13px;font-style:italic;text-align:center}
</style></head><body>
<div class="caixa">
 <div class="tampa"><h1>⛵ Rio Abaixo · ARA 879</h1>
 <div class="sub">Board Games Design — do protótipo à caixa · só nesta máquina, 127.0.0.1:8790</div></div>
 <div class="fundo">
  <div class="grade">
   <div class="tabuleiro" id="tabuleiro">desdobrando o tabuleiro…</div>
   <div>
    <div class="bandeja"><h3>Peças de madeira</h3>
     <div class="barcos">
      <div class="barco" style="background:#44583c" title="barco verde"></div>
      <div class="barco" style="background:#c0392b" title="barco vermelho"></div>
      <div class="barco" style="background:#33658a" title="barco azul"></div>
      <div class="barco" style="background:#d9a441" title="barco amarelo"></div>
     </div>
    </div>
    <div class="bandeja"><h3>Componentes da caixa</h3><ul id="componentes"></ul></div>
    <div class="bandeja"><h3>Objetivo</h3><div id="objetivo" style="font-size:13.5px"></div></div>
   </div>
  </div>
  <div class="controles">
   <label>semente do playtest <input id="semente" type="number" value="879" style="width:110px"></label>
   <button id="playtest">SIMULAR PLAYTEST</button>
   <button id="regras">RESUMO DE REGRAS</button>
  </div>
  <div id="registro">a caixa está aberta: simule um playtest para ver se a corrida fica apertada ou se um barco dispara.</div>
 </div>
 <div class="rodape">mesma semente, mesmo playtest — o designer confere o ajuste sem montar a mesa de verdade</div>
</div>
<script>
const $=id=>document.getElementById(id);
let demo=null;
async function carregar(){
  demo=await (await fetch("/api/demo")).json();
  $("tabuleiro").innerHTML=demo.tabuleiroSvg;
  $("componentes").innerHTML=demo.jogo.componentes.map(c=>"<li>"+c.quantidade+"× "+c.item+" ("+c.material+")</li>").join("");
  $("objetivo").textContent=demo.jogo.objetivo;
}
$("playtest").onclick=async()=>{
  const r=await fetch("/api/playtest",{method:"POST",headers:{"content-type":"application/json"},
    body:JSON.stringify({semente:+$("semente").value})});
  const d=await r.json(); const nomes=["verde","vermelho","azul","amarelo"];
  $("registro").textContent="playtest da semente "+$("semente").value+": "+d.playtest.turnos+" turnos, venceu o barco "+
    nomes[d.playtest.vencedor]+" (posições "+d.playtest.posicoesFinais.join(", ")+"), ~"+d.playtest.duracaoEstimadaMin+" min de mesa";
};
$("regras").onclick=()=>{$("registro").textContent=demo.regras;};
carregar();
</script></body></html>
`;
