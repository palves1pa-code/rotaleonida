#!/usr/bin/env python3
"""
Baixa os tiles "day" do GTA VI do gtadb.org (CC BY 4.0), converte para WebP
e empacota tudo num único arquivo PMTiles (raster).

Esquema gtadb: https://maps.gtadb.org/tiles/6/day/{z}/{z},{linha},{coluna}.jpg
- z vai de 0 a 6; no z0 o mundo inteiro (32768 x 32768 unidades) mede 1024 px.
- Logo, o tile gtadb (z, col, linha) == tile XYZ padrão (z+2, col, linha).

Uso:
  python3 -I scripts/build_tiles.py --cache DIR --out leonida.pmtiles [--maxz 6]
"""
import argparse, io, math, os, sys, time
from concurrent.futures import ThreadPoolExecutor
import urllib.request

from PIL import Image
from pmtiles.tile import zxy_to_tileid, TileType, Compression
from pmtiles.writer import Writer

# Copiado de maps.gtadb.org/maps.js -> tileSetRanges.day  ([[col0, linha0], [col1, linha1]])
RANGES = {
    0: [[0, 0], [2, 3]],
    1: [[1, 1], [5, 6]],
    2: [[2, 2], [10, 12]],
    3: [[4, 4], [20, 25]],
    4: [[8, 8], [41, 51]],
    5: [[17, 17], [83, 103]],
    6: [[34, 34], [167, 206]],
}
Z_OFFSET = 2
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36"
URL = "https://maps.gtadb.org/tiles/6/day/{z}/{z},{row},{col}.jpg"


def fetch(job):
    z, col, row, path = job
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return "cache"
    url = URL.format(z=z, row=row, col=col)
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": "https://map.gtadb.org/"})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
            tmp = path + ".part"
            with open(tmp, "wb") as f:
                f.write(data)
            os.replace(tmp, path)
            return "ok"
        except urllib.error.HTTPError as e:
            if e.code == 404:
                open(path + ".404", "w").close()
                return "404"
            time.sleep(2 ** attempt)
        except Exception:
            time.sleep(2 ** attempt)
    return "fail"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--maxz", type=int, default=6)
    ap.add_argument("--quality", type=int, default=78)
    ap.add_argument("--workers", type=int, default=12)
    a = ap.parse_args()

    jobs = []
    for z in range(0, a.maxz + 1):
        (c0, r0), (c1, r1) = RANGES[z]
        os.makedirs(os.path.join(a.cache, str(z)), exist_ok=True)
        for row in range(r0, r1 + 1):
            for col in range(c0, c1 + 1):
                jobs.append((z, col, row, os.path.join(a.cache, str(z), f"{col}_{row}.jpg")))
    print(f"{len(jobs)} tiles", flush=True)

    stats = {}
    with ThreadPoolExecutor(a.workers) as ex:
        for i, res in enumerate(ex.map(fetch, jobs), 1):
            stats[res] = stats.get(res, 0) + 1
            if i % 1000 == 0:
                print(i, stats, flush=True)
    print("download:", stats, flush=True)
    if stats.get("fail"):
        sys.exit("Há tiles com falha; rode de novo para completar.")

    # Converte e empacota (ordenado por tileid, como o PMTiles prefere)
    entries = []
    for z, col, row, path in jobs:
        if os.path.exists(path):
            entries.append((zxy_to_tileid(z + Z_OFFSET, col, row), path))
    entries.sort()

    with open(a.out, "wb") as f:
        w = Writer(f)
        for tid, path in entries:
            buf = io.BytesIO()
            Image.open(path).convert("RGB").save(buf, "WEBP", quality=a.quality, method=6)
            w.write_tile(tid, buf.getvalue())
        # Limites = área coberta no zoom máximo do gtadb (z6). Sem isso o MapLibre
        # pede tiles inexistentes nas bordas e o mapa nunca termina de carregar.
        (c0, r0), (c1, r1) = RANGES[6]
        n = 2 ** (6 + Z_OFFSET)
        lon = lambda c: c / n * 360 - 180
        lat = lambda r: math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * r / n))))
        w.finalize(
            {
                "tile_type": TileType.WEBP,
                "tile_compression": Compression.NONE,
                "min_zoom": 0 + Z_OFFSET,
                "max_zoom": a.maxz + Z_OFFSET,
                "min_lon_e7": round(lon(c0) * 1e7), "min_lat_e7": round(lat(r1 + 1) * 1e7),
                "max_lon_e7": round(lon(c1 + 1) * 1e7), "max_lat_e7": round(lat(r0) * 1e7),
                "center_zoom": 3,
                "center_lon_e7": round(lon((c0 + c1 + 1) / 2) * 1e7),
                "center_lat_e7": round(lat((r0 + r1 + 1) / 2) * 1e7),
            },
            {
                "name": "Leonida (dia)",
                "attribution": "Mapa: GTA VI Mapping Community / gtadb.org (CC BY 4.0)",
            },
        )
    print("ok:", a.out, os.path.getsize(a.out) // 1024, "KB", flush=True)


if __name__ == "__main__":
    main()
