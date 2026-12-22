import React from "react";
import { registerRoot, Composition, AbsoluteFill, OffthreadVideo, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import { spring, track, UI, STD, HEAVY, clamp, lerp } from "./motion.js";
import LAND from "./land.json";
import C from "../video.json";
import PALAVRAS from "../public/palavras.json";

const barlow = (file, weight, style = "normal") => loadFont({ family: "Barlow Condensed", url: staticFile(`fonts/${file}`), weight, style });
barlow("BarlowCondensed-Bold.ttf", "700"); barlow("BarlowCondensed-ExtraBold.ttf", "800"); barlow("BarlowCondensed-ExtraBoldItalic.ttf", "800", "italic");
loadFont({ family: "Inter", url: staticFile("fonts/Inter.ttf"), weight: "100 900" });

const POP = { k: 260, d: 22 };
const on = (t, t0, p = STD) => spring(t - t0, p.k, p.d);
const within = (t, a, b = Infinity) => t >= a && t < b;
const fmt = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const NUNCA = 1e9; // bloco ausente no video.json nunca entra
const M = C.mapa, RT = C.rota, PN = C.painel, FIM = C.fim, Q = C.pergunta;
// Formato: "shorts" (9:16) ou "youtube" (16:9). No 16:9 a pessoa fica à direita e o conteúdo à esquerda.
const L = C.formato === "youtube";
const W = L ? 1920 : 1080, H = L ? 1080 : 1920;
const MX = L ? 700 : 540; // centro horizontal do mapa e do conteúdo
const CORES = C.cores ?? {};
const Y = CORES.destaque ?? "#FFD23F", PAPER = CORES.claro ?? "#FFF8EC", SEA = CORES.escuro ?? "#0E2233", ABERTURA = CORES.abertura ?? "#B8431F", GROUND = "#27485F", F = "Barlow Condensed";
const ORL = M ? [M.destino.lon, M.destino.lat] : [0, 0], SP = RT ? [RT.origem.lon, RT.origem.lat] : ORL;
const T = { custa: Q?.tSelo ?? NUNCA, mapa: M?.t ?? NUNCA, orlando: M?.tDestino ?? NUNCA, florida: M?.tRegiao ?? NUNCA, voo: RT?.t ?? NUNCA, horas: RT?.tHoras ?? NUNCA };
const TL = { orcamento: PN?.t ?? NUNCA, pessoa: PN?.tSubtitulo ?? NUNCA, total: PN?.tTotal ?? NUNCA, iria: FIM?.t ?? NUNCA, comenta: FIM?.tComenta ?? NUNCA };

// Câmera do mapa: centro (lon, lat), pixels por grau e altura do centro na tela.
function camera(t) {
  const meio = [(ORL[0] + SP[0]) / 2, (ORL[1] + SP[1]) / 2];
  const longe = Math.min(30, (L ? 620 : 800) / Math.max(1, Math.abs(ORL[0] - SP[0]), Math.abs(ORL[1] - SP[1])));
  const ch = (v0, a, b) => track(t, [[0, v0], [T.mapa, a], [T.voo, b]], { k: 60, d: 16 });
  return { lon: ch(ORL[0] + 11, ORL[0] - 1.6, meio[0]), lat: ch(0, ORL[1], meio[1]), k: ch(8, 46, longe), cy: L ? ch(500, 500, 540) : ch(560, 560, 640) };
}
const screen = (c, [lon, lat]) => [MX + (lon - c.lon) * c.k, c.cy - (lat - c.lat) * c.k];

function Label({ x, y, s, children, bg = PAPER, size = 58 }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: bg, color: SEA, fontFamily: F, fontWeight: 800, fontSize: size, textTransform: "uppercase", padding: "2px 22px", borderRadius: 12, whiteSpace: "nowrap" }}>{children}</div>
  );
}

function MapLayer({ t }) {
  const c = camera(t);
  const [ox, oy] = screen(c, ORL), [sx, sy] = screen(c, SP);
  const drop = on(t, T.orlando, POP), route = clamp(on(t, T.voo + 0.55, { k: 6, d: 4.9 }), 0, 1);
  // Rota: curva quadrática São Paulo → Orlando.
  const mx = (sx + ox) / 2 - 190, my = (sy + oy) / 2 - 60;
  const q = (u, a, b, d) => (1 - u) ** 2 * a + 2 * (1 - u) * u * b + u ** 2 * d;
  const px = q(route, sx, mx, ox), py = q(route, sy, my, oy);
  const ang = Math.atan2(2 * (1 - route) * (my - sy) + 2 * route * (oy - my), 2 * (1 - route) * (mx - sx) + 2 * route * (ox - mx)) * 180 / Math.PI;
  const ring = ((t - T.orlando) % 1.1) / 1.1;
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <g transform={`translate(${MX - c.lon * c.k} ${c.cy + c.lat * c.k}) scale(${c.k})`}>
          {Array.from({ length: 37 }, (_, i) => -180 + i * 10).map((v) => <line key={v} x1={v} x2={v} y1={-80} y2={80} stroke="#ffffff14" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
          {Array.from({ length: 17 }, (_, i) => -80 + i * 10).map((v) => <line key={v} y1={v} y2={v} x1={-180} x2={180} stroke="#ffffff14" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
          <path d={LAND.d} fill={GROUND} stroke="#8FB7D1" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </g>
        {within(t, T.voo) && <>
          <path d={`M${sx} ${sy}Q${mx} ${my} ${ox} ${oy}`} fill="none" stroke={Y} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - route} />
          <circle cx={sx} cy={sy} r={16 * on(t, T.voo + 0.3, POP)} fill={Y} />
          <path d="M34 0L-6 -9L-22 -34L-32 -34L-22 -7L-36 -5L-44 -16L-50 -16L-45 0L-50 16L-44 16L-36 5L-22 7L-32 34L-22 34L-6 9Z" fill={PAPER} transform={`translate(${px} ${py}) rotate(${ang}) scale(${1.3 * on(t, T.voo + 0.4, POP)})`} />
        </>}
        {within(t, T.orlando) && <>
          <circle cx={ox} cy={oy} r={20 + ring * 90} fill="none" stroke={Y} strokeWidth={6 * (1 - ring)} />
          <circle cx={ox} cy={oy} r={20 * drop} fill={Y} stroke={SEA} strokeWidth={6} />
        </>}
      </svg>
      {within(t, T.orlando) && <Label x={ox} y={oy - 80 - (1 - drop) * 200} s={drop} bg={Y} size={76}>{M.destino.nome}</Label>}
      {within(t, T.florida, T.voo + 0.3) && <Label x={ox - 160} y={oy + 135} s={on(t, T.florida, POP) - on(t, T.voo)}>{M.regiao}</Label>}
      {within(t, T.voo + 0.3) && <Label x={sx} y={sy + 62} s={on(t, T.voo + 0.35, POP)}>{RT.origem.nome}</Label>}
    </AbsoluteFill>
  );
}

const ITEMS = PN ? PN.itens.map((i) => [i.nome, i.valor, i.t, i.tValor]) : [];
const MAIOR = Math.max(1, ...ITEMS.map((i) => i[1]));
const PASSO = Math.min(L ? 105 : 135, 620 / Math.max(1, ITEMS.length));
const count = (t, t0) => clamp(on(t, t0, { k: 30, d: 11 }) * 1.01, 0, 1);

function Budget({ t }) {
  const sum = ITEMS.reduce((a, [, v, , tv]) => a + v * count(t, tv), 0);
  const big = on(t, TL.total, POP);
  const shown = t >= TL.total ? PN.total ?? sum : sum;
  return (
    <AbsoluteFill style={{ fontFamily: F, fontWeight: 800, color: PAPER, textTransform: "uppercase" }}>
      <div style={{ position: "absolute", left: 70, top: L ? 60 : 230, fontSize: L ? 110 : 130, fontStyle: "italic", transform: `translateX(${(on(t, TL.orcamento + 0.2, POP) - 1) * 900}px)` }}>{PN.titulo}</div>
      <div style={{ position: "absolute", left: 74, top: L ? 195 : 380, fontSize: L ? 40 : 46, color: Y, transform: `translateX(${(on(t, TL.pessoa, POP) - 1) * 900}px)` }}>{PN.subtitulo}</div>
      {ITEMS.map(([name, v, a, tv], i) => within(t, a) && (
        <div key={name} style={{ position: "absolute", left: 70, width: L ? 1180 : 940, top: (L ? 280 : 470) + i * PASSO, transform: `translateX(${(1 - on(t, a, POP)) * 1100}px)` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: L ? 46 : 56 }}>{name}</span>
            <span style={{ fontSize: L ? 62 : 78, color: Y }}>R$ {t >= tv ? fmt(Math.round(v * count(t, tv))) : "…"}</span>
          </div>
          <div style={{ height: 18, borderRadius: 9, background: "#ffffff1c" }}>
            <div style={{ height: 18, borderRadius: 9, background: Y, width: `${(v / MAIOR) * 100 * count(t, tv)}%` }} />
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 70, top: L ? 960 : 1110, fontFamily: "Inter", fontWeight: 500, fontSize: 26, textTransform: "none", color: "#ffffffa0" }}>{PN.nota}</div>
      <div style={{ position: "absolute", left: L ? 1430 : 60, top: L ? 220 : 1210, transformOrigin: "left center", transform: `scale(${1 + 0.08 * big})` }}>
        <div style={{ fontSize: 60, color: Y }}>{t >= TL.total ? "Total ≈" : "Somando"}</div>
        <div style={{ fontSize: L ? 92 : 102, lineHeight: 1 }}>R$ {fmt(Math.round(shown))}</div>
        
      </div>
    </AbsoluteFill>
  );
}

// Legendas: blocos curtos, quebrando em pontuação; a palavra falada ganha destaque.
const LG = { ativo: false, tamanho: L ? 64 : 90, posicao: "baixo", cor: PAPER, destaque: Y, maxPalavras: 3, maiusculas: true, fonte: F, estilo: "caixa", ...C.legendas };
const BLOCOS = [];
PALAVRAS.reduce((bloco, p) => {
  bloco.push(p);
  if (/[.,?!]$/.test(p.w) || bloco.length >= LG.maxPalavras) { BLOCOS.push(bloco); return []; }
  return bloco;
}, []).forEach((p, i, resto) => { if (i === 0) BLOCOS.push(resto); });

// Trechos em que uma cena já põe texto na faixa da legenda: a legenda sai para não disputar com ela.
// "legendas.nasCenas": true mantém a legenda sempre.
const CENA_COM_TEXTO = [[Q ? Q.t : NUNCA, T.mapa + 0.6], [Math.min(T.voo + 0.6, TL.orcamento, TL.iria), Infinity]];
const legendaLivre = (t) => LG.nasCenas || !CENA_COM_TEXTO.some(([a, b]) => within(t, a, b));

function Legendas({ t }) {
  const bloco = BLOCOS.findLast((b) => t >= b[0].a);
  if (!bloco || t > bloco[bloco.length - 1].b + 0.6 || !legendaLivre(t)) return null;
  let top = { topo: H * 0.13, meio: H * 0.48, baixo: H * (L ? 0.82 : 0.7) }[LG.posicao] ?? LG.posicao;
  let left = W * 0.06, right = W * (L ? 0.06 : 0.13); // 9:16: livre da coluna de botões dos apps
  // Com o cartão de quem fala na tela: no 9:16 a legenda sobe acima dele; no 16:9 fica à esquerda dele.
  if (cartaoNaTela(t)) {
    if (L) right = W - CARTAO.left + 40;
    else top = Math.min(top, CARTAO.top - LG.tamanho * 2.5);
  }
  const contorno = "0 4px 18px rgba(0,0,0,.85), 0 0 5px #000, 0 0 2px #000";
  return (
    <div style={{ position: "absolute", top, left, right, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `4px ${LG.tamanho * 0.25}px`, transform: `translateY(${(1 - on(t, bloco[0].a, POP)) * 50}px)` }}>
      {bloco.map((p) => {
        const viva = t >= p.a && t < p.b, caixa = viva && LG.estilo === "caixa";
        return (
          <span key={p.a} style={{ fontFamily: LG.fonte, fontWeight: 800, fontSize: LG.tamanho, lineHeight: 1.12, textTransform: LG.maiusculas ? "uppercase" : "none", padding: "0 12px", borderRadius: 12, background: caixa ? LG.destaque : "transparent", color: caixa ? SEA : viva ? LG.destaque : LG.cor, textShadow: caixa ? "none" : contorno }}>{p.w}</span>
        );
      })}
    </div>
  );
}

// Fundo: "animado" (cenas), "verde" (chroma key), "original" (sem recorte), "#rrggbb" ou uma imagem em public/.
const FUNDO = C.fundo ?? "animado";
const CENAS = !!(M || PN || FIM || C.titulo);

// Takes de lugares: cobrem a tela enquanto a fala continua. "pessoa": false esconde o cartão com quem fala.
const TAKES = C.takes ?? [];
const foto = (a) => /\.(jpe?g|png)$/i.test(a);

// Um take emendado no seguinte fica na tela até a cortina do próximo cobrir tudo (sem fundo liso no meio);
// o último de uma sequência sai com a cortina para o lado, revelando a fala.
const EMENDA = 0.7, SAIDA = 0.6;
// Take vizinho emendado (antes ou depois) e se ele mostra o cartão de quem fala.
const vizinho = (i, antes) => TAKES.findIndex((o, j) => j !== i && Math.abs(antes ? o.t + o.dur - TAKES[i].t : o.t - TAKES[i].t - TAKES[i].dur) < 0.1);
const comPessoa = (i) => i >= 0 && TAKES[i].pessoa !== false;
const segue = (i) => vizinho(i, false) >= 0;
const fimTake = (i) => TAKES[i].t + TAKES[i].dur + (segue(i) ? EMENDA : SAIDA);
// Cartão de quem fala durante os takes: no 9:16 fica à esquerda, acima da faixa de botões e descrição dos apps.
const CARTAO = L ? { w: 340, h: 380, left: W - 96 - 340, top: H - 60 - 380 } : { w: 360, h: 450, left: 50, top: H - 430 - 450 };
const cartaoNaTela = (t) => TAKES.some((tk) => tk.pessoa !== false && within(t, tk.t, tk.t + tk.dur));

function Take({ t, tk, i }) {
  // Take no início do vídeo já começa na tela (o primeiro quadro é o gancho); os outros entram com cortina.
  const s = tk.t < 0.1 ? 1 : on(t, tk.t, STD), saindo = !segue(i) ? on(t, tk.t + tk.dur, STD) : 0;
  const estilo = { width: W, height: H, objectFit: "cover", transform: `scale(${1.1 - 0.1 * on(t, tk.t, STD) + (foto(tk.arquivo) ? 0.02 * (t - tk.t) : 0)})` };
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 ${(1 - s) * 100}% 0 ${saindo * 100}%)`, overflow: "hidden", background: SEA }}>
      {foto(tk.arquivo) ? <Img src={staticFile(tk.arquivo)} style={estilo} />
        : <Sequence from={Math.round(tk.t * 30)} layout="none"><OffthreadVideo muted src={staticFile(tk.arquivo)} startFrom={Math.round((tk.inicio ?? 0) * 30)} style={estilo} /></Sequence>}
      {tk.legenda && within(t, tk.t, tk.t + tk.dur) && <Label x={W / 2} y={L ? 130 : 330} s={on(t, tk.t + (vizinho(i, true) >= 0 ? 0.3 : 0.15), POP) - on(t, tk.t + tk.dur - 0.25, UI)} bg={Y} size={L ? 70 : 90}>{tk.legenda}</Label>}
    </AbsoluteFill>
  );
}


function CartaoFala({ t, tk, i }) {
  const entra = comPessoa(vizinho(i, true)) ? 1 : on(t, tk.t + 0.1, POP);
  const s = entra - (comPessoa(vizinho(i, false)) ? 0 : on(t, tk.t + tk.dur - 0.2, UI));
  return (
    <div style={{ position: "absolute", left: CARTAO.left, top: CARTAO.top, width: CARTAO.w, height: CARTAO.h, borderRadius: 32, overflow: "hidden", border: `8px solid ${Y}`, transform: `scale(${Math.max(0, s)})`, transformOrigin: L ? "bottom right" : "bottom left" }}>
      <Sequence from={0} layout="none"><OffthreadVideo muted src={staticFile("original.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></Sequence>
    </div>
  );
}

function Film({ pw, ph }) {
  const t = useT();
  const toMap = on(t, T.mapa, STD), end = on(t, TL.iria, STD), toCard = on(t, T.voo, STD) - end;
  // Tela cheia → cartão no canto (cabeça saindo da moldura). A imagem é posicionada pela altura e pelo centro.
  const lado = C.pessoa?.posicao ?? (L && CENAS && FUNDO === "animado" ? "direita" : "centro");
  const cheio = { cx: lado === "direita" ? W * 0.755 : lado === "esquerda" ? W * 0.245 : W / 2, h: L ? (ph > pw ? 1280 : 1080) : 1920 };
  const cartao = L
    ? { x: 1430, w: 430, base: 1040, alt: 360, h: ph > pw ? 765 : 520 }
    : { x: 480, w: 560, base: 1870, alt: 440, h: 996 };
  const x = lerp(0, cartao.x, toCard), w = lerp(W, cartao.w, toCard), bottom = lerp(H, cartao.base, toCard);
  const imgH = lerp(cheio.h, cartao.h, toCard), imgW = (imgH * pw) / ph;
  const cx = lerp(cheio.cx, cartao.x + cartao.w / 2, toCard);
  const lift = L ? 0 : 200 * clamp(toMap - end, 0, 1) * (1 - clamp(toCard, 0, 1));
  const cardTop = bottom - lerp(H, cartao.alt, toCard);
  const wipe = toMap * 2300;
  // Bordas laterais suaves no 16:9, onde a gravação não preenche a tela.
  const mascara = L && FUNDO === "animado" && toCard < 0.5 ? "linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)" : undefined;
  return (
    <AbsoluteFill style={{ background: FUNDO === "verde" ? "#00B140" : FUNDO.startsWith("#") ? FUNDO : SEA }}>
      {FUNDO === "original" && <OffthreadVideo muted src={staticFile("original.mp4")} style={{ width: W, height: H, objectFit: (pw > ph) === L ? "cover" : "contain" }} />}
      {!["animado", "verde", "original", "takes"].includes(FUNDO) && !FUNDO.startsWith("#") && <Img src={staticFile(FUNDO)} style={{ width: W, height: H, objectFit: "cover" }} />}
      {/* cena 1: cenário com palavra gigante atrás da pessoa */}
      {FUNDO === "animado" && C.titulo && <AbsoluteFill style={{ background: ABERTURA }}>
        {Array.from({ length: L ? 6 : 9 }, (_, i) => (
          <div key={i} style={{ position: "absolute", top: 120 + i * 200, left: -400 + (i % 2 ? 1 : -1) * t * 70, whiteSpace: "nowrap", fontFamily: F, fontWeight: 800, fontSize: 170, color: "#ffffff17", textTransform: "uppercase" }}>{`${C.titulo} ✈ `.repeat(L ? 8 : 5)}</div>
        ))}
        <div style={{ position: "absolute", top: L ? 320 : 430, left: 0, width: L ? 1200 : "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontStyle: "italic", fontSize: Math.min(330, 1900 / C.titulo.length), lineHeight: 1, color: PAPER, transform: `translateY(${(1 - on(t, 0.05, HEAVY)) * 900}px)` }}>{C.titulo}</div>
      </AbsoluteFill>}
      {/* cena 2 e 3: o mapa abre em círculo a partir do centro */}
      {M && <AbsoluteFill style={{ clipPath: `circle(${wipe}px at ${MX}px 500px)`, background: SEA }}>
        <MapLayer t={t} />
      </AbsoluteFill>}

      {within(t, TL.orcamento) && (
        <AbsoluteFill style={{ clipPath: `circle(${on(t, TL.orcamento) * 2300}px at ${MX}px 500px)`, background: SEA }}>
          <Budget t={t} />
        </AbsoluteFill>
      )}
      {/* encerramento: abre a partir do cartão da pessoa, que cresce junto (lê como um só movimento) */}
      {within(t, TL.iria) && (
        <AbsoluteFill style={{ clipPath: `circle(${end * 2300}px at ${L ? 1645 : 760}px ${L ? 860 : 1650}px)`, background: ABERTURA }}>
          <div style={{ position: "absolute", top: L ? 340 : 430, left: 0, width: L ? 1150 : "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontStyle: "italic", fontSize: Math.min(290, 2000 / FIM.destaque.length), lineHeight: 1, color: PAPER, transform: `translateY(${(1 - on(t, TL.iria + 0.1, HEAVY)) * 900}px)` }}>{FIM.destaque}</div>
          <div style={{ position: "absolute", top: (L ? 340 : 430) + Math.min(290, 2000 / FIM.destaque.length) + 20, left: 0, width: L ? 1150 : "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 56, color: Y, textTransform: "uppercase", transform: `translateY(${(1 - on(t, TL.iria + 0.1, HEAVY)) * 900}px)` }}>{FIM.legenda}</div>
        </AbsoluteFill>
      )}

      {/* fundo amarelo do cartão: some logo no começo do encerramento, para não crescer junto com a pessoa */}
      {toCard > 0.01 && <div style={{ position: "absolute", left: x, top: cardTop, width: w, height: bottom - cardTop, background: Y, borderRadius: 40, opacity: clamp(on(t, T.voo, STD) * 4, 0, 1) * clamp(1 - end * 6, 0, 1) }} />}
      {FUNDO !== "original" && FUNDO !== "takes" && <div style={{ position: "absolute", left: x, top: 0, width: w, height: bottom, overflow: "hidden", borderRadius: `0 0 ${40 * toCard}px ${40 * toCard}px` }}>
        <OffthreadVideo transparent muted src={staticFile("pessoa.webm")} style={{ position: "absolute", left: cx - x - imgW / 2, top: bottom - imgH + lift, width: imgW, height: imgH, maxWidth: "none", filter: "contrast(1.06) saturate(1.05)", maskImage: mascara, WebkitMaskImage: mascara }} />
      </div>}

      {Q && within(t, Q.t, T.mapa + 0.6) && (
        <Label x={L ? 600 : 540} y={(L ? 170 : 300) - on(t, T.mapa) * 600} s={on(t, Q.t, POP)} bg={Y} size={130}>{Q.texto}</Label>
      )}
      {within(t, T.custa, T.mapa + 0.6) && (
        <Label x={L ? 600 : 540} y={(L ? 880 : 1440) + on(t, T.mapa) * 700} s={on(t, T.custa, POP)} size={120}>{Q.selo}</Label>
      )}
      {within(t, T.voo + 0.6, TL.orcamento + 0.6) && (
        <div style={{ position: "absolute", left: 60, top: L ? 690 : 1150, transform: `translateX(${(on(t, T.voo + 0.6, POP) - 1 - on(t, TL.orcamento)) * 600}px)`, fontFamily: F, color: PAPER, fontWeight: 800, lineHeight: 0.95, textTransform: "uppercase" }}>
          <div style={{ fontSize: 58, color: Y }}>Voo direto</div>
          <div style={{ fontSize: L ? 180 : 230 }}>{Math.round((RT?.horas ?? 0) * clamp(on(t, T.voo + 0.6, { k: 5, d: 4.5 }) * 1.04, 0, 1))}h</div>
          <div style={{ fontSize: 58 }}>aproximadamente</div>
        </div>
      )}
      {within(t, TL.iria) && <Label x={L ? 575 : 540} y={L ? 180 : 330} s={on(t, TL.iria + 0.3, POP)} bg={Y} size={130}>{FIM.chamada}</Label>}
      {within(t, TL.comenta) && <Label x={L ? 575 : 540} y={L ? 880 : 1440} s={on(t, TL.comenta, POP)} size={92}>{FIM.comenta}</Label>}
      {TAKES.map((tk, i) => [tk, i]).sort((a, b) => a[0].t - b[0].t).map(([tk, i]) => within(t, tk.t, fimTake(i)) && <Take key={i} t={t} tk={tk} i={i} />)}
      {TAKES.map((tk, i) => tk.pessoa !== false && within(t, tk.t, tk.t + tk.dur) && <CartaoFala key={i} t={t} tk={tk} i={i} />)}
      {LG.ativo && <Legendas t={t} />}
    </AbsoluteFill>
  );
}

function useT() { const f = useCurrentFrame(); return f / useVideoConfig().fps; }

registerRoot(() => (
  // original.mp4 define duração e proporção (existe mesmo sem recorte)
  <Composition id="Main" component={Film} width={W} height={H} fps={30} durationInFrames={1} defaultProps={{ pw: 1080, ph: 1920 }}
    calculateMetadata={async () => {
      const { getVideoMetadata } = await import("@remotion/media-utils");
      const m = await getVideoMetadata(staticFile("original.mp4"));
      return { durationInFrames: Math.floor(m.durationInSeconds * 30), props: { pw: m.width, ph: m.height } };
    }} />
));
