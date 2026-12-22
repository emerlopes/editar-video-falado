# Cria o projeto, corta, transcreve e recorta a pessoa. Uso: python preparar.py <video> <pasta> [--portatil]
import pathlib, shutil, subprocess, sys
import sistema
import legendas

S = pathlib.Path(__file__).resolve().parent
args = [a for a in sys.argv[1:] if not a.startswith("--")]
recortar = "--sem-recorte" not in sys.argv  # só legendas sobre o vídeo original: muito mais rápido
if len(args) != 2 or not pathlib.Path(args[0]).is_file():
    sys.exit("uso: python preparar.py <video> <pasta do projeto> [--portatil] [--sem-recorte]")
video, P = args[0], pathlib.Path(args[1]).resolve()
if "--portatil" in sys.argv:
    sistema.motor = lambda: "portatil"
motor = sistema.exigir()
if not recortar and motor == "portatil":
    print("sem recorte: o rembg não será usado")


def run(*cmd, **kw):
    subprocess.run([str(c) for c in cmd], check=True, **kw)


shutil.rmtree(P / "tmp" / "q", ignore_errors=True)
shutil.rmtree(P / "tmp" / "a", ignore_errors=True)
for d in ("tmp/q", "tmp/a", "out"):
    (P / d).mkdir(parents=True, exist_ok=True)
for f in (S.parent / "modelo").rglob("*"):  # copia o modelo sem sobrescrever o que já foi editado
    alvo = P / f.relative_to(S.parent / "modelo")
    if f.is_file() and not alvo.exists():
        alvo.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, alvo)

cor = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_transfer", "-of", "csv=p=0", video],
                     capture_output=True, encoding="utf-8").stdout.strip()
if cor in ("arib-std-b67", "smpte2084"):
    print(f"aviso: gravação em HDR ({cor}); as cores podem sair lavadas. Grave sem HDR para o melhor resultado.")
run(sys.executable, S / "cortar.py", video, P)

voz = P / "tmp/voz.wav"
if motor == "nativo":
    run("swiftc", "-O", "-parse-as-library", S / "transcrever.swift", "-o", P / "tmp/transcrever")
    cmd = [str(P / "tmp/transcrever"), str(voz)]
else:
    cmd = [sys.executable, str(S / "transcrever_whisper.py"), str(voz)]
texto = subprocess.run(cmd, check=True, capture_output=True, encoding="utf-8").stdout
(P / "tmp/palavras.txt").write_text(texto, encoding="utf-8")
print(texto)
legendas.gerar(P)

larg, alt = map(int, subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                            "stream=width,height", "-of", "csv=p=0", str(P / "tmp/cortado.mp4")],
                                           encoding="utf-8").strip().split(",")[:2])
tam = "1920:1080" if larg > alt else "1080:1920"  # mantém a orientação da gravação
ajuste = f"scale={tam}:force_original_aspect_ratio=increase,crop={tam}"
run("ffmpeg", "-v", "error", "-y", "-i", P / "tmp/cortado.mp4", "-vf", ajuste, "-an", "-c:v", "libx264", "-crf", "16",
    "-pix_fmt", "yuv420p", P / "public/original.mp4")
if recortar:
    run("ffmpeg", "-v", "error", "-y", "-i", P / "tmp/cortado.mp4", "-vf", ajuste, P / "tmp/q/%05d.png")
if not recortar:
    pass
elif motor == "nativo":
    run("swiftc", "-O", S / "matte.swift", "-o", P / "tmp/matte")
    run(P / "tmp/matte", P / "tmp/q", P / "tmp/a")
else:
    run(sys.executable, S / "matte_rembg.py", P / "tmp/q", P / "tmp/a")
if recortar:
    run("ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", P / "tmp/a/%05d.png", "-c:v", "libvpx-vp9",
    "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "20", "-g", "15", "-row-mt", "1", "-cpu-used", "4", P / "public/pessoa.webm")
shutil.rmtree(P / "tmp/q")
shutil.rmtree(P / "tmp/a")
if not (P / "node_modules").exists():
    run(shutil.which("npm"), "install", cwd=P)
print(f"pronto: edite {P / 'video.json'}")
