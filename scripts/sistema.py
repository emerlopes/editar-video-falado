# Detecta o sistema, confere os requisitos e escolhe o motor. Uso: python sistema.py
import importlib.util, platform, shutil, sys

for s in (sys.stdout, sys.stderr):
    s.reconfigure(encoding="utf-8", errors="replace")  # console do Windows não é UTF-8 por padrão


def motor():
    """'nativo' (macOS 26+: Speech e Vision) ou 'portatil' (Windows, Linux, Mac antigo: Whisper e rembg)."""
    if platform.system() == "Darwin" and int(platform.mac_ver()[0].split(".")[0]) >= 26 and shutil.which("swiftc"):
        return "nativo"
    return "portatil"


def faltando(m):
    falta = [p for p in ("ffmpeg", "ffprobe", "node", "npm", "npx") if not shutil.which(p)]
    mods = ["numpy", "scipy"] + (["faster_whisper", "rembg", "onnxruntime", "PIL"] if m == "portatil" else [])
    return falta, [x for x in mods if not importlib.util.find_spec(x)]


def como_instalar(progs, mods):
    so = platform.system()
    linhas = []
    if progs:
        linhas.append({"Windows": "winget install OpenJS.NodeJS.LTS Gyan.FFmpeg   (depois abra outro terminal)",
                       "Darwin": "brew install node ffmpeg"}.get(so, "instale nodejs, npm e ffmpeg pelo gerenciador da distribuição"))
    if mods:
        nomes = {"faster_whisper": "faster-whisper", "rembg": '"rembg[cpu]"', "PIL": "pillow"}
        linhas.append(f'"{sys.executable}" -m pip install ' + " ".join(nomes.get(x, x) for x in mods))
    return linhas


def exigir():
    m = motor()
    progs, mods = faltando(m)
    print(f"sistema: {platform.system()} {platform.release()} · motor: {m} · Python {platform.python_version()}")
    if progs or mods:
        print("falta:", ", ".join(progs + mods))
        print("\n".join(como_instalar(progs, mods)))
        sys.exit(1)
    return m


if __name__ == "__main__":
    exigir()
    print("requisitos ok")
