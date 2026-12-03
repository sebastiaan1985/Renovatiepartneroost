import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Grid, Intro, Outro, Watermark, INTRO, OUTRO } from "./Project";

// Film "Lijmwerk in actie": intro → titel → timelapse (5× versneld) met bijschriften → afsluiting.
const LEAF = "#9fd0a8";
const SAND = "#efe9dc";
const WA = "#25d366";
const DISPLAY = "'Big Shoulders Display', 'Arial Narrow', sans-serif";
const BODY = "'Bricolage Grotesque', sans-serif";

const TITLE = 75;
const CLIP = 1050; // 35 s timelapse
const XF = 12;
export const lijmDuration = INTRO + TITLE + CLIP + OUTRO;

const CAPTIONS = [
  { from: 20, to: 250, n: "01", text: "Lijmmortel aanbrengen met de lijmbak" },
  { from: 270, to: 510, n: "02", text: "Steen voor steen op de lijn" },
  { from: 530, to: 770, n: "03", text: "Aandrukken, uitlijnen, controleren" },
  { from: 790, to: 1030, n: "04", text: "Zo groeit de wand: strak en waterpas" },
];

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
        <div style={{ fontFamily: BODY, fontWeight: 700, color: LEAF, fontSize: 34, letterSpacing: "0.18em", textTransform: "uppercase", opacity: a }}>Op de bouw</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, color: SAND, textTransform: "uppercase", lineHeight: 0.92,
          fontSize: tall ? 150 : 170, opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
          Lijmwerk<br /><span style={{ color: LEAF }}>in actie</span>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 500, color: SAND, fontSize: 42, marginTop: 28, opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>
          Kalkzandsteen lijmen · timelapse
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Clip: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const tall = height > width;
  const fade = Math.min(interpolate(f, [0, XF], [0, 1], { extrapolateRight: "clamp" }), interpolate(f, [CLIP - XF, CLIP], [1, 0], { extrapolateLeft: "clamp" }));
  const progress = f / CLIP;
  return (
    <AbsoluteFill style={{ opacity: fade, background: "#0b2419" }}>
      <OffthreadVideo src={staticFile("lijmwerk/timelapse.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,36,25,.45) 0%, rgba(11,36,25,0) 20%, rgba(11,36,25,0) 58%, rgba(11,36,25,.85) 100%)" }} />
      {/* badge timelapse */}
      <div style={{ position: "absolute", top: tall ? 60 : 48, left: tall ? 48 : 60, display: "flex", alignItems: "center", gap: 12,
        background: "rgba(11,36,25,.78)", color: SAND, fontFamily: BODY, fontWeight: 700, fontSize: 28, padding: "12px 20px", borderRadius: 999 }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: WA, opacity: 0.6 + 0.4 * Math.sin(f / 6) }} />
        Timelapse · 5× versneld
      </div>
      {/* bijschriften */}
      {CAPTIONS.map((c) => {
        const t = f - c.from;
        if (f < c.from || f > c.to) return null;
        const inn = spring({ frame: t, fps, config: { damping: 200 } });
        const out = interpolate(f, [c.to - 14, c.to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={c.n} style={{ position: "absolute", left: tall ? 56 : 90, right: 56, bottom: tall ? 190 : 96, opacity: inn * out, transform: `translateY(${(1 - inn) * 30}px)` }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, color: LEAF, fontSize: tall ? 56 : 48 }}>{c.n}</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, color: SAND, textTransform: "uppercase", fontSize: tall ? 78 : 84, lineHeight: 0.95, textShadow: "0 4px 30px rgba(0,0,0,.45)" }}>{c.text}</div>
          </div>
        );
      })}
      {/* voortgangsbalk */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: "rgba(239,233,220,.15)" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: WA }} />
      </div>
    </AbsoluteFill>
  );
};

export const LijmFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#123426" }}>
    <Sequence durationInFrames={INTRO}><Intro /></Sequence>
    <Sequence from={INTRO} durationInFrames={TITLE}><Title /></Sequence>
    <Sequence from={INTRO + TITLE - XF / 2} durationInFrames={CLIP}><Clip /><Watermark /></Sequence>
    <Sequence from={INTRO + TITLE + CLIP - XF} durationInFrames={OUTRO + XF}><Outro /></Sequence>
  </AbsoluteFill>
);
