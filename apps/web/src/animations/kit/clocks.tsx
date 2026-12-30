import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* Sports Ghuru — match clocks. No external deps.
   Sounds: WebAudio beep/buzzer (prop sound, default false).
   Haptics: navigator.vibrate in last seconds (prop haptics, default true).
   Critical layout inline; sg-* classes are enhancement only. */

export interface ClockCommonProps {
  sound?: boolean;
  haptics?: boolean;
}

/* ---------------- shared helpers ---------------- */

let audioCtx: AudioContext | null = null;

function beep(freq = 880, ms = 160, type: OscillatorType = "sine", gainVal = 0.12): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    audioCtx ??= new AC();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + ms / 1000);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch {
    /* audio unavailable — clock must keep working */
  }
}

function buzzer(): void {
  beep(196, 650, "square", 0.14);
  window.setTimeout(() => beep(147, 650, "square", 0.12), 90);
}

function vibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
}

/** Ticks `now` every `intervalMs` while `running`. Returns ms timestamp. */
function useTicker(running: boolean, intervalMs = 50): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [running, intervalMs]);
  return now;
}

/** Countdown in ms. start/pause/reset/setMs. Fires onExpire once at 0. */
function useCountdown(initialMs: number, onExpire?: () => void) {
  const [remaining, setRemaining] = useState(initialMs);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef(0);
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;
  const now = useTicker(running, 50);

  useEffect(() => {
    if (!running) return;
    const left = Math.max(0, endAtRef.current - now);
    setRemaining(left);
    if (left <= 0) {
      setRunning(false);
      if (!expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current?.();
      }
    }
  }, [now, running]);

  const start = useCallback(() => {
    setRemaining((r) => {
      const from = r <= 0 ? initialMs : r;
      endAtRef.current = Date.now() + from;
      expiredRef.current = false;
      return from;
    });
    setRunning(true);
  }, [initialMs]);

  const pause = useCallback(() => {
    setRemaining(Math.max(0, endAtRef.current - Date.now()));
    setRunning(false);
  }, []);

  const reset = useCallback((ms?: number) => {
    setRunning(false);
    expiredRef.current = false;
    setRemaining(ms ?? initialMs);
  }, [initialMs]);

  const setMs = useCallback((ms: number) => {
    const clamped = Math.max(0, ms);
    expiredRef.current = clamped > 0 ? false : expiredRef.current;
    setRemaining(clamped);
    if (running) endAtRef.current = Date.now() + clamped;
  }, [running]);

  return { remaining, running, start, pause, reset, setMs };
}

/** Beep + vibrate on each whole second inside the last `windowSec`, buzzer at 0. */
function useLastSecondsCues(remainingMs: number, running: boolean, sound: boolean, haptics: boolean, windowSec = 5): void {
  const lastWhole = useRef(-1);
  useEffect(() => {
    if (!running) { lastWhole.current = -1; return; }
    const whole = Math.ceil(remainingMs / 1000);
    if (whole !== lastWhole.current) {
      lastWhole.current = whole;
      if (whole > 0 && whole <= windowSec) {
        if (sound) beep(whole <= 3 ? 1175 : 880, 120);
        if (haptics) vibrate(45);
      }
      if (whole === 0) {
        if (sound) buzzer();
        if (haptics) vibrate([120, 70, 220]);
      }
    }
  }, [remainingMs, running, sound, haptics, windowSec]);
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}
function fmtClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  return `${pad2(totalSec / 60)}:${pad2(totalSec % 60)}`;
}
function fmtTenths(ms: number): string {
  const t = Math.max(0, ms);
  return `${Math.floor(t / 1000)}.${Math.floor((t % 1000) / 100)}`;
}
function fmtCentis(ms: number): string {
  const t = Math.max(0, ms);
  const m = Math.floor(t / 60000);
  const s = Math.floor((t % 60000) / 1000);
  const cs = Math.floor((t % 1000) / 10);
  return m > 0 ? `${m}:${pad2(s)}.${pad2(cs)}` : `${s}.${pad2(cs)}`;
}

const cardStyle: React.CSSProperties = {
  maxWidth: 520, margin: "0 auto", padding: 20, borderRadius: 22, color: "#fff",
  background: "radial-gradient(120% 90% at 50% 0%, #1d2a6b 0%, #0b1026 65%)",
  fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif", textAlign: "center",
};
const btn: React.CSSProperties = {
  appearance: "none", border: 0, cursor: "pointer", borderRadius: 999,
  padding: "11px 20px", fontSize: 15, fontWeight: 800, lineHeight: 1.1,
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
const bigTime: React.CSSProperties = {
  fontVariantNumeric: "tabular-nums", fontWeight: 950, lineHeight: 1, letterSpacing: 1,
};

function Controls({ running, onStart, onPause, onReset, startLabel = "▶ Start · தொடங்கு" }: {
  running: boolean; onStart: () => void; onPause: () => void; onReset: () => void; startLabel?: string;
}): React.JSX.Element {
  return (
    <div style={btnRow}>
      {running
        ? <button type="button" className="sg-btn" style={btn} aria-label="Pause clock" onClick={onPause}>⏸ Pause · நிறுத்து</button>
        : <button type="button" className="sg-btn" style={btn} aria-label="Start clock" onClick={onStart}>{startLabel}</button>}
      <button type="button" className="sg-btn" style={btnGhost} aria-label="Reset clock" onClick={onReset}>↺ Reset · மீட்டமை</button>
    </div>
  );
}

function Ring({ fraction, colour, size = 208, children }: {
  fraction: number; colour: string; size?: number; children: React.ReactNode;
}): React.JSX.Element {
  const r = 88;
  const circ = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, fraction));
  return (
    <div style={{ position: "relative", width: size, height: size, margin: "6px auto" }}>
      <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="100" cy="100" r={r} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="13" />
        <circle cx="100" cy="100" r={r} fill="none" stroke={colour} strokeWidth="13" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - clamped)}
          style={{ transition: "stroke-dashoffset .08s linear, stroke .3s ease" }} />
      </svg>
      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 2, padding: 18,
      }}>
        {children}
      </div>
    </div>
  );
}

/* ---------------- Kabaddi raid clock ---------------- */

export type KabaddiOutcome = "touch" | "bonus" | "tackle" | "super-tackle" | "empty";

export interface KabaddiRaidClockProps extends ClockCommonProps {
  durationSec?: number;
  doOrDie?: boolean;
  raiderName?: string;
  onOutcome?: (outcome: KabaddiOutcome, secondsUsed: number) => void;
}

export function KabaddiRaidClock({
  durationSec = 30, doOrDie = false, raiderName, onOutcome, sound = false, haptics = true,
}: KabaddiRaidClockProps): React.JSX.Element {
  const totalMs = durationSec * 1000;
  const clock = useCountdown(totalMs);
  const [outcome, setOutcome] = useState<KabaddiOutcome | null>(null);
  useLastSecondsCues(clock.remaining, clock.running, sound, haptics, 5);

  const secondsLeft = clock.remaining / 1000;
  const danger = secondsLeft <= 5 && (clock.running || clock.remaining < totalMs);
  const expired = clock.remaining <= 0;
  const cantOn = clock.running && Math.floor(secondsLeft * 2) % 2 === 0;

  const pick = (o: KabaddiOutcome) => {
    setOutcome(o);
    clock.pause();
    if (sound) beep(o === "empty" ? 392 : 1047, 220);
    if (haptics) vibrate(o === "super-tackle" ? [70, 50, 140] : 70);
    onOutcome?.(o, Math.round((totalMs - clock.remaining) / 100) / 10);
  };

  const outcomes: { key: KabaddiOutcome; label: string; bg: string; fg: string }[] = [
    { key: "touch", label: "✋ Touch · தொடு", bg: "#22c55e", fg: "#052e12" },
    { key: "bonus", label: "⭐ Bonus · போனஸ்", bg: "#facc15", fg: "#111827" },
    { key: "tackle", label: "🛡 Tackle · தடுப்பு", bg: "#38bdf8", fg: "#082f3a" },
    { key: "super-tackle", label: "🔥 Super Tackle", bg: "#f97316", fg: "#fff" },
    { key: "empty", label: "○ Empty · காலி", bg: "rgba(255,255,255,.16)", fg: "#fff" },
  ];

  return (
    <section className="sg-card" aria-label="Kabaddi raid clock" style={{
      ...cardStyle,
      background: danger
        ? "radial-gradient(120% 90% at 50% 0%, #7f1d1d 0%, #1a0505 68%)"
        : cardStyle.background,
      transition: "background .4s ease",
      boxShadow: danger ? "inset 0 0 0 3px #ef4444" : undefined,
    }}>
      <h3 style={titleStyle}>🤼 KABADDI RAID <span style={{ color: "#facc15" }}>· ரெய்டு கடிகாரம்</span></h3>
      <p style={subStyle} aria-live="polite">
        {doOrDie ? "⚠️ DO-OR-DIE raid — point or out! · புள்ளி அல்லது அவுட்!" : `${durationSec}-second raid · ${durationSec} வினாடி ரெய்டு`}
        {raiderName ? ` — ${raiderName}` : ""}
      </p>

      <Ring fraction={totalMs > 0 ? clock.remaining / totalMs : 0} colour={danger ? "#ef4444" : "#facc15"}>
        <div style={{ ...bigTime, fontSize: 62, color: danger ? "#fca5a5" : "#fff" }} role="timer"
          aria-label={`${Math.ceil(secondsLeft)} seconds left`}>
          {fmtTenths(clock.remaining)}
        </div>
        <div aria-hidden="true" style={{
          fontWeight: 900, fontSize: 14, letterSpacing: 2,
          color: cantOn ? "#4ade80" : "rgba(255,255,255,.35)", transition: "color .12s ease",
        }}>
          ● KABADDI… KABADDI…
        </div>
        <div style={{ fontSize: 12.5, opacity: 0.85 }}>cant · மூச்சு விடாமல் சொல்லு</div>
      </Ring>

      <div aria-live="assertive" style={{ minHeight: 26, fontWeight: 850 }}>
        {expired && !outcome && "⏰ Time up — raider out! · நேரம் முடிந்தது!"}
        {danger && !expired && clock.running && `⚡ ${Math.ceil(secondsLeft)}s — hurry! · சீக்கிரம்!`}
        {outcome && `✅ ${outcome.replace("-", " ").toUpperCase()} recorded · பதிவு செய்யப்பட்டது`}
      </div>

      <Controls running={clock.running}
        onStart={() => { setOutcome(null); clock.start(); }}
        onPause={clock.pause}
        onReset={() => { setOutcome(null); clock.reset(); }}
        startLabel="▶ Raid start · ரெய்டு தொடங்கு" />

      <div style={{ ...btnRow, marginTop: 16 }} role="group" aria-label="Raid outcome">
        {outcomes.map((o) => (
          <button key={o.key} type="button" className="sg-btn"
            style={{ ...btn, background: o.bg, color: o.fg, outline: outcome === o.key ? "3px solid #fff" : undefined, outlineOffset: 2 }}
            aria-label={`Record outcome ${o.key.replace("-", " ")}`}
            aria-pressed={outcome === o.key}
            onClick={() => pick(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Football clock ---------------- */

export interface FootballClockProps extends ClockCommonProps {
  halfMinutes?: number;
  teamAName?: string;
  teamBName?: string;
  onGoal?: (team: "A" | "B", minute: number) => void;
  onCard?: (team: "A" | "B", card: "yellow" | "red", minute: number) => void;
}

export function FootballClock({
  halfMinutes = 45, teamAName = "Team A", teamBName = "Team B", onGoal, onCard, sound = false, haptics = true,
}: FootballClockProps): React.JSX.Element {
  const [half, setHalf] = useState<1 | 2>(1);
  const [addedMin, setAddedMin] = useState(0);
  const [elapsedBase, setElapsedBase] = useState(0);
  const [running, setRunning] = useState(false);
  const [goals, setGoals] = useState({ A: 0, B: 0 });
  const [cards, setCards] = useState({ A: { y: 0, r: 0 }, B: { y: 0, r: 0 } });
  const startedAt = useRef(0);
  const now = useTicker(running, 100);

  const elapsedMs = elapsedBase + (running ? now - startedAt.current : 0);
  const halfMs = halfMinutes * 60000;
  const inAdded = elapsedMs > halfMs;
  const displayMin = Math.floor(elapsedMs / 60000) + (half === 2 ? halfMinutes : 0);
  const displaySec = Math.floor((elapsedMs % 60000) / 1000);
  const addedLeftMs = halfMs + addedMin * 60000 - elapsedMs;

  useEffect(() => {
    if (running && inAdded && addedMin > 0 && addedLeftMs <= 0) {
      if (sound) buzzer();
      if (haptics) vibrate([150, 80, 250]);
      setRunning(false);
      setElapsedBase(halfMs + addedMin * 60000);
    }
  }, [running, inAdded, addedMin, addedLeftMs, halfMs, sound, haptics]);

  const start = () => { startedAt.current = Date.now(); setRunning(true); if (sound) beep(1175, 200); };
  const pause = () => { setElapsedBase(elapsedMs); setRunning(false); };
  const reset = () => { setRunning(false); setElapsedBase(0); setAddedMin(0); };
  const nextHalf = () => { setHalf(2); reset(); };
  const minuteNow = displayMin + 1;

  const goal = (team: "A" | "B") => {
    setGoals((g) => ({ ...g, [team]: g[team] + 1 }));
    if (sound) { beep(784, 160); window.setTimeout(() => beep(1047, 260), 150); }
    if (haptics) vibrate([60, 40, 120]);
    onGoal?.(team, minuteNow);
  };
  const card = (team: "A" | "B", kind: "yellow" | "red") => {
    setCards((c) => ({ ...c, [team]: { ...c[team], [kind === "yellow" ? "y" : "r"]: c[team][kind === "yellow" ? "y" : "r"] + 1 } }));
    if (haptics) vibrate(90);
    onCard?.(team, kind, minuteNow);
  };

  const teamBlock = (team: "A" | "B", name: string) => (
    <div style={{ flex: "1 1 0", minWidth: 130, background: "rgba(255,255,255,.08)", borderRadius: 16, padding: 12 }}>
      <div style={{ fontWeight: 900, overflowWrap: "anywhere" }}>{name}</div>
      <div style={{ ...bigTime, fontSize: 44 }}>{goals[team]}</div>
      <div style={{ fontSize: 13, margin: "2px 0 10px" }} aria-label={`${cards[team].y} yellow cards, ${cards[team].r} red cards`}>
        {"🟨".repeat(cards[team].y) || "—"} {"🟥".repeat(cards[team].r)}
      </div>
      <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap" }}>
        <button type="button" className="sg-btn" style={{ ...btn, padding: "8px 14px", background: "#22c55e", color: "#052e12" }}
          aria-label={`Goal for ${name}`} onClick={() => goal(team)}>⚽ Goal</button>
        <button type="button" className="sg-btn" style={{ ...btn, padding: "8px 12px" }}
          aria-label={`Yellow card for ${name}`} onClick={() => card(team, "yellow")}>🟨</button>
        <button type="button" className="sg-btn" style={{ ...btn, padding: "8px 12px", background: "#ef4444", color: "#fff" }}
          aria-label={`Red card for ${name}`} onClick={() => card(team, "red")}>🟥</button>
      </div>
    </div>
  );

  return (
    <section className="sg-card" aria-label="Football match clock" style={cardStyle}>
      <h3 style={titleStyle}>⚽ FOOTBALL <span style={{ color: "#facc15" }}>· கால்பந்து கடிகாரம்</span></h3>
      <p style={subStyle}>{half === 1 ? "First half · முதல் பாதி" : "Second half · இரண்டாம் பாதி"} · {halfMinutes} min halves</p>

      <div role="timer" aria-label={`Minute ${minuteNow}`} style={{ ...bigTime, fontSize: 68, color: inAdded ? "#fca5a5" : "#fff" }}>
        {pad2(displayMin)}:{pad2(displaySec)}
        {inAdded && <span style={{ fontSize: 30, color: "#facc15" }}> +{Math.floor((elapsedMs - halfMs) / 60000) + 1}′</span>}
      </div>
      <div aria-live="polite" style={{ minHeight: 22, fontWeight: 800, color: inAdded ? "#facc15" : "rgba(255,255,255,.75)" }}>
        {inAdded ? `Added time · கூடுதல் நேரம்${addedMin > 0 ? ` (${addedMin} min announced)` : ""}` : `Minute ${minuteNow}′ · ${minuteNow}ஆம் நிமிடம்`}
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
        {teamBlock("A", teamAName)}
        {teamBlock("B", teamBName)}
      </div>

      <label style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "center", marginTop: 16, fontWeight: 750, flexWrap: "wrap" }}>
        Added time · கூடுதல் நேரம் (min)
        <input type="number" min={0} max={30} value={addedMin} aria-label="Added time in minutes"
          onChange={(e) => setAddedMin(Math.min(30, Math.max(0, Number(e.target.value) || 0)))}
          style={{
            width: 72, padding: "9px 10px", borderRadius: 10, border: "2px solid rgba(255,255,255,.4)",
            background: "rgba(255,255,255,.1)", color: "#fff", fontSize: 16, fontWeight: 800, textAlign: "center",
          }} />
      </label>

      <Controls running={running} onStart={start} onPause={pause} onReset={reset} startLabel="▶ Kick off · தொடங்கு" />
      {half === 1 && (
        <div style={btnRow}>
          <button type="button" className="sg-btn" style={btnGhost} aria-label="Start second half" onClick={nextHalf}>
            ⏭ Second half · இரண்டாம் பாதி
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------------- Athletics clock ---------------- */

export interface AthleticsClockProps extends ClockCommonProps {
  athleteName?: string;
  personalBestSec?: number;
  recordTargetSec?: number;
  onFinish?: (timeSec: number, splitsSec: number[]) => void;
}

export function AthleticsClock({
  athleteName, personalBestSec, recordTargetSec, onFinish, sound = false, haptics = true,
}: AthleticsClockProps): React.JSX.Element {
  const [stage, setStage] = useState<"idle" | "marks" | "set" | "running" | "finished">("idle");
  const [elapsedBase, setElapsedBase] = useState(0);
  const [splits, setSplits] = useState<number[]>([]);
  const startedAt = useRef(0);
  const gunTimer = useRef<number | null>(null);
  const now = useTicker(stage === "running", 50);
  const elapsedMs = elapsedBase + (stage === "running" ? now - startedAt.current : 0);

  useEffect(() => () => { if (gunTimer.current) window.clearTimeout(gunTimer.current); }, []);

  const toMarks = () => {
    setStage("marks"); setElapsedBase(0); setSplits([]);
    if (sound) beep(660, 180);
    if (haptics) vibrate(50);
    gunTimer.current = window.setTimeout(() => {
      setStage("set");
      if (sound) beep(660, 180);
      // Random hold so athletes can't anticipate the gun.
      gunTimer.current = window.setTimeout(() => {
        startedAt.current = Date.now();
        setStage("running");
        if (sound) beep(1568, 420, "square", 0.16);
        if (haptics) vibrate([80, 40, 160]);
      }, 900 + Math.random() * 1400);
    }, 1400);
  };

  const split = () => {
    if (stage !== "running") return;
    setSplits((s) => [...s, elapsedMs]);
    if (sound) beep(990, 100);
  };

  const finish = () => {
    if (stage !== "running") return;
    const finalMs = Date.now() - startedAt.current;
    setElapsedBase(finalMs);
    setStage("finished");
    if (sound) { beep(1047, 180); window.setTimeout(() => beep(1319, 300), 170); }
    if (haptics) vibrate([70, 50, 180]);
    onFinish?.(Math.round(finalMs) / 1000, splits.map((s) => Math.round(s) / 1000));
  };

  const reset = () => {
    if (gunTimer.current) window.clearTimeout(gunTimer.current);
    setStage("idle"); setElapsedBase(0); setSplits([]);
  };

  const pbMs = personalBestSec != null ? personalBestSec * 1000 : null;
  const ghostMs = recordTargetSec != null ? recordTargetSec * 1000 : null;
  const ghostPct = ghostMs && ghostMs > 0 ? Math.min(100, (elapsedMs / ghostMs) * 100) : 0;
  const isPB = stage === "finished" && pbMs != null && elapsedBase < pbMs;

  return (
    <section className="sg-card" aria-label="Athletics race clock" style={cardStyle}>
      <h3 style={titleStyle}>🏃 ATHLETICS <span style={{ color: "#facc15" }}>· தடகள கடிகாரம்</span></h3>
      <p style={subStyle}>{athleteName ? `${athleteName} · ` : ""}Marks → Set → Gun · தயார் → நிலை → துப்பாக்கி</p>

      <div aria-live="assertive" style={{ minHeight: 40, fontSize: 30, fontWeight: 950, letterSpacing: 1 }}>
        {stage === "marks" && "ON YOUR MARKS… · தயாராகுங்கள்…"}
        {stage === "set" && <span style={{ color: "#facc15" }}>SET… · நிலை…</span>}
        {stage === "running" && <span style={{ color: "#4ade80" }}>GO! 🔫 ஓடு!</span>}
        {stage === "finished" && (isPB ? "🎉 NEW PERSONAL BEST! · புதிய சாதனை!" : "🏁 Finished · முடிந்தது")}
        {stage === "idle" && "Ready? · தயாரா?"}
      </div>

      <div role="timer" aria-label={`Time ${fmtCentis(elapsedMs)} seconds`}
        style={{ ...bigTime, fontSize: 72, color: stage === "running" ? "#fff" : "#facc15" }}>
        {fmtCentis(elapsedMs)}
      </div>
      <div style={{ fontSize: 13, opacity: 0.85 }}>
        {pbMs != null && <>PB {fmtCentis(pbMs)}s{stage === "finished" ? ` · ${elapsedBase <= pbMs ? "−" : "+"}${fmtCentis(Math.abs(elapsedBase - pbMs))}s vs PB` : ""}</>}
        {pbMs != null && ghostMs != null && " · "}
        {ghostMs != null && <>Record ghost {fmtCentis(ghostMs)}s · சாதனை இலக்கு</>}
      </div>

      {ghostMs != null && (stage === "running" || stage === "finished") && (
        <div aria-hidden="true" style={{ margin: "14px auto 0", maxWidth: 420 }}>
          <div style={{ height: 14, borderRadius: 999, background: "rgba(255,255,255,.16)", overflow: "hidden", position: "relative" }}>
            <div style={{
              height: "100%", width: `${ghostPct}%`, borderRadius: 999,
              background: elapsedMs <= ghostMs ? "linear-gradient(90deg,#22c55e,#facc15)" : "#ef4444",
              transition: "width .06s linear",
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.85, marginTop: 4 }}>
            <span>🏃 You</span><span>👻 Record {fmtCentis(ghostMs)}s</span>
          </div>
        </div>
      )}

      {splits.length > 0 && (
        <ol style={{ listStyle: "none", margin: "14px auto 0", padding: 0, maxWidth: 320, textAlign: "left" }} aria-label="Split times">
          {splits.map((s, i) => (
            <li key={i} style={{
              display: "flex", justifyContent: "space-between", padding: "6px 12px", marginBottom: 5,
              background: "rgba(255,255,255,.09)", borderRadius: 10, fontVariantNumeric: "tabular-nums", fontWeight: 750,
            }}>
              <span>Split {i + 1} · பிரிவு {i + 1}</span>
              <span>{fmtCentis(s)}s{i > 0 ? ` (+${fmtCentis(s - splits[i - 1])})` : ""}</span>
            </li>
          ))}
        </ol>
      )}

      <div style={btnRow}>
        {(stage === "idle" || stage === "finished") && (
          <button type="button" className="sg-btn" style={btn} aria-label="Start marks set gun sequence" onClick={toMarks}>
            🏁 Marks… · தயார்…
          </button>
        )}
        {stage === "running" && (
          <>
            <button type="button" className="sg-btn" style={btnGhost} aria-label="Record split" onClick={split}>⏱ Split · பிரிவு</button>
            <button type="button" className="sg-btn" style={{ ...btn, background: "#22c55e", color: "#052e12" }} aria-label="Finish race" onClick={finish}>🏁 Finish · முடி</button>
          </>
        )}
        {stage !== "idle" && (
          <button type="button" className="sg-btn" style={btnGhost} aria-label="Reset race clock" onClick={reset}>↺ Reset</button>
        )}
      </div>
    </section>
  );
}

/* ---------------- Basketball shot clock ---------------- */

export interface BasketballShotClockProps extends ClockCommonProps {
  quarterMinutes?: number;
  onShotClockViolation?: () => void;
}

export function BasketballShotClock({
  quarterMinutes = 10, onShotClockViolation, sound = false, haptics = true,
}: BasketballShotClockProps): React.JSX.Element {
  const [quarter, setQuarter] = useState(1);
  const shot = useCountdown(24000, () => {
    if (sound) buzzer();
    if (haptics) vibrate([160, 80, 260]);
    onShotClockViolation?.();
  });
  const game = useCountdown(quarterMinutes * 60000, () => {
    if (sound) buzzer();
    if (haptics) vibrate([200, 100, 300]);
  });
  useLastSecondsCues(shot.remaining, shot.running, sound, haptics, 5);

  const bothRunning = shot.running && game.running;
  const startBoth = () => { shot.start(); game.start(); };
  const pauseBoth = () => { shot.pause(); game.pause(); };
  const resetShot = (sec: 24 | 14) => {
    shot.reset(sec * 1000);
    if (bothRunning || game.running) window.setTimeout(() => shot.start(), 30);
    if (sound) beep(880, 110);
    if (haptics) vibrate(40);
  };
  const shotSec = shot.remaining / 1000;
  const danger = shotSec <= 5;

  return (
    <section className="sg-card" aria-label="Basketball shot clock" style={cardStyle}>
      <h3 style={titleStyle}>🏀 SHOT CLOCK <span style={{ color: "#facc15" }}>· ஷாட் கடிகாரம்</span></h3>
      <p style={subStyle}>Quarter {quarter} · கால் {quarter} · {quarterMinutes} min quarters</p>

      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, opacity: 0.85 }}>GAME CLOCK · ஆட்ட நேரம்</div>
      <div role="timer" aria-label={`Game clock ${fmtClock(game.remaining)}`} style={{ ...bigTime, fontSize: 46 }}>
        {fmtClock(game.remaining)}
      </div>

      <Ring fraction={shot.remaining / 24000} colour={danger ? "#ef4444" : "#fb923c"} size={196}>
        <div role="timer" aria-label={`Shot clock ${Math.ceil(shotSec)} seconds`}
          style={{ ...bigTime, fontSize: 74, color: danger ? "#fca5a5" : "#fff" }}>
          {shotSec < 5 && shot.remaining > 0 ? fmtTenths(shot.remaining) : Math.ceil(shotSec)}
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 2 }}>SHOT · ஷாட்</div>
      </Ring>

      <div aria-live="assertive" style={{ minHeight: 24, fontWeight: 850, color: "#fca5a5" }}>
        {shot.remaining <= 0 ? "🚨 SHOT CLOCK VIOLATION! · நேரம் முடிந்தது!" : danger && shot.running ? "⚡ Shoot now! · இப்போதே ஷாட்!" : ""}
      </div>

      <div style={btnRow}>
        <button type="button" className="sg-btn" style={{ ...btn, background: "#fb923c", color: "#431407" }}
          aria-label="Reset shot clock to 24 seconds" onClick={() => resetShot(24)}>↺ 24s</button>
        <button type="button" className="sg-btn" style={{ ...btn, background: "#facc15" }}
          aria-label="Reset shot clock to 14 seconds after offensive rebound" onClick={() => resetShot(14)}>↺ 14s · ரீபவுண்ட்</button>
      </div>
      <Controls running={bothRunning} onStart={startBoth} onPause={pauseBoth}
        onReset={() => { shot.reset(24000); game.reset(quarterMinutes * 60000); }}
        startLabel="▶ Start · தொடங்கு" />
      <div style={btnRow}>
        <button type="button" className="sg-btn" style={btnGhost} disabled={quarter >= 4}
          aria-label="Next quarter" onClick={() => { setQuarter((q) => Math.min(4, q + 1)); shot.reset(24000); game.reset(quarterMinutes * 60000); }}>
          ⏭ Quarter {Math.min(4, quarter + 1)} · அடுத்த கால்
        </button>
      </div>
    </section>
  );
}

/* ---------------- Chess clock ---------------- */

export interface ChessClockProps extends ClockCommonProps {
  playerAName?: string;
  playerBName?: string;
  onFlagFall?: (player: "A" | "B") => void;
}

type ChessPreset = { label: string; baseSec: number; incSec: number };
const CHESS_PRESETS: ChessPreset[] = [
  { label: "3+2 Blitz", baseSec: 180, incSec: 2 },
  { label: "5+3 Blitz", baseSec: 300, incSec: 3 },
  { label: "10+0 Rapid", baseSec: 600, incSec: 0 },
];

export function ChessClock({
  playerAName = "White · வெள்ளை", playerBName = "Black · கருப்பு", onFlagFall, sound = false, haptics = true,
}: ChessClockProps): React.JSX.Element {
  const [preset, setPreset] = useState<ChessPreset>(CHESS_PRESETS[1]);
  const [times, setTimes] = useState({ A: CHESS_PRESETS[1].baseSec * 1000, B: CHESS_PRESETS[1].baseSec * 1000 });
  const [active, setActive] = useState<"A" | "B" | null>(null);
  const [moves, setMoves] = useState({ A: 0, B: 0 });
  const [flagged, setFlagged] = useState<"A" | "B" | null>(null);
  const lastTick = useRef(0);
  const now = useTicker(active != null && !flagged, 50);

  useEffect(() => {
    if (!active || flagged) return;
    const delta = now - lastTick.current;
    lastTick.current = now;
    if (delta <= 0 || delta > 2000) return;
    setTimes((t) => {
      const next = Math.max(0, t[active] - delta);
      if (next <= 0) {
        setFlagged(active);
        if (sound) buzzer();
        if (haptics) vibrate([180, 90, 300]);
        onFlagFall?.(active);
      }
      return { ...t, [active]: next };
    });
  }, [now, active, flagged, sound, haptics, onFlagFall]);

  const applyPreset = (p: ChessPreset) => {
    setPreset(p);
    setTimes({ A: p.baseSec * 1000, B: p.baseSec * 1000 });
    setActive(null); setMoves({ A: 0, B: 0 }); setFlagged(null);
  };

  const press = (player: "A" | "B") => {
    if (flagged) return;
    if (active === null) {
      // First press on your pad starts the opponent's clock (White moves first).
      lastTick.current = Date.now();
      setActive(player === "A" ? "B" : "A");
      if (sound) beep(740, 90);
      return;
    }
    if (active !== player) return; // only the player to move can press
    setTimes((t) => ({ ...t, [player]: t[player] + preset.incSec * 1000 }));
    setMoves((m) => ({ ...m, [player]: m[player] + 1 }));
    lastTick.current = Date.now();
    setActive(player === "A" ? "B" : "A");
    if (sound) beep(880, 80);
    if (haptics) vibrate(35);
  };

  const pause = () => setActive(null);

  const pad = (player: "A" | "B", name: string) => {
    const ms = times[player];
    const isActive = active === player && !flagged;
    const low = ms < 20000;
    return (
      <button type="button" className="sg-btn"
        aria-label={`${name} clock, ${fmtClock(ms)} remaining, ${moves[player]} moves. Tap after your move.`}
        aria-pressed={isActive}
        onClick={() => press(player)}
        style={{
          flex: "1 1 0", minWidth: 140, border: 0, cursor: "pointer", borderRadius: 20, padding: "18px 10px",
          background: flagged === player ? "#7f1d1d" : isActive ? "#facc15" : "rgba(255,255,255,.1)",
          color: isActive ? "#111827" : "#fff",
          transform: isActive ? "scale(1.03)" : "scale(1)",
          transition: "all .2s ease", textAlign: "center",
          boxShadow: isActive ? "0 14px 30px rgba(250,204,21,.35)" : "none",
        }}>
        <div style={{ fontWeight: 900, fontSize: 15, overflowWrap: "anywhere" }}>{name}</div>
        <div style={{ ...bigTime, fontSize: 48, color: low && !isActive ? "#fca5a5" : undefined }}>
          {ms < 20000 && ms > 0 ? fmtTenths(ms) : fmtClock(ms)}
        </div>
        <div style={{ fontSize: 13, fontWeight: 750, opacity: 0.9 }}>
          {flagged === player ? "🚩 Flag fall! · நேரம் முடிந்தது" : `${moves[player]} moves · நகர்வுகள்`}
          {isActive ? " · thinking… 🤔" : ""}
        </div>
      </button>
    );
  };

  return (
    <section className="sg-card" aria-label="Chess clock" style={cardStyle}>
      <h3 style={titleStyle}>♟ CHESS CLOCK <span style={{ color: "#facc15" }}>· சதுரங்க கடிகாரம்</span></h3>
      <p style={subStyle}>Tap your pad after your move · நகர்வுக்குப் பின் உங்கள் பக்கம் தட்டவும்</p>

      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 14 }} role="group" aria-label="Time control presets">
        {CHESS_PRESETS.map((p) => (
          <button key={p.label} type="button" className="sg-btn"
            style={preset.label === p.label ? btn : btnGhost}
            aria-pressed={preset.label === p.label}
            aria-label={`Preset ${p.label}`}
            onClick={() => applyPreset(p)}>
            {p.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {pad("A", playerAName)}
        {pad("B", playerBName)}
      </div>

      <div aria-live="assertive" style={{ minHeight: 26, marginTop: 12, fontWeight: 850 }}>
        {flagged
          ? `🚩 ${flagged === "A" ? playerAName : playerBName} flagged — ${flagged === "A" ? playerBName : playerAName} wins on time!`
          : active
            ? `${active === "A" ? playerAName : playerBName} to move · நகர வேண்டியவர்`
            : "Press a pad to start · தொடங்க தட்டவும்"}
      </div>

      <div style={btnRow}>
        <button type="button" className="sg-btn" style={btnGhost} aria-label="Pause chess clock" onClick={pause}>⏸ Pause</button>
        <button type="button" className="sg-btn" style={btnGhost} aria-label="Reset chess clock" onClick={() => applyPreset(preset)}>↺ Reset · மீட்டமை</button>
      </div>
      <p style={{ fontSize: 12.5, opacity: 0.8, margin: "10px 0 0" }}>
        Increment +{preset.incSec}s per move · ஒவ்வொரு நகர்வுக்கும் +{preset.incSec} வினாடி
      </p>
    </section>
  );
}

/* ---------------- Cricket chase clock ---------------- */

export interface CricketChaseClockProps extends ClockCommonProps {
  target: number;
  score: number;
  wickets: number;
  ballsBowled: number;
  totalBalls: number;
  battingTeam?: string;
  /** Only shown when provided — never invented by this component. */
  winChance?: number;
}

export function CricketChaseClock({
  target, score, wickets, ballsBowled, totalBalls, battingTeam = "Batting team",
  winChance, sound = false, haptics = true,
}: CricketChaseClockProps): React.JSX.Element {
  const drs = useCountdown(15000, () => {
    if (sound) buzzer();
    if (haptics) vibrate([140, 70, 240]);
  });
  useLastSecondsCues(drs.remaining, drs.running, sound, haptics, 5);

  const stats = useMemo(() => {
    const ballsLeft = Math.max(0, totalBalls - ballsBowled);
    const runsNeeded = Math.max(0, target - score);
    const oversBowled = ballsBowled / 6;
    const crr = oversBowled > 0 ? score / oversBowled : 0;
    const rrr = ballsLeft > 0 ? runsNeeded / (ballsLeft / 6) : 0;
    const projected = Math.round(score + crr * (ballsLeft / 6));
    const oversText = `${Math.floor(ballsBowled / 6)}.${ballsBowled % 6}`;
    const won = runsNeeded <= 0;
    const lost = !won && (ballsLeft <= 0 || wickets >= 10);
    return { ballsLeft, runsNeeded, crr, rrr, projected, oversText, won, lost };
  }, [target, score, wickets, ballsBowled, totalBalls]);

  const line = (en: string, ta: string) => (
    <div style={{ background: "rgba(255,255,255,.09)", borderRadius: 14, padding: "11px 14px", textAlign: "left" }}>
      <div style={{ fontWeight: 800, fontSize: 15.5 }}>{en}</div>
      <div style={{ fontSize: 13.5, opacity: 0.88, marginTop: 2 }}>{ta}</div>
    </div>
  );

  return (
    <section className="sg-card" aria-label="Cricket chase calculator" style={cardStyle}>
      <h3 style={titleStyle}>🏏 CHASE CLOCK <span style={{ color: "#facc15" }}>· இலக்கு கடிகாரம்</span></h3>
      <p style={subStyle}>{battingTeam} chasing {target} · இலக்கு {target}</p>

      <div style={{ ...bigTime, fontSize: 54 }}>
        {score}<span style={{ color: "#facc15" }}>/{wickets}</span>
        <span style={{ fontSize: 24, opacity: 0.85 }}> ({stats.oversText} ov)</span>
      </div>

      <div aria-live="polite" style={{ display: "grid", gap: 9, marginTop: 14 }}>
        {stats.won && line(`🎉 ${battingTeam} won the chase!`, "🎉 இலக்கை எட்டி வெற்றி!")}
        {stats.lost && line(`💔 Chase over — fell short by ${stats.runsNeeded} runs.`, `💔 ${stats.runsNeeded} ரன்கள் குறைவாக தோல்வி.`)}
        {!stats.won && !stats.lost && (
          <>
            {line(
              `Need ${stats.runsNeeded} runs from ${stats.ballsLeft} balls (${10 - wickets} wickets in hand).`,
              `${stats.ballsLeft} பந்துகளில் ${stats.runsNeeded} ரன்கள் வேண்டும் (${10 - wickets} விக்கெட்டுகள் மீதம்).`,
            )}
            {line(
              `Scoring at ${stats.crr.toFixed(2)} runs per over; need ${stats.rrr.toFixed(2)} per over from here.`,
              `இப்போது ஓவருக்கு ${stats.crr.toFixed(2)} ரன்கள்; இனி ஓவருக்கு ${stats.rrr.toFixed(2)} வேண்டும்.`,
            )}
            {line(
              `At this rate they finish near ${stats.projected} (target ${target}).`,
              `இதே வேகத்தில் சுமார் ${stats.projected} ரன்கள் வரும் (இலக்கு ${target}).`,
            )}
            {stats.rrr > 12 && line("⚡ Very tough now — boundaries needed every over!", "⚡ இப்போது மிகக் கடினம் — ஒவ்வொரு ஓவரிலும் பவுண்டரி வேண்டும்!")}
            {stats.rrr > 0 && stats.rrr <= 6 && line("😌 Comfortable — singles and twos will do it.", "😌 எளிது — ஒற்றை, இரட்டை ரன்களே போதும்.")}
          </>
        )}
      </div>

      {winChance != null && (
        <div style={{ marginTop: 14 }} aria-label={`Win chance ${Math.round(winChance)} percent`}>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 850, fontSize: 14 }}>
            <span>Win chance · வெற்றி வாய்ப்பு</span>
            <span style={{ color: "#facc15" }}>{Math.round(Math.min(100, Math.max(0, winChance)))}%</span>
          </div>
          <div style={{ height: 14, borderRadius: 999, background: "rgba(255,255,255,.16)", overflow: "hidden", marginTop: 6 }}>
            <div style={{
              height: "100%", borderRadius: 999,
              width: `${Math.min(100, Math.max(0, winChance))}%`,
              background: "linear-gradient(90deg,#22c55e,#facc15)", transition: "width .6s ease",
            }} />
          </div>
        </div>
      )}

      <div style={{ marginTop: 18, background: "rgba(255,255,255,.07)", borderRadius: 16, padding: 14 }}>
        <div style={{ fontWeight: 900 }}>📺 DRS timer · DRS நேரம் (15s)</div>
        <div role="timer" aria-label={`DRS ${Math.ceil(drs.remaining / 1000)} seconds left`}
          style={{ ...bigTime, fontSize: 46, color: drs.remaining <= 5000 && drs.remaining > 0 ? "#fca5a5" : "#fff", margin: "4px 0" }}>
          {fmtTenths(drs.remaining)}
        </div>
        <div aria-live="assertive" style={{ minHeight: 22, fontWeight: 800 }}>
          {drs.remaining <= 0 ? "⏰ Review window closed! · நேரம் முடிந்தது!" : drs.running ? "Decide now! · இப்போதே முடிவு செய்!" : "15 seconds to ask for a review."}
        </div>
        <Controls running={drs.running} onStart={drs.start} onPause={drs.pause} onReset={() => drs.reset(15000)}
          startLabel="📺 Start DRS · DRS தொடங்கு" />
      </div>
    </section>
  );
}

/* ---------------- Serve / interval clock ---------------- */

export type ServeClockVariant = "serve" | "badminton-interval" | "hockey-quarter" | "tabata";

export interface ServeClockProps extends ClockCommonProps {
  variant?: ServeClockVariant;
  /** Overrides the variant's default duration (seconds). For tabata: work seconds. */
  durationSec?: number;
  onComplete?: () => void;
}

const SERVE_VARIANTS: Record<ServeClockVariant, { title: string; ta: string; sec: number; hint: string }> = {
  serve: { title: "🎾 SERVE CLOCK", ta: "சர்வ் கடிகாரம்", sec: 25, hint: "Serve within 25 seconds · 25 வினாடிகளில் சர்வ் செய்" },
  "badminton-interval": { title: "🏸 INTERVAL", ta: "இடைவேளை", sec: 60, hint: "60-second interval · 60 வினாடி இடைவேளை" },
  "hockey-quarter": { title: "🏑 HOCKEY QUARTER", ta: "ஹாக்கி கால்", sec: 900, hint: "15-minute quarter · 15 நிமிட கால்" },
  tabata: { title: "💪 TABATA", ta: "டபாட்டா", sec: 20, hint: "20s work / 10s rest × 8 · 20 வேலை / 10 ஓய்வு × 8" },
};

export function ServeClock({
  variant = "serve", durationSec, onComplete, sound = false, haptics = true,
}: ServeClockProps): React.JSX.Element {
  const cfg = SERVE_VARIANTS[variant];
  const workSec = durationSec ?? cfg.sec;
  const isTabata = variant === "tabata";
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<"work" | "rest">("work");
  const [done, setDone] = useState(false);

  const clock = useCountdown(workSec * 1000, () => {
    if (sound) buzzer();
    if (haptics) vibrate([140, 70, 240]);
    if (!isTabata) {
      setDone(true);
      onComplete?.();
      return;
    }
    if (phase === "work") {
      setPhase("rest");
      clock.reset(10000);
      window.setTimeout(() => clock.start(), 40);
    } else if (round >= 8) {
      setDone(true);
      onComplete?.();
    } else {
      setRound((r) => r + 1);
      setPhase("work");
      clock.reset(workSec * 1000);
      window.setTimeout(() => clock.start(), 40);
    }
  });
  useLastSecondsCues(clock.remaining, clock.running, sound, haptics, 3);

  const totalMs = (isTabata && phase === "rest" ? 10 : workSec) * 1000;
  const danger = clock.remaining <= 5000 && clock.remaining > 0;
  const longClock = workSec >= 120;

  const resetAll = () => {
    clock.reset(workSec * 1000);
    setRound(1); setPhase("work"); setDone(false);
  };

  return (
    <section className="sg-card" aria-label={cfg.title} style={{
      ...cardStyle,
      background: isTabata && phase === "rest" && clock.running
        ? "radial-gradient(120% 90% at 50% 0%, #14532d 0%, #052e12 68%)"
        : danger && clock.running
          ? "radial-gradient(120% 90% at 50% 0%, #7f1d1d 0%, #1a0505 68%)"
          : cardStyle.background,
      transition: "background .4s ease",
    }}>
      <h3 style={titleStyle}>{cfg.title} <span style={{ color: "#facc15" }}>· {cfg.ta}</span></h3>
      <p style={subStyle}>{cfg.hint}</p>

      {isTabata && (
        <div aria-live="polite" style={{ fontWeight: 950, fontSize: 19, marginBottom: 4 }}>
          Round {round}/8 · சுற்று {round}/8 — {phase === "work" ? "🔥 WORK! · வேலை!" : "😮‍💨 REST · ஓய்வு"}
        </div>
      )}

      <Ring fraction={totalMs > 0 ? clock.remaining / totalMs : 0}
        colour={danger ? "#ef4444" : isTabata && phase === "rest" ? "#4ade80" : "#22d3ee"}>
        <div role="timer" aria-label={`${Math.ceil(clock.remaining / 1000)} seconds left`}
          style={{ ...bigTime, fontSize: longClock ? 52 : 66, color: danger ? "#fca5a5" : "#fff" }}>
          {longClock ? fmtClock(clock.remaining) : fmtTenths(clock.remaining)}
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 800, letterSpacing: 2, opacity: 0.9 }}>
          {variant === "serve" ? "SERVE · சர்வ்" : isTabata ? (phase === "work" ? "WORK" : "REST") : "TIME · நேரம்"}
        </div>
      </Ring>

      <div aria-live="assertive" style={{ minHeight: 26, fontWeight: 850 }}>
        {done && (isTabata ? "🎉 Tabata complete — 8 rounds done! · முடிந்தது!" : "⏰ Time up! · நேரம் முடிந்தது!")}
        {!done && danger && clock.running && "⚡ Hurry! · சீக்கிரம்!"}
      </div>

      <Controls running={clock.running}
        onStart={() => { setDone(false); clock.start(); }}
        onPause={clock.pause}
        onReset={resetAll}
        startLabel={variant === "serve" ? "🎾 Start serve clock" : "▶ Start · தொடங்கு"} />
    </section>
  );
}
