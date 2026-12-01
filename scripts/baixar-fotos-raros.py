#!/usr/bin/env python3
"""
Baixa as fotos dos veículos e armas raras (Map Genie, uso autorizado), reduz para no
máximo 800 px de largura e salva em WebP, sem metadados, com nomes próprios:
public/midia/r/{id}-{n}.webp (id = nosso id opaco rv-…).

Lê data/mapgenie/itens.json (gerado por scripts/importar-mapgenie.mjs).
Uso: python3 -I scripts/baixar-fotos-raros.py --cache DIR
"""
import argparse, hashlib, json, os, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, "public", "midia", "r")
LARGURA = 800


def processar(args):
    url, destino, cache = args
    if os.path.exists(destino):
        return "cache"
    bruto = os.path.join(cache, hashlib.sha1(url.encode()).hexdigest())
    if not os.path.exists(bruto):
        for tentativa in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(url), timeout=60) as r:
                    dados = r.read()
                with open(bruto + ".part", "wb") as f:
                    f.write(dados)
                os.replace(bruto + ".part", bruto)
                break
            except urllib.error.HTTPError as e:
                if e.code in (403, 404):
                    return f"http {e.code}"
                time.sleep(2 ** tentativa)
            except Exception:
                time.sleep(2 ** tentativa)
        else:
            return "falha"
    im = Image.open(bruto).convert("RGB")
    if im.width > LARGURA:
        im = im.resize((LARGURA, round(im.height * LARGURA / im.width)), Image.LANCZOS)
    im.save(destino + ".part", "WEBP", quality=68, method=6)
    os.replace(destino + ".part", destino)
    return "ok"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True)
    a = ap.parse_args()
    os.makedirs(a.cache, exist_ok=True)
    os.makedirs(SAIDA, exist_ok=True)
    itens = json.load(open(os.path.join(RAIZ, "data", "mapgenie", "itens.json")))
    tarefas = [
        (url, os.path.join(SAIDA, f"{it['id']}-{n}.webp"), a.cache)
        for it in itens
        for n, url in enumerate(it.get("fotosOrigem") or [], 1)
    ]
    print(len(tarefas), "fotos", flush=True)
    stats = {}
    with ThreadPoolExecutor(6) as ex:
        for r in ex.map(processar, tarefas):
            stats[r] = stats.get(r, 0) + 1
    print("fim:", stats, flush=True)


if __name__ == "__main__":
    main()
