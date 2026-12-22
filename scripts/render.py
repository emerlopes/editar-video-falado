# Som + render. Uso: python render.py <pasta do projeto> [segundos para prévia]
import pathlib, shutil, subprocess, sys
import sistema  # noqa: F401  (console em UTF-8)
from master import master

S = pathlib.Path(__file__).resolve().parent
P = pathlib.Path(sys.argv[1]).resolve()
T = P / "tmp"


def run(*cmd, **kw):
    subprocess.run([str(c) for c in cmd], check=True, **kw)


run(sys.executable, S / "som.py", P)
run(shutil.which("node"), S / "sfx.mjs", T / "cues.json", T / "sfx.wav")
run("ffmpeg", "-v", "error", "-y", "-i", T / "voz.wav", "-i", T / "sfx.wav", "-i", T / "musica.wav", "-filter_complex",
    "[0:a]highpass=f=80,afftdn=nr=10,acompressor=threshold=0.1:ratio=3:attack=10:release=120:makeup=2,asplit[v][key];"
    "[1:a]volume=0.35,aformat=channel_layouts=stereo,apad[s];[2:a]volume=0.16[m0];"
    "[m0][key]sidechaincompress=threshold=0.04:ratio=4:attack=15:release=300[m];[v][s][m]amix=inputs=3:duration=first:normalize=0",
    T / "mix.wav")
master(T / "mix.wav", T / "master.wav")
previa = sys.argv[2] if len(sys.argv) > 2 else None
extra = [f"--frames=0-{int(previa) * 30 - 1}"] if previa else []
run(shutil.which("npx"), "remotion", "render", "src/index.jsx", "Main", "tmp/mudo.mp4", "--public-dir=public",
    "--gl=angle", "--crf=18", "--muted", *extra, cwd=P)
saida = P / "out" / ("previa.mp4" if previa else "final.mp4")
run("ffmpeg", "-v", "error", "-y", "-i", T / "mudo.mp4", "-i", T / "master.wav", "-map", "0:v", "-map", "1:a",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", saida)
print(saida)
