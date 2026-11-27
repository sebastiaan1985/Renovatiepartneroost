import React from "react";
import {
  AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { continueRender, delayRender } from "remotion";

const DISPLAY = "'Big Shoulders Display', 'Arial Narrow', sans-serif";
const BODY = "'Bricolage Grotesque', sans-serif";

// Wacht tot de lettertypen geladen zijn voordat er een frame gerenderd wordt
// (lettertypen staan als woff2 in public/fonts)
const fontHandle = delayRender("Lettertypen laden");
Promise.all([
  ["Big Shoulders Display", "800", "big-shoulders-display-latin-800-normal.woff2"],
  ["Big Shoulders Display", "900", "big-shoulders-display-latin-900-normal.woff2"],
  ["Bricolage Grotesque", "500", "bricolage-grotesque-latin-500-normal.woff2"],
  ["Bricolage Grotesque", "700", "bricolage-grotesque-latin-700-normal.woff2"],
].map(([family, weight, file]) => new FontFace(family, `url(${staticFile("fonts/" + file)})`, { weight }).load().then((ff) => document.fonts.add(ff))))
  .then(() => continueRender(fontHandle)).catch(() => continueRender(fontHandle));

// Huisstijl
const INK = "#123426";
const LEAF = "#9fd0a8";
const SAND = "#efe9dc";
const BRASS = "#c48c5a";
const MORTAR_OLD = "#4f4237";
const MORTAR_NEW = "#d9d0bf";
const BRICKS = ["#a5543a", "#b25f41", "#9a4b33", "#bd6a48", "#8f4630", "#ad5a3c"];

// Metselverband
const W = 1080;
const BW = 180, BH = 60, J = 12; // steen breed/hoog, voeg
const PITCH_X = BW + J, PITCH_Y = BH + J;
const COLS = Math.ceil(W / PITCH_X) + 2;

// Tijdlijn (frames @30fps)
const T = {
  fadeIn: [0, 12],
  sweep: [48, 140],    // herstel + voegwerk, van boven naar beneden
  rain: [150, 214],    // impregneren
  insul: [214, 258],   // isoleren (doorsnede)
  end: [256, 300],     // afsluiting
} as const;

type Brick = { x: number; y: number; row: number; color: string; loose: boolean; chipped: boolean; seed: number };
function makeBricks(ROWS: number) {
const bricks: Brick[] = [];
for (let r = 0; r < ROWS; r++) {
  const off = r % 2 ? -PITCH_X / 2 : 0;
  for (let c = -1; c < COLS; c++) {
    const seed = r * 100 + c;
    bricks.push({
      x: c * PITCH_X + off, y: r * PITCH_Y, row: r,
      color: BRICKS[Math.floor(random(`c${seed}`) * BRICKS.length)],
      loose: random(`l${seed}`) > 0.93 && r > 1 && r < ROWS - 2,
      chipped: random(`h${seed}`) > 0.88,
      seed,
    });
  }
}
return bricks;
}

// Trapscheur door de voegen
const makeCrack = (H: number) => {
  const pts: [number, number][] = [];
  let x = 264, y = 2 * PITCH_Y - J / 2;
  pts.push([x, y]);
  const steps = Math.floor((H - 4 * PITCH_Y) / PITCH_Y);
  for (let i = 0; i < steps; i++) {
    y += PITCH_Y; pts.push([x, y]);
    x += PITCH_X / 2 * (random(`k${i}`) > 0.25 ? 1 : -1); pts.push([x, y]);
  }
  return pts.map(([a, b]) => `${a},${b}`).join(" ");
};

const Chip: React.FC<{ n: string; label: string; show: number; done: number }> = ({ n, label, show, done }) => (
  <div style={{
    display: "flex", alignItems: "center", gap: 14, padding: "12px 18px 12px 12px", borderRadius: 6,
    background: done > 0.5 ? "rgba(18,52,38,.92)" : "rgba(18,52,38,.78)", color: SAND,
    fontFamily: BODY, fontWeight: 700, fontSize: 30, opacity: show, transform: `translateX(${(1 - show) * -40}px)`,
    boxShadow: "0 12px 30px -12px rgba(0,0,0,.5)",
  }}>
    <span style={{
      width: 44, height: 44, borderRadius: 4, display: "grid", placeItems: "center", fontFamily: DISPLAY, fontWeight: 900, fontSize: 28,
      background: done > 0.5 ? LEAF : "transparent", color: done > 0.5 ? INK : LEAF, border: `2px solid ${LEAF}`,
    }}>{done > 0.5 ? "✓" : n}</span>
    {label}
  </div>
);

export const Gevel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, height: H } = useVideoConfig();
  const ROWS = Math.ceil(H / PITCH_Y) + 1;
  const bricks = React.useMemo(() => makeBricks(ROWS), [ROWS]);
  const crack = React.useMemo(() => makeCrack(H), [H]);
  const ease = Easing.bezier(0.45, 0, 0.2, 1);

  const sweepY = interpolate(f, T.sweep, [-60, H + 60], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const zoom = interpolate(f, [0, 150], [1.08, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const rowFresh = (rowY: number) => interpolate(sweepY - rowY, [0, 90], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Impregneren
  const sheen = interpolate(f, [158, 206], [-0.4, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const drops = Array.from({ length: 26 }, (_, i) => {
    const t0 = T.rain[0] + random(`d${i}`) * 44;
    const x = 60 + random(`dx${i}`) * (W - 120);
    const hitY = 220 + random(`dy${i}`) * (H - 520);
    const t = f - t0;
    return { i, t, x, hitY };
  });

  // Isoleren: doorsnede schuift in van rechts
  const insul = spring({ frame: f - T.insul[0], fps, config: { damping: 18, stiffness: 90 } });
  const insulOut = interpolate(f, [T.end[0] + 6, T.end[0] + 20], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const panelX = interpolate(insul, [0, 1], [W, W * 0.62]);

  // Afsluiting
  const endIn = spring({ frame: f - T.end[0], fps, config: { damping: 200 } });
  const fade = Math.max(
    interpolate(f, T.fadeIn, [1, 0], { extrapolateRight: "clamp" }),
    interpolate(f, [288, 300], [0, 1], { extrapolateLeft: "clamp" }),
  );

  const chipShow = (start: number) => spring({ frame: f - start, fps, config: { damping: 200 } }) * insulOut;
  const labelPop = (start: number, stop: number) =>
    spring({ frame: f - start, fps, config: { damping: 14 } }) * interpolate(f, [stop - 8, stop], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "50% 40%" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset={Math.max(0, sheen - 0.15)} stopColor="#fff" stopOpacity="0" />
              <stop offset={Math.min(1, Math.max(0, sheen))} stopColor="#fff" stopOpacity="0.28" />
              <stop offset={Math.min(1, sheen + 0.15)} stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <filter id="glow"><feGaussianBlur stdDeviation="8" /></filter>
            <pattern id="wol" width="36" height="36" patternUnits="userSpaceOnUse">
              <rect width="36" height="36" fill="#e3c46a" />
              <path d="M0 18 Q9 4 18 18 T36 18" stroke="#c9a74c" strokeWidth="4" fill="none" />
            </pattern>
          </defs>

          {/* Voegen: per rij van oud (donker, brokkelig) naar nieuw (strak, licht) */}
          {Array.from({ length: ROWS }, (_, r) => {
            const k = rowFresh(r * PITCH_Y);
            return (
              <rect key={r} x={0} y={r * PITCH_Y - J} width={W} height={PITCH_Y + J}
                fill={interpolateColor(MORTAR_OLD, MORTAR_NEW, k)} />
            );
          })}

          {/* Stenen */}
          {bricks.map((b) => {
            const k = rowFresh(b.y);
            const settle = b.loose ? spring({ frame: f - (T.sweep[0] + (b.y / H) * (T.sweep[1] - T.sweep[0])), fps, config: { damping: 12 } }) : 1;
            const dx = b.loose ? (1 - settle) * (random(`lx${b.seed}`) * 30 - 15) : 0;
            const dy = b.loose ? (1 - settle) * 14 : 0;
            const rot = b.loose ? (1 - settle) * (random(`lr${b.seed}`) * 10 - 5) : 0;
            const darker = b.chipped ? interpolate(k, [0, 1], [0.55, 0]) : 0;
            return (
              <g key={b.seed} transform={`translate(${b.x + dx} ${b.y + dy}) rotate(${rot} ${BW / 2} ${BH / 2})`}>
                <rect width={BW} height={BH} rx={2} fill={b.color} />
                <rect width={BW} height={BH} rx={2} fill="#000" opacity={darker * 0.5} />
                <rect y={BH - 8} width={BW} height={8} fill="#000" opacity={0.12} />
                <rect width={BW} height={4} fill="#fff" opacity={0.08} />
                {b.chipped && <path d={`M${BW * 0.62} 0 l26 0 l-8 18 z`} fill={MORTAR_OLD} opacity={1 - k} />}
              </g>
            );
          })}

          {/* Groene aanslag onderin */}
          {Array.from({ length: 16 }, (_, i) => {
            const cx = random(`mx${i}`) * W, cy = H - 40 - random(`my${i}`) * 300;
            const k = rowFresh(cy);
            return <ellipse key={i} cx={cx} cy={cy} rx={60 + random(`mr${i}`) * 90} ry={24 + random(`ms${i}`) * 30}
              fill="#5c7a35" opacity={0.42 * (1 - k)} />;
          })}

          {/* Scheur: verdwijnt waar de herstel-lijn al geweest is */}
          <clipPath id="crackClip"><rect x={0} y={sweepY} width={W} height={H} /></clipPath>
          <polyline points={crack} fill="none" stroke="#1f1712" strokeWidth={9} strokeLinejoin="miter" clipPath="url(#crackClip)" />

          {/* Glans van impregneren */}
          <rect width={W} height={H} fill="url(#sheen)" />

          {/* Herstel-lijn */}
          {f >= T.sweep[0] && f <= T.sweep[1] + 4 && (
            <g transform={`translate(0 ${sweepY})`}>
              <rect x={0} y={-3} width={W} height={6} fill={LEAF} filter="url(#glow)" />
              <rect x={0} y={-2} width={W} height={4} fill={LEAF} />
              <g transform={`translate(${interpolate(Math.sin(f / 5), [-1, 1], [140, W - 340])} -64)`}>
                {/* Troffel */}
                <path d="M0 64 L150 64 L110 30 L20 30 Z" fill="#cfd4d6" stroke="#8d9396" strokeWidth={3} />
                <rect x={66} y={6} width={16} height={26} fill={BRASS} />
                <rect x={52} y={-30} width={44} height={40} rx={10} fill="#5a3a24" />
              </g>
            </g>
          )}

          {/* Regendruppels die afparelen */}
          {drops.map(({ i, t, x, hitY }) => {
            if (t < 0 || t > 34) return null;
            const fallT = 16;
            if (t < fallT) {
              const y = interpolate(t, [0, fallT], [-60, hitY], { easing: Easing.in(Easing.quad) });
              return <path key={i} d={`M${x} ${y} q18 30 0 44 q-18 -14 0 -44z`} fill="#dff3f9" stroke="#8fc3d6" strokeWidth={2} opacity={0.95} />;
            }
            const u = (t - fallT) / 18;
            return (
              <g key={i} opacity={1 - u}>
                {[-1, 0, 1].map((d) => (
                  <circle key={d} cx={x + d * 52 * u} cy={hitY + 34 - Math.sin(u * Math.PI) * 46 + u * 60} r={13 - d * d * 4}
                    fill="#e6f5fa" stroke="#9cc9d8" strokeWidth={2} />
                ))}
              </g>
            );
          })}

          {/* Doorsnede met isolatie */}
          <g transform={`translate(${panelX} 0)`} opacity={insulOut}>
            <rect x={-6} y={0} width={10} height={H} fill="#000" opacity={0.25} />
            <rect x={0} y={0} width={70} height={H} fill="#a5543a" />
            {Array.from({ length: ROWS }, (_, r) => <rect key={r} x={0} y={r * PITCH_Y - J} width={70} height={J} fill={MORTAR_NEW} />)}
            <rect x={70} y={0} width={150} height={H} fill="url(#wol)" />
            <rect x={220} y={0} width={30} height={H} fill="#2b2b2b" opacity={0.15} />
            <rect x={250} y={0} width={W} height={H} fill="#bdb6aa" />
            {Array.from({ length: Math.ceil(H / 110) }, (_, r) => <rect key={r} x={250} y={r * 110} width={W} height={8} fill="#a29a8d" />)}
          </g>
        </svg>
      </AbsoluteFill>

      {/* Stappen linksboven */}
      <div style={{ position: "absolute", left: 48, top: 56, display: "flex", flexDirection: "column", gap: 14 }}>
        <Chip n="1" label="Herstellen & voegen" show={chipShow(T.sweep[0] - 6)} done={f > T.sweep[1] ? 1 : 0} />
        <Chip n="2" label="Impregneren" show={chipShow(T.rain[0] - 4)} done={f > T.rain[1] ? 1 : 0} />
        <Chip n="3" label="Isoleren" show={chipShow(T.insul[0])} done={f > T.insul[1] ? 1 : 0} />
      </div>

      {/* Labels */}
      {[
        { text: "Dampopen geïmpregneerd", a: 168, b: T.rain[1], y: H - 270 },
        { text: "Gevelisolatie", a: 228, b: T.end[0] + 12, y: H - 370, x: W * 0.62 + 60 },
      ].map(({ text, a, b, y, x }) => {
        const p = labelPop(a, b);
        return (
          <div key={text} style={{
            position: "absolute", top: y, left: x ?? 48, transform: `scale(${0.8 + p * 0.2})`, transformOrigin: "left center", opacity: p,
            background: SAND, color: INK, fontFamily: BODY, fontWeight: 700, fontSize: 34, padding: "14px 22px", borderRadius: 999,
            boxShadow: "0 14px 30px -10px rgba(0,0,0,.55)",
          }}>{text}</div>
        );
      })}

      {/* Afsluiting */}
      <AbsoluteFill style={{
        background: `linear-gradient(180deg, rgba(18,52,38,0) 30%, rgba(18,52,38,${0.95 * endIn}) 72%)`,
        justifyContent: "flex-end", padding: "0 64px 96px",
      }}>
        <div style={{ opacity: endIn, transform: `translateY(${(1 - endIn) * 40}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 26 }}>
            <Img src={staticFile("logo-icon.png")} style={{ width: 96, height: 96, background: "#fff", borderRadius: 12, padding: 6 }} />
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, color: SAND, textTransform: "uppercase", lineHeight: 0.95 }}>
              Renovatiepartner<br /><span style={{ color: LEAF, letterSpacing: "0.3em" }}>Oost</span>
            </div>
          </div>
          <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 128, lineHeight: 0.92, color: SAND, textTransform: "uppercase" }}>
            Gevel weer<br /><span style={{ color: LEAF }}>jaren goed.</span>
          </div>
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ background: INK, opacity: fade }} />
    </AbsoluteFill>
  );
};

function interpolateColor(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
}
