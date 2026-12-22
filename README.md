# editar-video-falado

Skill para o Claude Code que transforma uma gravação sua, falando para a câmera, em um vídeo editado, vertical (9:16) ou para YouTube (16:9): você recortado sobre cenários animados, mapa com rota, painel de valores, trilha e efeitos sonoros. Funciona no Mac e no Windows.

## O que ela faz

1. Identifica o sistema operacional.
2. Corta as pausas.
3. Transcreve a fala com o tempo de cada palavra.
4. Recorta a pessoa do fundo.
5. Sincroniza títulos, mapa, rota e valores com o que você fala.
6. Cria a trilha e os efeitos em código e ajusta o volume (-14 LUFS).
7. Renderiza o MP4 com Remotion.

| Sistema | Transcrição | Recorte |
|---|---|---|
| macOS 26 ou mais novo | Speech (nativo) | Vision (nativo) |
| Windows, Linux, Mac antigo | faster-whisper | rembg |

## Requisitos

[Claude Code](https://claude.com/claude-code), Python 3.10 a 3.13, Node 22+ e ffmpeg.

**Windows**

```bash
winget install Python.Python.3.12 OpenJS.NodeJS.LTS Gyan.FFmpeg Git.Git
```

Abra outro terminal e rode:

```bash
python -m pip install numpy scipy faster-whisper "rembg[cpu]" pillow
```

**Mac**

```bash
brew install node ffmpeg
```

```bash
python3 -m pip install numpy scipy
```

No macOS 26+ instale também as ferramentas de linha de comando:

```bash
xcode-select --install
```

## Instalação

```bash
git clone https://github.com/emerlopes/editar-video-falado.git ~/.claude/skills/editar-video-falado
```

No PowerShell do Windows:

```powershell
git clone https://github.com/emerlopes/editar-video-falado.git "$HOME\.claude\skills\editar-video-falado"
```

Abra uma sessão nova do Claude Code.

## Como usar

Peça em português, por exemplo:

> Crie um roteiro curto sobre uma viagem para eu gravar e depois editar.

Ou, com o vídeo já gravado, arraste o arquivo para a conversa:

> Edite este vídeo com a skill editar-video-falado.

O Claude prepara o projeto, mostra uma prévia de 10 segundos e, depois da sua aprovação, renderiza o vídeo inteiro.

## Formatos

No `video.json`, escolha `"formato": "shorts"` (9:16: Shorts, Reels, TikTok) ou `"youtube"` (16:9). Dá para gerar os dois da mesma gravação.

## Estilos

**Prontos:** só legendas, fundo verde, cenário com sua imagem e cenas animadas (título, mapa, rota, painel de valores, encerramento). Veja os exemplos abaixo.

**Sob pedido:** o Claude pode reescrever o visual em código. Esses não vêm prontos, levam mais tempo e o resultado varia. Exemplos:

- Outras cores e fontes (a sua marca)
- Jornal ou revista
- Quadro branco desenhado à mão
- Neon em fundo escuro
- Minimalista, com cartões
- Painel de dados, com gráficos e rankings

Exemplo de pedido:

> Edite este vídeo em estilo jornal, para YouTube.

## Quanto demora

Não é instantâneo. O Claude precisa cortar, transcrever, recortar você quadro a quadro e renderizar.

- Para um vídeo de 40 s, conte com **10 a 30 minutos** num Mac recente, mais os ajustes. É uma estimativa: depende da máquina.
- O tempo cresce com a duração do vídeo.
- No Windows tende a ser bem mais lento.
- A primeira vez demora mais, porque baixa dependências e modelos.
- Peça a prévia de 10 segundos antes do vídeo inteiro.

## Exemplos prontos

Cada arquivo em `exemplos/` é um `video.json`. Copie um sobre o do seu projeto, ou peça ao Claude em português.

| Exemplo | O que faz | Peça assim |
|---|---|---|
| `so-legenda.json` | Vídeo original com legendas, sem recorte e sem música | "Só coloque legenda neste vídeo" |
| `fundo-verde.json` | Você recortado sobre fundo verde, para projetar cenários em outro programa | "Recorte e deixe fundo verde" |
| `recorte-com-cenario.json` | Você recortado sobre uma imagem sua, com legendas discretas | "Me coloque na frente desta foto" |
| `viagem-com-mapa.json` | Título, mapa, rota, painel de valores e encerramento | "Edite como um vídeo de viagem" |

Para `recorte-com-cenario.json`, ponha a imagem em `meu-projeto/public/cenario.jpg`. Só para legendas, use `--sem-recorte` no `preparar.py`: é muito mais rápido.

## Configurações (`video.json`)

| Campo | Valores |
|---|---|
| `formato` | `shorts` (9:16), `youtube` (16:9) |
| `fundo` | `animado`, `verde`, `original`, cor `#112233` ou imagem em `public/` |
| `pessoa.posicao` | `centro`, `direita`, `esquerda` |
| `legendas.ativo` | `true`, `false` |
| `legendas.tamanho` | em pixels (padrão: 90 no vertical, 64 no YouTube) |
| `legendas.posicao` | `baixo`, `meio`, `topo` ou a altura em pixels |
| `legendas.cor`, `legendas.destaque` | cores `#RRGGBB` |
| `legendas.maxPalavras` | palavras por bloco |
| `legendas.maiusculas` | `true`, `false` |
| `legendas.fonte` | `Barlow Condensed`, `Inter` |
| `legendas.estilo` | `caixa` (palavra falada em caixa colorida), `contorno` |
| `cores` | `destaque`, `claro`, `escuro`, `abertura` |
| `som.tema` | `auto`, `viagem`, `tecnologia`, `historia`, `curiosidade`, `esporte`, `calmo` |
| `som.musica`, `som.efeitos` | `desligado`, `baixo`, `medio`, `alto` ou número de 0 a 1 |
| `som.arquivo` | sua música em `public/` (só com direito de uso) |

Palavra transcrita errada: corrija em `tmp/palavras.txt` e renderize de novo. Legendas por cima das cenas animadas podem cobrir textos: confira na prévia.

## Como gravar

- Celular em pé (Shorts) ou deitado (YouTube), na altura dos olhos, apoiado.
- Um passo ou mais longe da parede.
- Luz de frente, lugar silencioso.
- Folga acima da cabeça: é onde entram os mapas e textos.

## Uso manual

No Mac, use `python3` no lugar de `python`.

```bash
python scripts/sistema.py
```

```bash
python scripts/preparar.py video.mov meu-projeto
```

Edite `meu-projeto/video.json` com os textos, valores e os segundos de `meu-projeto/tmp/palavras.txt`. Depois, prévia de 10 segundos:

```bash
python scripts/render.py meu-projeto 10
```

Vídeo inteiro, em `meu-projeto/out/final.mp4`:

```bash
python scripts/render.py meu-projeto
```

## Limites

- O caminho do Windows ainda não foi testado numa máquina Windows.
- No Windows o recorte e a transcrição são mais lentos e podem ter qualidade diferente da do Mac.
- Modelo atual: título, mapa, rota, painel de valores e encerramento. Outras cenas você pede ao Claude para criar.
- O recorte pode falhar em cabelo e mãos em movimento.
- O Claude não ouve o áudio: confira os cortes e o volume antes de publicar.
- Confira números e preços antes de publicar.

## Licenças

O código desta skill é MIT (arquivo `LICENSE`). Os itens abaixo seguem as próprias licenças.

- [Remotion](https://remotion.dev/license): grátis para pessoas e empresas pequenas; empresas maiores precisam de licença.
- Fontes Barlow Condensed e Inter: SIL Open Font License (arquivos `OFL-*.txt`).
- Mapa: [Natural Earth](https://www.naturalearthdata.com/), domínio público.
