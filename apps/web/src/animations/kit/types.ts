/**
 * Sports Ghuru animation kit — shared types.
 * Single source of truth for every animation module in this folder.
 * No external dependencies; plain React + TypeScript only.
 */

export type AnimationCategory =
  | 'core.cricket'
  | 'sport.moment'
  | 'after.match'
  | 'signature'
  | 'clock'
  | 'attention'
  | 'profile.avatar';

export type HeroKind =
  | 'cricket-ball'
  | 'cricket-ball-white'
  | 'stumps'
  | 'bat'
  | 'coin'
  | 'raider'
  | 'football'
  | 'shuttle'
  | 'volleyball'
  | 'basketball'
  | 'tennis-ball'
  | 'tt-bat'
  | 'hockey'
  | 'medal'
  | 'wave'
  | 'knight'
  | 'trophy'
  | 'crown'
  | 'flame'
  | 'star'
  | 'jersey'
  | 'hammer'
  | 'scratch'
  | 'wheel'
  | 'cap'
  | 'glove'
  | 'boot'
  | 'heart'
  | 'shield'
  | 'clock'
  | 'generic-star';

export interface AnimationBeat {
  phase: 'anticipation' | 'impact' | 'settle' | 'share' | 'exit';
  /** Milliseconds this beat occupies within the total duration. */
  ms: number;
  note: string;
}

export interface AnimationEntry {
  /** Unique slug id, e.g. 'core.cricket.six'. */
  id: string;
  nameEn: string;
  /** Tamil-script name shown alongside / instead of English. */
  nameTa: string;
  category: AnimationCategory;
  /** Sport or family within the category, e.g. 'kabaddi'. */
  subcategory?: string;
  /** Human-readable description of what fires this animation. */
  trigger: string;
  durationMs: number;
  hero: HeroKind;
  colors: { primary: string; secondary: string; accent: string };
  /** 1 = ship first / most important, 3 = nice to have. */
  priority: 1 | 2 | 3;
  /** Major moments survive the 'major-only' frequency setting. */
  major: boolean;
  /** True when the settle frame doubles as a shareable poster. */
  poster: boolean;
  beats: AnimationBeat[];
}

export interface CelebrationPayload {
  playerName?: string;
  avatarUrl?: string;
  teamName?: string;
  teamColour?: string;
  scoreLine?: string;
  statLine?: string;
  subLine?: string;
  onShare?: () => void;
}

export interface AnimationSettings {
  intensity: 'full' | 'subtle' | 'off';
  sound: boolean;
  haptics: boolean;
  reducedMotion: 'respect' | 'always' | 'never';
  frequency: 'all' | 'major-only';
  language: 'both' | 'en' | 'ta';
  categories: Record<AnimationCategory, boolean>;
}
