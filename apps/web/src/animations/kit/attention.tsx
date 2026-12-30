import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* Sports Ghuru — Top 10 Attention animations. No external deps.
   Critical layout inline; sg-* classes are enhancement only.
   Canvas posters: 1080x1920 (status) / 1080x1350 (birthday), full-bleed. */

export interface AttentionPlayerProps {
  playerName?: string;
  avatarUrl?: string;
  teamColour?: string;
  teamName?: string;
}

/* ---------------- shared helpers ---------------- */

const cardStyle: React.CSSProperties = {
  maxWidth: 520, margin: "0 auto", padding: 20, borderRadius: 22, color: "#fff",
  background: "radial-gradient(120% 90% at 50% 0%, #1d2a6b 0%, #0b1026 65%)",
  fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  textAlign: "center", overflow: "hidden", position: "relative",
};
const btn: React.CSSProperties = {
  appearance: "none", border: 0, cursor: "pointer", borderRadius: 999,
  padding: "12px 22px", fontSize: 15.5, fontWeight: 850, lineHeight: 1.1,
  background: "#facc15", color: "#111827",
};
const btnGhost: React.CSSProperties = {
  ...btn, background: "rgba(255,255,255,.14)", color: "#fff",
  border: "2px solid rgba(255,255,255,.45)",
};
const btnRow: React.CSSProperties = {
  display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 14,
};
const titleStyle: React.CSSProperties = { margin: "0 0 4px", fontSize: 22, fontWeight: 950, letterSpacing: 0.4 };
const subStyle: React.CSSProperties = { margin: "0 0 12px", fontSize: 13.5, opacity: 0.88 };

const KEYFRAMES = `
@keyframes sg-slam { 0%{transform:scale(2.6) rotate(-4deg);opacity:0} 55%{transform:scale(.94) rotate(1deg);opacity:1} 75%{transform:scale(1.06)} 100%{transform:scale(1) rotate(-1deg)} }
@keyframes sg-rise { 0%{transform:translateY(46px);opacity:0} 100%{transform:translateY(0);opacity:1} }
@keyframes sg-smoke { 0%{transform:translateX(-6%) scale(1);opacity:.85} 50%{transform:translateX(6%) scale(1.15);opacity:.55} 100%{transform:translateX(-6%) scale(1);opacity:.85} }
@keyframes sg-confetti-fall { 0%{transform:translateY(-10%) rotate(0deg);opacity:1} 100%{transform:translateY(340px) rotate(620deg);opacity:0} }
@keyframes sg-pulse-ring { 0%{transform:scale(.6);opacity:.9} 100%{transform:scale(1.9);opacity:0} }
@keyframes sg-shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-7px) rotate(-1deg)} 40%{transform:translateX(7px) rotate(1deg)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }
.sg-attention button:focus-visible { outline:3px solid #facc15; outline-offset:3px; }
.sg-attention button:active { transform:scale(.96); }
@media (prefers-reduced-motion: reduce) { .sg-attention * { animation-duration:.01ms !important; transition-duration:.01ms !important; } }
`;

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "★";
}

function Avatar({ name, url, colour, size = 120, silhouette = false }: {
  name: string; url?: string; colour: string; size?: number; silhouette?: boolean;
}): React.JSX.Element {
  return (
    <div aria-hidden="true" style={{
      width: size, height: size, borderRadius: "50%", overflow: "hidden", margin: "0 auto",
      background: silhouette ? "#05070f" : `linear-gradient(150deg, ${colour}, #0b1026 135%)`,
      border: `4px solid ${silhouette ? "rgba(255,255,255,.25)" : "#facc15"}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.34, fontWeight: 950, color: silhouette ? "rgba(255,255,255,.28)" : "#fff",
      boxShadow: silhouette ? "none" : `0 16px 36px ${colour}66`,
      transition: "all .7s ease", flexShrink: 0,
    }}>
      {url && !silhouette
        ? <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : <span>{silhouette ? "👤" : initials(name)}</span>}
    </div>
  );
}

function ConfettiBurst({ pieces = 42 }: { pieces?: number }): React.JSX.Element {
  const bits = useMemo(
    () => Array.from({ length: pieces }, (_, i) => ({
      left: (i * 97) % 100,
      delay: ((i * 37) % 90) / 100,
      colour: ["#facc15", "#22d3ee", "#f472b6", "#4ade80", "#fb923c"][i % 5],
      w: 7 + ((i * 13) % 7),
      round: i % 3 === 0,
    })),
    [pieces],
  );
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {bits.map((b, i) => (
        <span key={i} style={{
          position: "absolute", top: -16, left: `${b.left}%`, width: b.w, height: b.round ? b.w : b.w * 1.7,
          background: b.colour, borderRadius: b.round ? "50%" : 2,
          animation: `sg-confetti-fall 2.4s ease-in ${b.delay}s both`,
        }} />
      ))}
    </div>
  );
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Draw image covering the box (no empty bands), centre-cropped. */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function downloadCanvas(canvas: HTMLCanvasElement, filename: string): void {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, "image/png");
}

function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "player";
}

/* ---------------- 1. Walkout entrance ---------------- */

export interface WalkoutEntranceProps extends AttentionPlayerProps {
  role?: string;
  onRevealed?: () => void;
}

export function WalkoutEntrance({
  playerName = "Star Player", avatarUrl, teamColour = "#2563eb", teamName, role, onRevealed,
}: WalkoutEntranceProps): React.JSX.Element {
  const [stage, setStage] = useState<"waiting" | "smoke" | "revealed">("waiting");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const walk = () => {
    setStage("smoke");
    timers.current.push(window.setTimeout(() => {
      setStage("revealed");
      if (navigator.vibrate) navigator.vibrate([60, 50, 160]);
      onRevealed?.();
    }, 1500));
  };

  return (
    <section className="sg-card sg-attention" aria-label={`Walkout entrance for ${playerName}`} style={{
      ...cardStyle,
      background: `radial-gradient(90% 70% at 50% 30%, ${teamColour}55 0%, #05070f 68%)`,
      minHeight: 380,
    }}>
      <style>{KEYFRAMES}</style>
      {stage === "revealed" && <ConfettiBurst />}
      {/* smoke layers */}
      <div aria-hidden="true" style={{
        position: "absolute", left: "-15%", right: "-15%", bottom: -30, height: 190, pointerEvents: "none",
        background: "radial-gradient(50% 90% at 30% 80%, rgba(226,232,240,.75), transparent 70%), radial-gradient(50% 90% at 70% 85%, rgba(148,163,184,.7), transparent 70%)",
        filter: "blur(14px)",
        animation: stage === "waiting" ? undefined : "sg-smoke 3.2s ease-in-out infinite",
        opacity: stage === "waiting" ? 0.25 : 1, transition: "opacity .6s ease",
      }} />
      {/* spotlight cone */}
      <div aria-hidden="true" style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 320, height: 320,
        background: "conic-gradient(from 168deg at 50% 0%, transparent 0deg, rgba(250,204,21,.28) 12deg, transparent 24deg)",
        pointerEvents: "none", opacity: stage === "waiting" ? 0.3 : 1, transition: "opacity .6s ease",
      }} />

      <div style={{ position: "relative" }}>
        <h3 style={titleStyle}>🚶 WALKOUT <span style={{ color: "#facc15" }}>· வீரர் வருகை</span></h3>
        <p style={subStyle} aria-live="polite">
          {stage === "waiting" && "The crowd is waiting… · கூட்டம் காத்திருக்கிறது…"}
          {stage === "smoke" && "Here he comes… 🔥 வருகிறார்…"}
          {stage === "revealed" && `${teamName ? `${teamName} · ` : ""}${role ?? "Star player"} · நட்சத்திர வீரர்`}
        </p>

        <div style={{
          transform: stage === "revealed" ? "scale(1)" : "scale(.82)",
          filter: stage === "revealed" ? "none" : "brightness(.35)",
          transition: "all .8s cubic-bezier(.2,1.4,.3,1)", margin: "18px 0 10px",
        }}>
          <Avatar name={playerName} url={avatarUrl} colour={teamColour} size={150} silhouette={stage !== "revealed"} />
        </div>

        <div style={{ minHeight: 58 }}>
          {stage === "revealed" && (
            <div key="name" style={{ animation: "sg-slam .6s cubic-bezier(.2,1.9,.3,1) both" }}>
              <div style={{ fontSize: 36, fontWeight: 950, lineHeight: 1.05, textTransform: "uppercase", overflowWrap: "anywhere" }}>
                {playerName}
              </div>
              <div style={{ color: "#facc15", fontWeight: 900, letterSpacing: 2, fontSize: 14, marginTop: 4 }}>
                ⭐ {teamName ?? "SPORTS GHURU"} ⭐
              </div>
            </div>
          )}
        </div>

        <div style={btnRow}>
          {stage === "waiting" && (
            <button type="button" className="sg-btn" style={btn} aria-label={`Start walkout for ${playerName}`} onClick={walk}>
              🔥 Walk out · மைதானத்தில் நுழை
            </button>
          )}
          {stage === "revealed" && (
            <button type="button" className="sg-btn" style={btnGhost} aria-label="Replay walkout" onClick={() => setStage("waiting")}>
              ↺ Replay · மீண்டும்
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 2. WhatsApp status maker (1080x1920) ---------------- */

export interface WhatsAppStatusMakerProps extends AttentionPlayerProps {
  headline?: string;
  subline?: string;
  onDownloaded?: () => void;
}

async function renderPoster(opts: {
  width: number; height: number; name: string; avatarUrl?: string; colour: string;
  headline: string; subline: string; footer: string; balloons?: boolean;
}): Promise<HTMLCanvasElement> {
  const { width: W, height: H } = opts;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, opts.colour);
  grad.addColorStop(0.55, "#0b1026");
  grad.addColorStop(1, "#05070f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // diagonal speed stripes (full bleed, no empty band)
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#ffffff";
  for (let i = -4; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 160, H);
    ctx.lineTo(i * 160 + 420, 0);
    ctx.lineTo(i * 160 + 500, 0);
    ctx.lineTo(i * 160 + 80, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // gold frame
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 14;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  const img = opts.avatarUrl ? await loadImage(opts.avatarUrl) : null;
  const cx = W / 2;
  const avatarR = W * 0.31;
  const avatarCy = H * 0.36;

  // glow + ring + avatar (or initials disc)
  ctx.save();
  ctx.shadowColor = opts.colour;
  ctx.shadowBlur = 90;
  ctx.beginPath();
  ctx.arc(cx, avatarCy, avatarR + 16, 0, Math.PI * 2);
  ctx.fillStyle = "#facc15";
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, avatarCy, avatarR, 0, Math.PI * 2);
  ctx.clip();
  if (img) {
    drawCover(ctx, img, cx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
  } else {
    const g2 = ctx.createLinearGradient(cx - avatarR, avatarCy - avatarR, cx + avatarR, avatarCy + avatarR);
    g2.addColorStop(0, opts.colour);
    g2.addColorStop(1, "#0b1026");
    ctx.fillStyle = g2;
    ctx.fillRect(cx - avatarR, avatarCy - avatarR, avatarR * 2, avatarR * 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${avatarR * 0.85}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials(opts.name), cx, avatarCy + 8);
  }
  ctx.restore();

  if (opts.balloons) {
    const cols = ["#facc15", "#f472b6", "#22d3ee", "#4ade80", "#fb923c"];
    for (let i = 0; i < 26; i++) {
      const x = 70 + ((i * 173) % (W - 140));
      const y = 80 + ((i * 211) % Math.floor(H * 0.55));
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(x, y, 26, 34, (i % 5) * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#facc15";
  ctx.font = `900 ${Math.round(W * 0.052)}px system-ui, sans-serif`;
  ctx.fillText(opts.headline.toUpperCase(), cx, H * 0.115);

  // name — shrink to fit one line
  let nameSize = Math.round(W * 0.098);
  ctx.font = `950 ${nameSize}px system-ui, sans-serif`;
  while (ctx.measureText(opts.name.toUpperCase()).width > W - 150 && nameSize > 40) {
    nameSize -= 6;
    ctx.font = `950 ${nameSize}px system-ui, sans-serif`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0,0,0,.55)";
  ctx.shadowBlur = 18;
  ctx.fillText(opts.name.toUpperCase(), cx, avatarCy + avatarR + nameSize * 1.25);
  ctx.shadowBlur = 0;

  ctx.fillStyle = "rgba(255,255,255,.92)";
  ctx.font = `700 ${Math.round(W * 0.045)}px system-ui, sans-serif`;
  const subY = avatarCy + avatarR + nameSize * 1.25 + W * 0.085;
  wrapText(ctx, opts.subline, cx, subY, W - 190, W * 0.062);

  // footer pill
  const footer = opts.footer;
  ctx.font = `900 ${Math.round(W * 0.042)}px system-ui, sans-serif`;
  const fw = ctx.measureText(footer).width + 90;
  const fy = H - 150;
  ctx.fillStyle = "#facc15";
  roundRect(ctx, cx - fw / 2, fy - 52, fw, 92, 46);
  ctx.fill();
  ctx.fillStyle = "#111827";
  ctx.textBaseline = "middle";
  ctx.fillText(footer, cx, fy - 4);
  ctx.textBaseline = "alphabetic";
  return canvas;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, maxW: number, lineH: number): void {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, cx, y + i * lineH));
}

export function WhatsAppStatusMaker({
  playerName = "Star Player", avatarUrl, teamColour = "#16a34a", teamName,
  headline = "Match Day Hero", subline, onDownloaded,
}: WhatsAppStatusMakerProps): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const make = async () => {
    setBusy(true);
    try {
      const canvas = await renderPoster({
        width: 1080, height: 1920, name: playerName, avatarUrl, colour: teamColour,
        headline,
        subline: subline ?? `${teamName ? `${teamName} · ` : ""}Ready for match day! · ஆட்ட நாளுக்கு தயார்!`,
        footer: "SPORTS GHURU ⭐",
      });
      downloadCanvas(canvas, `sports-ghuru-status-${slug(playerName)}.png`);
      setDone(true);
      onDownloaded?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="sg-card sg-attention" aria-label="WhatsApp status maker" style={cardStyle}>
      <style>{KEYFRAMES}</style>
      <h3 style={titleStyle}>📱 WHATSAPP STATUS <span style={{ color: "#4ade80" }}>· ஸ்டேட்டஸ் போஸ்டர்</span></h3>
      <p style={subStyle}>1080 × 1920 poster — download &amp; post · பதிவிறக்கி பகிரவும்</p>

      {/* 9:16 preview */}
      <div style={{
        width: 196, height: 348, margin: "8px auto", borderRadius: 20, overflow: "hidden", position: "relative",
        background: `linear-gradient(160deg, ${teamColour}, #0b1026 62%, #05070f)`,
        border: "3px solid #facc15", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 10, padding: 16, boxSizing: "border-box",
      }}>
        <div style={{ color: "#facc15", fontWeight: 950, fontSize: 13, letterSpacing: 1, textTransform: "uppercase" }}>{headline}</div>
        <Avatar name={playerName} url={avatarUrl} colour={teamColour} size={104} />
        <div style={{ fontWeight: 950, fontSize: 20, lineHeight: 1.1, textTransform: "uppercase", overflowWrap: "anywhere" }}>{playerName}</div>
        <div style={{ fontSize: 12.5, opacity: 0.92 }}>{subline ?? teamName ?? "Match day hero ⭐"}</div>
        <div style={{ background: "#facc15", color: "#111827", fontWeight: 900, fontSize: 11.5, padding: "5px 14px", borderRadius: 999 }}>
          SPORTS GHURU ⭐
        </div>
      </div>

      <div style={btnRow}>
        <button type="button" className="sg-btn" style={{ ...btn, background: "#22c55e", color: "#052e12", opacity: busy ? 0.6 : 1 }}
          aria-label={`Download WhatsApp status poster for ${playerName}`} disabled={busy} onClick={() => void make()}>
          {busy ? "Making… · உருவாக்குகிறது…" : "⬇ Download PNG · பதிவிறக்கு"}
        </button>
      </div>
      <p aria-live="polite" style={{ minHeight: 22, margin: "10px 0 0", fontWeight: 750 }}>
        {done ? "✅ Saved! Open WhatsApp → Status → post it · வாட்ஸ்அப்பில் பகிரவும்" : ""}
      </p>
    </section>
  );
}

/* ---------------- 3. Birthday wish (1080x1350) ---------------- */

export interface BirthdayWishProps extends AttentionPlayerProps {
  age?: number;
  message?: string;
  onDownloaded?: () => void;
}

export function BirthdayWish({
  playerName = "Star Player", avatarUrl, teamColour = "#db2777", teamName, age, message, onDownloaded,
}: BirthdayWishProps): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const wish = message ?? `Happy Birthday${age ? ` — turning ${age}` : ""}! Keep shining on the field 🎂`;

  const make = async () => {
    setBusy(true);
    try {
      const canvas = await renderPoster({
        width: 1080, height: 1350, name: playerName, avatarUrl, colour: teamColour,
        headline: "🎂 Happy Birthday 🎂",
        subline: `${wish}${teamName ? ` — Team ${teamName}` : ""}`,
        footer: "SPORTS GHURU 🎉",
        balloons: true,
      });
      downloadCanvas(canvas, `sports-ghuru-birthday-${slug(playerName)}.png`);
      onDownloaded?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="sg-card sg-attention" aria-label={`Birthday wish for ${playerName}`} style={{
      ...cardStyle, background: `radial-gradient(100% 80% at 50% 0%, ${teamColour}66 0%, #0b1026 66%)`,
    }}>
      <style>{KEYFRAMES}</style>
      {celebrated && <ConfettiBurst pieces={54} />}
      <h3 style={titleStyle}>🎂 BIRTHDAY WISH <span style={{ color: "#f9a8d4" }}>· பிறந்தநாள் வாழ்த்து</span></h3>
      <p style={subStyle}>1080 × 1350 poster · போஸ்டர் பதிவிறக்கவும்</p>

      <div style={{ fontSize: 30 }} aria-hidden="true">🎈🎂🎈</div>
      <div style={{ margin: "10px 0" }}>
        <Avatar name={playerName} url={avatarUrl} colour={teamColour} size={128} />
      </div>
      <div style={{ fontSize: 30, fontWeight: 950, textTransform: "uppercase", overflowWrap: "anywhere" }}>{playerName}</div>
      {age != null && <div style={{ color: "#facc15", fontWeight: 900, fontSize: 17 }}>Turning {age} ⭐ {age} வயது</div>}
      <p style={{ margin: "10px auto 0", maxWidth: 400, fontSize: 15.5, lineHeight: 1.45 }}>{wish}</p>
      <p style={{ margin: "4px 0 0", opacity: 0.9, fontSize: 14 }}>இனிய பிறந்தநாள் வாழ்த்துகள்! 🎉</p>

      <div style={btnRow}>
        <button type="button" className="sg-btn" style={btn} aria-label="Celebrate with confetti"
          onClick={() => { setCelebrated(false); window.setTimeout(() => setCelebrated(true), 30); if (navigator.vibrate) navigator.vibrate([50, 40, 120]); }}>
          🎉 Celebrate · கொண்டாடு
        </button>
        <button type="button" className="sg-btn" style={{ ...btnGhost, opacity: busy ? 0.6 : 1 }}
          aria-label={`Download birthday poster for ${playerName}`} disabled={busy} onClick={() => void make()}>
          {busy ? "Making…" : "⬇ Download PNG"}
        </button>
      </div>
    </section>
  );
}

/* ---------------- 4. Jersey reveal ---------------- */

export interface JerseyRevealProps extends AttentionPlayerProps {
  jerseyNumber?: number;
  onRevealed?: () => void;
}

export function JerseyReveal({
  playerName = "Star Player", avatarUrl, teamColour = "#7c3aed", teamName, jerseyNumber = 7, onRevealed,
}: JerseyRevealProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);

  const reveal = () => {
    setOpen(true);
    window.setTimeout(() => {
      setFlipped(true);
      if (navigator.vibrate) navigator.vibrate([60, 50, 160]);
      onRevealed?.();
    }, 650);
  };

  return (
    <section className="sg-card sg-attention" aria-label="Jersey reveal" style={cardStyle}>
      <style>{KEYFRAMES}</style>
      {flipped && <ConfettiBurst pieces={36} />}
      <h3 style={titleStyle}>👕 JERSEY REVEAL <span style={{ color: "#c4b5fd" }}>· ஜெர்சி வெளியீடு</span></h3>
      <p style={subStyle} aria-live="polite">
        {flipped ? `Number ${jerseyNumber} — ${playerName}! · எண் ${jerseyNumber}` : "Whose jersey is in the locker? · யாருடைய ஜெர்சி?"}
      </p>

      <div style={{ perspective: 1000, width: 230, height: 300, margin: "10px auto" }}>
        <div style={{
          position: "relative", width: "100%", height: "100%",
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transition: "transform .9s cubic-bezier(.2,1.3,.3,1)",
        }}>
          {/* locker front */}
          <div aria-hidden={flipped} style={{
            position: "absolute", inset: 0, borderRadius: 18, backfaceVisibility: "hidden",
            background: "linear-gradient(165deg,#334155,#0f172a)", border: "3px solid rgba(255,255,255,.3)",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12,
            transform: open && !flipped ? "rotateY(-14deg)" : undefined, transition: "transform .5s ease",
          }}>
            <div style={{ display: "grid", gap: 7 }} aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} style={{ width: 130, height: 9, borderRadius: 99, background: "rgba(255,255,255,.28)" }} />
              ))}
            </div>
            <div style={{ fontSize: 54 }} aria-hidden="true">🔐</div>
            <div style={{ fontWeight: 900, letterSpacing: 2, fontSize: 14 }}>LOCKER · லாக்கர்</div>
            <div style={{ width: 14, height: 64, borderRadius: 99, background: "#facc15" }} aria-hidden="true" />
          </div>

          {/* jersey back */}
          <div aria-hidden={!flipped} style={{
            position: "absolute", inset: 0, borderRadius: 18, backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: `linear-gradient(165deg, ${teamColour}, #0b1026 140%)`,
            border: "3px solid #facc15",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, padding: 14,
            boxSizing: "border-box",
          }}>
            <div style={{ fontSize: 12.5, fontWeight: 900, letterSpacing: 3, color: "#facc15" }}>
              {(teamName ?? "SPORTS GHURU").toUpperCase()}
            </div>
            <Avatar name={playerName} url={avatarUrl} colour={teamColour} size={74} />
            <div style={{ fontWeight: 950, fontSize: 21, textTransform: "uppercase", lineHeight: 1.1, overflowWrap: "anywhere" }}>
              {playerName}
            </div>
            <div style={{ fontSize: 84, fontWeight: 950, lineHeight: 1, color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,.35)" }}>
              {jerseyNumber}
            </div>
          </div>
        </div>
      </div>

      <div style={btnRow}>
        {!flipped
          ? <button type="button" className="sg-btn" style={btn} aria-label="Open locker and reveal jersey" onClick={reveal}>🔓 Reveal jersey · வெளியிடு</button>
          : <button type="button" className="sg-btn" style={btnGhost} aria-label="Close locker" onClick={() => { setFlipped(false); setOpen(false); }}>↺ Close · மூடு</button>}
      </div>
    </section>
  );
}

/* ---------------- 5. Auction hammer ---------------- */

export interface AuctionHammerProps extends AttentionPlayerProps {
  amount?: number;
  basePrice?: number;
  onSold?: (amount: number) => void;
}

export function AuctionHammer({
  playerName = "Star Player", avatarUrl, teamColour = "#b45309", teamName,
  amount = 850000, basePrice = 200000, onSold,
}: AuctionHammerProps): React.JSX.Element {
  const [stage, setStage] = useState<"idle" | "counting" | "once" | "twice" | "sold">("idle");
  const [shown, setShown] = useState(basePrice);
  const timers = useRef<number[]>([]);
  const raf = useRef(0);
  useEffect(() => () => { timers.current.forEach((t) => window.clearTimeout(t)); cancelAnimationFrame(raf.current); }, []);

  const start = () => {
    setStage("counting");
    const t0 = performance.now();
    const dur = 2200;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(basePrice + (amount - basePrice) * eased));
      if (p < 1) {
        raf.current = requestAnimationFrame(tick);
      } else {
        setStage("once");
        timers.current.push(window.setTimeout(() => setStage("twice"), 950));
        timers.current.push(window.setTimeout(() => {
          setStage("sold");
          if (navigator.vibrate) navigator.vibrate([90, 60, 220]);
          onSold?.(amount);
        }, 1900));
      }
    };
    raf.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    cancelAnimationFrame(raf.current);
    setStage("idle");
    setShown(basePrice);
  };

  const fmt = (n: number) => n.toLocaleString("en-IN");

  return (
    <section className="sg-card sg-attention" aria-label={`Fun auction for ${playerName}`} style={{
      ...cardStyle, background: `radial-gradient(100% 80% at 50% 0%, ${teamColour}59 0%, #140b02 68%)`,
    }}>
      <style>{KEYFRAMES}</style>
      {stage === "sold" && <ConfettiBurst />}
      <h3 style={titleStyle}>🔨 AUCTION <span style={{ color: "#fbbf24" }}>· ஏலம்</span></h3>
      <p style={subStyle}>Fun credits only — no real money · வேடிக்கை புள்ளிகள் மட்டும், உண்மையான பணம் இல்லை</p>

      <Avatar name={playerName} url={avatarUrl} colour={teamColour} size={104} />
      <div style={{ fontSize: 26, fontWeight: 950, textTransform: "uppercase", marginTop: 10, overflowWrap: "anywhere" }}>{playerName}</div>
      {teamName && <div style={{ opacity: 0.9, fontWeight: 750 }}>to {teamName} · {teamName} அணிக்கு</div>}

      <div role="status" aria-label={`Current bid ${fmt(shown)} fun credits`}
        style={{ fontSize: 46, fontWeight: 950, color: "#facc15", fontVariantNumeric: "tabular-nums", margin: "12px 0 2px", lineHeight: 1 }}>
        {fmt(shown)}
      </div>
      <div style={{ fontSize: 13, opacity: 0.85 }}>fun credits · வேடிக்கை புள்ளிகள் (base {fmt(basePrice)})</div>

      <div style={{ minHeight: 64, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 8 }} aria-live="assertive">
        {stage === "counting" && <div style={{ fontWeight: 900, fontSize: 19, animation: "sg-shake .5s ease infinite" }}>Bids flying in… 🔥 ஏலம் சூடாகிறது…</div>}
        {stage === "once" && <div key="once" style={{ fontWeight: 950, fontSize: 30, animation: "sg-slam .5s cubic-bezier(.2,1.9,.3,1) both" }}>Going ONCE… 🔨</div>}
        {stage === "twice" && <div key="twice" style={{ fontWeight: 950, fontSize: 30, color: "#fb923c", animation: "sg-slam .5s cubic-bezier(.2,1.9,.3,1) both" }}>Going TWICE… 🔨🔨</div>}
        {stage === "sold" && (
          <div key="sold" style={{
            fontWeight: 950, fontSize: 40, letterSpacing: 3, color: "#fff",
            border: "5px solid #ef4444", colorScheme: "dark", padding: "4px 30px", borderRadius: 14,
            background: "rgba(239,68,68,.22)", transform: "rotate(-6deg)",
            animation: "sg-slam .55s cubic-bezier(.2,2,.3,1) both",
          }}>
            SOLD! · விற்றாச்சு!
          </div>
        )}
      </div>

      <div style={btnRow}>
        {stage === "idle" && (
          <button type="button" className="sg-btn" style={btn} aria-label={`Start fun auction for ${playerName}`} onClick={start}>
            🔨 Start bidding · ஏலம் தொடங்கு
          </button>
        )}
        {stage === "sold" && (
          <button type="button" className="sg-btn" style={btnGhost} aria-label="Run auction again" onClick={reset}>↺ Again · மீண்டும்</button>
        )}
      </div>
    </section>
  );
}

/* ---------------- 6. Last-ball thriller ---------------- */

export type LastBallResult = "six" | "four" | "wicket";

export interface LastBallThrillerProps {
  result?: LastBallResult;
  poll?: { six: number; four: number; wicket: number };
  scenario?: string;
  onPredict?: (pick: LastBallResult) => void;
}

export function LastBallThriller({
  result = "six",
  poll = { six: 52, four: 31, wicket: 17 },
  scenario = "Need 6 off the last ball!",
  onPredict,
}: LastBallThrillerProps): React.JSX.Element {
  const [pick, setPick] = useState<LastBallResult | null>(null);
  const [revealed, setRevealed] = useState(false);

  const options: { key: LastBallResult; label: string; emoji: string; colour: string }[] = [
    { key: "six", label: "SIX", emoji: "🚀", colour: "#22c55e" },
    { key: "four", label: "FOUR", emoji: "💥", colour: "#38bdf8" },
    { key: "wicket", label: "WICKET", emoji: "🎯", colour: "#ef4444" },
  ];
  const totalPoll = Math.max(1, poll.six + poll.four + poll.wicket);
  const correct = pick === result;

  const choose = (k: LastBallResult) => {
    setPick(k);
    onPredict?.(k);
    window.setTimeout(() => {
      setRevealed(true);
      if (navigator.vibrate) navigator.vibrate(k === result ? [60, 50, 180] : 120);
    }, 700);
  };

  return (
    <section className="sg-card sg-attention" aria-label="Last ball thriller prediction" style={{
      ...cardStyle, background: "radial-gradient(110% 85% at 50% 0%, #7f1d1d 0%, #0b1026 66%)",
    }}>
      <style>{KEYFRAMES}</style>
      {revealed && correct && <ConfettiBurst />}
      <h3 style={titleStyle}>😱 LAST-BALL THRILLER <span style={{ color: "#fca5a5" }}>· கடைசி பந்து</span></h3>
      <p style={{ ...subStyle, fontSize: 16, fontWeight: 850, opacity: 1 }}>{scenario}</p>
      <p style={subStyle}>Predict the last ball · கடைசி பந்தை ஊகிக்கவும்</p>

      <div style={{ fontSize: 56, lineHeight: 1 }} aria-hidden="true">{revealed ? (result === "six" ? "🚀" : result === "four" ? "💥" : "🎯") : "🏏"}</div>

      <div style={{ minHeight: 56, display: "flex", alignItems: "center", justifyContent: "center" }} aria-live="assertive">
        {revealed ? (
          <div key="r" style={{ animation: "sg-slam .55s cubic-bezier(.2,1.9,.3,1) both", fontSize: 34, fontWeight: 950 }}>
            {result === "six" ? "SIX! 🚀 ஆறு!" : result === "four" ? "FOUR! 💥 நான்கு!" : "WICKET! 🎯 விக்கெட்!"}
          </div>
        ) : pick ? (
          <div style={{ fontWeight: 900, fontSize: 18 }}>Bowler runs in… 🏃 பந்து வீசுகிறார்…</div>
        ) : (
          <div style={{ fontWeight: 800, opacity: 0.9 }}>One ball. One call. · ஒரு பந்து, ஒரு ஊகம்</div>
        )}
      </div>

      <div style={{ display: "grid", gap: 10, maxWidth: 420, margin: "6px auto 0" }} role="group" aria-label="Your prediction">
        {options.map((o) => {
          const pct = Math.round((poll[o.key] / totalPoll) * 100);
          const isPick = pick === o.key;
          const isResult = revealed && result === o.key;
          return (
            <button key={o.key} type="button" className="sg-btn"
              disabled={pick != null}
              aria-pressed={isPick}
              aria-label={`Predict ${o.label}. ${pct} percent of fans chose this.`}
              onClick={() => choose(o.key)}
              style={{
                position: "relative", overflow: "hidden", textAlign: "left", borderRadius: 14,
                padding: "13px 16px", cursor: pick ? "default" : "pointer",
                background: "rgba(255,255,255,.1)", color: "#fff",
                border: `3px solid ${isResult ? "#facc15" : isPick ? o.colour : "rgba(255,255,255,.25)"}`,
                fontWeight: 900, fontSize: 16,
              }}>
              <span aria-hidden="true" style={{
                position: "absolute", inset: 0, width: pick ? `${pct}%` : "0%",
                background: `${o.colour}55`, transition: "width .9s cubic-bezier(.2,1,.3,1)",
              }} />
              <span style={{ position: "relative", display: "flex", justifyContent: "space-between" }}>
                <span>{o.emoji} {o.label}{isPick ? " · your pick ✓" : ""}{isResult ? " 🏆" : ""}</span>
                <span>{pick ? `${pct}% fans` : ""}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite" style={{ minHeight: 28, marginTop: 14, fontWeight: 900, fontSize: 16.5 }}>
        {revealed && (correct ? "🎉 You called it! Genius! · சரியாக ஊகித்தீர்கள்!" : "😅 Not this time — great game though! · அடுத்த முறை!")}
      </div>

      {revealed && (
        <div style={btnRow}>
          <button type="button" className="sg-btn" style={btnGhost} aria-label="Play prediction again"
            onClick={() => { setPick(null); setRevealed(false); }}>
            ↺ Again · மீண்டும்
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------------- 7. Scratch card ---------------- */

export interface ScratchCardProps {
  prize?: string;
  title?: string;
  onRevealed?: () => void;
}

export function ScratchCard({
  prize = "⭐ Free match pass!", title = "Scratch & Win", onRevealed,
}: ScratchCardProps): React.JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratching = useRef(false);
  const [clearedPct, setClearedPct] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const revealedRef = useRef(false);
  const W = 440;
  const H = 240;

  const paintCover = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#f59e0b");
    grad.addColorStop(0.5, "#facc15");
    grad.addColorStop(1, "#b45309");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(17,24,39,.85)";
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ SCRATCH HERE ✨", W / 2, H / 2 - 8);
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText("இங்கே சுரண்டவும்", W / 2, H / 2 + 34);
    setClearedPct(0);
    setRevealed(false);
    revealedRef.current = false;
  }, []);

  useEffect(() => { paintCover(); }, [paintCover]);

  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    try {
      const data = ctx.getImageData(0, 0, W, H).data;
      let clear = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 4 * 24) {
        total++;
        if (data[i] < 40) clear++;
      }
      const pct = total ? Math.round((clear / total) * 100) : 0;
      setClearedPct(pct);
      if (pct >= 45 && !revealedRef.current) {
        revealedRef.current = true;
        setRevealed(true);
        if (navigator.vibrate) navigator.vibrate([60, 50, 160]);
        onRevealed?.();
      }
    } catch {
      /* tainted/unavailable — auto-scratch still works */
    }
  }, [onRevealed]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W;
    const y = ((clientY - rect.top) / rect.height) * H;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
  };

  const autoScratch = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    let step = 0;
    const sweep = () => {
      step++;
      ctx.beginPath();
      ctx.arc((step / 26) * W, H / 2 + Math.sin(step * 1.4) * H * 0.32, 52, 0, Math.PI * 2);
      ctx.fill();
      if (step < 26) window.setTimeout(sweep, 36);
      else measure();
    };
    sweep();
  };

  return (
    <section className="sg-card sg-attention" aria-label="Scratch card" style={cardStyle}>
      <style>{KEYFRAMES}</style>
      {revealed && <ConfettiBurst pieces={36} />}
      <h3 style={titleStyle}>🎟 {title.toUpperCase()} <span style={{ color: "#facc15" }}>· சுரண்டி வெல்</span></h3>
      <p style={subStyle}>Scratch with finger or mouse · விரலால் சுரண்டவும் ({clearedPct}% cleared)</p>

      <div style={{
        position: "relative", width: "100%", maxWidth: W, aspectRatio: `${W} / ${H}`,
        margin: "8px auto", borderRadius: 18, overflow: "hidden",
        background: "linear-gradient(150deg,#14532d,#052e12)", border: "3px solid #facc15",
      }}>
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 6, padding: 18, boxSizing: "border-box",
        }} aria-live="polite">
          <div style={{ fontSize: 40 }} aria-hidden="true">🎁</div>
          <div style={{ fontSize: 27, fontWeight: 950, lineHeight: 1.15 }}>{prize}</div>
          <div style={{ fontSize: 14, opacity: 0.9 }}>You won! · நீங்கள் வென்றீர்கள்!</div>
        </div>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          role="img"
          aria-label={revealed ? `Scratch card revealed: ${prize}` : "Scratch card cover. Use the auto-scratch button if you cannot scratch."}
          style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            touchAction: "none", cursor: "grab",
            opacity: revealed ? 0 : 1, transition: "opacity .7s ease",
            pointerEvents: revealed ? "none" : "auto",
          }}
          onPointerDown={(e) => { scratching.current = true; (e.target as HTMLElement).setPointerCapture(e.pointerId); scratchAt(e.clientX, e.clientY); }}
          onPointerMove={(e) => { if (scratching.current) scratchAt(e.clientX, e.clientY); }}
          onPointerUp={() => { scratching.current = false; measure(); }}
          onPointerCancel={() => { scratching.current = false; measure(); }}
        />
      </div>

      <div style={btnRow}>
        {!revealed && (
          <button type="button" className="sg-btn" style={btn} aria-label="Auto scratch the card" onClick={autoScratch}>
            ✨ Auto-scratch · தானாக சுரண்டு
          </button>
        )}
        <button type="button" className="sg-btn" style={btnGhost} aria-label="Reset scratch card" onClick={paintCover}>
          ↺ New card · புதிய அட்டை
        </button>
      </div>
    </section>
  );
}

/* ---------------- 8. Spin wheel ---------------- */

export interface SpinWheelProps {
  prizes?: string[];
  onResult?: (prize: string, index: number) => void;
}

const WHEEL_COLOURS = ["#ef4444", "#f59e0b", "#22c55e", "#06b6d4", "#8b5cf6", "#ec4899", "#84cc16", "#f97316"];

export function SpinWheel({
  prizes = ["⭐ 100 pts", "🎟 Free pass", "👕 Jersey", "😅 Try again", "🏏 Bat sticker", "⭐ 50 pts", "🎁 Mystery", "🍿 Snack"],
  onResult,
}: SpinWheelProps): React.JSX.Element {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const n = Math.max(2, prizes.length);
  const seg = 360 / n;

  const spin = () => {
    if (spinning) return;
    const buf = new Uint32Array(1);
    const pickIdx = typeof crypto !== "undefined" && crypto.getRandomValues
      ? (crypto.getRandomValues(buf), buf[0] % n)
      : Math.floor(Math.random() * n);
    // Land segment pickIdx centred under the top pointer.
    const targetMod = (360 - (pickIdx * seg + seg / 2)) % 360;
    setRotation((prev) => {
      const base = Math.ceil(prev / 360) * 360;
      let next = base + 360 * 6 + targetMod;
      if (next <= prev + 360 * 5) next += 360;
      return next;
    });
    setSpinning(true);
    setResult(null);
    window.setTimeout(() => {
      setSpinning(false);
      setResult(prizes[pickIdx]);
      if (navigator.vibrate) navigator.vibrate([60, 50, 180]);
      onResult?.(prizes[pickIdx], pickIdx);
    }, 4300);
  };

  const R = 150;
  const wedge = (i: number): string => {
    const a0 = ((i * seg - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
    const x0 = 160 + R * Math.cos(a0);
    const y0 = 160 + R * Math.sin(a0);
    const x1 = 160 + R * Math.cos(a1);
    const y1 = 160 + R * Math.sin(a1);
    return `M160 160 L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${seg > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
  };

  return (
    <section className="sg-card sg-attention" aria-label="Spin the wheel" style={cardStyle}>
      <style>{KEYFRAMES}</style>
      {result && <ConfettiBurst pieces={36} />}
      <h3 style={titleStyle}>🎡 SPIN WHEEL <span style={{ color: "#facc15" }}>· சக்கரம் சுழற்று</span></h3>
      <p style={subStyle}>One free spin every day · தினமும் ஒரு இலவச சுழற்சி</p>

      <div style={{ position: "relative", width: 320, maxWidth: "92%", margin: "4px auto" }}>
        <div aria-hidden="true" style={{
          position: "absolute", top: -8, left: "50%", transform: "translateX(-50%)", zIndex: 2,
          width: 0, height: 0, borderLeft: "17px solid transparent", borderRight: "17px solid transparent",
          borderTop: "30px solid #facc15", filter: "drop-shadow(0 4px 6px rgba(0,0,0,.45))",
        }} />
        <svg viewBox="0 0 320 320" width="100%" role="img"
          aria-label={result ? `Wheel stopped on ${result}` : "Prize wheel"}
          style={{
            display: "block",
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "transform 4.2s cubic-bezier(.08,.72,.08,1)" : "transform .4s ease",
          }}>
          {prizes.slice(0, n).map((prize, i) => {
            const mid = ((i * seg + seg / 2 - 90) * Math.PI) / 180;
            const tx = 160 + R * 0.66 * Math.cos(mid);
            const ty = 160 + R * 0.66 * Math.sin(mid);
            const rot = i * seg + seg / 2;
            return (
              <g key={`${prize}-${i}`}>
                <path d={wedge(i)} fill={WHEEL_COLOURS[i % WHEEL_COLOURS.length]} stroke="#0b1026" strokeWidth="3" />
                <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle"
                  fontSize={n > 8 ? 12.5 : 15} fontWeight="850" fill="#fff"
                  transform={`rotate(${rot} ${tx.toFixed(1)} ${ty.toFixed(1)})`}
                  style={{ textShadow: "0 1px 3px rgba(0,0,0,.6)" }}>
                  {prize}
                </text>
              </g>
            );
          })}
          <circle cx="160" cy="160" r="40" fill="#0b1026" stroke="#facc15" strokeWidth="5" />
          <text x="160" y="160" textAnchor="middle" dominantBaseline="middle" fontSize="24" aria-hidden="true">⭐</text>
        </svg>
      </div>

      <div aria-live="assertive" style={{ minHeight: 34, fontWeight: 950, fontSize: 21 }}>
        {spinning ? "Spinning… 🤞 சுழல்கிறது…" : result ? `🎉 You won: ${result} · வென்றீர்கள்!` : "Good luck! · நல்வாழ்த்துகள்!"}
      </div>

      <div style={btnRow}>
        <button type="button" className="sg-btn" style={{ ...btn, opacity: spinning ? 0.55 : 1 }}
          aria-label="Spin the wheel" disabled={spinning} onClick={spin}>
          🎡 {result ? "Spin again · மீண்டும் சுழற்று" : "SPIN · சுழற்று"}
        </button>
      </div>
      <p style={{ fontSize: 12.5, opacity: 0.8, margin: "10px 0 0" }}>
        Daily spin resets at midnight · தினசரி சுழற்சி நள்ளிரவில் மீட்டமையும்
      </p>
    </section>
  );
}

/* ---------------- 9. Fan-cam meter ---------------- */

export interface FanCamMeterProps extends AttentionPlayerProps {
  onEruption?: () => void;
}

export function FanCamMeter({
  playerName = "our team", teamColour = "#e11d48", onEruption,
}: FanCamMeterProps): React.JSX.Element {
  const [level, setLevel] = useState(0);
  const [erupted, setErupted] = useState(false);
  const [taps, setTaps] = useState(0);
  const eruptedRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLevel((l) => Math.max(0, l - 2.6));
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  const tap = () => {
    setTaps((t) => t + 1);
    const next = Math.min(100, level + 7);
    setLevel(next);
    if (next >= 100 && !eruptedRef.current) {
      eruptedRef.current = true;
      setErupted(true);
      if (navigator.vibrate) navigator.vibrate([80, 60, 220]);
      onEruption?.();
      window.setTimeout(() => { eruptedRef.current = false; setErupted(false); }, 3600);
    }
  };

  const face = erupted || level >= 85 ? "🤯" : level >= 60 ? "🔥" : level >= 35 ? "😄" : level >= 12 ? "🙂" : "😴";
  const label = erupted
    ? "🌋 ERUPTION! The stadium explodes! · மைதானம் வெடிக்கிறது!"
    : level >= 70 ? "Almost there — TAP TAP TAP! · இன்னும் கொஞ்சம்!"
    : level >= 35 ? "Getting loud! · சத்தம் கூடுகிறது!"
    : "Tap fast to raise the noise! · வேகமாக தட்டவும்!";

  return (
    <section className="sg-card sg-attention" aria-label="Fan cam noise meter" style={{
      ...cardStyle,
      background: erupted
        ? `radial-gradient(110% 90% at 50% 20%, ${teamColour} 0%, #0b1026 72%)`
        : cardStyle.background,
      transition: "background .4s ease",
    }}>
      <style>{KEYFRAMES}</style>
      {erupted && <ConfettiBurst pieces={56} />}
      <h3 style={titleStyle}>📣 FAN CAM <span style={{ color: "#fda4af" }}>· ரசிகர் சத்தம்</span></h3>
      <p style={subStyle}>Make noise for {playerName} · {playerName}க்காக சத்தம் போடுங்கள்</p>

      <div aria-hidden="true" style={{
        fontSize: 84, lineHeight: 1.1,
        transform: `scale(${1 + level / 260})`,
        animation: level >= 60 && !erupted ? "sg-shake .45s ease infinite" : undefined,
        transition: "transform .12s ease",
      }}>
        {face}
      </div>

      <div
        role="meter"
        aria-label="Noise level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(level)}
        style={{
          height: 30, borderRadius: 999, background: "rgba(255,255,255,.16)",
          overflow: "hidden", maxWidth: 430, margin: "14px auto 6px", border: "2px solid rgba(255,255,255,.3)",
        }}
      >
        <div style={{
          height: "100%", width: `${level}%`, borderRadius: 999,
          background: level >= 85
            ? "linear-gradient(90deg,#f97316,#ef4444,#facc15)"
            : "linear-gradient(90deg,#22c55e,#facc15,#f97316)",
          transition: "width .1s linear",
        }} />
      </div>
      <div style={{ fontWeight: 950, fontSize: 22, fontVariantNumeric: "tabular-nums" }}>{Math.round(level)}% 🔊</div>

      <p aria-live="polite" style={{ minHeight: 28, margin: "8px 0 0", fontWeight: 900, fontSize: 16.5 }}>{label}</p>

      <div style={btnRow}>
        <button type="button" className="sg-btn"
          aria-label={`Tap to make noise for ${playerName}. Noise at ${Math.round(level)} percent.`}
          onClick={tap}
          style={{
            ...btn, background: teamColour, color: "#fff", fontSize: 20,
            padding: "18px 40px", borderRadius: 999,
            boxShadow: `0 14px 32px ${teamColour}77`,
          }}>
          📣 TAP! TAP! · தட்டு!
        </button>
      </div>
      <p style={{ fontSize: 12.5, opacity: 0.8, margin: "10px 0 0" }}>{taps} taps · {taps} தட்டுகள் — meter drains, keep going!</p>
    </section>
  );
}

/* ---------------- 10. Derby day ---------------- */

export interface DerbyTeam {
  name: string;
  colour: string;
  crestUrl?: string;
  votes?: number;
}

export interface DerbyDayProps {
  teamA?: DerbyTeam;
  teamB?: DerbyTeam;
  onVote?: (team: "A" | "B") => void;
}

export function DerbyDay({
  teamA = { name: "Chennai Kings", colour: "#f59e0b", votes: 1240 },
  teamB = { name: "Madurai Tigers", colour: "#2563eb", votes: 980 },
  onVote,
}: DerbyDayProps): React.JSX.Element {
  const [votes, setVotes] = useState({ A: teamA.votes ?? 0, B: teamB.votes ?? 0 });
  const [myVote, setMyVote] = useState<"A" | "B" | null>(null);
  const [slammed, setSlammed] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setSlammed(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  const total = Math.max(1, votes.A + votes.B);
  const pctA = Math.round((votes.A / total) * 100);
  const pctB = 100 - pctA;

  const vote = (team: "A" | "B") => {
    if (myVote === team) return;
    setVotes((v) => ({
      A: v.A + (team === "A" ? 1 : myVote === "A" ? -1 : 0),
      B: v.B + (team === "B" ? 1 : myVote === "B" ? -1 : 0),
    }));
    setMyVote(team);
    if (navigator.vibrate) navigator.vibrate(70);
    onVote?.(team);
  };

  const side = (team: "A" | "B", t: DerbyTeam, pct: number, fromLeft: boolean) => (
    <div style={{
      flex: "1 1 0", minWidth: 0, borderRadius: 18, padding: "18px 10px",
      background: `linear-gradient(${fromLeft ? "150deg" : "210deg"}, ${t.colour}, #0b1026 145%)`,
      transform: slammed ? "translateX(0)" : `translateX(${fromLeft ? "-70px" : "70px"})`,
      opacity: slammed ? 1 : 0,
      transition: "all .65s cubic-bezier(.2,1.5,.3,1)",
      outline: myVote === team ? "3px solid #facc15" : undefined, outlineOffset: 2,
    }}>
      <Avatar name={t.name} url={t.crestUrl} colour={t.colour} size={82} />
      <div style={{ fontWeight: 950, fontSize: 18, marginTop: 10, lineHeight: 1.15, overflowWrap: "anywhere" }}>{t.name}</div>
      <div style={{ fontSize: 34, fontWeight: 950, color: "#facc15", fontVariantNumeric: "tabular-nums" }}>{pct}%</div>
      <div style={{ fontSize: 12.5, opacity: 0.9 }}>{votes[team].toLocaleString("en-IN")} votes · வாக்குகள்</div>
      <button type="button" className="sg-btn"
        aria-pressed={myVote === team}
        aria-label={`Vote for ${t.name}`}
        onClick={() => vote(team)}
        style={{
          ...btn, marginTop: 12, padding: "10px 18px",
          background: myVote === team ? "#facc15" : "#fff", color: "#111827",
        }}>
        {myVote === team ? "✓ Your team · உங்கள் அணி" : "🗳 Vote · வாக்களி"}
      </button>
    </div>
  );

  return (
    <section className="sg-card sg-attention" aria-label={`Derby day: ${teamA.name} versus ${teamB.name}`} style={cardStyle}>
      <style>{KEYFRAMES}</style>
      <h3 style={titleStyle}>⚔ DERBY DAY <span style={{ color: "#facc15" }}>· டெர்பி நாள்</span></h3>
      <p style={subStyle}>Who rules the city tonight? · இன்று நகரை ஆள்வது யார்?</p>

      <div style={{ display: "flex", gap: 10, alignItems: "stretch", position: "relative" }}>
        {side("A", teamA, pctA, true)}
        <div aria-hidden="true" style={{
          alignSelf: "center", zIndex: 2, flexShrink: 0,
          width: 62, height: 62, borderRadius: "50%",
          background: "#ef4444", border: "4px solid #fff",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 950, fontSize: 20, margin: "0 -8px",
          animation: slammed ? "sg-slam .6s cubic-bezier(.2,2,.3,1) .35s both" : undefined,
          boxShadow: "0 12px 28px rgba(0,0,0,.45)",
        }}>
          VS
        </div>
        {side("B", teamB, pctB, false)}
      </div>

      {/* split bar */}
      <div
        role="img"
        aria-label={`${teamA.name} ${pctA} percent, ${teamB.name} ${pctB} percent`}
        style={{ display: "flex", height: 20, borderRadius: 999, overflow: "hidden", marginTop: 16, border: "2px solid rgba(255,255,255,.3)" }}
      >
        <div style={{ width: `${pctA}%`, background: teamA.colour, transition: "width .7s cubic-bezier(.2,1,.3,1)" }} />
        <div style={{ width: `${pctB}%`, background: teamB.colour, transition: "width .7s cubic-bezier(.2,1,.3,1)" }} />
      </div>

      <p aria-live="polite" style={{ minHeight: 26, margin: "12px 0 0", fontWeight: 900, fontSize: 15.5 }}>
        {myVote
          ? `🔥 You're with ${myVote === "A" ? teamA.name : teamB.name}! Share & bring your gang · நண்பர்களை அழைக்கவும்`
          : "Tap Vote — every fan counts! · ஒவ்வொரு ரசிகரும் முக்கியம்!"}
      </p>
    </section>
  );
}
