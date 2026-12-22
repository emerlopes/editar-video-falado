# Prepara takes de lugares (vídeos e fotos). Uso: python takes.py <pasta dos takes> <pasta do projeto>
# Gera public/takes/*.mp4|jpg, tmp/takes/*.jpg (6 quadros de cada vídeo, para escolher o trecho) e tmp/takes.json.
import json, pathlib, re, shutil, subprocess, sys, unicodedata
import sistema  # noqa: F401  (console em UTF-8)

VIDEOS, FOTOS = {".mp4", ".mov", ".m4v", ".webm"}, {".jpg", ".jpeg", ".png"}


def nome_limpo(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower() or "take"


def sonda(f, campo):
    return subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", campo, "-of", "csv=p=0", str(f)], encoding="utf-8").strip()


def preparar(origem, projeto):
    origem, P = pathlib.Path(origem), pathlib.Path(projeto)
    for d in ("public/takes", "tmp/takes"):
        (P / d).mkdir(parents=True, exist_ok=True)
    lista = []
    for f in sorted(origem.iterdir()):
        ext = f.suffix.lower()
        if ext not in VIDEOS | FOTOS:
            if ext in {".heic", ".heif"}:
                print(f"ignorado (converta para JPG): {f.name}")
            continue
        nome = nome_limpo(f.stem)
        while any(t["nome"] == nome for t in lista):
            nome += "-2"
        if ext in FOTOS:
            arquivo = f"takes/{nome}{ext}"
            shutil.copy2(f, P / "public" / arquivo)
            lista.append({"nome": nome, "arquivo": arquivo, "foto": True, "duracao": None})
            continue
        arquivo = f"takes/{nome}.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-vf",
                        "scale=1920:1920:force_original_aspect_ratio=decrease:force_divisible_by=2", "-r", "30", "-an",
                        "-c:v", "libx264", "-crf", "18", "-g", "15", "-pix_fmt", "yuv420p", str(P / "public" / arquivo)], check=True)
        dur = float(sonda(P / "public" / arquivo, "format=duration"))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(P / "public" / arquivo), "-vf",
                        f"fps={6 / dur},scale=320:-2,tile=6x1", "-frames:v", "1", str(P / "tmp/takes" / f"{nome}.jpg")], check=True)
        lista.append({"nome": nome, "arquivo": arquivo, "foto": False, "duracao": round(dur, 2)})
    if not lista:
        sys.exit("nenhum vídeo ou foto encontrado")
    (P / "tmp/takes.json").write_text(json.dumps(lista, ensure_ascii=False, indent=2), encoding="utf-8")
    for t in lista:
        print(t["arquivo"], "foto" if t["foto"] else f'{t["duracao"]} s')
    return lista


if __name__ == "__main__":
    preparar(*sys.argv[1:3])
