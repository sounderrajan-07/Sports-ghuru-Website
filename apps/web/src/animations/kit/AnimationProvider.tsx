import { createContext, useCallback, useContext, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CelebrationOverlay } from './CelebrationOverlay';
import { getAnimation } from './registry';
import { AnimationSettingsProvider, useAnimationSettings } from './settings';
import type { AnimationEntry, AnimationSettings, CelebrationPayload } from './types';

/**
 * AnimationProvider — self-contained engine. Wrap the app once:
 *
 *   <AnimationProvider><App /></AnimationProvider>
 *
 * It renders AnimationSettingsProvider internally, so callers do NOT
 * need to wrap settings themselves. Any descendant can then:
 *
 *   const { play, skip, current, settings, updateSettings } = useAnimations();
 *   play('cricket-six', { playerName: 'Arun', scoreLine: '186/4' });
 *
 * Behaviour notes (deliberate choices):
 * - play() returns false when gated out (unknown id, intensity off,
 *   category disabled, major-only frequency + minor entry, cooldown,
 *   hourly cap) so scoring code can simply ignore the result.
 * - Queue is priority-sorted (priority 1 = most important first,
 *   FIFO within a priority). A major entry preempts a minor one; the
 *   preempted minor is DROPPED, not requeued — a stale celebration
 *   replayed after the big moment feels wrong and delays live scoring.
 * - frequency 'major-only' + minor entry => skipped entirely (not a
 *   shortened subtle version), matching the user's "less noise" intent.
 * - Same-id cooldown 8s. Hourly cap: max 6 non-major plays per
 *   rolling hour; majors always pass the cap (they are the moments
 *   the feature exists for) but still respect the same-id cooldown.
 * - The overlay never touches scoring state; it auto-dismisses after
 *   entry.durationMs and tap-anywhere skips to the next queued entry.
 */

const COOLDOWN_MS = 8_000;
const HOURLY_CAP = 6;
const HOUR_MS = 3_600_000;

interface Queued {
  entry: AnimationEntry;
  payload: CelebrationPayload;
  key: number;
}

interface AnimationsApi {
  play: (id: string, payload?: CelebrationPayload) => boolean;
  skip: () => void;
  current: AnimationEntry | null;
  settings: AnimationSettings;
  updateSettings: ReturnType<typeof useAnimationSettings>['update'];
}

const AnimationsContext = createContext<AnimationsApi | null>(null);

export function useAnimations(): AnimationsApi {
  const ctx = useContext(AnimationsContext);
  if (!ctx) throw new Error('useAnimations must be used inside <AnimationProvider>');
  return ctx;
}

function categoryEnabled(settings: AnimationSettings, entry: AnimationEntry): boolean {
  const cats: unknown = settings.categories;
  if (Array.isArray(cats)) return cats.includes(entry.category);
  if (cats && typeof cats === 'object') {
    const map = cats as Record<string, unknown>;
    // Missing key = enabled by default; only explicit false disables.
    return map[String(entry.category)] !== false;
  }
  return true;
}

function playChime(major: boolean): void {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const notes = major ? [660, 880, 1320] : [660, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.09;
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
    window.setTimeout(() => void ctx.close().catch(() => undefined), 700);
  } catch {
    // Sound is decorative — never let it break scoring.
  }
}

function buzz(major: boolean): void {
  try {
    if ('vibrate' in navigator) navigator.vibrate(major ? [35, 45, 70] : 25);
  } catch {
    // Haptics are decorative too.
  }
}

function AnimationEngine({ children }: { children: ReactNode }) {
  const { settings, update } = useAnimationSettings();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [currentItem, setCurrentItem] = useState<Queued | null>(null);
  const currentRef = useRef<Queued | null>(null);
  const queueRef = useRef<Queued[]>([]);
  const keyRef = useRef(0);
  const lastPlayedRef = useRef<Map<string, number>>(new Map());
  const minorPlayTimesRef = useRef<number[]>([]);

  const show = useCallback((item: Queued | null) => {
    currentRef.current = item;
    setCurrentItem(item);
    if (item) {
      const s = settingsRef.current;
      if (s.sound) playChime(item.entry.major);
      if (s.haptics) buzz(item.entry.major);
    }
  }, []);

  const advance = useCallback(() => {
    const next = queueRef.current.shift() ?? null;
    show(next);
  }, [show]);

  const skip = useCallback(() => {
    if (currentRef.current) advance();
  }, [advance]);

  const play = useCallback(
    (id: string, payload: CelebrationPayload = {}): boolean => {
      const entry = getAnimation(id);
      if (!entry) return false;
      const s = settingsRef.current;

      if (s.intensity === 'off') return false;
      if (!categoryEnabled(s, entry)) return false;
      if (s.frequency === 'major-only' && !entry.major) return false;

      const now = Date.now();
      const last = lastPlayedRef.current.get(id) ?? 0;
      if (now - last < COOLDOWN_MS) return false;

      if (!entry.major) {
        minorPlayTimesRef.current = minorPlayTimesRef.current.filter((t) => now - t < HOUR_MS);
        if (minorPlayTimesRef.current.length >= HOURLY_CAP) return false;
      }

      lastPlayedRef.current.set(id, now);
      if (!entry.major) minorPlayTimesRef.current.push(now);

      keyRef.current += 1;
      const item: Queued = { entry, payload, key: keyRef.current };
      const current = currentRef.current;

      if (!current) {
        show(item);
      } else if (entry.major && !current.entry.major) {
        // Preempt: minor on screen is dropped (see header note).
        show(item);
      } else {
        // Insert keeping priority order (1 first); stable for equal priority.
        const q = queueRef.current;
        const idx = q.findIndex((queued) => queued.entry.priority > entry.priority);
        if (idx === -1) q.push(item);
        else q.splice(idx, 0, item);
      }
      return true;
    },
    [show],
  );

  const api: AnimationsApi = {
    play,
    skip,
    current: currentItem?.entry ?? null,
    settings,
    updateSettings: update,
  };

  return (
    <AnimationsContext.Provider value={api}>
      {children}
      {currentItem && (
        <CelebrationOverlay
          key={currentItem.key}
          entry={currentItem.entry}
          payload={currentItem.payload}
          settings={settings}
          onDone={advance}
        />
      )}
    </AnimationsContext.Provider>
  );
}

export function AnimationProvider({ children }: { children: ReactNode }) {
  return (
    <AnimationSettingsProvider>
      <AnimationEngine>{children}</AnimationEngine>
    </AnimationSettingsProvider>
  );
}
