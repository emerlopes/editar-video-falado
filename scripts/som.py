# Trilha leve e lista de efeitos a partir do video.json. Uso: python3 som.py <pasta do projeto>
import json, os, sys, wave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import Mix
P = sys.argv[1]; C = json.load(open(f"{P}/video.json", encoding="utf-8"))
with wave.open(f"{P}/tmp/voz.wav") as w: DUR = w.getnframes() / w.getframerate()
beat = 0.6; mx = Mix(DUR, 7)
CH = [(45,[69,72,76]),(41,[65,69,72]),(48,[64,67,72]),(43,[62,67,71])]
for k in range(int(DUR / beat) + 1):
    t = k * beat; root, notes = CH[(k // 4) % 4]
    for j, n in enumerate((notes[k % 3], notes[(k + 1) % 3])):
        mx.put(t + j * beat / 2, mx.synth(n, 0.5, 0.8), pan=-0.3 + 0.6 * j, g=0.22)
    if k % 2 == 0:
        mx.put(t, mx.bass(root, beat * 1.8), g=0.45); mx.put(t, mx.kick(), g=0.4)
    else: mx.put(t, mx.clap(), g=0.08)
    mx.put(t + beat / 2, mx.shaker(0.02, 7000), pan=0.25, g=0.1)
mx.write(f"{P}/tmp/musica.wav", highpass=40, fade=1.0)
cues = [(0.05, "whoosh")]
if C.get("mapa"): cues += [(C["mapa"]["t"], "whoosh"), (C["mapa"]["tDestino"], "pop")]
if C.get("rota"): cues += [(C["rota"]["t"], "swish"), (C["rota"]["tHoras"], "ding")]
if C.get("painel"):
    cues += [(C["painel"]["t"], "whoosh")] + [(i["tValor"], "plim") for i in C["painel"]["itens"]] + [(C["painel"]["tTotal"], "ding")]
if C.get("fim"): cues += [(C["fim"]["t"], "whoosh")]
json.dump([{"t": t, "type": k} for t, k in cues], open(f"{P}/tmp/cues.json", "w"))
