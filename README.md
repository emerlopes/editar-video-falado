# editar-video-falado

Skill para o Claude Code que transforma uma gravação sua, falando para a câmera, em um vídeo editado, vertical (9:16) ou para YouTube (16:9): você recortado sobre cenários animados, mapa com rota, painel de valores, trilha e efeitos sonoros. Funciona no Mac e no Windows.

## O que ela faz

Corta as pausas, transcreve a fala com o tempo de cada palavra, recorta você do fundo, sincroniza títulos, mapa, rota e valores com o que você fala, cria trilha e efeitos em código, ajusta o volume (-14 LUFS) e renderiza o MP4 com Remotion. Antes de entregar, o Claude olha uma folha de quadros do vídeo e corrige o que estiver fora do padrão (texto sobreposto, legenda em cima de cena, trecho parado, texto onde os botões do app cobrem).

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

Antes de começar, o Claude pergunta o modo:

- **Modo diretor:** ele guia a edição passo a passo (gancho, visual, o que aparece em cada trecho, legendas, som), sempre com opções e uma recomendação, e você decide.
- **Modo rápido:** você só pede e ele faz, com liberdade para melhorar (cortar um começo parado, escolher cenas, música e legendas). No fim ele diz o que escolheu, para você pedir para desfazer o que não gostar.

Nos dois, ele prepara o projeto, mostra uma prévia de 10 segundos e, depois da sua aprovação, renderiza o vídeo inteiro.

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

Para um vídeo de 40 s, conte com **10 a 30 minutos** num Mac recente, mais os ajustes (estimativa: depende da máquina e cresce com a duração). No Windows tende a ser bem mais lento, e a primeira vez demora mais porque baixa dependências e modelos. Por isso o Claude mostra uma prévia de 10 segundos antes do vídeo inteiro.

## Exemplos prontos

Cada arquivo em `exemplos/` é um `video.json`. Copie um sobre o do seu projeto, ou peça ao Claude em português.

| Exemplo | O que faz | Peça assim |
|---|---|---|
| `so-legenda.json` | Vídeo original com legendas, sem recorte e sem música | "Só coloque legenda neste vídeo" |
| `fundo-verde.json` | Você recortado sobre fundo verde, para projetar cenários em outro programa | "Recorte e deixe fundo verde" |
| `recorte-com-cenario.json` | Você recortado sobre uma imagem sua, com legendas discretas | "Me coloque na frente desta foto" |
| `viagem-com-mapa.json` | Título, mapa, rota, painel de valores e encerramento | "Edite como um vídeo de viagem" |

Para `recorte-com-cenario.json`, ponha a imagem em `meu-projeto/public/cenario.jpg`. Só para legendas, use `--sem-recorte` no `preparar.py`: é muito mais rápido.

## Como gravar

- Celular em pé (Shorts) ou deitado (YouTube), na altura dos olhos, apoiado.
- Um passo ou mais longe da parede, luz de frente, lugar silencioso.
- Folga acima da cabeça: é onde entram os mapas e textos.
- HDR de vídeo desligado nos ajustes da câmera: vídeo em HDR sai lavado.
- Comece direto no assunto: a primeira frase é o gancho.

## Takes de lugares

Dois usos:

1. **Sobre a sua fala:** o take cobre a tela quando você cita o lugar, e você continua num cartão no canto.
2. **Montagem só com música:** sem fala, os takes em sequência com o nome de cada lugar.

Peça assim: "Edite este vídeo e coloque os takes da pasta `viagem/` quando eu falar de cada lugar" ou "Faça uma montagem com os takes da pasta `viagem/`".

```bash
python scripts/takes.py pasta-dos-takes meu-projeto
```

```bash
python scripts/montar.py pasta-dos-takes meu-projeto 2.4 shorts
```

No `video.json`:

```json
"takes": [{ "arquivo": "takes/magic-kingdom.mp4", "t": 5.2, "dur": 2.5, "inicio": 1.0, "legenda": "Magic Kingdom", "pessoa": true }]
```

`t` é quando o take entra, `dur` quanto fica, `inicio` de que segundo do take começa e `pessoa: false` esconde o seu cartão.

### Como gravar os takes para sair uma boa edição

- **Orientação:** em pé para Shorts, deitado para YouTube. Não misture: o take é cortado para preencher a tela.
- **Duração:** 5 a 10 segundos cada. A edição usa 2 a 4 segundos do melhor trecho.
- **Firmeza:** segure parado 2 segundos antes e depois de mover. Use as duas mãos.
- **Movimento:** um só por take, lento (girar ou andar para a frente). Sem zoom do celular.
- **Variedade:** para cada lugar, um plano aberto, um médio e um detalhe.
- **Imagem:** limpe a lente, 1080p ou 4K, 30 fps, HDR desligado.
- **Luz:** o sol às suas costas ou de lado, não contra a câmera.
- **Nome do arquivo:** o nome do lugar (`magic-kingdom.mov`). Vira o título na tela e ajuda o Claude a saber onde usar.
- **Som:** o áudio dos takes é descartado.
- **Fotos:** JPG ou PNG (no iPhone, converta HEIC antes).
- **Pessoas:** evite rostos de desconhecidos em destaque.

## Configurações (`video.json`)

| Campo | Valores |
|---|---|
| `formato` | `shorts` (9:16), `youtube` (16:9) |
| `takes` | lista de takes de lugares (acima) |
| `fundo` | `animado`, `verde`, `original`, `takes`, cor `#112233` ou imagem em `public/` |
| `pessoa.posicao` | `centro`, `direita`, `esquerda` |
| `legendas.ativo` | `true`, `false` |
| `legendas.tamanho` | em pixels (padrão: 90 no vertical, 64 no YouTube) |
| `legendas.posicao` | `baixo`, `meio`, `topo` ou a altura em pixels |
| `legendas.cor`, `legendas.destaque` | cores `#RRGGBB` |
| `legendas.maxPalavras` | palavras por bloco |
| `legendas.maiusculas` | `true`, `false` |
| `legendas.fonte` | `Barlow Condensed`, `Inter` |
| `legendas.estilo` | `caixa` (palavra falada em caixa colorida), `contorno` |
| `legendas.nasCenas` | `false` (padrão: some enquanto uma cena mostra texto na parte de baixo), `true` |
| `cores` | `destaque`, `claro`, `escuro`, `abertura` |
| `som.tema` | `auto`, `viagem`, `tecnologia`, `historia`, `curiosidade`, `esporte`, `calmo` |
| `som.musica`, `som.efeitos` | `desligado`, `baixo`, `medio`, `alto` ou número de 0 a 1 |
| `som.arquivo` | sua música em `public/` (só com direito de uso) |

Palavra transcrita errada: corrija em `tmp/palavras.txt` e renderize de novo.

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

## Como colaborar

Sugestões e correções são bem-vindas. Para o projeto continuar organizado, siga este padrão.

### Antes de começar

- Para mudança grande (cena nova, novo campo no `video.json`, novo script), abra uma **issue** antes, dizendo o que quer mudar e por quê. Correção pequena pode ir direto para pull request.
- Uma mudança por pull request. Não misture correção de bug com cena nova.

### Passo a passo

1. Faça um fork e crie um branch a partir de `main`, com nome curto e o tipo na frente: `corrige/legenda-sobre-cartao`, `cena/grafico-de-barras`, `docs/instalacao-linux`.
2. Faça a mudança seguindo as regras abaixo.
3. Teste com uma gravação sua (veja "Como testar").
4. Abra o pull request para `main` preenchendo o modelo abaixo.

### Onde fica cada coisa

| Pasta ou arquivo | O que é | Quem lê |
|---|---|---|
| `SKILL.md` | Instruções para o Claude | Claude |
| `README.md` | Instruções para pessoas | Pessoas |
| `scripts/` | Corte, transcrição, recorte, som e render | Python e Node |
| `modelo/` | Projeto Remotion copiado para cada vídeo (`src/index.jsx` é o visual) | Remotion |
| `exemplos/` | `video.json` prontos | Pessoas e Claude |

### Regras

- **Idioma:** textos, comentários, mensagens dos scripts e nomes em pt-BR.
- **`SKILL.md` curto e no imperativo:** cada linha diz ao Claude o que fazer. Explicação longa vai para o README.
- **Campo novo no `video.json`:** opcional, com valor padrão que mantém o comportamento atual, documentado na tabela "Configurações" e, se fizer sentido, num arquivo de `exemplos/`.
- **Visual:** movimento só com molas de `modelo/src/motion.js` (sem CSS transition, sem `Math.random`); textos fora das áreas seguras do 9:16 (220 px em cima, 420 px embaixo, 140 px à direita); legenda não pode cobrir texto de cena. Funciona nos dois formatos, `shorts` e `youtube`.
- **Mac e Windows:** script novo funciona nos dois motores (`nativo` e `portatil`). Se só puder testar em um, diga no pull request.
- **Dependências:** não adicione dependência nova sem combinar na issue.
- **Nada pessoal no repositório:** sem vídeos, áudios, fotos de pessoas, chaves ou caminhos da sua máquina. O `.gitignore` já bloqueia `*.mp4`, `*.mov`, `*.webm`, `*.wav`, `tmp/` e `out/`.
- **Música e mapas:** só material próprio, gerado em código ou de domínio público. Diga a licença no pull request.

### Como testar

1. Instale sua versão como skill (ou rode os scripts direto, como em "Uso manual").
2. Rode `preparar.py` numa gravação sua de 20 a 60 s e renderize com o `video.json` que exercita a mudança.
3. Gere a folha de quadros e olhe:
   ```bash
   ffmpeg -i meu-projeto/out/final.mp4 -vf "fps=1,scale=270:-1,tile=6x5" -frames:v 1 folha.jpg
   ```
4. Assista ao vídeo com som para conferir transições e volume.

Se a mudança é no modelo, lembre que o `preparar.py` não sobrescreve arquivos de um projeto que já existe: copie o `modelo/src/index.jsx` novo para o projeto de teste ou crie um projeto novo.

### Mensagem de commit

Uma linha curta em pt-BR dizendo o que mudou, no presente: `Legenda sobe acima do cartão nos takes`. Se precisar, explique o porquê nas linhas seguintes.

### Modelo de pull request

```markdown
## O que muda
(uma ou duas frases)

## Por quê
(o problema que resolve ou a issue)

## Como testei
- Sistema: macOS / Windows / Linux
- Formato: shorts / youtube
- Folha de quadros: (imagem)

## Checklist
- [ ] Uma mudança só
- [ ] README e SKILL.md atualizados, se preciso
- [ ] Campo novo é opcional e tem padrão
- [ ] Sem vídeos, fotos ou dados pessoais
```

## Licenças

O código desta skill é MIT (arquivo `LICENSE`). Os itens abaixo seguem as próprias licenças.

- [Remotion](https://remotion.dev/license): grátis para pessoas e empresas pequenas; empresas maiores precisam de licença.
- Fontes Barlow Condensed e Inter: SIL Open Font License (arquivos `OFL-*.txt`).
- Mapa: [Natural Earth](https://www.naturalearthdata.com/), domínio público.
