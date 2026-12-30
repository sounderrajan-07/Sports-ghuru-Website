import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemePreference = 'dark';
export type ResolvedTheme = 'dark';

export interface FollowedItem {
  id: string;
  type: 'match' | 'athlete' | 'team';
  label: string;
}

export interface UserPreferences {
  preferredLocality: string;
  preferredSports: string[];
  language: 'en' | 'ta';
  followedItems: FollowedItem[];
  /** Dark-only across admin and main site. */
  theme: ThemePreference;
  /** Phase 1 unified animation preferences (sound defaults OFF). */
  animationIntensity: 'Full' | 'Subtle' | 'Off';
  animationFrequency: 'All' | 'Major' | 'Off';
  animationLanguage: 'EN' | 'TA' | 'Both';
  disabledCategories: string[];
  scorerNonCoreTakeover: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  reducedMotionMode: 'follow-system' | 'always' | 'never';
}

interface PreferencesContextValue extends UserPreferences {
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleFollow: (item: FollowedItem) => void;
  isFollowed: (id: string) => boolean;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
}

export function resolveTheme(): ResolvedTheme {
  return 'dark';
}

export function applyResolvedTheme() {
  document.documentElement.dataset.theme = 'dark';
  document.documentElement.classList.add('dark');
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = '#0B1220';
}

const STORAGE_KEY = 'sports_ghuru_preferences_v1';

const DEFAULT_PREFS: UserPreferences = {
  preferredLocality: '',
  preferredSports: ['Cricket', 'Badminton'],
  language: 'en',
  followedItems: [],
  theme: 'dark',
  animationIntensity: 'Full',
  animationFrequency: 'All',
  animationLanguage: 'Both',
  disabledCategories: [],
  scorerNonCoreTakeover: false,
  soundEnabled: false,
  hapticsEnabled: true,
  reducedMotionMode: 'follow-system',
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return DEFAULT_PREFS;
      const merged: UserPreferences = { ...DEFAULT_PREFS, ...JSON.parse(saved), theme: 'dark' };
      // One-time migration for users who previously stored a non-dark theme value.
      if (JSON.parse(saved)?.theme !== 'dark') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
      return merged;
    } catch {
      return DEFAULT_PREFS;
    }
  });

  const persist = (next: UserPreferences) => {
    const safeNext: UserPreferences = { ...next, theme: 'dark' };
    setPrefs(safeNext);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safeNext));
    } catch {}
  };

  const updatePreferences = (patch: Partial<UserPreferences>) => {
    persist({ ...prefs, ...patch, theme: 'dark' });
  };

  const toggleFollow = (item: FollowedItem) => {
    const exists = prefs.followedItems.some((f) => f.id === item.id);
    const nextFollowed = exists
      ? prefs.followedItems.filter((f) => f.id !== item.id)
      : [...prefs.followedItems, item];
    persist({ ...prefs, followedItems: nextFollowed });
  };

  const isFollowed = (id: string) => prefs.followedItems.some((f) => f.id === id);

  useEffect(() => {
    applyResolvedTheme();
  }, []);

  const setTheme = () => updatePreferences({ theme: 'dark' });

  return (
    <PreferencesContext.Provider value={{ ...prefs, updatePreferences, toggleFollow, isFollowed, resolvedTheme: 'dark', setTheme }}>
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used within PreferencesProvider');
  return ctx;
}
