# Trilha por tema e lista de efeitos a partir do video.json. Uso: python som.py <pasta do projeto>
import json, os, sys, wave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import Mix

NIVEIS = {"musica": {"desligado": 0, "baixo": 0.08, "medio": 0.16, "alto": 0.3},
          "efeitos": {"desligado": 0, "baixo": 0.18, "medio": 0.35, "alto": 0.6}}
# palavras da fala que indicam o tema quando "tema" é "auto"; sem pista, "viagem" (leve, serve para quase tudo)
PISTAS = {"viagem": "viagem viajar destino passagem hotel voo praia cidade roteiro",
          "tecnologia": "tecnologia app aplicativo inteligência artificial software computador celular código claude",
          "historia": "história antigamente século guerra origem nasceu fundado",
          "curiosidade": "curiosidade sabia incrível segredo mito ciência",
          "esporte": "jogo gol time campeonato treino futebol corrida vitória",
          "calmo": "saúde sono ansiedade meditação calma terapia bebê"}


def nivel(C, chave):
    v = C.get("som", {}).get(chave, "medio")
    return float(NIVEIS[chave].get(v, v) if isinstance(v, str) else v)


def tema(C, texto):
    t = C.get("som", {}).get("tema", "auto")
    if t != "auto":
        if t not in PISTAS:
            sys.exit(f'tema "{t}" não existe. Use: auto, {", ".join(PISTAS)}')
        return t
    palavras = texto.lower().replace(",", " ").replace(".", " ").replace("?", " ").split()
    pontos = {n: sum(p in p_.split() for p in palavras) for n, p_ in PISTAS.items()}
    melhor = max(pontos, key=pontos.get)
    return melhor if pontos[melhor] else "viagem"


def trilha(mx, nome, DUR):
    beat = 60 / {"viagem": 100, "tecnologia": 120, "historia": 84, "curiosidade": 96, "esporte": 132, "calmo": 72}[nome]
    CH = [(45, [69, 72, 76]), (41, [65, 69, 72]), (48, [64, 67, 72]), (43, [62, 67, 71])]
    for k in range(int(DUR / beat) + 1):
        t = k * beat
        root, n = CH[(k // 4) % 4]
        a, b, forte = n[k % 3], n[(k + 1) % 3], k % 2 == 0
        meio = t + beat / 2
        if nome == "viagem":
            mx.put(t, mx.synth(a, 0.5, 0.8), pan=-0.3, g=0.22); mx.put(meio, mx.synth(b, 0.5, 0.8), pan=0.3, g=0.22)
            if forte: mx.put(t, mx.bass(root, beat * 1.8), g=0.45); mx.put(t, mx.kick(), g=0.4)
            else: mx.put(t, mx.clap(), g=0.08)
            mx.put(meio, mx.shaker(0.02, 7000), pan=0.25, g=0.1)
        elif nome == "tecnologia":
            for j, nota in enumerate((a, b, a + 12, b)):
                mx.put(t + j * beat / 4, mx.synth(nota, 0.25, 1.4), pan=-0.4 + 0.27 * j, g=0.16)
            mx.put(t, mx.kick(), g=0.45); mx.put(meio, mx.shaker(0.015, 8000), g=0.12)
            if forte: mx.put(t, mx.bass(root, beat * 1.8), g=0.4)
        elif nome == "historia":
            mx.put(t, mx.ks(a, 1.2), pan=-0.3, g=0.35); mx.put(meio, mx.ks(b, 0.8, 0.7, 0.985), pan=0.3, g=0.2)
            if k % 4 == 0: mx.put(t, mx.flute(n[2] + 12, beat * 3), g=0.1); mx.put(t, mx.ks(root, 1.8, 0.2, 0.992), g=0.45)
            if not forte: mx.put(t, mx.thump(), g=0.25)
        elif nome == "curiosidade":
            mx.put(t, mx.mallet(a), pan=-0.3, g=0.3); mx.put(t + beat * 0.66, mx.mallet(b + 12), pan=0.3, g=0.16)
            if k % 4 == 3: mx.put(meio, mx.bell(n[2] + 12), g=0.12)
            if forte: mx.put(t, mx.bass(root, beat), g=0.4)
            else: mx.put(t, mx.wood(), g=0.14)
        elif nome == "esporte":
            mx.put(t, mx.marimba(a, 0.6), pan=-0.3, g=0.28); mx.put(t + beat * 0.75, mx.marimba(b, 0.6), pan=0.3, g=0.22)
            mx.put(t, mx.surdo(not forte), g=0.45); mx.put(meio, mx.tamborim(), pan=0.3, g=0.14)
            for j in range(4): mx.put(t + j * beat / 4, mx.ganza(j == 2), g=0.08)
            if forte: mx.put(t, mx.bass_seco(root), g=0.45)
        else:  # calmo: sem percussão
            mx.put(t, mx.marimba(a, 1.6, 0.7, 0.1), pan=-0.2, g=0.3)
            if k % 4 == 0: mx.put(t, mx.bass(root, beat * 3.5), g=0.3); mx.put(t + beat * 2, mx.bell(n[2] + 12, 2.0), g=0.06)


if __name__ == "__main__":
    P = sys.argv[1]
    C = json.load(open(f"{P}/video.json", encoding="utf-8"))
    with wave.open(f"{P}/tmp/voz.wav") as w:
        DUR = w.getnframes() / w.getframerate()
    nome = tema(C, open(f"{P}/tmp/palavras.txt", encoding="utf-8").read())
    mx = Mix(DUR, 7)
    trilha(mx, nome, DUR)
    mx.write(f"{P}/tmp/musica.wav", highpass=40, fade=1.0)
    print(f"trilha: {nome} · música {nivel(C, 'musica')} · efeitos {nivel(C, 'efeitos')}")
    cues = [(0.05, "whoosh")]
    if C.get("mapa"): cues += [(C["mapa"]["t"], "whoosh"), (C["mapa"]["tDestino"], "pop")]
    if C.get("rota"): cues += [(C["rota"]["t"], "swish"), (C["rota"]["tHoras"], "ding")]
    if C.get("painel"):
        cues += [(C["painel"]["t"], "whoosh")] + [(i["tValor"], "plim") for i in C["painel"]["itens"]] + [(C["painel"]["tTotal"], "ding")]
    cues += [(tk["t"], "swish") for tk in C.get("takes", [])]
    if C.get("fim"): cues += [(C["fim"]["t"], "whoosh")]
    json.dump([{"t": t, "type": k} for t, k in cues], open(f"{P}/tmp/cues.json", "w"))
