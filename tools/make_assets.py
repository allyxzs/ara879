#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): a caixa do Rio
Abaixo aberta, com trilha e barquinhos; o GIF navega um barco à foz."""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 820, 460
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PALETA = [(232, 220, 192), (217, 201, 163), (183, 201, 168), (229, 185, 138), (168, 195, 207), (217, 163, 163)]
BARCOS = [(68, 88, 60), (192, 57, 43), (51, 101, 138), (217, 164, 65)]

def fonte(t, negrito=False):
    for c in ("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if negrito
              else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(c):
            return ImageFont.truetype(c, t)
    return ImageFont.load_default()

def pos_casa(i, x0, y0, c):
    linha, col = divmod(i, 10)
    if linha % 2 == 1:
        col = 9 - col
    return x0 + col * c, y0 + linha * c

def cena(quadro=0):
    im = Image.new("RGB", (W, H), (28, 20, 13))
    d = ImageDraw.Draw(im)
    # tampa encostada
    d.rounded_rectangle([60, 16, W - 60, 96], 14, fill=(39, 75, 102), outline=(22, 40, 58), width=4)
    d.text((92, 34), "Rio Abaixo · ARA 879", font=fonte(27, True), fill=(243, 233, 210))
    d.text((W - 92, 42), "127.0.0.1:8790", font=fonte(14), fill=(207, 224, 236), anchor="ra")
    d.text((92, 68), "Board Games Design — do protótipo à caixa", font=fonte(14), fill=(207, 224, 236))
    # fundo da caixa
    d.rounded_rectangle([60, 96, W - 60, H - 18], 12, fill=(232, 220, 192), outline=(138, 115, 85), width=5)
    # tabuleiro em trilha
    x0, y0, c = 92, 122, 52
    d.rounded_rectangle([x0 - 10, y0 - 10, x0 + 10 * c + 10, y0 + 4 * c + 10], 8,
                        fill=(247, 239, 219), outline=(201, 180, 138), width=2)
    for i in range(40):
        x, y = pos_casa(i, x0, y0, c)
        cor = (127, 176, 105) if i == 0 else (192, 57, 43) if i == 39 else \
              (232, 179, 75) if (i + 1) % 7 == 0 else (138, 115, 85) if (i + 1) % 11 == 0 else PALETA[i % 6]
        d.rounded_rectangle([x + 3, y + 3, x + c - 3, y + c - 3], 9, fill=cor, outline=(51, 36, 26), width=2)
        d.text((x + c / 2, y + c / 2), str(i + 1), font=fonte(14, True), fill=(51, 36, 26), anchor="mm")
    # barquinhos: o vermelho navega com o quadro
    posicoes = [6, min(2 + quadro * 4, 39), 14, 21]
    for (pos, cor) in zip(posicoes, BARCOS):
        x, y = pos_casa(pos, x0, y0, c)
        cx, cy = x + c / 2, y + c / 2
        d.polygon([(cx, cy - 20), (cx + 15, cy + 12), (cx - 15, cy + 12)], fill=cor, outline=(51, 36, 26), width=2)
        d.line([cx, cy - 20, cx, cy + 12], fill=(247, 239, 219), width=2)
    # bandeja de componentes
    bx = 92
    d.rounded_rectangle([bx, 356, W - 92, 428], 8, fill=(217, 201, 163), outline=(179, 155, 109), width=3)
    d.text((bx + 16, 366), "COMPONENTES", font=fonte(12, True), fill=(107, 84, 62))
    d.text((bx + 16, 388), "67 peças · 36 cartas de correnteza · 24 fichas de peixe · custo R$ 45,84/cópia",
           font=fonte(15), fill=(51, 36, 26))
    for i, cor in enumerate(BARCOS):
        cx = W - 240 + i * 42
        d.polygon([(cx, 362), (cx + 14, 390), (cx - 14, 390)], fill=cor, outline=(51, 36, 26), width=2)
    return im

if __name__ == "__main__":
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(6).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(i) for i in range(10)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=260, loop=0)
    print("assets do ARA 879 gerados")
