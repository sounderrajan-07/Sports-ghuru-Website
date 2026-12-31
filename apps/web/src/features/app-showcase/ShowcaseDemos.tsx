import React, { useMemo, useState } from 'react';
import { Clock, Flame, Search, Sparkles, X } from 'lucide-react';
import {
  ANIMATION_REGISTRY,
  DEFAULT_SETTINGS,
  CelebrationOverlay,
  CoinToss,
  type AnimationEntry,
} from '../../animations/kit/index.js';
import { STAR_AVATARS, type StarAvatarItem } from '../../lib/starAvatars.js';
import { ATTENTION_IDS, CLOCK_IDS, DEMO_MOMENTS, trackShowcaseEvent } from './appShowcaseData.js';

const DEMO_SETTINGS = {
  ...DEFAULT_SETTINGS,
  enabled: true,
  intensity: 'full' as const,
  frequency: 'all' as const,
  language: 'both' as const,
  sound: false,
  haptics: false,
  reducedMotion: 'respect' as const,
};

export const CelebrationAndCoinTossDemo: React.FC = () => {
  const [activeMoment, setActiveMoment] = useState<{
    entry: AnimationEntry;
    player: string;
    team: string;
    scoreLine: string;
  } | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [showToss, setShowToss] = useState(false);

  const playMoment = (m: (typeof DEMO_MOMENTS)[number]) => {
    const entry = ANIMATION_REGISTRY.find((e) => e.id === m.id);
    if (!entry) return;
    setTapCount((c) => c + 1);
    setActiveMoment({
      entry,
      player: m.player,
      team: m.team,
      scoreLine: m.scoreLine,
    });
    trackShowcaseEvent('demo_celebration_tap', { moment_id: m.id });
  };

  return (
    <div className="space-y-8">
      {/* Real full-screen kit overlay when user taps any moment */}
      {activeMoment && (
        <CelebrationOverlay
          entry={activeMoment.entry}
          payload={{
            playerName: activeMoment.player,
            teamName: activeMoment.team,
            scoreLine: activeMoment.scoreLine,
          }}
          settings={DEMO_SETTINGS}
          onDone={() => setActiveMoment(null)}
        />
      )}

      <div className="as-glass p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-300 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Interactive · Live Kit Registry
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              Tap One. Feel the Arena.
            </h3>
            <p className="text-sm text-cyan-300 font-semibold mt-0.5">
              SIX adicha screen adhiranum — real benchmark animations from our 136-entry kit.
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Demo Taps (This Session)</div>
            <div className="text-2xl font-extrabold text-amber-300 tabular-nums">{tapCount}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {DEMO_MOMENTS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => playMoment(m)}
              className={`min-h-[56px] p-3 rounded-2xl border text-left transition active:scale-[0.97] ${
                m.id === 'core.cricket.six'
                  ? 'as-grad-btn border-cyan-300/60 shadow-[0_0_24px_rgba(6,182,212,0.3)]'
                  : 'bg-[#0a1626] border-sky-300/15 hover:border-cyan-400/50 text-white'
              }`}
            >
              <div className="text-xs font-bold text-cyan-200/90 uppercase tracking-wider">{m.sport}</div>
              <div className="text-[15px] font-extrabold text-white mt-0.5">{m.label}</div>
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-400">
          Sound is <strong className="text-slate-200">OFF by default</strong>. Tap anywhere during playback to skip. Playing exact registry IDs (16 shown of 136 total).
        </p>
      </div>

      {/* Exact Coin Toss Benchmark Demo */}
      <div className="as-glass p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              Approved Benchmark · core.cricket.coin-toss
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-2">
              Match-Day Coin Toss Ceremony
            </h3>
            <p className="text-sm text-slate-300">Call Heads or Tails, watch the 8-turn flip &amp; proof code.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowToss((v) => !v)}
            className="as-grad-btn min-h-[48px] px-5 rounded-xl font-bold text-[15px]"
          >
            {showToss ? 'Hide Coin Toss' : 'Launch Coin Toss'}
          </button>
        </div>
        {showToss && (
          <div className="rounded-2xl overflow-hidden bg-[#050b14] border border-sky-300/15 p-3">
            <CoinToss
              teamA={{ name: 'Chennai XI (Sample)', colour: '#2563eb', captain: 'Captain A' }}
              teamB={{ name: 'Marina CC (Sample)', colour: '#10b981', captain: 'Captain B' }}
              onComplete={() => {}}
            />
          </div>
        )}
      </div>

      {/* 7 Live Clocks + Top 10 Attention Hooks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="as-glass p-5 space-y-3">
          <div className="flex items-center gap-2 text-cyan-300 font-extrabold text-sm uppercase tracking-wider">
            <Clock className="w-4 h-4" /> 7 Live Match Clocks
          </div>
          <div className="flex flex-wrap gap-2">
            {CLOCK_IDS.map((cid) => {
              const entry = ANIMATION_REGISTRY.find((e) => e.id === cid);
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() =>
                    entry &&
                    setActiveMoment({
                      entry,
                      player: 'Live Clock',
                      team: 'SAMPLE',
                      scoreLine: '00:05',
                    })
                  }
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0a1626] border border-sky-300/15 hover:border-cyan-400/50 text-[13px] font-bold text-slate-200"
                >
                  {entry?.nameEn || cid}
                </button>
              );
            })}
          </div>
        </div>

        <div className="as-glass p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm uppercase tracking-wider">
            <Flame className="w-4 h-4" /> Top 10 Daily Attention Hooks
          </div>
          <div className="flex flex-wrap gap-2">
            {ATTENTION_IDS.map((aid) => {
              const entry = ANIMATION_REGISTRY.find((e) => e.id === aid);
              return (
                <button
                  key={aid}
                  type="button"
                  onClick={() =>
                    entry &&
                    setActiveMoment({
                      entry,
                      player: 'Sample Fan',
                      team: 'Chennai XI',
                      scoreLine: 'Live Hook',
                    })
                  }
                  className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0a1626] border border-amber-400/20 hover:border-amber-400/60 text-[13px] font-bold text-slate-200"
                >
                  {entry?.nameEn || aid}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AvatarIconStudio: React.FC<{ onNotify: (source: string) => void }> = ({ onNotify }) => {
  // Exclude provisional Giannis entry from public showcase (101 shown publicly).
  const publicAvatars = useMemo(
    () => STAR_AVATARS.filter((a: any) => !a.provisionalReason && a.id !== 'giannis-antetokounmpo'),
    []
  );
  const sports = useMemo(() => {
    const counts = new Map<string, number>();
    publicAvatars.forEach((a) => counts.set(a.sport, (counts.get(a.sport) || 0) + 1));
    return ['All', ...Array.from(counts.keys()).sort()];
  }, [publicAvatars]);

  const [selectedSport, setSelectedSport] = useState('All');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<StarAvatarItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicAvatars.filter(
      (a) =>
        (selectedSport === 'All' || a.sport === selectedSport) &&
        (!q || a.name.toLowerCase().includes(q) || a.sport.toLowerCase().includes(q))
    );
  }, [publicAvatars, selectedSport, query]);

  return (
    <div className="as-glass p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
            {publicAvatars.length} Public Star Icons · 3D Studio
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
            Choose Your Icon
          </h3>
          <p className="text-sm text-slate-300 mt-0.5">
            In-app profile icons across 12 sports. No player endorsement is claimed or implied.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search icon or sport..."
            aria-label="Search star icons"
            className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-[#050b14] border border-sky-300/20 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {sports.map((sp) => {
          const count = sp === 'All' ? publicAvatars.length : publicAvatars.filter((a) => a.sport === sp).length;
          return (
            <button
              key={sp}
              type="button"
              onClick={() => setSelectedSport(sp)}
              className={`min-h-[38px] px-3 py-1 rounded-xl text-[13px] font-bold border transition ${
                selectedSport === sp
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-[#0a1626] border-sky-300/15 text-slate-300 hover:border-cyan-400/40'
              }`}
            >
              {sp} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
        {filtered.slice(0, 48).map((av) => (
          <button
            key={av.id}
            type="button"
            onClick={() => setPreview(av)}
            className="group rounded-2xl p-2 bg-[#0a1626] border border-sky-300/15 hover:border-cyan-400/60 flex flex-col items-center gap-1.5 transition"
          >
            <img
              src={av.url}
              alt={`${av.name} — ${av.sport}`}
              loading="lazy"
              className="w-14 h-14 rounded-xl object-cover bg-slate-900 group-hover:scale-105 transition-transform"
            />
            <span className="text-xs font-bold text-slate-200 truncate w-full text-center">
              {av.name.split(' ')[0]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length > 48 && (
        <p className="text-xs text-slate-400 text-center">
          Showing 48 of {filtered.length} matching icons — filter by sport or search to browse all {publicAvatars.length}.
        </p>
      )}

      {preview && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#030814]/80 backdrop-blur-md"
          onClick={() => setPreview(null)}
        >
          <div
            className="relative max-w-xs w-full rounded-3xl bg-[#0a1626] border border-cyan-400/40 p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreview(null)}
              aria-label="Close icon preview"
              className="absolute right-3 top-3 min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={preview.url}
              alt={`${preview.name} — ${preview.sport}`}
              className="w-32 h-32 mx-auto rounded-2xl object-cover ring-4 ring-cyan-400/50 shadow-[0_0_32px_rgba(34,211,238,0.35)]"
            />
            <div>
              <div className="text-xl font-extrabold text-white">{preview.name}</div>
              <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider mt-0.5">
                {preview.sport} · In-App Icon Preview
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPreview(null);
                onNotify('avatar_preview');
              }}
              className="as-grad-btn w-full min-h-[48px] rounded-xl font-bold text-sm"
            >
              Get This Icon in the App
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
