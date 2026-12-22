---
name: editar-video-falado
description: Edita uma gravação de alguém falando para a câmera em vídeo vertical 9:16 ou YouTube 16:9, com a pessoa recortada sobre cenários animados, mapa com rota, painel de valores, trilha e efeitos. Use quando pedirem para editar um vídeo gravado, "deixar com cara de estúdio", ou criar roteiro para gravar e editar.
---

# Editar vídeo falado

Responda em pt-BR.

## Primeiro passo: identificar o sistema

```sh
python <skill>/scripts/sistema.py
```

No Mac o comando pode ser `python3`. O script mostra o sistema, o motor e o que falta, com o comando de instalação para aquele sistema. **Peça autorização antes de instalar qualquer coisa.**

| Sistema | Motor | Transcrição | Recorte |
|---|---|---|---|
| macOS 26+ com `swiftc` | `nativo` | Speech do macOS | Vision do macOS |
| Windows, Linux, Mac antigo | `portatil` | faster-whisper | rembg |

Base para os dois: Python 3.10 a 3.13 com `numpy` e `scipy`, Node 22+, ffmpeg. O motor portátil baixa os modelos na primeira execução e o primeiro projeto roda `npm install`: avise e peça o ok.

## Perguntas antes de editar

Pergunte de uma vez (com a ferramenta de perguntas, se houver), oferecendo uma recomendação baseada no assunto:

1. **Destino:** Shorts/Reels/TikTok ou YouTube?
2. **Visual:** só legendas, fundo verde, cenário com imagem ou cenas animadas? (ver `exemplos/` e o README)
3. **Som:** qual clima de música (`viagem`, `tecnologia`, `historia`, `curiosidade`, `esporte`, `calmo`, sem música ou arquivo próprio) e volume de música e efeitos (`desligado`, `baixo`, `medio`, `alto`)?
4. **Legendas:** com ou sem; se sim, tamanho e posição.

O que a pessoa não responder, **você escolhe** pelo tema e pelo tom do vídeo e diz o que escolheu. Grave as escolhas no `video.json`; não deixe `"tema": "auto"` quando você souber o assunto. Depois da prévia, pergunte se o som está alto, baixo ou combinando e ajuste.

## Takes de lugares

Pergunte se há takes e em qual pasta. Antes de gravar, passe as orientações de "Como gravar os takes" do README.

- **Sobre a fala:** depois do `preparar.py`, rode `python <skill>/scripts/takes.py <pasta> <projeto>`. **Olhe** cada `tmp/takes/*.jpg` para escolher `inicio` (evite quadro tremido ou escuro). Em `video.json`, `takes[].t` é o segundo em que o lugar é citado em `tmp/palavras.txt`. Não cubra o começo nem o final da fala.
- **Sem fala:** `python <skill>/scripts/montar.py <pasta> <projeto> [s por take] [shorts|youtube]`, ajuste ordem, `inicio` e `legenda`, e rode `render.py`.
- Você vê só quadros, não o movimento: peça para a pessoa conferir na prévia.

## Fluxo

1. **Roteiro**, se a pessoa ainda não gravou: 30 a 60 s, texto corrido para teleprompter e uma tabela curta com a animação de cada trecho. Valores, datas e fatos vêm de pesquisa; estimativa é dita como estimativa.
2. **Orientar a gravação:** celular em pé para Shorts ou deitado para YouTube, na altura dos olhos e apoiado, um passo longe da parede, luz de frente, folga acima da cabeça, ambiente silencioso.
3. **Preparar** (`<skill>` é a pasta desta skill):
   ```sh
   python <skill>/scripts/preparar.py <video.mov> <pasta-do-projeto>
   ```
   Gera os cortes de pausa, `tmp/palavras.txt` (início, fim e palavra, já no tempo cortado) e `public/pessoa.webm`.
4. **Perguntar o destino** (Shorts/Reels/TikTok ou YouTube) e **editar `video.json`** do projeto: `"formato": "shorts"` (9:16) ou `"youtube"` (16:9). Para os dois, renderize um, copie o arquivo de `out/`, troque o `formato` e renderize de novo. O processamento demora: avise antes. Todo `t` é o segundo em que a palavra correspondente é falada em `tmp/palavras.txt`. Blocos `pergunta`, `mapa`, `rota`, `painel`, `fim` são opcionais: apague o que não couber no assunto. `rota` exige `mapa`. Os valores do exemplo são de exemplo: substitua todos.
5. **Prévia de 10 s** e aprovação antes do vídeo inteiro:
   ```sh
   python <skill>/scripts/render.py <pasta-do-projeto> 10
   ```
6. **Vídeo inteiro:** o mesmo comando sem o `10`. Saída em `out/final.mp4`.

## Conferência (antes de entregar)

- Extraia uma folha de quadros e **olhe**: `ffmpeg -i out/final.mp4 -vf "fps=1/2,scale=216:-1,tile=7x3" -frames:v 1 folha.jpg`. Procure texto cobrindo o rosto, cartões sobrepostos, recorte com falha, número diferente do falado.
- Texto na tela só com o que foi dito ou pesquisado.
- Você não ouve o áudio: diga isso e peça para a pessoa conferir os cortes e o volume.

## Ajustes

- Transcrição ruim no motor portátil: defina `WHISPER_MODELO=medium` (mais lento) e rode `preparar.py` de novo.
- Pausas cortadas demais ou de menos: `python <skill>/scripts/cortar.py <video> <projeto> -35 0.6` (limiar em dB, pausa mínima em s) e refaça transcrição e recorte.
- Outro cenário, cor ou animação: editar `src/index.jsx` do projeto. Movimento só com molas (`src/motion.js`), sem CSS transition.
- Rótulos fixos ("Voo direto", "Somando", "Total") estão em `src/index.jsx`.

## Licenças

Remotion é grátis para pessoas e empresas pequenas; empresa maior precisa de licença (remotion.dev/license). Fontes Barlow Condensed e Inter: OFL. Mapa: Natural Earth, domínio público.
