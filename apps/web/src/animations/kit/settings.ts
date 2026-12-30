/**
 * Animation settings: defaults, localStorage persistence, React context.
 * Written without JSX (React.createElement) so this stays a plain .ts file.
 */
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { AnimationCategory, AnimationSettings } from './types';

export const SETTINGS_STORAGE_KEY = 'sg-animation-settings';

const ALL_CATEGORIES: Record<AnimationCategory, boolean> = {
  'core.cricket': true,
  'sport.moment': true,
  'after.match': true,
  signature: true,
  clock: true,
  attention: true,
  'profile.avatar': true,
};

export const DEFAULT_SETTINGS: AnimationSettings = {
  intensity: 'full',
  sound: false,
  haptics: true,
  reducedMotion: 'respect',
  frequency: 'all',
  language: 'both',
  categories: { ...ALL_CATEGORIES },
};

/** Merge a (possibly partial / stale) stored object over the defaults. */
function mergeSettings(raw: unknown): AnimationSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS, categories: { ...ALL_CATEGORIES } };
  const stored = raw as Partial<AnimationSettings>;
  const categories: Record<AnimationCategory, boolean> = { ...ALL_CATEGORIES };
  if (stored.categories && typeof stored.categories === 'object') {
    (Object.keys(ALL_CATEGORIES) as AnimationCategory[]).forEach((key) => {
      const value = stored.categories?.[key];
      if (typeof value === 'boolean') categories[key] = value;
    });
  }
  return {
    intensity: stored.intensity ?? DEFAULT_SETTINGS.intensity,
    sound: typeof stored.sound === 'boolean' ? stored.sound : DEFAULT_SETTINGS.sound,
    haptics: typeof stored.haptics === 'boolean' ? stored.haptics : DEFAULT_SETTINGS.haptics,
    reducedMotion: stored.reducedMotion ?? DEFAULT_SETTINGS.reducedMotion,
    frequency: stored.frequency ?? DEFAULT_SETTINGS.frequency,
    language: stored.language ?? DEFAULT_SETTINGS.language,
    categories,
  };
}

export function loadSettings(): AnimationSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return mergeSettings(null);
    }
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return mergeSettings(null);
    return mergeSettings(JSON.parse(raw) as unknown);
  } catch {
    return mergeSettings(null);
  }
}

export function saveSettings(settings: AnimationSettings): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage full / private mode: settings simply won't persist.
  }
}

export interface AnimationSettingsContextValue {
  settings: AnimationSettings;
  update: (patch: Partial<AnimationSettings>) => void;
  reset: () => void;
}

const AnimationSettingsContext = createContext<AnimationSettingsContextValue | null>(null);

export function AnimationSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AnimationSettings>(() => loadSettings());

  const update = useCallback((patch: Partial<AnimationSettings>) => {
    setSettings((prev) => {
      const next: AnimationSettings = {
        ...prev,
        ...patch,
        categories: { ...prev.categories, ...(patch.categories ?? {}) },
      };
      saveSettings(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    const next = mergeSettings(null);
    saveSettings(next);
    setSettings(next);
  }, []);

  const value = useMemo<AnimationSettingsContextValue>(
    () => ({ settings, update, reset }),
    [settings, update, reset],
  );

  return createElement(AnimationSettingsContext.Provider, { value }, children);
}

export function useAnimationSettings(): AnimationSettingsContextValue {
  const ctx = useContext(AnimationSettingsContext);
  if (!ctx) {
    throw new Error('useAnimationSettings must be used inside <AnimationSettingsProvider>');
  }
  return ctx;
}
