# tmp/palavras.txt ("inicio fim palavra") -> public/palavras.json. Corrija a grafia no .txt e renderize de novo.
import json, pathlib


def gerar(projeto):
    P = pathlib.Path(projeto)
    linhas = (P / "tmp/palavras.txt").read_text(encoding="utf-8").splitlines()
    palavras = []
    for l in linhas:
        p = l.split(maxsplit=2)
        if len(p) == 3 and p[0].replace(".", "", 1).isdigit():
            palavras.append({"a": float(p[0]), "b": float(p[1]), "w": p[2].strip()})
    (P / "public").mkdir(exist_ok=True)
    (P / "public/palavras.json").write_text(json.dumps(palavras, ensure_ascii=False), encoding="utf-8")
