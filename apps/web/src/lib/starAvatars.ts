/**
 * Original Sports Ghuru Avatar Crest Helper.
 * All 102 third-party star avatar portraits and names have been permanently removed
 * from the public build per Owner Update v3 (31 Dec 2026).
 * Fallback chain: user-uploaded avatar -> original generated crest -> initials.
 */
export interface StarAvatarItem {
  id: string;
  name: string;
  sport: string;
  roleTeam: string;
  jersey: string;
  primaryColor: string;
  secondaryColor: string;
  url: string;
  provisional?: boolean;
  provisionalReason?: string;
}

export const CHOSEN_AVATAR_STORAGE_KEY = 'sg_chosen_star_avatar_v1';

export const STAR_AVATARS: StarAvatarItem[] = [];

export const STAR_AVATAR_SPORT_COUNTS: Record<string, number> = {};

export function getChosenAvatarId(): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(CHOSEN_AVATAR_STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

export function setChosenAvatarId(_id: string | null): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(CHOSEN_AVATAR_STORAGE_KEY);
  } catch {}
}

export function findStarAvatar(_idOrName?: string | null): StarAvatarItem | null {
  return null;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates an original Sports Ghuru crest / athlete silhouette SVG data URL.
 * Zero real-person likenesses, zero third-party logos, safe for canvas PNG export.
 */
export function buildOriginalCrestDataUrl(opts?: {
  initials?: string;
  jersey?: string;
  primaryColor?: string;
  secondaryColor?: string;
  haloColor?: string;
}): string {
  const initials = escapeXml((opts?.initials || 'SG').trim().slice(0, 3).toUpperCase() || 'SG');
  const jersey = escapeXml(String(opts?.jersey ?? '').trim().slice(0, 2));
  const c1 = escapeXml(opts?.primaryColor || '#0f172a');
  const c2 = escapeXml(opts?.secondaryColor || '#10b981');
  const halo = escapeXml(opts?.haloColor || '#06b6d4');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="55%" stop-color="#060b19"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="46%">
      <stop offset="0%" stop-color="${halo}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${halo}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="96" fill="url(#bg)"/>
  <circle cx="256" cy="210" r="190" fill="url(#glow)"/>
  <circle cx="256" cy="256" r="228" fill="none" stroke="${halo}" stroke-opacity="0.5" stroke-width="6"/>
  <circle cx="256" cy="182" r="68" fill="#1e293b" stroke="${halo}" stroke-width="5"/>
  <path d="M126 392 C134 300 184 268 256 268 C328 268 378 300 386 392 Z" fill="#1e293b" stroke="${c2}" stroke-width="5"/>
  <text x="256" y="202" text-anchor="middle" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="60">${initials}</text>
  ${jersey ? `<text x="256" y="362" text-anchor="middle" fill="#f5c542" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="74">#${jersey}</text>` : ''}
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const ORIGINAL_SAMPLE_CREST_URL = buildOriginalCrestDataUrl({
  initials: 'AR',
  jersey: '07',
  primaryColor: '#1d4ed8',
  secondaryColor: '#10b981',
  haloColor: '#06b6d4',
});
