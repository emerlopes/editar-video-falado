# editar-video-falado

Skill para o Claude Code que transforma uma gravação sua, falando para a câmera, em um vídeo vertical 9:16 editado: você recortado sobre cenários animados, mapa com rota, painel de valores, trilha e efeitos sonoros. Tudo roda no seu Mac.

## O que ela faz

1. Corta as pausas.
2. Transcreve a fala com o tempo de cada palavra (transcrição nativa do macOS).
3. Recorta a pessoa do fundo (Vision, do macOS).
4. Sincroniza títulos, mapa, rota e valores com o que você fala.
5. Cria a trilha e os efeitos em código e ajusta o volume (-14 LUFS).
6. Renderiza o MP4 com Remotion.

## Requisitos

- macOS 26 ou mais novo
- [Claude Code](https://claude.com/claude-code)
- Node 22+, ffmpeg, `bc`, Xcode Command Line Tools
- Python 3 com `numpy` e `scipy`

```bash
brew install node ffmpeg
```

```bash
xcode-select --install
```

```bash
python3 -m pip install numpy scipy
```

## Instalação

```bash
git clone https://github.com/emerlopes/editar-video-falado.git ~/.claude/skills/editar-video-falado
```

Abra uma sessão nova do Claude Code.

## Como usar

Peça em português, por exemplo:

> Crie um roteiro curto sobre uma viagem para eu gravar e depois editar.

Ou, com o vídeo já gravado, arraste o arquivo para a conversa:

> Edite este vídeo com a skill editar-video-falado.

O Claude prepara o projeto, mostra uma prévia de 10 segundos e, depois da sua aprovação, renderiza o vídeo inteiro.

## Como gravar

- Celular em pé, na altura dos olhos, apoiado.
- Um passo ou mais longe da parede.
- Luz de frente, lugar silencioso.
- Folga acima da cabeça: é onde entram os mapas e textos.

## Uso manual

```bash
sh scripts/preparar.sh video.mov meu-projeto
```

Edite `meu-projeto/video.json` com os textos, valores e os segundos de `meu-projeto/tmp/palavras.txt`. Depois, prévia de 10 segundos:

```bash
sh scripts/render.sh meu-projeto 10
```

Vídeo inteiro, em `meu-projeto/out/final.mp4`:

```bash
sh scripts/render.sh meu-projeto
```

## Limites

- Modelo atual: título, mapa, rota, painel de valores e encerramento. Outras cenas você pede ao Claude para criar.
- O recorte pode falhar em cabelo e mãos em movimento.
- O Claude não ouve o áudio: confira os cortes e o volume antes de publicar.
- Confira números e preços antes de publicar.

## Licenças

O código desta skill é MIT (arquivo `LICENSE`). Os itens abaixo seguem as próprias licenças.

- [Remotion](https://remotion.dev/license): grátis para pessoas e empresas pequenas; empresas maiores precisam de licença.
- Fontes Barlow Condensed e Inter: SIL Open Font License (arquivos `OFL-*.txt`).
- Mapa: [Natural Earth](https://www.naturalearthdata.com/), domínio público.
