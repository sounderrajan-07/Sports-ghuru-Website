import React, { useMemo, useState } from 'react';
import { Clock, Flame, Play, Search, Sparkles, X } from 'lucide-react';
import {
  ANIMATION_REGISTRY,
  DEFAULT_SETTINGS,
  CelebrationOverlay,
  CoinToss,
  HeroObject,
  type AnimationEntry,
} from '../../animations/kit/index.js';
import { CelebrationStage } from '../../components/animation/CelebrationStage.js';
import type { CelebrationEventPayload, CelebrationEventType } from '../../lib/celebrationEngine.js';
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

/** Maps each showcase moment ID to the EXACT WAAPI CelebrationStage eventType from Prototype (3).html! */
const PROTO3_EVENT_MAP: Record<string, { eventType: CelebrationEventType; sport: string; photo?: string; color: string }> = {
  'core.cricket.six': { eventType: 'SIX', sport: 'Cricket', photo: '/avatars/ms-dhoni.jpg', color: '#2563eb' },
  'core.cricket.four': { eventType: 'FOUR', sport: 'Cricket', photo: '/avatars/virat-kohli.jpg', color: '#0284c7' },
  'core.cricket.wicket': { eventType: 'WICKET', sport: 'Cricket', photo: '/avatars/jasprit-bumrah.jpg', color: '#dc2626' },
  'core.cricket.fifty': { eventType: 'FIFTY', sport: 'Cricket', photo: '/avatars/rohit-sharma.jpg', color: '#d97706' },
  'sport.moment.kabaddi.super-raid': { eventType: 'SUPER_RAID', sport: 'Kabaddi', photo: '/avatars/pardeep-narwal.jpg', color: '#ea580c' },
  'sport.moment.football.goal': { eventType: 'GOAL', sport: 'Football', photo: '/avatars/sunil-chhetri.jpg', color: '#16a34a' },
  'sport.moment.badminton.smash': { eventType: 'SMASH', sport: 'Badminton', photo: '/avatars/pv-sindhu.jpg', color: '#7c3aed' },
  'sport.moment.volleyball.spike': { eventType: 'SUPER_SPIKE', sport: 'Volleyball', color: '#0d9488' },
  'sport.moment.basketball.dunk': { eventType: 'SLAM_DUNK', sport: 'Basketball', color: '#c2410c' },
  'sport.moment.tennis.ace': { eventType: 'TENNIS_ACE', sport: 'Tennis', color: '#4d7c0f' },
  'sport.moment.table-tennis.smash': { eventType: 'TT_SMASH', sport: 'Table Tennis', color: '#be185d' },
  'sport.moment.hockey.goal': { eventType: 'HOCKEY_GOAL', sport: 'Hockey', color: '#0369a1' },
  'sport.moment.athletics.gold': { eventType: 'GOLD', sport: 'Athletics', color: '#ca8a04' },
  'sport.moment.swimming.gold': { eventType: 'SWIM_GOLD', sport: 'Swimming', color: '#0891b2' },
  'sport.moment.chess.checkmate': { eventType: 'CHECKMATE', sport: 'Chess', color: '#92400e' },
  'after.match.mvp-reveal': { eventType: 'MVP_ANNOUNCED', sport: 'Cricket', photo: '/avatars/ms-dhoni.jpg', color: '#d97706' },
};

export const CelebrationAndCoinTossDemo: React.FC = () => {
  // Exact Sports Ghuru Celebration Prototype (3).html WAAPI full-screen stage
  const [stageEvent, setStageEvent] = useState<CelebrationEventPayload | null>(null);
  // Secondary overlay for 7 clocks & Top 10 attention hooks from kit registry
  const [activeMoment, setActiveMoment] = useState<{
    entry: AnimationEntry;
    player: string;
    team: string;
    scoreLine: string;
  } | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [showToss, setShowToss] = useState(true);

  const playMoment = (m: (typeof DEMO_MOMENTS)[number]) => {
    setTapCount((c) => c + 1);
    const spec = PROTO3_EVENT_MAP[m.id];
    trackShowcaseEvent('demo_celebration_tap', { moment_id: m.id });

    if (spec) {
      setStageEvent({
        eventId: `demo-${m.id}-${Date.now()}`,
        matchId: 'showcase-demo',
        timestamp: new Date().toISOString(),
        sport: spec.sport,
        eventType: spec.eventType,
        playerName: m.player,
        teamName: m.team,
        teamShort: 'CXI',
        teamColor: spec.color,
        photoUrl: spec.photo || null,
        playerScore: m.scoreLine,
        teamScoreBefore: 88,
        teamScoreAfter: spec.eventType === 'SIX' ? 94 : spec.eventType === 'FOUR' ? 92 : 90,
        wicketsAfter: spec.eventType === 'WICKET' ? 4 : 3,
        oversDisplay: '8.2',
        runRateAfter: '11.28',
        milestoneCountTarget: 50,
        foursCount: 4,
        sixesCount: 3,
        ballsFaced: 22,
        mvpTotalPoints: 72,
        mvpPointsDelta: 10,
        mvpTopLines: [
          { label: 'Runs (42 × 1)', points: 42 },
          { label: 'Wickets (3 × 10)', points: 30 },
        ],
        resultSummary: 'Chennai XI Won by 18 Runs (Sample)',
      });
      return;
    }

    const entry = ANIMATION_REGISTRY.find((e) => e.id === m.id);
    if (entry) {
      setActiveMoment({ entry, player: m.player, team: m.team, scoreLine: m.scoreLine });
    }
  };

  return (
    <div className="space-y-8">
      {/* EXACT WAAPI CelebrationStage from Sports Ghuru Celebration Prototype (3).html */}
      <CelebrationStage
        event={stageEvent}
        variant="broadcast"
        onComplete={() => setStageEvent(null)}
      />

      {/* Kit overlay for 7 clocks & Top 10 attention hooks */}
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

      {/* COLORFUL 16-MOMENT ARENA DECK (Plays EXACT Prototype 3 WAAPI Choreography!) */}
      <div className="as-glass p-5 sm:p-7 space-y-5 relative overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-30"
          style={{ background: 'radial-gradient(circle, #06b6d4, #2563eb, transparent)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-600/30 to-emerald-500/30 border border-cyan-400/50 text-cyan-200 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Exact Prototype (3) WAAPI Stadium Engine
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              Tap Any Moment. Feel the Stadium Explode.
            </h3>
            <p className="text-sm text-amber-300 font-semibold mt-0.5">
              SIX adicha screen adhiranum — flying stumps, goal nets, raid courts, confetti &amp; EN/தமிழ் slams!
            </p>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-[#050b14]/80 border border-amber-400/35 text-right">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Demo Taps</div>
            <div className="text-2xl font-extrabold text-amber-300 tabular-nums">{tapCount}</div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {DEMO_MOMENTS.map((m) => {
            const entry = ANIMATION_REGISTRY.find((e) => e.id === m.id);
            const c1 = entry?.colors.primary ?? '#0B3D91';
            const c2 = entry?.colors.secondary ?? '#00C2FF';
            const c3 = entry?.colors.accent ?? '#FFC400';
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => playMoment(m)}
                className="group relative overflow-hidden min-h-[126px] p-3.5 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-1 active:scale-[0.97] flex flex-col justify-between"
                style={{
                  background: `linear-gradient(145deg, ${c1}ee 0%, ${c2}66 75%, #050b14 100%)`,
                  borderColor: `${c3}77`,
                  boxShadow: `0 10px 28px ${c1}44`,
                }}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <span className="px-2 py-0.5 rounded-full bg-black/45 text-[11px] font-extrabold uppercase tracking-wider text-white/90">
                    {m.sport}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-black/45 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </span>
                </div>
                <div className="flex items-end justify-between gap-1 mt-1">
                  <div className="min-w-0">
                    <div className="text-base font-extrabold text-white leading-tight drop-shadow">
                      {m.label}
                    </div>
                    <div className="text-xs font-bold text-amber-200 truncate">{m.tamil}</div>
                  </div>
                  {entry && (
                    <div className="shrink-0 -mr-1 -mb-1 group-hover:scale-110 transition-transform drop-shadow-lg">
                      <HeroObject kind={entry.hero} size={46} />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <p className="relative z-10 text-xs text-slate-300">
          Every card fires our <strong className="text-cyan-300">exact <code className="text-amber-300">CelebrationStage</code> WAAPI choreography</strong> ported from{' '}
          <strong className="text-white">Sports Ghuru Celebration Prototype (3).html</strong>. Sound is{' '}
          <strong className="text-white">OFF by default</strong> · tap X or anywhere to skip.
        </p>
      </div>

      {/* Exact Coin Toss Benchmark Demo */}
      <div className="as-glass p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              Approved Benchmark · core.cricket.coin-toss
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-2">
              Match-Day Coin Toss Ceremony
            </h3>
            <p className="text-sm text-slate-300">Call Heads or Tails, watch the 8-turn flip, bounce ripples &amp; proof code.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowToss((v) => !v)}
            className="as-grad-btn min-h-[44px] px-5 rounded-xl font-bold text-sm"
          >
            {showToss ? 'Collapse Toss' : 'Launch Coin Toss'}
          </button>
        </div>
        {showToss && (
          <div className="rounded-2xl overflow-hidden bg-[#050b14] border border-amber-400/25 p-2 sm:p-4">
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
        <div className="as-glass p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-cyan-300 font-extrabold text-sm uppercase tracking-wider">
            <Clock className="w-4 h-4" /> 7 Live Match Clocks (Tap to Play)
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {CLOCK_IDS.map((cid) => {
              const entry = ANIMATION_REGISTRY.find((e) => e.id === cid);
              const c1 = entry?.colors.primary ?? '#0e7490';
              const c2 = entry?.colors.secondary ?? '#06b6d4';
              const c3 = entry?.colors.accent ?? '#facc15';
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
                  className="rounded-xl p-3 border text-left flex items-center justify-between gap-2 transition hover:-translate-y-0.5 active:scale-[0.97]"
                  style={{
                    background: `linear-gradient(135deg, ${c1}cc 0%, ${c2}44 100%)`,
                    borderColor: `${c3}55`,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-extrabold text-white truncate">{entry?.nameEn || cid}</div>
                    <div className="text-xs text-white/80 capitalize">{entry?.subcategory || 'clock'}</div>
                  </div>
                  {entry && <HeroObject kind={entry.hero} size={34} />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="as-glass p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-amber-300 font-extrabold text-sm uppercase tracking-wider">
            <Flame className="w-4 h-4" /> Top 10 Daily Attention Hooks (Tap to Play)
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {ATTENTION_IDS.map((aid) => {
              const entry = ANIMATION_REGISTRY.find((e) => e.id === aid);
              const c1 = entry?.colors.primary ?? '#5b21b6';
              const c2 = entry?.colors.secondary ?? '#7c3aed';
              const c3 = entry?.colors.accent ?? '#fb923c';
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
                  className="rounded-xl p-3 border text-left flex items-center justify-between gap-2 transition hover:-translate-y-0.5 active:scale-[0.97]"
                  style={{
                    background: `linear-gradient(135deg, ${c1}cc 0%, ${c2}44 100%)`,
                    borderColor: `${c3}55`,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-extrabold text-white truncate">{entry?.nameEn || aid}</div>
                    <div className="text-xs text-white/80 truncate">{entry?.nameTa}</div>
                  </div>
                  {entry && <HeroObject kind={entry.hero} size={32} />}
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
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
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
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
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
            className="group rounded-2xl p-2 bg-gradient-to-b from-[#0e203b] to-[#081222] border border-sky-300/20 hover:border-cyan-400/70 flex flex-col items-center gap-1.5 transition"
          >
            <img
              src={av.url}
              alt={`${av.name} — ${av.sport}`}
              loading="lazy"
              className="w-14 h-14 rounded-xl object-cover bg-slate-900 group-hover:scale-105 transition-transform ring-1 ring-white/15"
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
            className="relative max-w-xs w-full rounded-3xl bg-gradient-to-b from-[#0f2544] to-[#071222] border border-cyan-400/50 p-6 text-center space-y-4 shadow-2xl"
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
              className="w-32 h-32 mx-auto rounded-2xl object-cover ring-4 ring-cyan-400/60 shadow-[0_0_36px_rgba(34,211,238,0.4)]"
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
