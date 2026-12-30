/**
 * Dev-only gallery: browse, search and play every registered animation.
 * Mount inside <AnimationProvider> (and <AnimationSettingsProvider>).
 * Plain sg- classes + small inline styles; no external dependencies.
 */
import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useAnimations } from './AnimationProvider';
import {
  ANIMATION_REGISTRY,
  REGISTRY_COUNT,
  countByCategory,
} from './registry';
import type { AnimationCategory, CelebrationPayload } from './types';

const CATEGORY_LABELS: Record<AnimationCategory, string> = {
  'core.cricket': 'Core Cricket',
  'sport.moment': 'Sport Moments',
  'after.match': 'After Match',
  signature: 'Signature',
  clock: 'Clocks',
  attention: 'Attention',
  'profile.avatar': 'Profile Avatar',
};

const SAMPLE_PAYLOAD: CelebrationPayload = {
  playerName: 'Arun Kumar',
  teamName: 'Chennai Kings',
  teamColour: '#0B3D91',
  scoreLine: '72* (38)',
  statLine: 'MVP 142 pts',
  subLine: 'Sports Ghuru sample',
};

const styles: Record<string, CSSProperties> = {
  root: { fontFamily: 'system-ui, sans-serif', padding: 16, maxWidth: 1100, margin: '0 auto' },
  controls: { display: 'flex', gap: 12, flexWrap: 'wrap', margin: '12px 0' },
  input: { flex: '1 1 220px', padding: '8px 12px', fontSize: 16 },
  select: { padding: '8px 12px', fontSize: 16 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: 12,
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  card: { border: '1px solid #ccc', borderRadius: 12, padding: 12 },
  swatches: { display: 'flex', gap: 6, margin: '8px 0' },
  swatch: { width: 22, height: 22, borderRadius: 6, border: '1px solid rgba(0,0,0,.2)' },
  meta: { fontSize: 13, opacity: 0.8, margin: '4px 0' },
  play: { padding: '8px 16px', fontSize: 15, cursor: 'pointer', borderRadius: 8 },
};

export function DevAnimationsGallery() {
  const { play } = useAnimations();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | AnimationCategory>('all');
  const counts = useMemo(() => countByCategory(), []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANIMATION_REGISTRY.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.id.toLowerCase().includes(q) ||
        entry.nameEn.toLowerCase().includes(q) ||
        entry.nameTa.includes(query.trim()) ||
        (entry.subcategory ?? '').toLowerCase().includes(q) ||
        entry.trigger.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <section className="sg-gallery" style={styles.root} aria-label="Animation gallery">
      <h1>Sports Ghuru Animations — {REGISTRY_COUNT} total</h1>
      <p className="sg-gallery-counts" aria-label="Counts by category">
        {(Object.keys(CATEGORY_LABELS) as AnimationCategory[]).map((cat) => (
          <span key={cat} style={{ marginRight: 12 }}>
            {CATEGORY_LABELS[cat]}: <strong>{counts[cat]}</strong>
          </span>
        ))}
      </p>

      <div className="sg-gallery-controls" style={styles.controls}>
        <label>
          Search{' '}
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="six, kabaddi, சிக்ஸர்…"
            aria-label="Search animations"
            style={styles.input}
          />
        </label>
        <label>
          Category{' '}
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as 'all' | AnimationCategory)}
            aria-label="Filter by category"
            style={styles.select}
          >
            <option value="all">All ({REGISTRY_COUNT})</option>
            {(Object.keys(CATEGORY_LABELS) as AnimationCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]} ({counts[cat]})
              </option>
            ))}
          </select>
        </label>
      </div>

      <p role="status" aria-live="polite">
        Showing {visible.length} of {REGISTRY_COUNT} animations
      </p>

      <ul className="sg-gallery-grid" style={styles.grid}>
        {visible.map((entry) => (
          <li key={entry.id} className="sg-gallery-card" style={styles.card}>
            <strong>
              {entry.nameEn} · {entry.nameTa}
            </strong>
            <div style={styles.swatches} aria-hidden="true">
              <span style={{ ...styles.swatch, background: entry.colors.primary }} />
              <span style={{ ...styles.swatch, background: entry.colors.secondary }} />
              <span style={{ ...styles.swatch, background: entry.colors.accent }} />
            </div>
            <p style={styles.meta}>
              {entry.id} · {CATEGORY_LABELS[entry.category]}
              {entry.subcategory ? ` / ${entry.subcategory}` : ''} · {entry.hero} ·{' '}
              {entry.durationMs}ms · P{entry.priority}
              {entry.major ? ' · major' : ''}
              {entry.poster ? ' · poster' : ''}
            </p>
            <p style={styles.meta}>{entry.trigger}</p>
            <button
              type="button"
              className="sg-gallery-play"
              style={styles.play}
              aria-label={`Play ${entry.nameEn} animation`}
              onClick={() => play(entry.id, SAMPLE_PAYLOAD)}
            >
              ▶ Play
            </button>
          </li>
        ))}
      </ul>

      {visible.length === 0 ? <p>No animations match your search.</p> : null}
    </section>
  );
}

export default DevAnimationsGallery;
