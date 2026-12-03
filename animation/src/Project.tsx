import React from "react";
import {
  AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig,
  continueRender, delayRender,
} from "remotion";

// Projectfilm: intro met logo → foto's van het project → afsluiting met contact.
const INK = "#123426";
const DEEP = "#0b2419";
const LEAF = "#9fd0a8";
const SAND = "#efe9dc";
const BRASS = "#c48c5a";
const WA = "#25d366";
const DISPLAY = "'Big Shoulders Display', 'Arial Narrow', sans-serif";
const BODY = "'Bricolage Grotesque', sans-serif";

const fontHandle = delayRender("Lettertypen laden");
Promise.all([
  ["Big Shoulders Display", "800", "big-shoulders-display-latin-800-normal.woff2"],
  ["Big Shoulders Display", "900", "big-shoulders-display-latin-900-normal.woff2"],
  ["Bricolage Grotesque", "500", "bricolage-grotesque-latin-500-normal.woff2"],
  ["Bricolage Grotesque", "700", "bricolage-grotesque-latin-700-normal.woff2"],
].map(([family, weight, file]) => new FontFace(family, `url(${staticFile("fonts/" + file)})`, { weight }).load().then((ff) => document.fonts.add(ff))))
  .then(() => continueRender(fontHandle)).catch(() => continueRender(fontHandle));

export const PHOTOS = [
  { src: "project/hal-1.jpg", caption: "Startpunt: een lege bedrijfshal" },
  { src: "project/hal-2.jpg", caption: "Kalkzandsteen, strak gelijmd" },
  { src: "project/hal-3.jpg", caption: "De eerste wanden staan" },
  { src: "project/hal-4.jpg", caption: "Wand voor wand in de lengte" },
  { src: "project/hal-5.jpg", caption: "Ruimtes krijgen vorm" },
  { src: "project/hal-6.jpg", caption: "Tot onder het dak" },
  { src: "project/hal-7.jpg", caption: "Maatwerk rond de staalconstructie" },
  { src: "project/hal-8.jpg", caption: "Klaar voor de afbouw" },
];

export const INTRO = 105;      // 3,5 s
export const TITLE = 75;       // 2,5 s
export const PER_PHOTO = 66;   // 2,2 s per foto
export const XFADE = 14;
export const OUTRO = 135;      // 4,5 s
export const projectDuration = INTRO + TITLE + PHOTOS.length * PER_PHOTO + OUTRO;

export const Brand: React.FC<{ size: number; show: number }> = ({ size, show }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.28 }}>
    <div style={{
      width: size, height: size, background: "#fff", borderRadius: size * 0.16, padding: size * 0.06,
      transform: `scale(${show}) rotate(${(1 - show) * -12}deg)`, boxShadow: "0 20px 50px -20px rgba(0,0,0,.7)",
    }}>
      <Img src={staticFile("logo-icon.png")} style={{ width: "100%", height: "100%" }} />
    </div>
    <div style={{
      fontFamily: DISPLAY, fontWeight: 900, color: SAND, textTransform: "uppercase", lineHeight: 0.9,
      fontSize: size * 0.5, opacity: show, transform: `translateX(${(1 - show) * -40}px)`,
    }}>
      Renovatiepartner<br /><span style={{ color: LEAF, letterSpacing: "0.32em" }}>Oost</span>
    </div>
  </div>
);

export const Grid: React.FC = () => (
  <AbsoluteFill style={{
    backgroundColor: INK,
    backgroundImage: "linear-gradient(rgba(239,233,220,.05) 2px, transparent 2px), linear-gradient(90deg, rgba(239,233,220,.05) 2px, transparent 2px)",
    backgroundSize: "120px 60px, 120px 120px",
  }} />
);

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const tall = height > width;
  const logo = spring({ frame: f - 6, fps, config: { damping: 12, stiffness: 110 } });
  const line = interpolate(f, [30, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const tag = spring({ frame: f - 44, fps, config: { damping: 200 } });
  const out = interpolate(f, [INTRO - 14, INTRO], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // stenen die in metselverband vallen
  const bricks = Array.from({ length: 14 }, (_, i) => {
    const row = Math.floor(i / 7), col = i % 7;
    const s = spring({ frame: f - i * 2, fps, config: { damping: 14 } });
    return { row, col, s };
  });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Grid />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, display: "grid", gap: 8, padding: "0 0 0 0" }}>
        {bricks.map(({ row, col, s }) => (
          <div key={`${row}-${col}`} style={{
            position: "absolute", bottom: row === 0 ? 64 : 0, left: `${col * 15 - (row ? 0 : 7.5)}%`, width: "14%", height: 52,
            background: row ? BRASS : "#2f7a4f", opacity: 0.35 * s, transform: `translateY(${(1 - s) * -80}px)`,
          }} />
        ))}
      </div>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 40 }}>
        <Brand size={tall ? 150 : 170} show={logo} />
        <div style={{ width: tall ? 520 : 680, height: 6, background: WA, borderRadius: 6, transform: `scaleX(${line})`, transformOrigin: "left" }} />
        <div style={{ fontFamily: BODY, fontWeight: 500, color: SAND, fontSize: tall ? 44 : 46, opacity: tag, transform: `translateY(${(1 - tag) * 20}px)`, textAlign: "center" }}>
          Vertrouwd dichtbij. <span style={{ color: LEAF }}>Gewoon goed geregeld.</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const tall = height > width;
  const a = spring({ frame: f, fps, config: { damping: 200 } });
  const b = spring({ frame: f - 8, fps, config: { damping: 200 } });
  const out = interpolate(f, [TITLE - 12, TITLE], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Grid />
      <AbsoluteFill style={{ justifyContent: "center", padding: tall ? "0 80px" : "0 160px" }}>
        <div style={{ fontFamily: BODY, fontWeight: 700, color: LEAF, fontSize: 34, letterSpacing: "0.18em", textTransform: "uppercase", opacity: a }}>Project</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, color: SAND, textTransform: "uppercase", lineHeight: 0.92,
          fontSize: tall ? 150 : 170, opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
          Lijmwerk<br /><span style={{ color: LEAF }}>bedrijfshal</span>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 500, color: SAND, fontSize: 42, marginTop: 28, opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>
          Binnenwanden van kalkzandsteen · 2025
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Photo: React.FC<{ src: string; caption: string; index: number }> = ({ src, caption, index }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const tall = height > width;
  const dur = PER_PHOTO + XFADE;
  const fade = Math.min(
    interpolate(f, [0, XFADE], [0, 1], { extrapolateRight: "clamp" }),
    interpolate(f, [dur - XFADE, dur], [1, 0], { extrapolateLeft: "clamp" }),
  );
  // Ken Burns: afwisselend in- en uitzoomen met een lichte pan
  const zoomIn = index % 2 === 0;
  const t = f / dur;
  const scale = zoomIn ? 1.04 + t * 0.12 : 1.16 - t * 0.12;
  const pan = (index % 3 - 1) * 2.5 * (t - 0.5);
  const cap = spring({ frame: f - 10, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ opacity: fade, background: DEEP }}>
      <AbsoluteFill style={{ transform: `scale(${scale}) translateX(${pan}%)` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,36,25,.35) 0%, rgba(11,36,25,0) 22%, rgba(11,36,25,0) 60%, rgba(11,36,25,.82) 100%)" }} />
      <div style={{ position: "absolute", left: tall ? 56 : 90, bottom: tall ? 170 : 80, right: 56, opacity: cap, transform: `translateY(${(1 - cap) * 30}px)` }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, color: LEAF, fontSize: tall ? 56 : 48 }}>{String(index + 1).padStart(2, "0")}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, color: SAND, textTransform: "uppercase", fontSize: tall ? 80 : 84, lineHeight: 0.95, textShadow: "0 4px 30px rgba(0,0,0,.4)" }}>{caption}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Watermark: React.FC = () => {
  const { width, height } = useVideoConfig();
  const tall = height > width;
  return (
    <div style={{ position: "absolute", top: tall ? 60 : 48, right: tall ? 48 : 60, display: "flex", alignItems: "center", gap: 14,
      background: "rgba(11,36,25,.72)", padding: "10px 18px 10px 10px", borderRadius: 10 }}>
      <Img src={staticFile("logo-icon.png")} style={{ width: 54, height: 54, background: "#fff", borderRadius: 8, padding: 3 }} />
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, color: SAND, textTransform: "uppercase", lineHeight: 0.9, fontSize: 26 }}>
        Renovatiepartner<br /><span style={{ color: LEAF, letterSpacing: "0.3em" }}>Oost</span>
      </div>
    </div>
  );
};

export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const tall = height > width;
  const a = spring({ frame: f, fps, config: { damping: 13 } });
  const b = spring({ frame: f - 14, fps, config: { damping: 200 } });
  const c = spring({ frame: f - 28, fps, config: { damping: 200 } });
  const stamp = spring({ frame: f - 40, fps, config: { damping: 9, stiffness: 140 } });
  const fadeIn = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <Grid />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 36, textAlign: "center" }}>
        <Brand size={tall ? 140 : 150} show={a} />
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, color: SAND, textTransform: "uppercase", fontSize: tall ? 120 : 130, lineHeight: 0.9,
          opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>
          Afspraak is {tall && <br />}<span style={{ color: LEAF }}>afspraak.</span>
        </div>
        <div style={{ display: "flex", gap: 20, flexDirection: tall ? "column" : "row", alignItems: "center", opacity: c, transform: `translateY(${(1 - c) * 20}px)` }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, color: INK, background: SAND, padding: "14px 30px", borderRadius: 8 }}>06 30 90 02 03</div>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, color: "#0b2e1a", background: WA, padding: "22px 34px", borderRadius: 8 }}>WhatsApp ons</div>
        </div>
      </AbsoluteFill>
      <div style={{
        position: "absolute", right: tall ? 70 : 140, top: tall ? 260 : 120, width: 210, height: 210, borderRadius: "50%",
        border: `4px solid ${SAND}`, boxShadow: `0 0 0 8px ${INK}, 0 0 0 11px ${BRASS}`, display: "grid", placeItems: "center", textAlign: "center",
        fontFamily: DISPLAY, fontWeight: 900, color: SAND, fontSize: 36, lineHeight: 0.95, textTransform: "uppercase",
        transform: `rotate(-12deg) scale(${stamp})`, opacity: Math.min(1, stamp),
      }}>
        <div>Sinds<br />dag één</div>
      </div>
    </AbsoluteFill>
  );
};

export const Project: React.FC = () => {
  const start = INTRO + TITLE;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Sequence durationInFrames={INTRO}><Intro /></Sequence>
      <Sequence from={INTRO} durationInFrames={TITLE}><Title /></Sequence>
      {PHOTOS.map((p, i) => (
        <Sequence key={p.src} from={start + i * PER_PHOTO - (i ? XFADE / 2 : 0)} durationInFrames={PER_PHOTO + XFADE}>
          <Photo src={p.src} caption={p.caption} index={i} />
        </Sequence>
      ))}
      <Sequence from={start} durationInFrames={PHOTOS.length * PER_PHOTO}><Watermark /></Sequence>
      <Sequence from={start + PHOTOS.length * PER_PHOTO - XFADE / 2} durationInFrames={OUTRO + XFADE}><Outro /></Sequence>
    </AbsoluteFill>
  );
};
