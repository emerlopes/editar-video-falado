# Master: limitador e loudnorm em duas passadas (-14 LUFS, -1,5 dBTP). Uso: python master.py <mix.wav> <master.wav>
import json, pathlib, re, subprocess, sys


def ff(*a):
    return subprocess.run(["ffmpeg", "-hide_banner", "-y", *map(str, a)], check=True, capture_output=True,
                          encoding="utf-8", errors="replace").stderr


def master(entrada, saida):
    saida = pathlib.Path(saida)
    pre, trim = saida.with_suffix(".pre.wav"), saida.with_suffix(".trim.wav")
    ff("-i", entrada, "-af", "volume=-5dB,alimiter=limit=0.5:attack=1:release=40:level=disabled", "-c:a", "pcm_f32le", pre)
    alvo = "loudnorm=I=-14:TP=-1.5:LRA=11"
    m = json.loads(re.findall(r"\{[^{}]*\}", ff("-i", pre, "-af", alvo + ":print_format=json", "-f", "null", "-"))[-1])
    ff("-i", pre, "-af", f"{alvo}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
       f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true", "-ar", "48000", "-c:a", "pcm_s24le", saida)
    atual = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", ff("-i", saida, "-af", "ebur128", "-f", "null", "-"))[-1])
    ff("-i", saida, "-af", f"volume={-14 - atual:.2f}dB,aresample=192000,alimiter=limit=0.81:attack=1:release=40:level=disabled,aresample=48000",
       "-c:a", "pcm_s24le", trim)
    trim.replace(saida)
    pre.unlink()


if __name__ == "__main__":
    master(*sys.argv[1:3])
