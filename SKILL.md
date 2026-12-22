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

## Modo de edição: pergunte sempre primeiro

A cada pedido de edição, antes de qualquer outra pergunta, pergunte o modo (com a ferramenta de perguntas, se houver). Se a pessoa já disse o modo no pedido ("só faz", "quero decidir junto"), não pergunte.

- **Modo diretor:** você guia e a pessoa decide. Bom para quem quer aprender ou tem uma ideia clara.
- **Modo rápido:** a pessoa só pede e você faz, com liberdade para melhorar. Bom para quem quer o vídeo pronto.

### Modo diretor

Conduza em etapas curtas, uma decisão por vez, sempre com 2 a 4 opções e a sua recomendação primeiro, com o motivo em uma frase:

1. **Objetivo e público:** o que a pessoa quer que o espectador sinta ou faça no fim (rir, aprender, comentar, comprar).
2. **Destino:** Shorts/Reels/TikTok ou YouTube.
3. **Gancho:** depois de transcrever, proponha qual frase abre o vídeo e se vale cortar o começo; mostre a frase.
4. **Visual:** só legendas, fundo verde, cenário com imagem ou cenas animadas (ver `exemplos/`). Descreva em uma linha como cada opção fica com aquele assunto.
5. **Momentos na tela:** liste os trechos da fala e o que você poria em cada um (título, mapa, valor, take, nada); a pessoa aprova, troca ou corta.
6. **Legendas:** com ou sem; estilo `caixa` ou `contorno`; tamanho.
7. **Som:** clima da música (`viagem`, `tecnologia`, `historia`, `curiosidade`, `esporte`, `calmo`, sem música ou arquivo próprio) e volume de música e efeitos (`desligado`, `baixo`, `medio`, `alto`).

Depois da prévia, mostre a folha de quadros, diga as notas da sua crítica (ver "Conferência") e pergunte o que mudar antes do vídeo inteiro.

### Modo rápido

Pergunte só o indispensável, de uma vez: destino (Shorts ou YouTube) e se há takes. O resto **você escolhe** pelo assunto e pelo tom, seguindo "Edição profissional". Você pode melhorar sem perguntar:

- cortar um começo sem conteúdo para o gancho cair no 1º segundo;
- acrescentar ou tirar blocos de cena para o ritmo, e escolher tema, volumes e legendas;
- ajustar posições, tamanhos e tempos no `video.json`.

Não faça sem perguntar: mudar o sentido da fala, cortar frases com conteúdo, pôr na tela número ou fato que a pessoa não disse nem pesquisou, usar música de terceiros. Na entrega, liste em poucas linhas o que você escolheu e o que melhorou, para a pessoa poder pedir para desfazer.

### Nos dois modos

Grave as escolhas no `video.json`; não deixe `"tema": "auto"` quando você souber o assunto. Depois da prévia, pergunte se o som está alto, baixo ou combinando e ajuste.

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
4. **Editar `video.json`** do projeto com as escolhas do modo: `"formato": "shorts"` (9:16) ou `"youtube"` (16:9). Para os dois, renderize um, copie o arquivo de `out/`, troque o `formato` e renderize de novo. O processamento demora: avise antes. Todo `t` é o segundo em que a palavra correspondente é falada em `tmp/palavras.txt`. Blocos `pergunta`, `mapa`, `rota`, `painel`, `fim` são opcionais: apague o que não couber no assunto. `rota` exige `mapa`. Os valores do exemplo são de exemplo: substitua todos.
5. **Prévia de 10 s** e aprovação antes do vídeo inteiro:
   ```sh
   python <skill>/scripts/render.py <pasta-do-projeto> 10
   ```
6. **Vídeo inteiro:** o mesmo comando sem o `10`. Saída em `out/final.mp4`.

## Edição profissional (aplique ao montar o `video.json` e ao mexer no visual)

- **Gancho nos 2 primeiros segundos:** a primeira frase e o primeiro elemento visual dizem do que é o vídeo (título, pergunta ou o número mais forte). Se a gravação começa com "oi, gente", corte até a primeira frase com conteúdo (`cortar.py` ou recortando o início).
- **Ritmo:** algo muda na tela a cada 2 a 4 s (um bloco entra, um número conta, um take corta). Mais de 5 s sem mudança é trecho morto: ponha um `take`, um item do `painel` ou um rótulo. Cada bloco entra na palavra exata em que é falado (`t` de `tmp/palavras.txt`), nunca antes.
- **Hierarquia:** um destaque por vez. Uma cor de destaque (`cores.destaque`) para o que importa; o resto em claro. Texto na tela tem no máximo 5 palavras: é título, não frase.
- **Áreas seguras (Shorts/Reels/TikTok, 1080x1920):** nenhum texto ou número nos 220 px de cima, nos 420 px de baixo nem nos 140 px da direita (botões e descrição dos apps). O modelo já respeita isso; ao criar cena nova, respeite também. No 16:9 deixe 5% de margem em cada borda.
- **Legibilidade:** a frase fica inteira na tela por pelo menos 1,5 s; texto mínimo de 48 px no 9:16 e 40 px no 16:9; sempre com caixa ou contorno sobre vídeo. Teste no tamanho do celular (folha abaixo, quadros de 360 px).
- **Legendas não disputam com cena:** o modelo as esconde enquanto uma cena com texto ocupa a parte de baixo e as sobe acima do cartão da pessoa nos takes. Se mudar posições, mantenha essa regra.
- **Movimento:** só molas de `src/motion.js` (`spring`, `track`), sem CSS transition, sem curva linear, sem `Math.random`. Cada entrada com técnica diferente da anterior (deslize, crescer do ponto, contador, cortina); fade sozinho não conta. Evite: título centralizado sobre gradiente, tudo entrando com fade, glow, neon, glassmorphism, emoji como decoração.
- **Cor:** grave sem HDR. Se a gravação vier em HDR, o `preparar.py` avisa: diga à pessoa que pode sair lavada e ofereça gravar de novo sem HDR. Takes e fala com a mesma temperatura de cor; não aplique filtros fortes.
- **Som:** a voz manda. Música sob a voz (o mix já abaixa a música quando há fala), efeitos discretos só nas trocas de cena, master em -14 LUFS (`render.py` faz). Sem música em vídeo triste ou sério, se a pessoa não pedir.
- **Encerramento:** termina na última frase com conteúdo, com uma chamada curta (`fim`). Nada de tela parada depois da fala.

## Conferência (antes de entregar)

Uma rodada de crítica, como diretor exigente e não como autor:

1. Extraia as folhas e **olhe** as duas:
   ```sh
   ffmpeg -v error -y -i out/final.mp4 -vf "fps=1,scale=270:-1,tile=6x5" -frames:v 1 tmp/folha.jpg
   ffmpeg -v error -y -i out/final.mp4 -vf "select='not(mod(n\,90))',scale=360:-1,tile=4x2" -frames:v 1 tmp/celular.jpg
   ```
   `folha.jpg` mostra 1 quadro por segundo (o vídeo inteiro em até 30 s; para vídeos maiores, use `-ss` por trechos). `celular.jpg` mostra quadros no tamanho de um celular.
2. Dê nota de 1 a 10 para: gancho, ritmo, legibilidade no celular, hierarquia, áreas seguras, fidelidade ao que foi dito.
3. Procure: texto cobrindo rosto ou outro texto, legenda sobre cena, quadro de transição com fundo liso aparecendo, recorte com falha, trecho morto, número diferente do falado, algo nas áreas seguras.
4. Corrija os 3 piores problemas e renderize de novo só se algo mudou. Pare quando todas as notas forem 8 ou mais; não precisa de mais rodadas.

- Texto na tela só com o que foi dito ou pesquisado.
- Você não ouve o áudio nem vê o movimento: diga isso e peça para a pessoa conferir cortes, volume e transições na prévia.

## Ajustes

- Transcrição ruim no motor portátil: defina `WHISPER_MODELO=medium` (mais lento) e rode `preparar.py` de novo.
- Pausas cortadas demais ou de menos: `python <skill>/scripts/cortar.py <video> <projeto> -35 0.6` (limiar em dB, pausa mínima em s) e refaça transcrição e recorte.
- Outro cenário, cor ou animação: editar `src/index.jsx` do projeto. Movimento só com molas (`src/motion.js`), sem CSS transition.
- Rótulos fixos ("Voo direto", "Somando", "Total") estão em `src/index.jsx`.

## Licenças

Remotion é grátis para pessoas e empresas pequenas; empresa maior precisa de licença (remotion.dev/license). Fontes Barlow Condensed e Inter: OFL. Mapa: Natural Earth, domínio público.
