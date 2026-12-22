---
name: editar-video-falado
description: Edita uma gravação de alguém falando para a câmera em um vídeo vertical 9:16 com a pessoa recortada sobre cenários animados, mapa com rota, painel de valores, trilha e efeitos. Use quando pedirem para editar um vídeo gravado, "deixar com cara de estúdio", ou criar roteiro para gravar e editar.
---

# Editar vídeo falado

Responda em pt-BR.

## Requisitos (conferir antes de começar)

macOS 26 ou mais novo (transcrição e recorte nativos), Node 22+, ffmpeg, `bc`, Python 3 com `numpy` e `scipy`, Xcode Command Line Tools (`swiftc`). Se faltar algo, diga o que é e peça autorização antes de instalar. O primeiro projeto roda `npm install` (baixa o Remotion): peça o ok.

## Fluxo

1. **Roteiro**, se a pessoa ainda não gravou: 30 a 60 s, texto corrido para teleprompter e uma tabela curta com a animação de cada trecho. Valores, datas e fatos vêm de pesquisa; estimativa é dita como estimativa.
2. **Orientar a gravação:** celular em pé, na altura dos olhos e apoiado, um passo longe da parede, luz de frente, folga acima da cabeça, ambiente silencioso.
3. **Preparar** (`<skill>` é a pasta desta skill):
   ```sh
   sh <skill>/scripts/preparar.sh <video.mov> <pasta-do-projeto>
   ```
   Gera os cortes de pausa, `tmp/palavras.txt` (início, fim e palavra, já no tempo cortado) e `public/pessoa.webm`.
4. **Editar `video.json`** do projeto. Todo `t` é o segundo em que a palavra correspondente é falada em `tmp/palavras.txt`. Blocos `pergunta`, `mapa`, `rota`, `painel`, `fim` são opcionais: apague o que não couber no assunto. `rota` exige `mapa`. Os valores do exemplo são de exemplo: substitua todos.
5. **Prévia de 10 s** e aprovação antes do vídeo inteiro:
   ```sh
   sh <skill>/scripts/render.sh <pasta-do-projeto> 10
   ```
6. **Vídeo inteiro:** o mesmo comando sem o `10`. Saída em `out/final.mp4`.

## Conferência (antes de entregar)

- Extraia uma folha de quadros e **olhe**: `ffmpeg -i out/final.mp4 -vf "fps=1/2,scale=216:-1,tile=7x3" -frames:v 1 folha.jpg`. Procure texto cobrindo o rosto, cartões sobrepostos, recorte com falha, número diferente do falado.
- Texto na tela só com o que foi dito ou pesquisado.
- Você não ouve o áudio: diga isso e peça para a pessoa conferir os cortes e o volume.

## Ajustes

- Pausas cortadas demais ou de menos: `python3 <skill>/scripts/cortar.py <video> <projeto> -35 0.6` (limiar em dB, pausa mínima em s) e refaça transcrição e recorte.
- Outro cenário, cor ou animação: editar `src/index.jsx` do projeto. Movimento só com molas (`src/motion.js`), sem CSS transition.
- Rótulos fixos ("Voo direto", "Somando", "Total") estão em `src/index.jsx`.

## Licenças

Remotion é grátis para pessoas e empresas pequenas; empresa maior precisa de licença (remotion.dev/license). Fontes Barlow Condensed e Inter: OFL. Mapa: Natural Earth, domínio público.
