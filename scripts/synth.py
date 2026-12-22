# Síntese de trilha em código: instrumentos, mesa e grade de tempo comuns a todos os projetos.
# Sem material de terceiros, sem pad genérico. Determinístico: mesma semente e mesma ordem de chamadas = mesmo arquivo.
#
# Cada vídeo continua tendo o próprio arranjo (audio/music/music.py do projeto): a forma segue a história do vídeo.
# Daqui vêm os timbres, por tema (config/verticals/football.md → "Temas por pilar"):
#
#   Tema        Pilar          Caráter                         Instrumentos                               BPM
#   campo       jogo, partida  samba-pop leve                  marimba, bass_seco, surdo, tamborim, ganza 125–145
#   almanaque   Histórias      choro                           ks (violão, cavaquinho), flute, shaker     80–96
#                                                              (platinela), thump (pandeiro)
#   placar      Estatísticas   eletrônico leve, palmas         synth, bass, kick, shaker (chimbal), clap  112–126
#   album       Curiosidades   lúdico                          mallet, bell, ks (pizzicato), wood, shaker 92–108
#
# Uso no music.py do projeto (python3 -I não põe a pasta do script no caminho):
#   import os, sys
#   sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "<caminho até>/tools/motion"))
#   from synth import Mix, fit_grid, write_beats
#   beat, phase, err = fit_grid(cortes, 112, 126)      # grade em que os cortes do filme caem
#   mx = Mix(duracao, semente)
#   mx.put(t, mx.synth(69), pan=-0.3, g=0.25)
#   mx.write("audio/music/music.wav")
#   write_beats("audio/music/beats.json", beat, phase, duracao, tema="placar", tom="lá menor", progressao="Am F C G")
# Referências: tools/remotion/pilots/{almanaque,placar,album}/music.py.
import json, wave
import numpy as np
from scipy.signal import lfilter, butter

hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


class Mix:
    """Mesa estéreo. `put` soma um som no tempo t; `write` normaliza e grava WAV 16 bits."""

    def __init__(self, duration, seed, sr=48000):
        self.SR = sr
        self.N = int(duration * sr)
        self.L = np.zeros(self.N); self.R = np.zeros(self.N)
        self.rng = np.random.default_rng(seed)

    def put(self, t, sig, pan=0.0, g=1.0):
        i = int(round(t * self.SR)); j = min(self.N, i + len(sig))
        if i >= self.N or j <= i or i < 0: return
        s = sig[: j - i] * g
        self.L[i:j] += s * np.sqrt(0.5 * (1 - pan)); self.R[i:j] += s * np.sqrt(0.5 * (1 + pan))

    def write(self, out, highpass=None, fade=0.4, peak_db=-3.0):
        """highpass (Hz, opcional) limpa o grave; fade (s) fecha o fim; pico normalizado em peak_db."""
        x = np.stack([self.L, self.R], 1)
        if highpass:
            b, a = butter(2, highpass / (self.SR / 2), btype="high")
            x = lfilter(b, a, x, axis=0)
        x *= np.minimum(1, (self.N - np.arange(self.N))[:, None] / (fade * self.SR))
        x *= 10 ** (peak_db / 20) / np.abs(x).max()
        with wave.open(out, "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(self.SR)
            w.writeframes((x * 32767).astype("<i2").tobytes())

    def _t(self, dur):
        n = int(dur * self.SR)
        return n, np.arange(n) / self.SR

    # ------------------------------------------------------------ cordas e sopro (almanaque, album)
    def ks(self, m, dur=1.2, bright=0.5, decay=0.996):
        """Corda dedilhada (Karplus-Strong). Violão: padrão. Cavaquinho: dur curto, bright 0,75, decay 0,985.
        Pizzicato: dur 0,35, bright 0,45, decay 0,97. Contrabaixo: bright 0,2, decay 0,992."""
        n = int(dur * self.SR); p = max(2, int(round(self.SR / hz(m))))
        x = np.zeros(n)
        b, a = butter(1, 0.08 + 0.75 * bright)
        x[:p] = lfilter(b, a, self.rng.uniform(-1, 1, p))
        A = np.zeros(p + 2); A[0] = 1; A[p] = -decay / 2; A[p + 1] = -decay / 2
        y = lfilter([1.0], A, x)
        return y * np.minimum(1, (n - np.arange(n)) / (0.03 * self.SR))

    def flute(self, m, dur, g=1.0):
        """Flauta: fundamental e harmônicos, vibrato que entra depois do ataque, sopro filtrado."""
        n, t = self._t(dur); f = hz(m)
        vib = 1 + 0.006 * np.minimum(1, t / 0.25) * np.sin(2 * np.pi * 5.2 * t)
        ph = 2 * np.pi * np.cumsum(f * vib) / self.SR
        tone = np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.10 * np.sin(3 * ph)
        b, a = butter(2, [min(0.9, f * 1.5 / (self.SR / 2)), min(0.95, f * 4 / (self.SR / 2))], btype="band")
        air = lfilter(b, a, self.rng.normal(0, 1, n)) * 0.22
        env = np.minimum(1, t / 0.035) * np.minimum(1, (dur - t) / 0.06) * (0.82 + 0.18 * np.exp(-t / 0.12))
        return (tone + air) * env * g

    # ------------------------------------------------------------ percussão de ruído e de pele
    def shaker(self, d=0.02, hp=6000):
        """Ruído agudo curto. Platinela de pandeiro: hp 5200. Chimbal: hp 7000. Ganzá de mão: hp 6000."""
        n, t = self._t(d * 6)
        b, a = butter(2, hp / (self.SR / 2), btype="high")
        return lfilter(b, a, self.rng.normal(0, 1, n)) * np.exp(-t / d)

    def thump(self):
        """Polegar no pandeiro."""
        n, t = self._t(0.22)
        return np.sin(2 * np.pi * (120 * t - 70 * t * t)) * np.exp(-t / 0.06)

    def kick(self):
        n, t = self._t(0.28)
        ph = 2 * np.pi * np.cumsum(45 + 90 * np.exp(-t / 0.035)) / self.SR
        return np.sin(ph) * np.exp(-t / 0.09)

    def clap(self):
        """Palma de arquibancada: três estalos colados e uma cauda curta."""
        n, t = self._t(0.18)
        b, a = butter(2, [900 / (self.SR / 2), 3500 / (self.SR / 2)], btype="band")
        x = lfilter(b, a, self.rng.normal(0, 1, n))
        env = sum(np.where(t >= t0, np.exp(-(t - t0) / 0.004), 0) for t0 in (0, 0.011, 0.022)) + 0.6 * np.exp(-t / 0.05)
        return x * env

    def wood(self, f=1100):
        """Bloco de madeira."""
        n, t = self._t(0.08)
        return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012)

    # ------------------------------------------------------------ sintetizador e baixo (placar)
    def synth(self, m, dur=0.4, bright=1.0):
        """Sintetizador dedilhado: harmônicos que morrem mais rápido quanto mais agudos (filtro que fecha)."""
        n, t = self._t(dur); f = hz(m); y = np.zeros(n)
        for h in range(1, 9):
            if f * h > self.SR / 2.2: break
            y += np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * (4 + h * 3.0 / bright))
        return y * np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.02)

    def bass(self, m, dur):
        n, t = self._t(dur); f = hz(m)
        y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6)
        return y * np.minimum(1, t / 0.008) * np.exp(-t * 2.2) * np.minimum(1, (dur - t) / 0.03)

    # ------------------------------------------------------------ baquetas (album)
    def mallet(self, m, dur=0.5):
        """Xilofone: fundamental e parciais agudas que somem logo depois da batida."""
        n, t = self._t(dur); f = hz(m)
        y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30) + 0.2 * np.sin(2 * np.pi * 10 * f * t) * np.exp(-t * 60)
        return y * np.minimum(1, t / 0.002) * np.exp(-t * 9) * np.minimum(1, (dur - t) / 0.02)

    def bell(self, m, dur=1.2):
        """Sininho (glockenspiel)."""
        n, t = self._t(dur); f = hz(m)
        y = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)
        return y * np.minimum(1, t / 0.002) * np.exp(-t * 4) * np.minimum(1, (dur - t) / 0.05)

    # ------------------------------------------------------------ samba-pop (campo)
    def _env(self, n, a, d):
        t = np.arange(n) / self.SR
        return np.minimum(1, t / a) * np.exp(-t / d)

    def marimba(self, m, dur=1.0, d=0.32, bright=0.25):
        n, t = self._t(dur); f = hz(m)
        return (np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.06)) * self._env(n, 0.002, d)

    def bass_seco(self, m, dur=0.5, d=0.20):
        n, t = self._t(dur); f = hz(m)
        return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t)) * self._env(n, 0.004, d)

    def surdo(self, aberto=True):
        n, t = self._t(0.6)
        f = 52 + 30 * np.exp(-t / 0.03)
        return np.sin(2 * np.pi * np.cumsum(f) / self.SR) * self._env(n, 0.002, 0.28 if aberto else 0.09)

    def tamborim(self):
        n, t = self._t(0.06)
        return (0.6 * np.sin(2 * np.pi * 780 * t) + 0.5 * self.rng.standard_normal(n)) * self._env(n, 0.0005, 0.012)

    def ganza(self, acento=False):
        n = int(0.05 * self.SR)
        x = lfilter([1, -1], [1, -0.6], self.rng.standard_normal(n))
        return x * self._env(n, 0.0008, 0.010 if acento else 0.006)


def fit_grid(cuts, bpm_min, bpm_max, step=0.005):
    """Procura o tempo (s por batida) e a fase em que os cortes do filme caem na grade.
    Devolve (beat, phase, erro máximo em s). Use a faixa de BPM do tema."""
    cuts = np.asarray(sorted(cuts), dtype=float)
    best = None
    for beat in np.arange(60.0 / bpm_max, 60.0 / bpm_min + 1e-9, step):
        for phase in np.arange(0, beat, 0.005):
            k = np.round((cuts - phase) / beat)
            err = float(np.abs(cuts - (phase + k * beat)).max())
            if best is None or err < best[2] - 1e-9: best = (round(float(beat), 4), round(float(phase), 4), err)
    return best[0], best[1], round(best[2], 4)


def write_beats(path, beat, phase, duration, tema, tom, progressao, **extra):
    """Grava beats.json: grade, e o que não pode se repetir no próximo vídeo do canal (tema, tom, progressão, BPM)."""
    n = int((duration - phase) / beat) + 1
    json.dump({"source": "sintetizada em código (tools/motion/synth.py), sem material nem licença de terceiros",
               "tema": tema, "tom": tom, "progressao": progressao, "bpm": round(60 / beat, 2), "beat_s": beat, "phase_s": phase,
               "beats": [round(phase + k * beat, 3) for k in range(n)], "duration": duration, **extra},
              open(path, "w"), indent=1, ensure_ascii=False)
