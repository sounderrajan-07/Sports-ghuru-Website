import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* Sports Ghuru — Coin Toss (benchmark feel: banner slam, crouch, 8-turn flip,
   slow landing bounce + ripples, HEADS!/TAILS! slam, proof code).
   No external deps. Critical layout is inline; sg-* classes are enhancement. */

export interface TossTeam {
  name: string;
  colour: string;
  captain?: string;
  crestUrl?: string;
}

export interface TossResult {
  call: "heads" | "tails";
  result: "heads" | "tails";
  winner: "A" | "B";
  choice: "bat" | "bowl";
  proofCode: string;
}

export interface CoinTossProps {
  teamA: TossTeam;
  teamB: TossTeam;
  callingTeam?: "A" | "B";
  onComplete: (r: TossResult) => void;
  onSharePoster?: (r: TossResult) => void;
}

type Phase = "idle" | "called" | "flipping" | "landed" | "done";

function cryptoRandomBit(): number {
  const buf = new Uint32Array(1);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
    return buf[0] % 2;
  }
  return Math.random() < 0.5 ? 0 : 1;
}

function makeProofCode(): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `SG-TOSS-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";
}

function CrownFace({ colour }: { colour: string }): React.JSX.Element {
  return (
    <svg viewBox="0 0 100 100" width="72%" height="72%" aria-hidden="true" focusable="false">
      <path d="M18 68 L12 34 L34 50 L50 24 L66 50 L88 34 L82 68 Z" fill={colour} stroke="#7c4a03" strokeWidth="3" strokeLinejoin="round" />
      <rect x="18" y="68" width="64" height="9" rx="3" fill={colour} stroke="#7c4a03" strokeWidth="3" />
      <circle cx="12" cy="30" r="6" fill="#fff7d6" stroke="#7c4a03" strokeWidth="2.5" />
      <circle cx="50" cy="19" r="7" fill="#fff7d6" stroke="#7c4a03" strokeWidth="2.5" />
      <circle cx="88" cy="30" r="6" fill="#fff7d6" stroke="#7c4a03" strokeWidth="2.5" />
      <circle cx="50" cy="58" r="6" fill="#e11d48" />
      <text x="50" y="93" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c4a03">HEADS</text>
    </svg>
  );
}

function BallFace({ colour }: { colour: string }): React.JSX.Element {
  return (
    <svg viewBox="0 0 100 100" width="72%" height="72%" aria-hidden="true" focusable="false">
      <circle cx="50" cy="46" r="32" fill={colour} stroke="#7c4a03" strokeWidth="3" />
      <path d="M28 26 Q50 46 28 66" fill="none" stroke="#fff7d6" strokeWidth="3" strokeDasharray="5 4" />
      <path d="M72 26 Q50 46 72 66" fill="none" stroke="#fff7d6" strokeWidth="3" strokeDasharray="5 4" />
      <text x="50" y="93" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c4a03">TAILS</text>
    </svg>
  );
}

function CaptainCard({ team, side, active, dim }: { team: TossTeam; side: "A" | "B"; active: boolean; dim: boolean }): React.JSX.Element {
  return (
    <div
      className="sg-card"
      style={{
        flex: "1 1 0", minWidth: 0, textAlign: "center", padding: "16px 10px", borderRadius: 18,
        background: `linear-gradient(160deg, ${team.colour} 0%, #0b1026 130%)`, color: "#fff",
        opacity: dim ? 0.45 : 1, transform: active ? "scale(1.04)" : "scale(1)",
        transition: "opacity .45s ease, transform .45s cubic-bezier(.2,1.6,.3,1)",
        boxShadow: active ? `0 14px 34px ${team.colour}66` : "0 6px 18px rgba(0,0,0,.25)",
      }}
    >
      <div style={{
        width: 72, height: 72, margin: "0 auto 8px", borderRadius: "50%", overflow: "hidden",
        background: "rgba(255,255,255,.16)", border: "3px solid rgba(255,255,255,.85)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 26, fontWeight: 900, letterSpacing: 1,
      }}>
        {team.crestUrl
          ? <img src={team.crestUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <span aria-hidden="true">{initials(team.captain ?? team.name)}</span>}
      </div>
      <div style={{ fontWeight: 900, fontSize: 17, lineHeight: 1.15, overflowWrap: "anywhere" }}>{team.name}</div>
      <div style={{ fontSize: 13, opacity: 0.9, marginTop: 3 }}>
        {team.captain ? `Capt. ${team.captain}` : side === "A" ? "Team A · அணி A" : "Team B · அணி B"}
      </div>
    </div>
  );
}

const btnBase: React.CSSProperties = {
  appearance: "none", border: 0, cursor: "pointer", borderRadius: 999,
  padding: "13px 22px", fontSize: 16, fontWeight: 800, lineHeight: 1.1,
  transition: "transform .15s ease, opacity .2s ease",
};

export function CoinToss({ teamA, teamB, callingTeam = "A", onComplete, onSharePoster }: CoinTossProps): React.JSX.Element {
  const [phase, setPhase] = useState<Phase>("idle");
  const [call, setCall] = useState<"heads" | "tails" | null>(null);
  const [result, setResult] = useState<"heads" | "tails" | null>(null);
  const [choice, setChoice] = useState<"bat" | "bowl" | null>(null);
  const [proofCode, setProofCode] = useState<string>("");
  const [spinDeg, setSpinDeg] = useState(0);
  const [crouch, setCrouch] = useState(false);
  const [landedAt, setLandedAt] = useState(0);
  const timers = useRef<number[]>([]);

  const caller = callingTeam === "A" ? teamA : teamB;
  const winner: "A" | "B" | null = call && result ? (call === result ? callingTeam : callingTeam === "A" ? "B" : "A") : null;
  const winnerTeam = winner === "A" ? teamA : winner === "B" ? teamB : null;

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const startFlip = useCallback((picked: "heads" | "tails") => {
    clearTimers();
    const outcome: "heads" | "tails" = cryptoRandomBit() === 0 ? "heads" : "tails";
    setCall(picked);
    setResult(outcome);
    setChoice(null);
    setProofCode(makeProofCode());
    setPhase("called");
    // Banner slam holds, coin crouches (anticipation), then launches.
    later(() => setCrouch(true), 650);
    later(() => {
      setCrouch(false);
      setPhase("flipping");
      // 8 full turns (2880deg); +180 when tails must face front at rest.
      setSpinDeg((prev) => {
        const base = Math.ceil(prev / 360) * 360;
        return base + 2880 + (outcome === "tails" ? 180 : 0);
      });
    }, 1050);
    later(() => {
      setPhase("landed");
      setLandedAt(Date.now());
      if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate([40, 60, 90]);
    }, 1050 + 2400);
  }, [clearTimers, later]);

  const choose = useCallback((c: "bat" | "bowl") => {
    if (!call || !result || !winner) return;
    setChoice(c);
    setPhase("done");
    onComplete({ call, result, winner, choice: c, proofCode });
  }, [call, result, winner, proofCode, onComplete]);

  const reset = useCallback(() => {
    clearTimers();
    setPhase("idle"); setCall(null); setResult(null); setChoice(null);
    setProofCode(""); setCrouch(false); setLandedAt(0);
    setSpinDeg((prev) => Math.ceil(prev / 360) * 360);
  }, [clearTimers]);

  const finalResult: TossResult | null = useMemo(
    () => (call && result && winner && choice ? { call, result, winner, choice, proofCode } : null),
    [call, result, winner, choice, proofCode],
  );

  const flipping = phase === "flipping";
  const showResult = phase === "landed" || phase === "done";

  return (
    <section
      className="sg-card sg-coin-toss"
      aria-label="Coin toss · நாணயம் சுண்டுதல்"
      style={{
        maxWidth: 560, margin: "0 auto", padding: 20, borderRadius: 24, color: "#fff",
        background: "radial-gradient(120% 90% at 50% 0%, #1d2a6b 0%, #0b1026 62%)",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif", overflow: "hidden",
      }}
    >
      <style>{`
        @keyframes sg-slam { 0%{transform:scale(2.6) rotate(-4deg);opacity:0} 55%{transform:scale(.94) rotate(1deg);opacity:1} 75%{transform:scale(1.06)} 100%{transform:scale(1)} }
        @keyframes sg-ripple { 0%{transform:translate(-50%,-50%) scale(.35);opacity:.85} 100%{transform:translate(-50%,-50%) scale(2.4);opacity:0} }
        @keyframes sg-land-bounce { 0%{transform:translateY(-26px) scale(1.04,.94)} 45%{transform:translateY(4px) scale(.96,1.05)} 70%{transform:translateY(-8px)} 100%{transform:translateY(0) scale(1)} }
        @keyframes sg-glow { 0%,100%{filter:drop-shadow(0 0 0 rgba(250,204,21,0))} 50%{filter:drop-shadow(0 0 26px rgba(250,204,21,.85))} }
        .sg-coin-toss button:focus-visible { outline:3px solid #facc15; outline-offset:3px; }
        .sg-coin-toss button:active { transform:scale(.96); }
        @media (prefers-reduced-motion: reduce) { .sg-coin-toss * { animation-duration:.01ms !important; transition-duration:.01ms !important; } }
      `}</style>

      <h2 style={{ margin: "0 0 4px", textAlign: "center", fontSize: 26, fontWeight: 950, letterSpacing: 0.4 }}>
        COIN TOSS <span style={{ color: "#facc15" }}>· நாணயம் சுண்டு</span>
      </h2>
      <p style={{ margin: "0 0 16px", textAlign: "center", opacity: 0.88, fontSize: 14 }} aria-live="polite">
        {phase === "idle" && `${caller.name} calls it · ${caller.name} சொல்லட்டும் — Heads or Tails?`}
        {phase === "called" && call && `${caller.name} called ${call.toUpperCase()}! · ${call === "heads" ? "தலை" : "பூ"} என்று சொன்னார்கள்!`}
        {flipping && "It's in the air… · காற்றில் சுழல்கிறது…"}
        {showResult && winnerTeam && `${winnerTeam.name} won the toss · டாஸ் வென்றது ${winnerTeam.name}`}
      </p>

      <div style={{ display: "flex", gap: 12, alignItems: "stretch" }}>
        <CaptainCard team={teamA} side="A" active={winner === "A" && showResult} dim={showResult && winner === "B"} />
        <div aria-hidden="true" style={{ alignSelf: "center", fontWeight: 950, fontSize: 20, color: "#facc15" }}>VS</div>
        <CaptainCard team={teamB} side="B" active={winner === "B" && showResult} dim={showResult && winner === "A"} />
      </div>

      {/* Call banner slam */}
      <div style={{ minHeight: 54, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 8 }}>
        {call && phase !== "idle" && (
          <div
            key={`${call}-${proofCode}`}
            className="sg-coin-banner"
            style={{
              animation: "sg-slam .55s cubic-bezier(.2,1.8,.3,1) both",
              background: call === "heads" ? "#facc15" : "#22d3ee", color: "#111827",
              fontWeight: 950, fontSize: 22, padding: "8px 26px", borderRadius: 12,
              transform: "rotate(-2deg)", boxShadow: "0 10px 26px rgba(0,0,0,.4)", letterSpacing: 1,
            }}
          >
            “{call.toUpperCase()}!” · {call === "heads" ? "தலை!" : "பூ!"}
          </div>
        )}
      </div>

      {/* Coin stage */}
      <div style={{ position: "relative", height: 216, display: "flex", alignItems: "center", justifyContent: "center", perspective: 900 }}>
        {showResult && landedAt > 0 && [0, 1, 2].map((i) => (
          <span
            key={`${landedAt}-${i}`}
            aria-hidden="true"
            style={{
              position: "absolute", left: "50%", top: "50%", width: 170, height: 170, borderRadius: "50%",
              border: `3px solid ${i === 1 ? "#22d3ee" : "#facc15"}`, pointerEvents: "none",
              animation: `sg-ripple 1.15s ease-out ${i * 0.18}s both`,
            }}
          />
        ))}
        <div
          key={landedAt || "coin"}
          style={{
            animation: showResult ? "sg-land-bounce .85s cubic-bezier(.2,1.4,.3,1) both, sg-glow 1.6s ease-in-out .2s 2" : undefined,
            transform: crouch ? "translateY(16px) scale(1.08,.82)" : undefined,
            transition: crouch ? "transform .38s cubic-bezier(.3,1.6,.4,1)" : "transform .18s ease",
          }}
        >
          <div
            className="sg-coin"
            role="img"
            aria-label={showResult && result ? `Coin landed ${result}` : "Toss coin"}
            style={{
              width: 168, height: 168, position: "relative",
              transformStyle: "preserve-3d",
              transform: `rotateY(${spinDeg}deg)`,
              transition: flipping ? "transform 2.4s cubic-bezier(.12,.72,.18,1)" : "transform .5s ease",
            }}
          >
            {(["heads", "tails"] as const).map((face) => (
              <div
                key={face}
                className={`sg-coin-face sg-coin-${face}`}
                style={{
                  position: "absolute", inset: 0, borderRadius: "50%",
                  backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
                  transform: face === "tails" ? "rotateY(180deg)" : undefined,
                  background: face === "heads"
                    ? "radial-gradient(circle at 35% 30%, #fff3b0, #facc15 55%, #b45309)"
                    : "radial-gradient(circle at 35% 30%, #cffafe, #22d3ee 55%, #155e75)",
                  border: "6px solid #92400e",
                  boxShadow: "inset 0 0 0 5px rgba(255,255,255,.45), 0 18px 36px rgba(0,0,0,.45)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                {face === "heads" ? <CrownFace colour="#f59e0b" /> : <BallFace colour="#0e7490" />}
              </div>
            ))}
          </div>
        </div>
        {/* ground shadow */}
        <div aria-hidden="true" style={{
          position: "absolute", bottom: 8, left: "50%", transform: "translateX(-50%)",
          width: flipping ? 90 : 150, height: 16, borderRadius: "50%",
          background: "rgba(0,0,0,.45)", filter: "blur(6px)", transition: "width .5s ease",
        }} />
      </div>

      {/* Result slam */}
      <div style={{ minHeight: 58, textAlign: "center" }} aria-live="assertive">
        {showResult && result && (
          <div key={`r-${landedAt}`} style={{ animation: "sg-slam .6s cubic-bezier(.2,1.9,.3,1) both" }}>
            <div style={{ fontSize: 40, fontWeight: 950, letterSpacing: 1, color: result === "heads" ? "#facc15" : "#22d3ee", lineHeight: 1 }}>
              {result === "heads" ? "HEADS!" : "TAILS!"} <span style={{ fontSize: 24 }}>{result === "heads" ? "தலை!" : "பூ!"}</span>
            </div>
            {winnerTeam && (
              <div style={{ marginTop: 6, fontSize: 16, fontWeight: 700 }}>
                🏆 {winnerTeam.name} won the toss · டாஸ் வெற்றி!
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      {phase === "idle" && (
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 6 }}>
          <button type="button" className="sg-btn" style={{ ...btnBase, background: "#facc15", color: "#111827" }}
            aria-label={`${caller.name} calls heads`} onClick={() => startFlip("heads")}>
            👑 HEADS · தலை
          </button>
          <button type="button" className="sg-btn" style={{ ...btnBase, background: "#22d3ee", color: "#082f3a" }}
            aria-label={`${caller.name} calls tails`} onClick={() => startFlip("tails")}>
            🏏 TAILS · பூ
          </button>
        </div>
      )}

      {(phase === "called" || flipping) && (
        <p style={{ textAlign: "center", margin: "6px 0 0", opacity: 0.85, fontWeight: 700 }}>
          {flipping ? "Spinning… 8 turns! · சுழல்கிறது…" : "Get ready… · தயாராகுங்கள்…"}
        </p>
      )}

      {phase === "landed" && winnerTeam && (
        <fieldset style={{ border: 0, margin: "8px 0 0", padding: 0, textAlign: "center" }}>
          <legend style={{ fontWeight: 800, margin: "0 auto 10px", fontSize: 15 }}>
            {winnerTeam.name}: bat or bowl first? · முதலில் பேட்டிங்கா, பௌலிங்கா?
          </legend>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" className="sg-btn" style={{ ...btnBase, background: winnerTeam.colour, color: "#fff" }}
              aria-label={`${winnerTeam.name} choose to bat first`} onClick={() => choose("bat")}>
              🏏 Bat first · முதலில் பேட்டிங்
            </button>
            <button type="button" className="sg-btn" style={{ ...btnBase, background: "#fff", color: "#111827" }}
              aria-label={`${winnerTeam.name} choose to bowl first`} onClick={() => choose("bowl")}>
              🎯 Bowl first · முதலில் பௌலிங்
            </button>
          </div>
        </fieldset>
      )}

      {phase === "done" && finalResult && winnerTeam && (
        <div style={{ textAlign: "center", marginTop: 8 }}>
          <p style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 850 }}>
            {winnerTeam.name} chose to {finalResult.choice} first · {finalResult.choice === "bat" ? "முதலில் பேட்டிங்" : "முதலில் பௌலிங்"} ✅
          </p>
          <p style={{ margin: "0 0 14px", fontSize: 13, opacity: 0.85 }}>
            Proof code · சான்று குறியீடு:{" "}
            <code style={{ background: "rgba(255,255,255,.14)", padding: "3px 9px", borderRadius: 8, fontWeight: 800, letterSpacing: 1 }}>
              {finalResult.proofCode}
            </code>
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {onSharePoster && (
              <button type="button" className="sg-btn" style={{ ...btnBase, background: "#facc15", color: "#111827" }}
                aria-label="Share toss poster" onClick={() => onSharePoster(finalResult)}>
                📲 Share poster · பகிர்
              </button>
            )}
            <button type="button" className="sg-btn" style={{ ...btnBase, background: "rgba(255,255,255,.14)", color: "#fff", border: "2px solid rgba(255,255,255,.5)" }}
              aria-label="Toss again" onClick={reset}>
              🔄 Toss again · மீண்டும் சுண்டு
            </button>
          </div>
        </div>
      )}

      {showResult && phase !== "done" && proofCode && (
        <p style={{ textAlign: "center", margin: "14px 0 0", fontSize: 12.5, opacity: 0.75 }}>
          Proof code · சான்று குறியீடு: <code style={{ fontWeight: 800, letterSpacing: 1 }}>{proofCode}</code>
        </p>
      )}
    </section>
  );
}

export default CoinToss;
