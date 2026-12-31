import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/* Sports Ghuru — Official Coin Toss Ceremony
   Faithful to the Sports Ghuru Celebration Prototype (3) choreography:
   floodlights → VS captain cards → 3D metallic coin (HEADS crown / TAILS ball)
   → call banner slam → anticipation crouch → 8-turn rotateX flip → landing bounce,
   double ripple rings, sunburst rays & confetti → bat/bowl choice → Official Toss
   Result card with working WhatsApp, Share & 1080×1350 PNG poster download.

   Design fixes over prototype screenshots:
   1. Call prompt never overlaps the coin's bottom rim (pure vertical flex flow).
   2. Removed the vertical brown pitch strip artifact under the flipping coin;
      replaced with a clean soft elliptical ground glow + dynamic drop shadow.
   3. HEADS!/TAILS! slam sits cleanly above the coin; winner/proof sits cleanly
      below the coin; BAT FIRST & BOWL FIRST stay balanced single-line buttons.
   4. Confirmed Official Toss Result cleanly collapses the large coin stage into
      a compact result coin header above the card — zero collision/peeking behind. */

export interface TossTeam {
  name: string;
  short?: string;
  colour: string;
  captain?: string;
  crestUrl?: string;
}

export interface TossResult {
  call: 'heads' | 'tails';
  result: 'heads' | 'tails';
  winner: 'A' | 'B';
  choice: 'bat' | 'bowl';
  proofCode: string;
}

export interface CoinTossProps {
  teamA: TossTeam;
  teamB: TossTeam;
  callingTeam?: 'A' | 'B';
  isSample?: boolean;
  onComplete: (r: TossResult) => void;
  onSharePoster?: (r: TossResult) => void;
  onDone?: () => void;
}

type CoinPhase = 'call' | 'called' | 'spinning' | 'choice' | 'confirmed';
type CoinFace = 'heads' | 'tails';

function cryptoRandomBit(): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % 2;
  }
  return Math.random() < 0.5 ? 0 : 1;
}

function makeProofCode(): string {
  const bytes = new Uint8Array(2);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 256);
    bytes[1] = Math.floor(Math.random() * 256);
  }
  const num = (((bytes[0] << 8) | bytes[1]) % 9000) + 1000;
  return `SG-${num}`;
}

function getTeamCode(team: TossTeam): string {
  if (team.short && team.short.trim()) return team.short.trim().slice(0, 4).toUpperCase();
  const clean = team.name.replace(/\(sample\)/gi, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 3);
  }
  return clean.slice(0, 3).toUpperCase() || 'SG';
}

function getDisplayName(team: TossTeam): string {
  return team.name.replace(/\s*\(sample\)\s*/gi, '').trim() || team.name;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function vibrate(pattern: number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore unsupported vibration API
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function buildTossPosterBlob(params: {
  teamA: TossTeam;
  teamB: TossTeam;
  result: TossResult;
  isSample: boolean;
}): Promise<Blob | null> {
  const { teamA, teamB, result, isSample } = params;
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const winnerTeam = result.winner === 'A' ? teamA : teamB;
  const winnerName = getDisplayName(winnerTeam);
  const nameA = getDisplayName(teamA);
  const nameB = getDisplayName(teamB);
  const isHeads = result.result === 'heads';

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0c2150');
  bg.addColorStop(0.5, '#07122b');
  bg.addColorStop(1, '#040a18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle floodlight beams
  const beamL = ctx.createLinearGradient(80, 0, 460, 680);
  beamL.addColorStop(0, 'rgba(186,230,253,0.16)');
  beamL.addColorStop(1, 'rgba(186,230,253,0)');
  ctx.fillStyle = beamL;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(280, 0);
  ctx.lineTo(540, 680);
  ctx.lineTo(-40, 680);
  ctx.closePath();
  ctx.fill();

  const beamR = ctx.createLinearGradient(W - 80, 0, W - 460, 680);
  beamR.addColorStop(0, 'rgba(186,230,253,0.16)');
  beamR.addColorStop(1, 'rgba(186,230,253,0)');
  ctx.fillStyle = beamR;
  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(W - 280, 0);
  ctx.lineTo(W - 540, 680);
  ctx.lineTo(W + 40, 680);
  ctx.closePath();
  ctx.fill();

  // Radial glow behind coin
  const glow = ctx.createRadialGradient(W / 2, 470, 40, W / 2, 470, 340);
  glow.addColorStop(0, isHeads ? 'rgba(255,214,10,0.28)' : 'rgba(56,189,248,0.28)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 120, W, 720);

  // Outer card frame
  ctx.strokeStyle = 'rgba(245,197,66,0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(48, 48, W - 96, H - 96, 40);
  ctx.stroke();

  // Header brand logo (real Sports Ghuru PNG mark)
  const logo = await loadImage('/brand/sports-ghuru-mark.png');
  if (logo) {
    ctx.drawImage(logo, W / 2 - 220, 98, 72, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px Oswald, Impact, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPORTS GHURU', W / 2 - 130, 134);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 46px Oswald, Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPORTS GHURU', W / 2, 134);
  }

  // Kicker pill
  ctx.textAlign = 'center';
  const kickerText = isSample ? 'SAMPLE · OFFICIAL TOSS RESULT' : 'OFFICIAL TOSS RESULT';
  ctx.fillStyle = 'rgba(245,197,66,0.16)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 240, 204, 480, 52, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245,197,66,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f5c542';
  ctx.font = '800 22px Manrope, system-ui, sans-serif';
  ctx.fillText(kickerText, W / 2, 230);

  // Drawn coin medallion
  const cx = W / 2;
  const cy = 468;
  const r = 160;
  const cg = ctx.createRadialGradient(cx - 50, cy - 60, 20, cx, cy, r);
  if (isHeads) {
    cg.addColorStop(0, '#fff8c9');
    cg.addColorStop(0.38, '#ffe45c');
    cg.addColorStop(0.72, '#ffc21c');
    cg.addColorStop(1, '#9c6a00');
  } else {
    cg.addColorStop(0, '#3b5eb5');
    cg.addColorStop(0.5, '#16265c');
    cg.addColorStop(1, '#070f26');
  }
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isHeads ? '#ffec9e' : '#c9d8f5';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Inner dashed ring
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = isHeads ? 'rgba(90,61,0,0.45)' : 'rgba(219,232,255,0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Coin face text & emblem
  ctx.fillStyle = isHeads ? '#5a3d00' : '#dbe8ff';
  ctx.font = '800 19px Manrope, system-ui, sans-serif';
  ctx.fillText('S P O R T S  G H U R U', cx, cy - 82);

  if (isHeads) {
    ctx.fillStyle = '#7a5200';
    ctx.beginPath();
    ctx.moveTo(cx - 58, cy + 8);
    ctx.lineTo(cx - 48, cy - 38);
    ctx.lineTo(cx - 18, cy - 12);
    ctx.lineTo(cx, cy - 50);
    ctx.lineTo(cx + 18, cy - 12);
    ctx.lineTo(cx + 48, cy - 38);
    ctx.lineTo(cx + 58, cy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 58, cy + 12, 116, 12);
  } else {
    ctx.strokeStyle = '#dbe8ff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy - 18, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 52);
    ctx.quadraticCurveTo(cx + 2, cy - 18, cx - 20, cy + 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 52);
    ctx.quadraticCurveTo(cx - 2, cy - 18, cx + 20, cy + 16);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = isHeads ? '#4a2f00' : '#ffffff';
  ctx.font = '700 54px Oswald, Impact, sans-serif';
  ctx.fillText(isHeads ? 'HEADS' : 'TAILS', cx, cy + 72);

  // Winner headline
  ctx.fillStyle = '#f5c542';
  ctx.font = '700 72px Oswald, Impact, sans-serif';
  ctx.fillText(`${winnerName.toUpperCase()} WON`, W / 2, 742);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 54px Oswald, Impact, sans-serif';
  ctx.fillText(`THE TOSS & ELECTED TO ${result.choice.toUpperCase()} FIRST`, W / 2, 816);

  // Match VS pill
  ctx.fillStyle = 'rgba(15,23,42,0.92)';
  ctx.beginPath();
  ctx.roundRect(120, 888, W - 240, 124, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 40px Oswald, Impact, sans-serif';
  ctx.fillText(`${nameA}   VS   ${nameB}`, W / 2, 950);

  // Proof meta strip
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 28px Manrope, system-ui, sans-serif';
  ctx.fillText(
    `Called ${result.call.toUpperCase()}  •  Landed ${result.result.toUpperCase()}  •  Proof ${result.proofCode}`,
    W / 2,
    1080,
  );

  // Bottom bar
  ctx.fillStyle = '#10b981';
  ctx.font = '800 26px Manrope, system-ui, sans-serif';
  ctx.fillText('CHENNAI-FIRST MULTI-SPORT SCORING', W / 2, 1184);
  ctx.fillStyle = '#64748b';
  ctx.font = '600 24px Manrope, system-ui, sans-serif';
  ctx.fillText('sports-ghuru-website.vercel.app/app', W / 2, 1230);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}

function CrownEmblem(): React.JSX.Element {
  return (
    <svg className="sgc-emblem" viewBox="0 0 100 64" aria-hidden="true" focusable="false">
      <path d="M6 52 L14 16 L36 36 L50 8 L64 36 L86 16 L94 52 Z" fill="#6b4500" />
      <rect x="6" y="52" width="88" height="8" rx="4" fill="#6b4500" />
      <circle cx="14" cy="12" r="5.5" fill="#7a5200" />
      <circle cx="50" cy="6" r="5.5" fill="#7a5200" />
      <circle cx="86" cy="12" r="5.5" fill="#7a5200" />
    </svg>
  );
}

function BallEmblem(): React.JSX.Element {
  return (
    <svg className="sgc-emblem-ball" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="41" fill="none" stroke="#dbe8ff" strokeWidth="7" />
      <path d="M29 16 Q52 50 29 84" fill="none" stroke="#dbe8ff" strokeWidth="6" strokeDasharray="7 6" />
      <path d="M71 16 Q48 50 71 84" fill="none" stroke="#dbe8ff" strokeWidth="6" strokeDasharray="7 6" />
    </svg>
  );
}

function BatIcon(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.5 3.5l6 6-9.2 9.2a2 2 0 0 1-2.8 0l-3.2-3.2a2 2 0 0 1 0-2.8l9.2-9.2z" fill="currentColor" fillOpacity="0.18" />
      <path d="M6.5 17.5L3 21" />
    </svg>
  );
}

function CricketBallIcon(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M7.5 5.5Q12 12 7.5 18.5" strokeDasharray="2.5 2" />
      <path d="M16.5 5.5Q12 12 16.5 18.5" strokeDasharray="2.5 2" />
    </svg>
  );
}

function WaIcon(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M17.5 14.4c-.3-.1-1.8-.9-2.1-1-.3-.1-.5-.1-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.5-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.7-1-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" />
    </svg>
  );
}

function IgIcon(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function DlIcon(): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11" />
      <path d="M7.5 10.5L12 15l4.5-4.5" />
      <path d="M5 19h14" />
    </svg>
  );
}

export function CoinToss({
  teamA,
  teamB,
  callingTeam = 'A',
  isSample = false,
  onComplete,
  onSharePoster,
  onDone,
}: CoinTossProps): React.JSX.Element {
  const [phase, setPhase] = useState<CoinPhase>('call');
  const [call, setCall] = useState<CoinFace | null>(null);
  const [result, setResult] = useState<CoinFace | null>(null);
  const [winner, setWinner] = useState<'A' | 'B' | null>(null);
  const [choice, setChoice] = useState<'bat' | 'bowl' | null>(null);
  const [proofCode, setProofCode] = useState<string>('');
  const [shareNote, setShareNote] = useState<string>('');
  const [downloading, setDownloading] = useState(false);

  const coinRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const ring1Ref = useRef<HTMLDivElement | null>(null);
  const ring2Ref = useRef<HTMLDivElement | null>(null);
  const streaksRef = useRef<HTMLDivElement | null>(null);
  const shineFrontRef = useRef<HTMLSpanElement | null>(null);
  const shineBackRef = useRef<HTMLSpanElement | null>(null);
  const raysRef = useRef<HTMLDivElement | null>(null);
  const flashRef = useRef<HTMLDivElement | null>(null);
  const confettiRef = useRef<HTMLDivElement | null>(null);
  const landedWordRef = useRef<HTMLDivElement | null>(null);
  const posterCardRef = useRef<HTMLDivElement | null>(null);

  const timersRef = useRef<number[]>([]);
  const animsRef = useRef<Animation[]>([]);
  const phaseRef = useRef<CoinPhase>('call');
  const resultRef = useRef<CoinFace>('heads');
  const landedRef = useRef(false);

  const callerTeam = callingTeam === 'A' ? teamA : teamB;
  const codeA = getTeamCode(teamA);
  const codeB = getTeamCode(teamB);
  const nameA = getDisplayName(teamA);
  const nameB = getDisplayName(teamB);
  const callerCode = callingTeam === 'A' ? codeA : codeB;
  const winnerTeam = winner === 'A' ? teamA : winner === 'B' ? teamB : null;
  const winnerCode = winner === 'A' ? codeA : winner === 'B' ? codeB : '';
  const winnerName = winnerTeam ? getDisplayName(winnerTeam) : '';

  const clearAll = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    animsRef.current.forEach((a) => {
      try { a.cancel(); } catch { /* noop */ }
    });
    animsRef.current = [];
    if (confettiRef.current) confettiRef.current.innerHTML = '';
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms));
  }, []);

  const startIdle = useCallback(() => {
    animsRef.current.forEach((a) => {
      try { a.cancel(); } catch { /* noop */ }
    });
    animsRef.current = [];
    if (!coinRef.current || !shadowRef.current) return;
    if (prefersReducedMotion()) {
      animsRef.current.push(
        coinRef.current.animate([{ transform: 'translateY(0px) rotateX(0deg)' }], { duration: 1, fill: 'both' }),
      );
      return;
    }
    animsRef.current.push(
      coinRef.current.animate(
        [
          { transform: 'translateY(4px) rotateX(-7deg) rotateY(-6deg)' },
          { transform: 'translateY(-10px) rotateX(7deg) rotateY(6deg)' },
        ],
        { duration: 1900, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' },
      ),
    );
    animsRef.current.push(
      shadowRef.current.animate(
        [
          { transform: 'scale(1)', opacity: 0.72 },
          { transform: 'scale(0.8)', opacity: 0.45 },
        ],
        { duration: 1900, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' },
      ),
    );
    [shineFrontRef.current, shineBackRef.current].forEach((el, idx) => {
      if (!el) return;
      animsRef.current.push(
        el.animate(
          [
            { transform: 'translateX(-180%) skewX(-18deg)' },
            { transform: 'translateX(320%) skewX(-18deg)' },
          ],
          { duration: 1150, delay: 450 + idx * 2400, iterations: Infinity, easing: 'ease-in-out' },
        ),
      );
    });
  }, []);

  useEffect(() => {
    startIdle();
    return clearAll;
  }, [startIdle, clearAll]);

  const spawnConfetti = useCallback((count: number) => {
    const layer = confettiRef.current;
    if (!layer || prefersReducedMotion()) return;
    layer.innerHTML = '';
    const palette = ['#f5c542', '#ffd60a', '#ffffff', '#22d3ee', '#10b981'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'sgc-confetti';
      const left = Math.random() * 100;
      const w = 6 + Math.random() * 7;
      const h = 8 + Math.random() * 9;
      piece.style.left = `${left}%`;
      piece.style.width = `${w}px`;
      piece.style.height = `${h}px`;
      piece.style.background = palette[i % palette.length];
      layer.appendChild(piece);
      const drift = (Math.random() - 0.5) * 180;
      const fall = 260 + Math.random() * 260;
      const rot = (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 480);
      const dur = 1200 + Math.random() * 900;
      const delay = Math.random() * 260;
      piece.animate(
        [
          { transform: 'translate(0, -10px) rotate(0deg)', opacity: 1 },
          { transform: `translate(${drift}px, ${fall}px) rotate(${rot}deg)`, opacity: 0 },
        ],
        { duration: dur, delay, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'forwards' },
      );
    }
  }, []);

  const triggerLandingImpact = useCallback(() => {
    if (landedRef.current) return;
    landedRef.current = true;
    vibrate([60, 30, 40]);
    if (prefersReducedMotion()) return;
    [ring1Ref.current, ring2Ref.current].forEach((el, i) => {
      if (!el) return;
      el.animate(
        [
          { transform: 'scale(0.35)', opacity: 0.9 },
          { transform: 'scale(1.55)', opacity: 0 },
        ],
        { duration: 760, delay: i * 180, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'forwards' },
      );
    });
    if (flashRef.current) {
      flashRef.current.animate(
        [{ opacity: 0 }, { opacity: 0.16, offset: 0.3 }, { opacity: 0 }],
        { duration: 280, easing: 'ease-out', fill: 'forwards' },
      );
    }
  }, []);

  const revealChoice = useCallback(() => {
    if (phaseRef.current !== 'spinning') return;
    phaseRef.current = 'choice';
    setPhase('choice');
    triggerLandingImpact();
    const isRM = prefersReducedMotion();
    later(() => {
      if (landedWordRef.current) {
        landedWordRef.current.animate(
          isRM
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { transform: 'scale(1.85) translateY(-10px)', opacity: 0 },
                { transform: 'scale(0.95) translateY(0)', opacity: 1, offset: 0.58 },
                { transform: 'scale(1) translateY(0)', opacity: 1 },
              ],
          { duration: isRM ? 240 : 480, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'both' },
        );
      }
      if (raysRef.current) {
        raysRef.current.animate(
          [
            { transform: 'scale(0.65) rotate(0deg)', opacity: 0 },
            { transform: 'scale(1.02) rotate(12deg)', opacity: 0.9, offset: 0.5 },
            { transform: 'scale(1.08) rotate(24deg)', opacity: 0.65 },
          ],
          { duration: 2400, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'both' },
        );
      }
      spawnConfetti(38);
    }, 20);
  }, [later, spawnConfetti, triggerLandingImpact]);

  const makeCall = useCallback(
    (picked: CoinFace) => {
      if (phaseRef.current !== 'call') return;
      const isRM = prefersReducedMotion();
      phaseRef.current = 'called';
      landedRef.current = false;
      setShareNote('');
      setCall(picked);
      setPhase('called');
      vibrate([25]);

      // Anticipation crouch
      animsRef.current.forEach((a) => {
        try { a.cancel(); } catch { /* noop */ }
      });
      animsRef.current = [];
      if (coinRef.current) {
        animsRef.current.push(
          coinRef.current.animate(
            [
              { transform: 'translateY(0px) scale(1) rotateX(0deg)' },
              { transform: 'translateY(14px) scale(1.05, 0.88) rotateX(0deg)', offset: 0.72 },
              { transform: 'translateY(16px) scale(1.06, 0.86) rotateX(0deg)' },
            ],
            { duration: isRM ? 240 : 520, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both' },
          ),
        );
      }

      later(() => {
        const outcome: CoinFace = cryptoRandomBit() === 0 ? 'heads' : 'tails';
        const winSide: 'A' | 'B' =
          outcome === picked ? callingTeam : callingTeam === 'A' ? 'B' : 'A';
        resultRef.current = outcome;
        setResult(outcome);
        setWinner(winSide);
        setProofCode(makeProofCode());
        phaseRef.current = 'spinning';
        setPhase('spinning');
        vibrate([35]);

        const duration = isRM ? 900 : 2700;
        const total = (isRM ? 360 : 360 * 8) + (outcome === 'tails' ? 180 : 0);
        const stops: [number, number, number, number][] = isRM
          ? [
              [0, 14, 0, 0.96],
              [0.5, -36, 0.55, 1.03],
              [0.88, 4, 1, 1],
              [1, 0, 1, 1],
            ]
          : [
              [0, 16, 0, 0.94],
              [0.12, -46, 0.16, 1.02],
              [0.28, -96, 0.38, 1.07],
              [0.45, -118, 0.56, 1.09],
              [0.64, -84, 0.76, 1.05],
              [0.78, -28, 0.9, 1.02],
              [0.88, 8, 1, 1.0],
              [0.94, -5, 1, 1.01],
              [1, 0, 1, 1.0],
            ];

        const frames: Keyframe[] = stops.map(([offset, y, prog, scale], i) => {
          const wobble = !isRM && i === stops.length - 3 ? 14 : !isRM && i === stops.length - 2 ? -6 : 0;
          const sq = !isRM && i === stops.length - 3 ? ' scale(1.06, 0.91)' : ` scale(${scale})`;
          return {
            transform: `translateY(${y}px)${sq} rotateX(${total * prog + wobble}deg)`,
            offset,
          };
        });

        animsRef.current.forEach((a) => {
          try { a.cancel(); } catch { /* noop */ }
        });
        animsRef.current = [];
        if (coinRef.current) {
          animsRef.current.push(
            coinRef.current.animate(frames, { duration, easing: 'linear', fill: 'both' }),
          );
        }
        if (shadowRef.current) {
          animsRef.current.push(
            shadowRef.current.animate(
              [
                { transform: 'scale(0.96)', opacity: 0.78, offset: 0 },
                { transform: 'scale(0.45)', opacity: 0.22, offset: 0.45 },
                { transform: 'scale(0.75)', opacity: 0.52, offset: 0.78 },
                { transform: 'scale(1.08)', opacity: 0.88, offset: 0.88 },
                { transform: 'scale(1)', opacity: 0.72, offset: 1 },
              ],
              { duration, easing: 'linear', fill: 'both' },
            ),
          );
        }
        if (!isRM && streaksRef.current) {
          streaksRef.current.animate(
            [
              { transform: 'translateY(10px) rotate(0deg)', opacity: 0 },
              { transform: 'translateY(-40px) rotate(140deg)', opacity: 0.82, offset: 0.35 },
              { transform: 'translateY(-64px) rotate(260deg)', opacity: 0.65, offset: 0.6 },
              { transform: 'translateY(0px) rotate(360deg)', opacity: 0 },
            ],
            { duration: duration * 0.82, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'both' },
          );
        }
        if (!isRM) {
          [shineFrontRef.current, shineBackRef.current].forEach((el) => {
            if (!el) return;
            animsRef.current.push(
              el.animate(
                [
                  { transform: 'translateX(-180%) skewX(-18deg)' },
                  { transform: 'translateX(320%) skewX(-18deg)' },
                ],
                { duration: 560, delay: 140, iterations: 4, easing: 'ease-in-out' },
              ),
            );
          });
        }
        later(triggerLandingImpact, Math.floor(duration * 0.88));
        later(revealChoice, duration + 140);
      }, isRM ? 260 : 540);
    },
    [callingTeam, later, revealChoice, triggerLandingImpact],
  );

  const skipSpin = useCallback(() => {
    if (phaseRef.current !== 'spinning') return;
    clearAll();
    const rot = resultRef.current === 'tails' ? 180 : 0;
    if (coinRef.current) {
      coinRef.current.animate([{ transform: `translateY(0px) scale(1) rotateX(${rot}deg)` }], {
        duration: 1,
        fill: 'both',
      });
    }
    if (shadowRef.current) {
      shadowRef.current.animate([{ transform: 'scale(1)', opacity: 0.72 }], {
        duration: 1,
        fill: 'both',
      });
    }
    revealChoice();
  }, [clearAll, revealChoice]);

  const choose = useCallback(
    (c: 'bat' | 'bowl') => {
      if (phaseRef.current !== 'choice' || !call || !result || !winner) return;
      phaseRef.current = 'confirmed';
      setChoice(c);
      setPhase('confirmed');
      vibrate([25, 40, 25]);
      onComplete({ call, result, winner, choice: c, proofCode });
      later(() => {
        if (posterCardRef.current && !prefersReducedMotion()) {
          posterCardRef.current.animate(
            [
              { transform: 'translateY(24px) scale(0.96)', opacity: 0 },
              { transform: 'translateY(-3px) scale(1.01)', opacity: 1, offset: 0.7 },
              { transform: 'translateY(0) scale(1)', opacity: 1 },
            ],
            { duration: 480, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'both' },
          );
        }
      }, 20);
    },
    [call, result, winner, proofCode, onComplete, later],
  );

  const reset = useCallback(() => {
    clearAll();
    landedRef.current = false;
    phaseRef.current = 'call';
    setPhase('call');
    setCall(null);
    setResult(null);
    setWinner(null);
    setChoice(null);
    setProofCode('');
    setShareNote('');
    later(() => startIdle(), 40);
  }, [clearAll, later, startIdle]);

  const finalResult: TossResult | null = useMemo(
    () => (call && result && winner && choice ? { call, result, winner, choice, proofCode } : null),
    [call, result, winner, choice, proofCode],
  );

  const handleDownloadPoster = useCallback(async () => {
    if (!finalResult || downloading) return;
    setDownloading(true);
    setShareNote('');
    try {
      const blob = await buildTossPosterBlob({ teamA, teamB, result: finalResult, isSample });
      if (!blob) {
        setShareNote('Could not generate poster');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sports-ghuru-toss-${finalResult.proofCode.toLowerCase()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setShareNote('Poster PNG downloaded!');
      onSharePoster?.(finalResult);
    } finally {
      setDownloading(false);
    }
  }, [downloading, finalResult, isSample, onSharePoster, teamA, teamB]);

  const handleWhatsAppShare = useCallback(() => {
    if (!finalResult || !winnerName) return;
    const text = `${isSample ? '[SAMPLE] ' : ''}${winnerName} won the toss & elected to ${finalResult.choice} first!\n${nameA} vs ${nameB}\nCalled: ${finalResult.call.toUpperCase()} • Landed: ${finalResult.result.toUpperCase()}\nProof: ${finalResult.proofCode}\n— Sports Ghuru`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    onSharePoster?.(finalResult);
  }, [finalResult, isSample, nameA, nameB, onSharePoster, winnerName]);

  const handleNativeShare = useCallback(async () => {
    if (!finalResult || !winnerName) return;
    setShareNote('');
    const text = `${isSample ? '[SAMPLE] ' : ''}${winnerName} won the toss & elected to ${finalResult.choice} first (${nameA} vs ${nameB}). Proof: ${finalResult.proofCode}`;
    try {
      const blob = await buildTossPosterBlob({ teamA, teamB, result: finalResult, isSample });
      if (blob && typeof navigator !== 'undefined' && 'share' in navigator) {
        const file = new File([blob], `sports-ghuru-toss-${finalResult.proofCode.toLowerCase()}.png`, {
          type: 'image/png',
        });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'Sports Ghuru Toss Result', text, files: [file] });
          setShareNote('Shared toss poster!');
          onSharePoster?.(finalResult);
          return;
        }
        await navigator.share({ title: 'Sports Ghuru Toss Result', text });
        setShareNote('Shared toss result!');
        onSharePoster?.(finalResult);
        return;
      }
      await handleDownloadPoster();
    } catch {
      // user cancelled or unsupported — fall back silently
    }
  }, [finalResult, handleDownloadPoster, isSample, nameA, nameB, onSharePoster, teamA, teamB, winnerName]);

  const showLandedResult = phase === 'choice';
  const showConfirmed = phase === 'confirmed';

  return (
    <section
      className="sgc-root"
      aria-label="Coin toss — டாஸ் போடலாமா?"
      onClick={() => {
        if (phase === 'spinning') skipSpin();
      }}
    >
      <style>{`
        .sgc-root {
          position: relative;
          width: 100%;
          max-width: 440px;
          margin: 0 auto;
          padding: 24px 18px 22px;
          border-radius: 28px;
          overflow: hidden;
          color: #f8fafc;
          font-family: "Manrope", system-ui, -apple-system, sans-serif;
          background:
            radial-gradient(420px 260px at 50% 0%, rgba(34,211,238,0.16), transparent 65%),
            radial-gradient(420px 260px at 50% 100%, rgba(245,197,66,0.10), transparent 65%),
            linear-gradient(175deg, #0b1e47 0%, #07122b 52%, #050b1b 100%);
          border: 1px solid rgba(148,163,184,0.28);
          box-shadow: 0 24px 60px rgba(0,0,0,0.55);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          isolation: isolate;
        }
        .sgc-floodlights { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }
        .sgc-floodlights i {
          position: absolute; top: -10%; width: 48%; height: 60%;
          background: linear-gradient(180deg, rgba(186,230,253,0.22), rgba(186,230,253,0) 80%);
          clip-path: polygon(36% 0, 64% 0, 100% 100%, 0 100%);
        }
        .sgc-floodlights i:first-child { left: -8%; transform: rotate(14deg); }
        .sgc-floodlights i:last-child { right: -8%; transform: rotate(-14deg); }
        .sgc-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; z-index: 15; }
        .sgc-confetti-layer { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 12; }
        .sgc-confetti { position: absolute; top: 18%; border-radius: 2px; will-change: transform, opacity; }
        .sgc-z { position: relative; z-index: 3; width: 100%; }

        .sgc-skip-pill {
          position: absolute; top: 12px; right: 12px; z-index: 10;
          padding: 5px 10px; border-radius: 999px;
          background: rgba(6,11,25,0.78); border: 1px solid rgba(148,163,184,0.4);
          color: #e2e8f0; font-size: 12px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
        }
        .sgc-title {
          margin: 0; font-family: "Oswald", Impact, sans-serif; font-weight: 700;
          font-size: clamp(36px, 10vw, 48px); line-height: 0.98; letter-spacing: 0.02em;
          text-transform: uppercase; color: #f5c542;
          text-shadow: 0 0 36px rgba(245,197,66,0.42);
        }
        .sgc-tamil {
          margin-top: 4px; font-family: "Noto Sans Tamil", "Manrope", sans-serif;
          font-weight: 700; font-size: 18px; color: #f8fafc;
        }

        .sgc-captains {
          margin-top: 16px; width: 100%; display: grid;
          grid-template-columns: minmax(0,1fr) auto minmax(0,1fr);
          align-items: center; gap: 8px;
        }
        .sgc-cap {
          display: flex; align-items: center; gap: 8px; min-width: 0;
          padding: 10px 10px; border-radius: 16px;
          background: rgba(8,22,52,0.86); border: 1.5px solid rgba(148,163,184,0.35);
          transition: border-color 0.25s ease, box-shadow 0.25s ease, opacity 0.25s ease;
        }
        .sgc-cap.is-right { flex-direction: row-reverse; text-align: right; }
        .sgc-cap.is-left { text-align: left; }
        .sgc-cap.is-calling { border-color: #f5c542; box-shadow: 0 0 0 1px #f5c542, 0 8px 24px rgba(245,197,66,0.22); }
        .sgc-cap.is-winner { border-color: #10b981; box-shadow: 0 0 0 1px #10b981, 0 10px 26px rgba(16,185,129,0.28); }
        .sgc-cap.is-loser { opacity: 0.45; }
        .sgc-badge {
          flex: none; width: 38px; height: 38px; border-radius: 50%;
          display: grid; place-items: center; font-family: "Oswald", sans-serif;
          font-weight: 700; font-size: 14px; letter-spacing: 0.03em; color: #07122b;
          border: 2px solid rgba(255,255,255,0.6); overflow: hidden;
        }
        .sgc-cap-name {
          font-family: "Oswald", sans-serif; font-weight: 700; font-size: 17px;
          line-height: 1.05; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .sgc-cap-role {
          display: block; margin-top: 2px; font-size: 12px; font-weight: 700;
          color: #94a3b8; text-transform: uppercase; letter-spacing: 0.04em; line-height: 1.1;
        }
        .sgc-vs { font-family: "Oswald", sans-serif; font-weight: 700; font-size: 14px; color: #94a3b8; }

        /* Headline zone strictly ABOVE the coin — never collides! */
        .sgc-head-slot {
          width: 100%; min-height: 36px; margin-top: 14px; margin-bottom: 10px;
          display: flex; align-items: center; justify-content: center;
        }
        .sgc-call-banner {
          font-family: "Oswald", sans-serif; font-weight: 700; text-transform: uppercase;
          font-size: clamp(24px, 7vw, 32px); letter-spacing: 0.03em; color: #f8fafc;
          text-shadow: 0 0 28px rgba(245,197,66,0.5);
        }
        .sgc-call-banner span { color: #f5c542; }
        .sgc-landed-word {
          font-family: "Oswald", sans-serif; font-weight: 700; text-transform: uppercase;
          font-size: clamp(46px, 13vw, 64px); line-height: 0.94; color: #f5c542;
          text-shadow: 0 0 42px rgba(245,197,66,0.6), 0 6px 0 rgba(0,0,0,0.35);
        }
        .sgc-landed-word.is-tails {
          color: #7dd3fc;
          text-shadow: 0 0 42px rgba(56,189,248,0.65), 0 6px 0 rgba(0,0,0,0.35);
        }

        /* Clean coin stage — ZERO brown pitch block! Only soft elliptical ground glow + shadow */
        .sgc-stage {
          position: relative; width: 100%; height: 224px;
          display: flex; align-items: center; justify-content: center;
          perspective: 960px; margin-bottom: 20px;
        }
        .sgc-rays {
          position: absolute; left: 50%; top: 50%;
          width: 340px; height: 340px; margin: -170px 0 0 -170px; border-radius: 50%;
          background: repeating-conic-gradient(from 0deg, rgba(245,197,66,0.28) 0deg 8deg, transparent 8deg 18deg);
          -webkit-mask-image: radial-gradient(circle, #000 0 38%, transparent 70%);
          mask-image: radial-gradient(circle, #000 0 38%, transparent 70%);
          opacity: 0; pointer-events: none; z-index: 0;
        }
        .sgc-rays.is-tails {
          background: repeating-conic-gradient(from 0deg, rgba(56,189,248,0.28) 0deg 8deg, transparent 8deg 18deg);
        }
        .sgc-ground-glow {
          position: absolute; left: 50%; bottom: 4px; width: 250px; height: 48px;
          transform: translateX(-50%); border-radius: 50%;
          background: radial-gradient(ellipse, rgba(16,185,129,0.22), rgba(16,185,129,0.04) 55%, transparent 72%);
          border: 1px solid rgba(110,231,183,0.24); pointer-events: none; z-index: 0;
        }
        .sgc-shadow {
          position: absolute; left: 50%; bottom: 14px; width: 148px; height: 20px;
          margin-left: -74px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(0,0,0,0.72), transparent 70%);
          filter: blur(2px); pointer-events: none; z-index: 1;
        }
        .sgc-ring {
          position: absolute; left: 50%; bottom: 6px; width: 186px; height: 38px;
          margin-left: -93px; border-radius: 50%;
          border: 2.5px solid rgba(245,197,66,0.85); opacity: 0; pointer-events: none; z-index: 1;
        }
        .sgc-streaks {
          position: absolute; left: 50%; top: 50%; width: 0; height: 0;
          opacity: 0; pointer-events: none; z-index: 1;
        }
        .sgc-streaks i {
          position: absolute; left: -2.5px; top: -135px; width: 5px; height: 78px;
          border-radius: 4px; background: linear-gradient(180deg, transparent, rgba(245,197,66,0.8), transparent);
          transform-origin: 50% 135px;
        }

        .sgc-coin {
          position: relative; width: 176px; height: 176px;
          transform-style: preserve-3d; will-change: transform; z-index: 2;
        }
        .sgc-face {
          position: absolute; inset: 0; border-radius: 50%;
          backface-visibility: hidden; -webkit-backface-visibility: hidden;
          overflow: hidden; display: flex; flex-direction: column;
          align-items: center; justify-content: center;
        }
        .sgc-face::after {
          content: ""; position: absolute; inset: 9px; border-radius: 50%;
          border: 2px dashed currentColor; opacity: 0.4; pointer-events: none;
        }
        .sgc-face.front {
          background: radial-gradient(circle at 32% 24%, #fff8c9 0%, #ffe45c 35%, #ffc21c 64%, #d99a00 88%, #9c6a00 100%);
          border: 3px solid #ffec9e;
          box-shadow: inset 0 0 0 6px rgba(122,82,0,0.34), inset 0 -16px 28px rgba(122,82,0,0.45), inset 0 12px 22px rgba(255,255,255,0.55), 0 18px 40px rgba(0,0,0,0.5);
          color: #5a3d00;
        }
        .sgc-face.back {
          transform: rotateX(180deg);
          background: radial-gradient(circle at 32% 24%, #3b5eb5 0%, #16265c 48%, #0a1430 80%, #050c22 100%);
          border: 3px solid #c9d8f5;
          box-shadow: inset 0 0 0 6px rgba(201,216,245,0.28), inset 0 -16px 28px rgba(0,0,0,0.6), inset 0 12px 22px rgba(160,205,255,0.3), 0 18px 40px rgba(0,0,0,0.5);
          color: #dbe8ff;
        }
        .sgc-brand {
          font-size: 12px; font-weight: 800; letter-spacing: 0.16em;
          text-transform: uppercase; opacity: 0.88; line-height: 1;
        }
        .sgc-emblem { width: 72px; height: 46px; margin: 6px 0 3px; filter: drop-shadow(0 2px 0 rgba(0,0,0,0.18)); }
        .sgc-emblem-ball { width: 54px; height: 54px; margin: 6px 0 3px; }
        .sgc-word {
          font-family: "Oswald", sans-serif; font-weight: 700; text-transform: uppercase;
          font-size: 31px; letter-spacing: 0.16em; text-indent: 0.16em; line-height: 1;
        }
        .sgc-face.front .sgc-word { text-shadow: 0 1px 0 rgba(255,255,255,0.55); }
        .sgc-face.back .sgc-word { color: #fff; text-shadow: 0 0 18px rgba(125,211,252,0.55); }
        .sgc-lines { display: flex; flex-direction: column; gap: 3.5px; margin-top: 7px; }
        .sgc-lines i { display: block; height: 4px; border-radius: 3px; background: currentColor; opacity: 0.72; transform: skewX(-24deg); }
        .sgc-lines i:nth-child(1) { width: 62px; }
        .sgc-lines i:nth-child(2) { width: 44px; margin-left: 9px; }
        .sgc-lines i:nth-child(3) { width: 28px; margin-left: 18px; }
        .sgc-shine {
          position: absolute; top: -20%; bottom: -20%; left: 0; width: 42%;
          background: linear-gradient(100deg, transparent, rgba(255,255,255,0.85), transparent);
          transform: translateX(-180%) skewX(-18deg); pointer-events: none;
        }

        /* Compact badge replacing big coin when Official Toss Result card is open */
        .sgc-confirmed-badge {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 8px 18px; border-radius: 999px;
          margin: 14px auto 14px;
          background: rgba(15,23,42,0.92);
          border: 1.5px solid rgba(245,197,66,0.55);
          box-shadow: 0 10px 26px rgba(0,0,0,0.4);
        }
        .sgc-mini-medal {
          width: 34px; height: 34px; border-radius: 50%;
          display: grid; place-items: center; font-family: "Oswald", sans-serif;
          font-weight: 700; font-size: 13px; flex: none;
        }
        .sgc-mini-medal.is-heads {
          background: radial-gradient(circle at 32% 24%, #fff8c9, #f5c542 60%, #9c6a00);
          color: #4a2f00; border: 1.5px solid #ffec9e;
        }
        .sgc-mini-medal.is-tails {
          background: radial-gradient(circle at 32% 24%, #3b5eb5, #0f1f4b 75%);
          color: #ffffff; border: 1.5px solid #c9d8f5;
        }

        .sgc-call-prompt { font-size: 17px; font-weight: 800; color: #f8fafc; line-height: 1.3; }
        .sgc-call-prompt span { color: #f5c542; }
        .sgc-call-sub { margin-top: 3px; font-size: 14px; font-weight: 700; color: #94a3b8; font-family: "Noto Sans Tamil", sans-serif; }

        .sgc-btn-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; width: 100%; }
        .sgc-call-btn {
          min-height: 76px; padding: 10px 8px; border-radius: 20px;
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
          font-family: "Oswald", sans-serif; font-weight: 700; text-transform: uppercase;
          font-size: 24px; letter-spacing: 0.1em; text-indent: 0.1em; cursor: pointer;
          transition: transform 0.12s ease, opacity 0.2s ease, box-shadow 0.2s ease;
        }
        .sgc-call-btn small {
          font-family: "Noto Sans Tamil", sans-serif; font-size: 13px; font-weight: 700;
          letter-spacing: 0; text-indent: 0; text-transform: none; opacity: 0.9;
        }
        .sgc-call-btn:active { transform: scale(0.96); }
        .sgc-call-heads {
          border: 2px solid #ffec9e; color: #4a2f00;
          background: radial-gradient(circle at 32% 20%, #fff3b0, #f5c542 56%, #d99a00);
          box-shadow: 0 12px 28px rgba(245,197,66,0.28);
        }
        .sgc-call-tails {
          border: 2px solid rgba(201,216,245,0.75); color: #f1f5f9;
          background: radial-gradient(circle at 32% 20%, #33539e, #101f49 60%, #060d20);
          box-shadow: 0 12px 28px rgba(34,211,238,0.18);
        }
        .sgc-call-btn.is-picked { box-shadow: 0 0 0 3px #ffffff, 0 14px 32px rgba(245,197,66,0.35); transform: scale(1.02); }
        .sgc-call-btn.is-dimmed { opacity: 0.35; }

        .sgc-win-title {
          font-family: "Oswald", sans-serif; font-weight: 700; text-transform: uppercase;
          font-size: clamp(28px, 8vw, 36px); line-height: 1.05; color: #ffffff;
        }
        .sgc-win-meta { margin-top: 6px; font-size: 13.5px; font-weight: 700; color: #cbd5e1; }
        .sgc-proof {
          display: inline-block; margin-top: 8px; padding: 4px 12px; border-radius: 999px;
          background: rgba(15,23,42,0.9); border: 1px solid rgba(148,163,184,0.35);
          font-size: 12px; font-weight: 800; letter-spacing: 0.1em; color: #94a3b8; text-transform: uppercase;
        }
        .sgc-elects {
          margin-top: 14px; font-size: 12px; font-weight: 800;
          letter-spacing: 0.12em; text-transform: uppercase; color: #94a3b8;
        }
        .sgc-choice-btn {
          min-height: 56px; padding: 10px 12px; border-radius: 18px; border: 0;
          display: inline-flex; align-items: center; justify-content: center; gap: 7px;
          white-space: nowrap; font-family: "Oswald", sans-serif; font-weight: 700;
          text-transform: uppercase; font-size: clamp(19px, 5.4vw, 22px); letter-spacing: 0.04em;
          cursor: pointer; transition: transform 0.12s ease;
        }
        .sgc-choice-btn:active { transform: scale(0.96); }
        .sgc-choice-bat {
          background: linear-gradient(120deg, #ffe45c, #f5c542 60%, #ffb300);
          color: #07122b; box-shadow: 0 10px 24px rgba(245,197,66,0.28);
        }
        .sgc-choice-bowl {
          background: linear-gradient(120deg, #7dd3fc, #22d3ee 60%, #2563eb);
          color: #04122e; box-shadow: 0 10px 24px rgba(34,211,238,0.25);
        }

        .sgc-poster {
          width: 100%; padding: 18px 18px 16px; border-radius: 22px;
          background: rgba(9,20,46,0.96);
          border: 1.5px solid rgba(245,197,66,0.55);
          box-shadow: 0 20px 44px rgba(0,0,0,0.45);
        }
        .sgc-poster-brand {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          margin-bottom: 10px;
        }
        .sgc-poster-kicker {
          font-size: 12px; font-weight: 800; letter-spacing: 0.18em;
          text-transform: uppercase; color: #f5c542;
        }
        .sgc-poster-line {
          margin-top: 6px; font-family: "Oswald", sans-serif; font-weight: 700;
          text-transform: uppercase; font-size: clamp(24px, 7.2vw, 31px); line-height: 1.1; color: #ffffff;
        }
        .sgc-poster-meta {
          margin-top: 10px; font-size: 12.5px; font-weight: 700; color: #94a3b8; line-height: 1.45;
        }
        .sgc-share-row {
          margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(148,163,184,0.2);
          display: flex; align-items: center; gap: 8px;
        }
        .sgc-share-label { font-size: 13px; font-weight: 800; color: #f8fafc; margin-right: auto; text-align: left; }
        .sgc-share-btn {
          width: 44px; height: 44px; border-radius: 13px; border: 0; color: #fff;
          display: grid; place-items: center; cursor: pointer; flex: none;
          transition: transform 0.12s ease;
        }
        .sgc-share-btn:active { transform: scale(0.94); }
        .sgc-share-btn:disabled { opacity: 0.55; cursor: wait; }
        .sgc-si-wa { background: #1faa55; }
        .sgc-si-ig { background: linear-gradient(135deg, #f9ce34, #ee2a7b 55%, #6228d7); }
        .sgc-si-dl { background: #16306e; border: 1px solid rgba(148,163,184,0.45); }

        .sgc-action-btn {
          min-height: 52px; border-radius: 16px; padding: 10px 14px;
          font-family: "Oswald", sans-serif; font-weight: 700; text-transform: uppercase;
          font-size: 19px; letter-spacing: 0.06em; cursor: pointer; white-space: nowrap;
          transition: transform 0.12s ease;
        }
        .sgc-action-btn:active { transform: scale(0.96); }
        .sgc-btn-again {
          border: 1.5px solid rgba(148,163,184,0.45);
          background: rgba(10,26,61,0.85); color: #f8fafc;
        }
        .sgc-btn-done {
          border: 0;
          background: linear-gradient(120deg, #5cffd0, #10b981 58%, #06b6d4);
          color: #04241a; box-shadow: 0 10px 26px rgba(16,185,129,0.28);
        }

        .sgc-root button:focus-visible { outline: 3px solid #f5c542; outline-offset: 2px; }
        @media (prefers-reduced-motion: reduce) {
          .sgc-root * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      <div className="sgc-floodlights" aria-hidden="true"><i /><i /></div>
      <div ref={flashRef} className="sgc-flash" aria-hidden="true" />
      <div ref={confettiRef} className="sgc-confetti-layer" aria-hidden="true" />

      {phase === 'spinning' && (
        <span className="sgc-skip-pill" aria-live="polite">Tap to reveal</span>
      )}

      {/* Header */}
      <div className="sgc-z">
        <h2 className="sgc-title">Coin Toss</h2>
        <div className="sgc-tamil" lang="ta">டாஸ் போடலாமா?</div>

        {/* Team VS Cards */}
        <div className="sgc-captains">
          <div
            className={`sgc-cap is-left ${
              winner ? (winner === 'A' ? 'is-winner' : 'is-loser') : callingTeam === 'A' ? 'is-calling' : ''
            }`}
          >
            <span className="sgc-badge" style={{ background: teamA.colour, color: '#fff' }}>
              {teamA.crestUrl ? (
                <img src={teamA.crestUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                codeA
              )}
            </span>
            <div className="min-w-0">
              <div className="sgc-cap-name">{codeA}</div>
              <span className="sgc-cap-role">
                {winner ? (winner === 'A' ? 'Won toss' : 'Lost toss') : callingTeam === 'A' ? 'Calls' : 'Waiting'}
              </span>
            </div>
          </div>

          <span className="sgc-vs" aria-hidden="true">VS</span>

          <div
            className={`sgc-cap is-right ${
              winner ? (winner === 'B' ? 'is-winner' : 'is-loser') : callingTeam === 'B' ? 'is-calling' : ''
            }`}
          >
            <span className="sgc-badge" style={{ background: teamB.colour, color: '#fff' }}>
              {teamB.crestUrl ? (
                <img src={teamB.crestUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                codeB
              )}
            </span>
            <div className="min-w-0">
              <div className="sgc-cap-name">{codeB}</div>
              <span className="sgc-cap-role">
                {winner ? (winner === 'B' ? 'Won toss' : 'Lost toss') : callingTeam === 'B' ? 'Calls' : 'Waiting'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Stage vs Confirmed Result (NO overlap/peeking!) */}
      {!showConfirmed ? (
        <>
          {/* Headline strictly ABOVE coin */}
          <div className="sgc-z sgc-head-slot" aria-live="polite">
            {(phase === 'called' || phase === 'spinning') && call && (
              <div className="sgc-call-banner">
                {callerCode} calls <span>{call}!</span>
              </div>
            )}
            {showLandedResult && result && (
              <div ref={landedWordRef} className={`sgc-landed-word ${result === 'tails' ? 'is-tails' : ''}`}>
                {result}!
              </div>
            )}
          </div>

          {/* 3D Coin Stage — clean elliptical shadow, zero vertical pillar */}
          <div className="sgc-z sgc-stage">
            <div ref={raysRef} className={`sgc-rays ${result === 'tails' ? 'is-tails' : ''}`} aria-hidden="true" />
            <div className="sgc-ground-glow" aria-hidden="true" />
            <div ref={shadowRef} className="sgc-shadow" aria-hidden="true" />
            <div ref={ring1Ref} className="sgc-ring" aria-hidden="true" />
            <div ref={ring2Ref} className="sgc-ring" aria-hidden="true" />
            <div ref={streaksRef} className="sgc-streaks" aria-hidden="true">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <i key={deg} style={{ transform: `rotate(${deg}deg)` }} />
              ))}
            </div>

            <div
              ref={coinRef}
              className="sgc-coin"
              role="img"
              aria-label={showLandedResult && result ? `Coin landed ${result}` : 'Sports Ghuru toss coin'}
            >
              <div className="sgc-face front">
                <span className="sgc-brand">Sports Ghuru</span>
                <CrownEmblem />
                <span className="sgc-word">Heads</span>
                <span className="sgc-lines"><i /><i /><i /></span>
                <span ref={shineFrontRef} className="sgc-shine" />
              </div>
              <div className="sgc-face back">
                <span className="sgc-brand">Sports Ghuru</span>
                <BallEmblem />
                <span className="sgc-word">Tails</span>
                <span className="sgc-lines"><i /><i /><i /></span>
                <span ref={shineBackRef} className="sgc-shine" />
              </div>
            </div>
          </div>

          {/* Panel strictly BELOW coin */}
          <div className="sgc-z">
            {(phase === 'call' || phase === 'called') && (
              <div>
                <div className="sgc-call-prompt">
                  <span>{callerCode} captain</span> — call it!
                </div>
                <div className="sgc-call-sub" lang="ta">ஹெட்ஸா, டெய்ல்ஸா?</div>
                <div className="sgc-btn-grid">
                  <button
                    type="button"
                    disabled={phase !== 'call'}
                    className={`sgc-call-btn sgc-call-heads ${
                      call === 'heads' ? 'is-picked' : call ? 'is-dimmed' : ''
                    }`}
                    onClick={() => makeCall('heads')}
                    aria-label={`${callerTeam.name} calls Heads`}
                  >
                    Heads
                    <small lang="ta">கிரீடம்</small>
                  </button>
                  <button
                    type="button"
                    disabled={phase !== 'call'}
                    className={`sgc-call-btn sgc-call-tails ${
                      call === 'tails' ? 'is-picked' : call ? 'is-dimmed' : ''
                    }`}
                    onClick={() => makeCall('tails')}
                    aria-label={`${callerTeam.name} calls Tails`}
                  >
                    Tails
                    <small lang="ta">பந்து</small>
                  </button>
                </div>
              </div>
            )}

            {phase === 'spinning' && (
              <p style={{ margin: '10px 0 0', fontSize: 15, fontWeight: 700, color: '#cbd5e1' }}>
                In the air — tap anywhere to reveal result!
              </p>
            )}

            {showLandedResult && winner && (
              <div>
                <div className="sgc-win-title">
                  <span style={{ color: winner === 'A' ? '#f5c542' : '#34d399' }}>{winnerCode}</span> won the toss
                </div>
                <div className="sgc-win-meta">
                  Called <strong style={{ color: '#fff' }}>{call}</strong> • Landed{' '}
                  <strong style={{ color: '#fff' }}>{result}</strong>
                  {call === result ? ' — call correct!' : ' — call missed'}
                </div>
                <div className="sgc-proof">Proof code: {proofCode}</div>
                <div className="sgc-elects">{winnerCode} elects to</div>
                <div className="sgc-btn-grid">
                  <button
                    type="button"
                    className="sgc-choice-btn sgc-choice-bat"
                    onClick={() => choose('bat')}
                  >
                    <BatIcon /> Bat First
                  </button>
                  <button
                    type="button"
                    className="sgc-choice-btn sgc-choice-bowl"
                    onClick={() => choose('bowl')}
                  >
                    <CricketBallIcon /> Bowl First
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        finalResult && (
          <div className="sgc-z">
            {/* Compact landed coin badge cleanly ABOVE poster card — ZERO collision */}
            <div className="sgc-confirmed-badge">
              <span className={`sgc-mini-medal ${finalResult.result === 'heads' ? 'is-heads' : 'is-tails'}`}>
                {finalResult.result === 'heads' ? 'H' : 'T'}
              </span>
              <span
                style={{
                  fontFamily: '"Oswald", sans-serif',
                  fontSize: 20,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: finalResult.result === 'heads' ? '#f5c542' : '#7dd3fc',
                  textTransform: 'uppercase',
                }}
              >
                {finalResult.result}!
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8' }}>
                {finalResult.proofCode}
              </span>
            </div>

            <div ref={posterCardRef} className="sgc-poster">
              <div className="sgc-poster-brand">
                <img
                  src="/brand/sports-ghuru-mark.png"
                  alt="Sports Ghuru"
                  width={26}
                  height={26}
                  style={{ width: 26, height: 26, objectFit: 'contain' }}
                />
                <span className="sgc-poster-kicker">
                  {isSample ? 'Sample · Official Toss Result' : 'Official Toss Result'}
                </span>
              </div>
              <div className="sgc-poster-line">
                <span style={{ color: finalResult.winner === 'A' ? '#f5c542' : '#34d399' }}>
                  {winnerCode}
                </span>{' '}
                won the toss &amp; elected to {finalResult.choice} first
              </div>
              <div className="sgc-poster-meta">
                Called {finalResult.call} • Landed {finalResult.result} • Proof {finalResult.proofCode}
                <br />
                {nameA} vs {nameB}
              </div>

              <div className="sgc-share-row">
                <span className="sgc-share-label">Share toss poster</span>
                <button
                  type="button"
                  className="sgc-share-btn sgc-si-wa"
                  onClick={handleWhatsAppShare}
                  aria-label="Share toss result on WhatsApp"
                  title="Share on WhatsApp"
                >
                  <WaIcon />
                </button>
                <button
                  type="button"
                  className="sgc-share-btn sgc-si-ig"
                  onClick={handleNativeShare}
                  aria-label="Share toss poster to Instagram or apps"
                  title="Share poster"
                >
                  <IgIcon />
                </button>
                <button
                  type="button"
                  className="sgc-share-btn sgc-si-dl"
                  disabled={downloading}
                  onClick={handleDownloadPoster}
                  aria-label="Download toss poster PNG"
                  title="Download PNG poster"
                >
                  <DlIcon />
                </button>
              </div>
              {shareNote && (
                <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: '#34d399' }}>
                  {shareNote}
                </div>
              )}
            </div>

            <div className="sgc-btn-grid">
              <button type="button" className="sgc-action-btn sgc-btn-again" onClick={reset}>
                Toss Again
              </button>
              <button
                type="button"
                className="sgc-action-btn sgc-btn-done"
                onClick={() => {
                  if (onDone) onDone();
                  else reset();
                }}
              >
                Done
              </button>
            </div>
          </div>
        )
      )}
    </section>
  );
}

export default CoinToss;
