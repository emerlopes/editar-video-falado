# Corta pausas. Uso: python3 cortar.py <video original> <pasta do projeto> [limiar_dB=-30] [pausa_min_s=0.45]
import re, subprocess, sys, pathlib
import sistema  # noqa: F401  (console em UTF-8)
src, out = sys.argv[1], pathlib.Path(sys.argv[2])
db = sys.argv[3] if len(sys.argv) > 3 else "-30"
mn = float(sys.argv[4]) if len(sys.argv) > 4 else 0.45
(out / "tmp").mkdir(parents=True, exist_ok=True)
dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",src]))
log = subprocess.run(["ffmpeg","-hide_banner","-i",src,"-af",f"highpass=f=100,silencedetect=noise={db}dB:d={mn}","-vn","-f","null","-"],capture_output=True,encoding="utf-8",errors="replace").stderr
st = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)] + [dur]
seg, pos = [], 0.0
for a, b in zip(st, en):
    x, y = max(0, a) + 0.12, b - 0.12
    if a <= 0.05: pos = max(0, y)
    elif b >= dur - 0.05: dur = x
    elif y > x: seg.append((pos, x)); pos = y
seg.append((pos, dur))
f = "".join(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.02}:d=0.02[a{i}];" for i,(a,b) in enumerate(seg))
f += "".join(f"[v{i}][a{i}]" for i in range(len(seg))) + f"concat=n={len(seg)}:v=1:a=1[v][a]"
subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-filter_complex",f,"-map","[v]","-r","30","-c:v","libx264","-crf","12",str(out/"tmp/cortado.mp4"),"-map","[a]","-ac","2","-ar","48000",str(out/"tmp/voz.wav")],check=True)
print(f"{len(seg)} trechos, {sum(b-a for a,b in seg):.2f} s (original {float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src])):.2f} s)")
