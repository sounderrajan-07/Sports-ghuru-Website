import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { HeroObject } from './heroes';
import type { AnimationEntry, AnimationSettings, CelebrationPayload } from './types';

/**
 * CelebrationOverlay — full-screen takeover for one animation entry.
 * Anticipation (hero launches in) -> impact (word slam + shockwave)
 * -> settle (avatar, score count-up, stat pill) -> auto-dismiss.
 * Tap anywhere skips. Rendered by AnimationProvider; can also be
 * used standalone. Styling lives in animations.css (sg- classes).
 */

interface Props {
  entry: AnimationEntry;
  payload: CelebrationPayload;
  settings: AnimationSettings;
  onDone: () => void;
}

const CONFETTI_COUNT = 60;

function initials(name?: string): string {
  if (!name) return 'SG';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Deterministic pseudo-random in [0,1) from an index — stable per render. */
function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function CelebrationOverlay({ entry, payload, settings, onDone }: Props) {
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const subtle = settings.intensity === 'subtle';
  // reducedMotion: 'always' forces fade-only, 'never' forces full motion,
  // 'respect' follows the OS prefers-reduced-motion setting.
  const reduced =
    settings.reducedMotion === 'always' ||
    (settings.reducedMotion === 'respect' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDoneRef.current();
  };

  useEffect(() => {
    const t = window.setTimeout(finish, Math.max(600, entry.durationMs));
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.id, entry.durationMs]);

  // ---- score count-up: animate the first number inside scoreLine ----
  const score = payload.scoreLine ?? '';
  const numMatch = useMemo(() => score.match(/-?\d[\d,]*(?:\.\d+)?/), [score]);
  const [shownScore, setShownScore] = useState(score);

  useEffect(() => {
    if (!numMatch || reduced) {
      setShownScore(score);
      return undefined;
    }
    const raw = numMatch[0];
    const target = Number(raw.replace(/,/g, ''));
    if (!Number.isFinite(target) || target === 0) {
      setShownScore(score);
      return undefined;
    }
    const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
    const grouped = raw.includes(',');
    const format = (v: number) => {
      const s = v.toFixed(decimals);
      return grouped ? Number(s).toLocaleString('en-IN', { minimumFractionDigits: decimals }) : s;
    };
    const start = performance.now();
    const span = Math.min(1100, Math.max(400, entry.durationMs * 0.45));
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / span);
      const eased = 1 - Math.pow(1 - p, 3);
      setShownScore(score.replace(raw, format(target * eased)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score, numMatch, reduced, entry.durationMs]);

  const confetti = useMemo(
    () =>
      Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
        left: seeded(i, 1) * 100,
        delay: seeded(i, 2) * 0.9,
        duration: 1.6 + seeded(i, 3) * 1.6,
        drift: (seeded(i, 4) - 0.5) * 160,
        rotate: 360 + seeded(i, 5) * 540,
        size: 6 + seeded(i, 6) * 7,
        round: seeded(i, 7) > 0.6,
        color: [entry.colors.primary, entry.colors.secondary, entry.colors.accent, '#ffffff'][i % 4],
      })),
    [entry.colors.primary, entry.colors.secondary, entry.colors.accent],
  );

  const showEn = settings.language !== 'ta';
  const showTa = settings.language !== 'en';
  const crestColour = payload.teamColour || entry.colors.primary;
  const displayName = payload.playerName || payload.teamName;

  const style = {
    '--sg-primary': entry.colors.primary,
    '--sg-secondary': entry.colors.secondary,
    '--sg-accent': entry.colors.accent,
    '--sg-duration': `${entry.durationMs}ms`,
  } as CSSProperties;

  const className = [
    'sg-overlay',
    entry.major ? 'sg-major' : 'sg-minor',
    subtle ? 'sg-subtle' : '',
    reduced ? 'sg-reduced' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={className}
      style={style}
      role="dialog"
      aria-modal="true"
      aria-live="polite"
      aria-label={`${entry.nameEn}${displayName ? ` — ${displayName}` : ''}`}
      onClick={finish}
    >
      <div className="sg-backdrop" aria-hidden="true" />
      {!reduced && (
        <div className="sg-confetti" aria-hidden="true">
          {confetti.map((c, i) => (
            <span
              key={i}
              className={c.round ? 'sg-confetti-piece sg-confetti-round' : 'sg-confetti-piece'}
              style={
                {
                  left: `${c.left}%`,
                  width: c.size,
                  height: c.round ? c.size : c.size * 0.45,
                  background: c.color,
                  animationDelay: `${c.delay}s`,
                  animationDuration: `${c.duration}s`,
                  '--sg-drift': `${c.drift}px`,
                  '--sg-rot': `${c.rotate}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      <button
        type="button"
        className="sg-close"
        aria-label="Skip animation"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        ×
      </button>

      <div className="sg-stage">
        <div className="sg-hero-wrap" aria-hidden="true">
          <span className="sg-shockwave" />
          <span className="sg-shockwave sg-shockwave-2" />
          <div className="sg-hero">
            <HeroObject kind={entry.hero} size={subtle ? 120 : 190} />
          </div>
        </div>

        {showEn && <h2 className="sg-word">{entry.nameEn}</h2>}
        {showTa && entry.nameTa && (
          <p className={showEn ? 'sg-word-ta' : 'sg-word sg-word-ta-main'} lang="ta">
            {entry.nameTa}
          </p>
        )}

        {(payload.avatarUrl || displayName) && (
          <div className="sg-player">
            {payload.avatarUrl ? (
              <img className="sg-avatar" src={payload.avatarUrl} alt={displayName ?? ''} />
            ) : (
              <span className="sg-avatar sg-avatar-crest" style={{ background: crestColour }} aria-hidden="true">
                {initials(displayName)}
              </span>
            )}
            {displayName && <p className="sg-player-name">{displayName}</p>}
            {payload.playerName && payload.teamName && <p className="sg-team-name">{payload.teamName}</p>}
          </div>
        )}

        {score && <p className="sg-score">{shownScore}</p>}
        {payload.statLine && <p className="sg-stat-pill">{payload.statLine}</p>}
        {payload.subLine && <p className="sg-subline">{payload.subLine}</p>}

        {payload.onShare && (
          <button
            type="button"
            className="sg-share-pill"
            onClick={(e) => {
              e.stopPropagation();
              payload.onShare?.();
            }}
          >
            Share
          </button>
        )}
        <p className="sg-skip-hint" aria-hidden="true">Tap to skip</p>
      </div>
    </div>
  );
}
