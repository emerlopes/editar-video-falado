import React from "react";
import { registerRoot, Composition, AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import { spring, track, STD, HEAVY, clamp, lerp } from "./motion.js";
import LAND from "./land.json";
import C from "../video.json";

const barlow = (file, weight, style = "normal") => loadFont({ family: "Barlow Condensed", url: staticFile(`fonts/${file}`), weight, style });
barlow("BarlowCondensed-Bold.ttf", "700"); barlow("BarlowCondensed-ExtraBold.ttf", "800"); barlow("BarlowCondensed-ExtraBoldItalic.ttf", "800", "italic");
loadFont({ family: "Inter", url: staticFile("fonts/Inter.ttf"), weight: "100 900" });

const POP = { k: 260, d: 22 };
const on = (t, t0, p = STD) => spring(t - t0, p.k, p.d);
const within = (t, a, b = Infinity) => t >= a && t < b;
const fmt = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const NUNCA = 1e9; // bloco ausente no video.json nunca entra
const M = C.mapa, RT = C.rota, PN = C.painel, FIM = C.fim, Q = C.pergunta;
const Y = "#FFD23F", PAPER = "#FFF8EC", SEA = "#0E2233", GROUND = "#27485F", F = "Barlow Condensed";
const ORL = M ? [M.destino.lon, M.destino.lat] : [0, 0], SP = RT ? [RT.origem.lon, RT.origem.lat] : ORL;
const T = { custa: Q?.tSelo ?? NUNCA, mapa: M?.t ?? NUNCA, orlando: M?.tDestino ?? NUNCA, florida: M?.tRegiao ?? NUNCA, voo: RT?.t ?? NUNCA, horas: RT?.tHoras ?? NUNCA };
const TL = { orcamento: PN?.t ?? NUNCA, pessoa: PN?.tSubtitulo ?? NUNCA, total: PN?.tTotal ?? NUNCA, iria: FIM?.t ?? NUNCA, comenta: FIM?.tComenta ?? NUNCA };

// Câmera do mapa: centro (lon, lat), pixels por grau e altura do centro na tela.
function camera(t) {
  const meio = [(ORL[0] + SP[0]) / 2, (ORL[1] + SP[1]) / 2];
  const longe = Math.min(30, 800 / Math.max(1, Math.abs(ORL[0] - SP[0]), Math.abs(ORL[1] - SP[1])));
  const ch = (v0, a, b) => track(t, [[0, v0], [T.mapa, a], [T.voo, b]], { k: 60, d: 16 });
  return { lon: ch(ORL[0] + 11, ORL[0] - 1.6, meio[0]), lat: ch(0, ORL[1], meio[1]), k: ch(8, 46, longe), cy: ch(560, 560, 640) };
}
const screen = (c, [lon, lat]) => [540 + (lon - c.lon) * c.k, c.cy - (lat - c.lat) * c.k];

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
      <svg width={1080} height={1920}>
        <g transform={`translate(${540 - c.lon * c.k} ${c.cy + c.lat * c.k}) scale(${c.k})`}>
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
const PASSO = Math.min(135, 800 / Math.max(1, ITEMS.length));
const count = (t, t0) => clamp(on(t, t0, { k: 30, d: 11 }) * 1.01, 0, 1);

function Budget({ t }) {
  const sum = ITEMS.reduce((a, [, v, , tv]) => a + v * count(t, tv), 0);
  const big = on(t, TL.total, POP);
  const shown = t >= TL.total ? PN.total ?? sum : sum;
  return (
    <AbsoluteFill style={{ fontFamily: F, fontWeight: 800, color: PAPER, textTransform: "uppercase" }}>
      <div style={{ position: "absolute", left: 70, top: 90, fontSize: 130, fontStyle: "italic", transform: `translateX(${(on(t, TL.orcamento + 0.2, POP) - 1) * 900}px)` }}>{PN.titulo}</div>
      <div style={{ position: "absolute", left: 74, top: 240, fontSize: 46, color: Y, transform: `translateX(${(on(t, TL.pessoa, POP) - 1) * 900}px)` }}>{PN.subtitulo}</div>
      {ITEMS.map(([name, v, a, tv], i) => within(t, a) && (
        <div key={name} style={{ position: "absolute", left: 70, width: 940, top: 345 + i * PASSO, transform: `translateX(${(1 - on(t, a, POP)) * 1100}px)` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 56 }}>{name}</span>
            <span style={{ fontSize: 78, color: Y }}>R$ {t >= tv ? fmt(Math.round(v * count(t, tv))) : "…"}</span>
          </div>
          <div style={{ height: 18, borderRadius: 9, background: "#ffffff1c" }}>
            <div style={{ height: 18, borderRadius: 9, background: Y, width: `${(v / MAIOR) * 100 * count(t, tv)}%` }} />
          </div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 70, top: 1165, fontFamily: "Inter", fontWeight: 500, fontSize: 26, textTransform: "none", color: "#ffffffa0" }}>{PN.nota}</div>
      <div style={{ position: "absolute", left: 60, top: 1500, transformOrigin: "left center", transform: `scale(${1 + 0.08 * big})` }}>
        <div style={{ fontSize: 60, color: Y }}>{t >= TL.total ? "Total ≈" : "Somando"}</div>
        <div style={{ fontSize: 102, lineHeight: 1 }}>R$ {fmt(Math.round(shown))}</div>
        
      </div>
    </AbsoluteFill>
  );
}

function Film() {
  const t = useT();
  const toMap = on(t, T.mapa, STD), end = on(t, TL.iria, STD), toCard = on(t, T.voo, STD) - end;
  // Cena 1 → 2: a pessoa desce; cena 3: vira cartão no canto, com a cabeça saindo da moldura.
  const w = lerp(1080, 560, toCard), x = lerp(0, 480, toCard), bottom = lerp(1920, 1870, toCard);
  const s = w / 1080, lift = 200 * clamp(toMap - end, 0, 1) * (1 - clamp(toCard, 0, 1));
  const cardTop = bottom - lerp(1920, 440, toCard);
  const wipe = toMap * 2300;
  return (
    <AbsoluteFill style={{ background: SEA }}>
      {/* cena 1: cenário com palavra gigante atrás da pessoa */}
      <AbsoluteFill style={{ background: "#B8431F" }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: "absolute", top: 120 + i * 200, left: -400 + (i % 2 ? 1 : -1) * t * 70, whiteSpace: "nowrap", fontFamily: F, fontWeight: 800, fontSize: 170, color: "#ffffff17", textTransform: "uppercase" }}>{`${C.titulo} ✈ `.repeat(5)}</div>
        ))}
        <div style={{ position: "absolute", top: 370, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontStyle: "italic", fontSize: Math.min(330, 2300 / C.titulo.length), lineHeight: 1, color: PAPER, transform: `translateY(${(1 - on(t, 0.05, HEAVY)) * 900}px)` }}>{C.titulo}</div>
      </AbsoluteFill>
      {/* cena 2 e 3: o mapa abre em círculo a partir do centro */}
      <AbsoluteFill style={{ clipPath: `circle(${wipe}px at 540px 560px)`, background: SEA }}>
        <MapLayer t={t} />
      </AbsoluteFill>

      {within(t, TL.orcamento) && (
        <AbsoluteFill style={{ clipPath: `circle(${on(t, TL.orcamento) * 2300}px at 540px 560px)`, background: SEA }}>
          <Budget t={t} />
        </AbsoluteFill>
      )}
      {within(t, TL.iria) && (
        <AbsoluteFill style={{ clipPath: `circle(${end * 2300}px at 540px 960px)`, background: "#B8431F" }}>
          <div style={{ position: "absolute", top: 390, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontStyle: "italic", fontSize: Math.min(290, 2300 / (FIM.destaque.length)), lineHeight: 1, color: PAPER, transform: `translateY(${(1 - on(t, TL.iria + 0.1, HEAVY)) * 900}px)` }}>{FIM.destaque}</div>
          <div style={{ position: "absolute", top: 390 + Math.min(290, 2300 / FIM.destaque.length) + 20, width: "100%", textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 56, color: Y, textTransform: "uppercase" }}>{FIM.legenda}</div>
        </AbsoluteFill>
      )}

      {toCard > 0.01 && <div style={{ position: "absolute", left: x, top: cardTop, width: w, height: bottom - cardTop, background: Y, borderRadius: 40, opacity: clamp(toCard * 4, 0, 1) }} />}
      <div style={{ position: "absolute", left: x, top: 0, width: w, height: bottom, overflow: "hidden", borderRadius: `0 0 ${40 * toCard}px ${40 * toCard}px` }}>
        <OffthreadVideo transparent muted src={staticFile("pessoa.webm")} style={{ position: "absolute", left: 0, top: bottom - 1920 * s + lift, width: w, filter: "contrast(1.06) saturate(1.05)" }} />
      </div>

      {Q && within(t, Q.t, T.mapa + 0.6) && (
        <Label x={540} y={220 - on(t, T.mapa) * 500} s={on(t, Q.t, POP)} bg={Y} size={130}>{Q.texto}</Label>
      )}
      {within(t, T.custa, T.mapa + 0.6) && (
        <Label x={540} y={1690 + on(t, T.mapa) * 500} s={on(t, T.custa, POP)} size={120}>{Q.selo}</Label>
      )}
      {within(t, T.voo + 0.6, TL.orcamento + 0.6) && (
        <div style={{ position: "absolute", left: 60, top: 1460, transform: `translateX(${(on(t, T.voo + 0.6, POP) - 1 - on(t, TL.orcamento)) * 600}px)`, fontFamily: F, color: PAPER, fontWeight: 800, lineHeight: 0.95, textTransform: "uppercase" }}>
          <div style={{ fontSize: 58, color: Y }}>Voo direto</div>
          <div style={{ fontSize: 230 }}>{Math.round((RT?.horas ?? 0) * clamp(on(t, T.voo + 0.6, { k: 5, d: 4.5 }) * 1.04, 0, 1))}h</div>
          <div style={{ fontSize: 58 }}>aproximadamente</div>
        </div>
      )}
      {within(t, TL.iria) && <Label x={540} y={220} s={on(t, TL.iria + 0.3, POP)} bg={Y} size={130}>{FIM.chamada}</Label>}
      {within(t, TL.comenta) && <Label x={540} y={1700} s={on(t, TL.comenta, POP)} size={92}>{FIM.comenta}</Label>}
    </AbsoluteFill>
  );
}

function useT() { const f = useCurrentFrame(); return f / useVideoConfig().fps; }

registerRoot(() => (
  <Composition id="Main" component={Film} width={1080} height={1920} fps={30} durationInFrames={1}
    calculateMetadata={async () => {
      const { getVideoMetadata } = await import("@remotion/media-utils");
      const m = await getVideoMetadata(staticFile("pessoa.webm"));
      return { durationInFrames: Math.floor(m.durationInSeconds * 30) };
    }} />
));
