#!/usr/bin/env python3
"""
Baixa as fotos dos pontos do gtadb.org (CC BY 4.0), reduz para no máximo 960 px de largura
e salva em WebP, prontas para subir no R2 em fotos/6/{id},{ig|rl}.webp.

Uso: python3 -I scripts/build_fotos.py --landmarks data/fontes/gtadb-landmarks.json --cache DIR --out DIR
"""
import argparse, io, json, os, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36"
URL = "https://map.gtadb.org/photos/6/{nome}.jpg"


def processar(args):
    nome, cache, out = args
    destino = os.path.join(out, nome + ".webp")
    if os.path.exists(destino):
        return "cache"
    bruto = os.path.join(cache, nome + ".jpg")
    if not os.path.exists(bruto):
        for tentativa in range(5):
            try:
                req = urllib.request.Request(URL.format(nome=nome), headers={"User-Agent": UA, "Referer": "https://map.gtadb.org/"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    dados = r.read()
                with open(bruto + ".part", "wb") as f:
                    f.write(dados)
                os.replace(bruto + ".part", bruto)
                break
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    return "404"
                time.sleep(2 ** tentativa)
            except Exception:
                time.sleep(2 ** tentativa)
        else:
            return "falha"
    im = Image.open(bruto).convert("RGB")
    if im.width > 960:
        im = im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS)
    im.save(destino + ".part", "WEBP", quality=72, method=6)
    os.replace(destino + ".part", destino)
    return "ok"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--landmarks", required=True)
    ap.add_argument("--cache", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    os.makedirs(a.cache, exist_ok=True)
    os.makedirs(a.out, exist_ok=True)
    d = json.load(open(a.landmarks))
    nomes = []
    for chave, v in d.items():
        if v[2] and v[2][0]:
            nomes.append(f"{chave},ig")
        if v[5] and v[5][0]:
            nomes.append(f"{chave},rl")
    print(len(nomes), "fotos", flush=True)
    stats = {}
    with ThreadPoolExecutor(8) as ex:
        for i, r in enumerate(ex.map(processar, [(n, a.cache, a.out) for n in nomes]), 1):
            stats[r] = stats.get(r, 0) + 1
            if i % 500 == 0:
                print(i, stats, flush=True)
    print("fim:", stats, flush=True)


if __name__ == "__main__":
    main()
