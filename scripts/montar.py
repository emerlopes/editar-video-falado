# Montagem só com takes e música, sem fala. Uso: python montar.py <pasta dos takes> <pasta do projeto> [segundos por take] [shorts|youtube]
import json, pathlib, shutil, subprocess, sys
import sistema  # noqa: F401
import takes

S = pathlib.Path(__file__).resolve().parent
P = pathlib.Path(sys.argv[2]).resolve()
por_take = float(sys.argv[3]) if len(sys.argv) > 3 else 2.4  # 4 tempos a 100 BPM
formato = sys.argv[4] if len(sys.argv) > 4 else "shorts"
for f in (S.parent / "modelo").rglob("*"):
    alvo = P / f.relative_to(S.parent / "modelo")
    if f.is_file() and not alvo.exists():
        alvo.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, alvo)
(P / "out").mkdir(exist_ok=True)
(P / "tmp").mkdir(exist_ok=True)
cenas, t = [], 0.0
for tk in takes.preparar(sys.argv[1], P):
    dur = por_take if tk["foto"] else min(por_take, tk["duracao"])
    cenas.append({"arquivo": tk["arquivo"], "t": round(t, 2), "dur": round(dur, 2), "inicio": 0,
                  "legenda": tk["nome"].replace("-", " "), "pessoa": False})
    t += dur
# sem fala: voz silenciosa e vídeo preto definem a duração
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(t), str(P / "tmp/voz.wav")], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=black:s=1080x1920:r=30", "-t", str(t), "-c:v", "libx264",
                "-pix_fmt", "yuv420p", str(P / "public/original.mp4")], check=True)
(P / "tmp/palavras.txt").write_text("", encoding="utf-8")
(P / "video.json").write_text(json.dumps({"formato": formato, "fundo": "takes", "takes": cenas,
                                          "som": {"tema": "viagem", "musica": "alto", "efeitos": "baixo"}},
                                         ensure_ascii=False, indent=2), encoding="utf-8")
if not (P / "node_modules").exists():
    subprocess.run([shutil.which("npm"), "install"], cwd=P, check=True)
print(f"pronto ({t:.1f} s): ajuste ordem, trecho e nomes em {P / 'video.json'} e rode render.py")
