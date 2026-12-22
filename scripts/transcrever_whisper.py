# Windows/Linux/Mac antigo. Uso: python transcrever_whisper.py <wav> → linhas "inicio fim palavra".
import os, sys
import sistema  # noqa: F401  (console em UTF-8)
from faster_whisper import WhisperModel

modelo = WhisperModel(os.environ.get("WHISPER_MODELO", "small"), device="cpu", compute_type="int8")  # baixa na 1ª vez
trechos, _ = modelo.transcribe(sys.argv[1], language="pt", word_timestamps=True)
for t in trechos:
    for p in t.words:
        print(f"{p.start:.2f} {p.end:.2f} {p.word.strip()}")
