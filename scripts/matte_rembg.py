# Windows/Linux/Mac antigo. Uso: python matte_rembg.py <pasta de PNGs> <pasta de saída>
import pathlib, sys
from PIL import Image
from rembg import new_session, remove

origem, destino = map(pathlib.Path, sys.argv[1:3])
sessao = new_session("u2net_human_seg")  # baixa o modelo na 1ª vez
quadros = sorted(origem.glob("*.png"))
for i, q in enumerate(quadros):
    with Image.open(q) as img:
        remove(img, session=sessao).save(destino / q.name)
    if i % 100 == 0:
        print(f"recorte {i}/{len(quadros)}", flush=True)
