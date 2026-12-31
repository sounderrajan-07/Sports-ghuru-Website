import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Download,
  Flame,
  Languages,
  Layers,
  Maximize2,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Smartphone,
  Sparkles,
  Star,
  Vibrate,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ANIMATION_REGISTRY,
  AvatarReactions,
  CoinToss,
  generatePosterBlob,
  HeroObject,
  type AvatarReaction,
} from '../../animations/kit/index.js';
import { CelebrationStage } from '../../components/animation/CelebrationStage.js';
import {
  SixPrototypeStage,
  type SixMomentSample,
} from '../../components/animation/SixPrototypeStage.js';
import type { CelebrationEventPayload, CelebrationEventType } from '../../lib/celebrationEngine.js';
import type { CelebrationVariant, DeviceMotionTier } from '../../lib/motionTokens.js';
import { STAR_AVATARS, type StarAvatarItem } from '../../lib/starAvatars.js';
import { DEMO_MOMENTS, trackShowcaseEvent } from './appShowcaseData.js';

// Real zero-prop interactive hubs — lazily loaded & unmounted when inactive (stops off-screen clocks CPU!)
const MatchClocksHub = React.lazy(() => import('../../components/animation/MatchClocksHub.js'));
const AttentionTenHub = React.lazy(() => import('../../components/animation/AttentionTenHub.js'));
const SignatureAnimationsHub = React.lazy(() => import('../../components/animation/SignatureAnimationsHub.js'));

type RealHubTab = 'clocks' | 'attention' | 'signatures';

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

const SIX_BENCHMARK_SAMPLE: SixMomentSample = {
  playerName: 'Vignesh R (Sample)',
  teamName: 'Chennai XI (Sample)',
  teamShort: 'CXI',
  teamColorKey: 'yellow',
  photoUrl: '/avatars/ms-dhoni.jpg',
  playerScore: '34* (11)',
  teamScoreBefore: 47,
  teamScoreAfter: 53,
  wickets: 1,
  oversDisplay: '3.0',
  runRateAfter: '17.7',
};

const HUB_LOADING = (
  <div className="min-h-[240px] rounded-2xl bg-[#060b19] border border-slate-800 flex items-center justify-center text-sm font-semibold text-slate-300">
    Loading real interactive hub…
  </div>
);

export const CelebrationAndCoinTossDemo: React.FC = () => {
  // Exact Sports Ghuru Celebration Prototype (3).html WAAPI full-screen stage
  const [stageEvent, setStageEvent] = useState<CelebrationEventPayload | null>(null);
  // Locked SIX storyboard benchmark (SixPrototypeStage)
  const [sixActive, setSixActive] = useState(false);
  const [lastSkipMs, setLastSkipMs] = useState<number | null>(null);

  // Real Prototype controls (every single toggle visibly changes runtime behaviour)
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [soundOn, setSoundOn] = useState(false);
  const [hapticsOn, setHapticsOn] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [deviceTier, setDeviceTier] = useState<DeviceMotionTier>('high');
  const [stageVariant, setStageVariant] = useState<CelebrationVariant>('broadcast');

  const [tapCount, setTapCount] = useState(0);
  // Coin toss launch card collapsed by default (not open-by-default clutter)
  const [showToss, setShowToss] = useState(false);
  // Lazy-mounted real interactive hub (7 Clocks / Top 10 Hooks / 74 Signatures)
  const [activeHub, setActiveHub] = useState<RealHubTab>('clocks');

  const ta = lang === 'ta';

  const systemReduced =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const effectiveReduced = reduceMotion || systemReduced;

  // Live registry count proof derived directly from ANIMATION_REGISTRY
  const registryCounts = useMemo(() => {
    const counts = { total: ANIMATION_REGISTRY.length, core: 0, sport: 0, after: 0, signature: 0, clock: 0, attention: 0, profile: 0 };
    for (const e of ANIMATION_REGISTRY) {
      if (e.id.startsWith('core.cricket.')) counts.core += 1;
      else if (e.id.startsWith('sport.moment.')) counts.sport += 1;
      else if (e.id.startsWith('after.match.')) counts.after += 1;
      else if (e.id.startsWith('signature.')) counts.signature += 1;
      else if (e.id.startsWith('clock.')) counts.clock += 1;
      else if (e.id.startsWith('attention.')) counts.attention += 1;
      else if (e.id.startsWith('profile.avatar.')) counts.profile += 1;
    }
    return counts;
  }, []);

  const playSixBenchmark = () => {
    setStageEvent(null); // Prevent stacking
    setTapCount((c) => c + 1);
    setSixActive(true);
    trackShowcaseEvent('demo_six_benchmark_play', { lang, tier: deviceTier });
  };

  const playMoment = (m: (typeof DEMO_MOMENTS)[number]) => {
    setSixActive(false); // Prevent stacking
    setTapCount((c) => c + 1);
    const spec = PROTO3_EVENT_MAP[m.id];
    trackShowcaseEvent('demo_celebration_tap', { moment_id: m.id, lang, variant: stageVariant });
    if (!spec) return;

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
      resultSummary: 'Chennai XI Won by 14 Runs (SAMPLE)',
    });
  };

  return (
    <div className="space-y-8 text-base">
      {/* EXACT WAAPI CelebrationStage from Sports Ghuru Celebration Prototype (3).html */}
      <CelebrationStage
        event={stageEvent}
        variant={stageVariant}
        onComplete={() => setStageEvent(null)}
      />

      {/* LOCKED SIX BENCHMARK (SixPrototypeStage — anticipation → slam → count-up → confetti → <300ms skip) */}
      <SixPrototypeStage
        active={sixActive}
        moment={SIX_BENCHMARK_SAMPLE}
        lang={lang}
        intensity={effectiveReduced ? 'Subtle' : 'Full'}
        variant={stageVariant === 'scorer' ? 'scorer' : 'public'}
        reducedMotion={effectiveReduced}
        tier={effectiveReduced ? 'low' : deviceTier}
        soundEnabled={soundOn}
        hapticsEnabled={hapticsOn}
        showDevReadout={true}
        onExit={(ms) => {
          setSixActive(false);
          if (typeof ms === 'number') setLastSkipMs(Math.round(ms));
        }}
      />

      {/* 1. CELEBRATIONS + PROTOTYPE CONTROLS */}
      <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-20"
          style={{ background: 'radial-gradient(circle, #06b6d4, #2563eb, transparent)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/45 text-cyan-200 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> {registryCounts.total} Kit Animations · Zero Overlay Mocks
            </span>
            <h3 className="text-[28px] sm:text-[36px] font-bold text-white font-['Oswald'] uppercase tracking-tight leading-tight">
              {ta ? 'தட்டவும். ஸ்டேடியத்தை உணரவும்.' : 'Tap Any Moment. Feel the Arena.'}
            </h3>
            <p className="text-sm text-amber-300 font-semibold">
              {ta
                ? 'SIX அடிச்சா ஸ்கிரீன் அதிரும் — SixPrototypeStage + CelebrationStage (SAMPLE).'
                : 'SIX adicha screen adhiranum — exact Prototype (3) WAAPI stages + locked SIX benchmark (SAMPLE).'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {lastSkipMs !== null && (
              <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-200 tabular-nums">
                Last skip: {lastSkipMs}ms
              </div>
            )}
            <div className="px-4 py-2 rounded-2xl bg-[#060b19] border border-amber-400/35 text-right">
              <div className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider">Demo Taps</div>
              <div className="text-2xl font-extrabold text-amber-300 tabular-nums">{tapCount}</div>
            </div>
          </div>
        </div>

        {/* Interactive Settings Strip — Every toggle genuinely updates stage props */}
        <div className="relative z-10 flex flex-wrap gap-2 p-3 rounded-2xl bg-[#060b19] border border-slate-800">
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
            className="min-h-[44px] px-3.5 rounded-xl border border-cyan-400/45 bg-cyan-500/10 text-cyan-200 text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Languages className="w-4 h-4" />
            {ta ? 'தமிழ் ON' : 'EN / தமிழ்'}
          </button>
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-bold inline-flex items-center gap-1.5 ${
              soundOn
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-700 bg-[#0f172a] text-slate-300'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            Sound: {soundOn ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setHapticsOn((h) => !h)}
            className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-bold inline-flex items-center gap-1.5 ${
              hapticsOn
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-700 bg-[#0f172a] text-slate-300'
            }`}
          >
            <Vibrate className="w-4 h-4" />
            Haptics: {hapticsOn ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setReduceMotion((r) => !r)}
            className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-bold inline-flex items-center gap-1.5 ${
              reduceMotion
                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                : 'border-slate-700 bg-[#0f172a] text-slate-300'
            }`}
          >
            Motion: {effectiveReduced ? 'Reduced' : 'Full'}
          </button>
          <button
            type="button"
            onClick={() => setDeviceTier((t) => (t === 'high' ? 'low' : 'high'))}
            className={`min-h-[44px] px-3.5 rounded-xl border text-sm font-bold inline-flex items-center gap-1.5 ${
              deviceTier === 'low'
                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                : 'border-slate-700 bg-[#0f172a] text-slate-300'
            }`}
          >
            <Zap className="w-4 h-4" />
            {deviceTier === 'low' ? 'Lite Mode (0 particles)' : 'Full Tier (120 particles)'}
          </button>
          <button
            type="button"
            onClick={() =>
              setStageVariant((v) => (v === 'broadcast' ? 'scorer' : 'broadcast'))
            }
            className="min-h-[44px] px-3.5 rounded-xl border border-slate-700 bg-[#0f172a] text-slate-200 text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Smartphone className="w-4 h-4 text-cyan-300" />
            Mode: {stageVariant === 'scorer' ? 'Scorer (fast)' : 'Public / Broadcast'}
          </button>
        </div>

        {/* Locked SIX Benchmark CTA */}
        <div className="relative z-10 rounded-2xl bg-gradient-to-r from-[#172554] via-[#060b19] to-[#064e3b] border border-amber-400/50 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Locked Benchmark · SixPrototypeStage.tsx
            </div>
            <div className="text-lg sm:text-xl font-bold text-white">
              {ta ? 'சிக்ஸர்! 47/1 → 53/1 (சாதனை மாதிரி)' : 'SIX! 47/1 → 53/1 — Anticipation, Hero Slam & Count-Up'}
            </div>
            <p className="text-sm text-slate-300">
              SAMPLE · Vignesh R 34* (11) · tap anywhere or X to test &lt;300ms skip latency.
            </p>
          </div>
          <button
            type="button"
            onClick={playSixBenchmark}
            className="min-h-[48px] px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            {ta ? 'SIX பெஞ்ச்மார்க் இயக்கு' : 'Play Exact SIX Benchmark'}
          </button>
        </div>

        {/* 16 Sport Moment Cards wired to real CelebrationStage */}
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
                className="group relative overflow-hidden min-h-[126px] p-3.5 rounded-2xl border text-left transition-transform duration-200 hover:-translate-y-1 active:scale-[0.97] flex flex-col justify-between"
                style={{
                  background: `linear-gradient(145deg, ${c1}ee 0%, ${c2}66 75%, #060b19 100%)`,
                  borderColor: `${c3}77`,
                  boxShadow: `0 10px 28px ${c1}44`,
                }}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <span className="px-2 py-0.5 rounded-full bg-black/50 text-xs font-extrabold uppercase tracking-wider text-white">
                    {m.sport}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </span>
                </div>
                <div className="flex items-end justify-between gap-1 mt-1">
                  <div className="min-w-0">
                    <div className="text-base font-extrabold text-white leading-tight drop-shadow">
                      {ta ? m.tamil : m.label}
                    </div>
                    <div className="text-xs font-bold text-amber-200 truncate">
                      {ta ? m.label : m.tamil}
                    </div>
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

        {/* Verified Registry Proof Bar (136 Exact) */}
        <div className="relative z-10 px-4 py-3 rounded-xl bg-[#060b19] border border-slate-800 text-xs text-[#94a3b8] flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-white">Registry proof ({registryCounts.total} exact):</strong>{' '}
            {registryCounts.core} core + {registryCounts.sport} sport + {registryCounts.after} after-match +{' '}
            {registryCounts.signature} signature + {registryCounts.clock} clocks + {registryCounts.attention} hooks +{' '}
            {registryCounts.profile} profile
          </span>
          <span className="text-emerald-300 font-bold">Sound OFF default · Tap X to skip</span>
        </div>
      </div>

      {/* 2. COIN TOSS LAUNCH CARD (Collapsed by default — zero clutter!) */}
      <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              Approved Benchmark · CoinToss.tsx
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-['Oswald'] uppercase tracking-wide">
              {ta ? 'டாஸ் விழா (Coin Toss Ceremony)' : 'Match-Day Coin Toss Ceremony'}
            </h3>
            <p className="text-sm text-[#94a3b8]">
              Captains face-off, Heads/Tails call, 3D flip, winner, bat/bowl choice &amp; proof code (SAMPLE).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowToss((v) => !v)}
            className={`min-h-[48px] px-6 rounded-xl font-extrabold text-sm inline-flex items-center gap-2 transition-colors ${
              showToss
                ? 'bg-[#060b19] border border-slate-600 text-white hover:bg-slate-800'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            {showToss ? 'Close Coin Toss' : 'Play Coin Toss'}
          </button>
        </div>
        {showToss && (
          <div className="rounded-2xl overflow-hidden bg-[#060b19] border border-amber-400/30 p-2 sm:p-4">
            <CoinToss
              teamA={{ name: 'Chennai XI (Sample)', colour: '#2563eb', captain: 'Captain A' }}
              teamB={{ name: 'Marina CC (Sample)', colour: '#10b981', captain: 'Captain B' }}
              onComplete={() => {}}
            />
          </div>
        )}
      </div>

      {/* 3. REAL LAZY-LOADED HUBS: 7 Clocks + Top 10 Attention Hooks + 74 Signature Browser */}
      <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
              Real Interactive Hubs · Lazy-Loaded
            </span>
            <h3 className="text-[24px] sm:text-[32px] font-bold text-white font-['Oswald'] uppercase tracking-wide">
              7 Live Clocks · Top 10 Hooks · 74 Signatures
            </h3>
            <p className="text-sm text-[#94a3b8]">
              Mounted directly from <code className="text-cyan-300">MatchClocksHub</code>,{' '}
              <code className="text-cyan-300">AttentionTenHub</code> &amp;{' '}
              <code className="text-cyan-300">SignatureAnimationsHub</code> — only the active tab runs so off-screen clocks use zero CPU.
            </p>
          </div>
        </div>

        {/* Hub Switcher Tabs */}
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          role="tablist"
          aria-label="Interactive animation hubs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeHub === 'clocks'}
            onClick={() => setActiveHub('clocks')}
            className={`min-h-[56px] px-4 py-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
              activeHub === 'clocks'
                ? 'bg-emerald-500/15 border-emerald-400 text-white'
                : 'bg-[#060b19] border-slate-700 text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            <Clock className="w-5 h-5 text-cyan-300 shrink-0" />
            <div>
              <div className="text-sm font-extrabold">{registryCounts.clock} Live Match Clocks</div>
              <div className="text-xs text-[#94a3b8]">MatchClocksHub.tsx</div>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeHub === 'attention'}
            onClick={() => setActiveHub('attention')}
            className={`min-h-[56px] px-4 py-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
              activeHub === 'attention'
                ? 'bg-emerald-500/15 border-emerald-400 text-white'
                : 'bg-[#060b19] border-slate-700 text-slate-300 hover:border-amber-400/50'
            }`}
          >
            <Flame className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <div className="text-sm font-extrabold">Top {registryCounts.attention} Attention Hooks</div>
              <div className="text-xs text-[#94a3b8]">AttentionTenHub.tsx</div>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeHub === 'signatures'}
            onClick={() => setActiveHub('signatures')}
            className={`min-h-[56px] px-4 py-3 rounded-2xl border text-left flex items-center gap-3 transition-colors ${
              activeHub === 'signatures'
                ? 'bg-emerald-500/15 border-emerald-400 text-white'
                : 'bg-[#060b19] border-slate-700 text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            <Layers className="w-5 h-5 text-emerald-300 shrink-0" />
            <div>
              <div className="text-sm font-extrabold">{registryCounts.signature} Signature Animations</div>
              <div className="text-xs text-[#94a3b8]">SignatureAnimationsHub.tsx</div>
            </div>
          </button>
        </div>

        {/* Active Hub Mount */}
        <div className="rounded-2xl bg-[#060b19] border border-slate-800 p-3 sm:p-5 overflow-x-clip">
          <Suspense fallback={HUB_LOADING}>
            {activeHub === 'clocks' && <MatchClocksHub />}
            {activeHub === 'attention' && <AttentionTenHub />}
            {activeHub === 'signatures' && <SignatureAnimationsHub />}
          </Suspense>
        </div>

        <p className="text-xs text-[#94a3b8]">
          Client-side <strong className="text-white">SAMPLE</strong> demo only — clocks are illustrative (not official match timing), and scratch/spin/auction rewards carry no real points or money.
        </p>
      </div>
    </div>
  );
};

export const AvatarIconStudio: React.FC<{ onNotify: (source: string) => void }> = ({ onNotify }) => {
  // Public 3D star icons ONLY (excludes Giannis provisional — no public excuse copy)
  const publicAvatars = useMemo(
    () =>
      STAR_AVATARS.filter(
        (a) => !a.provisional && !a.provisionalReason && a.id !== 'giannis-antetokounmpo'
      ),
    []
  );

  const sports = useMemo(() => {
    const counts = new Map<string, number>();
    publicAvatars.forEach((a) => counts.set(a.sport, (counts.get(a.sport) || 0) + 1));
    return [
      { name: 'All', count: publicAvatars.length },
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([name, count]) => ({ name, count })),
    ];
  }, [publicAvatars]);

  const [selectedSport, setSelectedSport] = useState('All');
  const [rawQuery, setRawQuery] = useState('');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 24;

  const [selectedId, setSelectedId] = useState<string>(
    () => publicAvatars[0]?.id || 'ms-dhoni'
  );
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [lastReaction, setLastReaction] = useState<AvatarReaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Editable SAMPLE passport state (page state only — never written to account)
  const [passportName, setPassportName] = useState('Arjun S (Sample)');
  const [shareLang, setShareLang] = useState<'en' | 'ta'>('en');

  // Exact blob-backed passport PNG preview === downloaded PNG bytes
  const [passportBlob, setPassportBlob] = useState<Blob | null>(null);
  const [passportUrl, setPassportUrl] = useState('');
  const [passportBusy, setPassportBusy] = useState(false);
  const [passportError, setPassportError] = useState<string | null>(null);
  const [passportRetry, setPassportRetry] = useState(0);

  // Debounce search query for smooth typing on mid Android
  useEffect(() => {
    const t = window.setTimeout(() => {
      setQuery(rawQuery);
      setPage(0);
    }, 150);
    return () => window.clearTimeout(t);
  }, [rawQuery]);

  // Escape closes interactive preview modal and restores focus
  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        window.setTimeout(() => lastTriggerRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicAvatars.filter(
      (a) =>
        (selectedSport === 'All' || a.sport === selectedSport) &&
        (!q || a.name.toLowerCase().includes(q) || a.sport.toLowerCase().includes(q))
    );
  }, [publicAvatars, selectedSport, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleAvatars = useMemo(() => {
    if (showAll) return filtered;
    const start = safePage * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, showAll, safePage]);

  const activeAvatar: StarAvatarItem = useMemo(
    () => publicAvatars.find((a) => a.id === selectedId) || publicAvatars[0],
    [publicAvatars, selectedId]
  );

  // Generate real kit/poster.ts PNG preview matching the chosen 3D avatar
  useEffect(() => {
    if (!activeAvatar) return;
    let cancelled = false;
    setPassportBusy(true);
    setPassportError(null);

    const safeName = passportName.trim() || 'Sample Athlete';
    generatePosterBlob(
      {
        title: shareLang === 'ta' ? 'விளையாட்டு பாஸ்போர்ட்' : 'Athlete Passport Preview',
        subtitle:
          shareLang === 'ta'
            ? '3D ஸ்டார் ஐகான் · SAMPLE மாதிரி'
            : `${activeAvatar.sport} · SAMPLE Profile Card`,
        playerName: safeName,
        avatarUrl: activeAvatar.url,
        iconLabel: activeAvatar.name,
        teamName: 'Chennai · Verified Format',
        teamColour: '#10b981',
        scoreLine: `ICON: ${activeAvatar.name.toUpperCase()}`,
        stats: [
          { label: 'Sport', value: activeAvatar.sport },
          { label: 'Icon', value: '3D Studio' },
          { label: 'Status', value: 'SAMPLE' },
        ],
        badges: ['SAMPLE', '101 PUBLIC ICONS', '3D STAR'],
        handle: 'sports-ghuru.app/app',
        footer:
          shareLang === 'ta'
            ? 'SAMPLE · உள்-ஆப் ஐகான் மட்டும்'
            : 'SAMPLE DEMO · In-app icon only · No endorsement implied',
      },
      'portrait'
    )
      .then((blob) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        setPassportBlob(blob);
        setPassportUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setPassportError(err?.message || 'Could not render passport preview.');
        setPassportBlob(null);
      })
      .finally(() => {
        if (!cancelled) setPassportBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeAvatar, passportName, shareLang, passportRetry]);

  useEffect(() => {
    return () => {
      if (passportUrl) URL.revokeObjectURL(passportUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const downloadPassportPng = () => {
    if (!passportBlob || !activeAvatar) return;
    const filename = `sports-ghuru-passport-${activeAvatar.id}.png`;
    const url = URL.createObjectURL(passportBlob);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      trackShowcaseEvent('avatar_passport_download', { icon_id: activeAvatar.id });
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
  };

  const resetFilters = () => {
    setSelectedSport('All');
    setRawQuery('');
    setQuery('');
    setPage(0);
  };

  const popularAvatars = publicAvatars.slice(0, 6);

  return (
    <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-6 text-base">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-xs font-extrabold uppercase tracking-wider tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {publicAvatars.length} Public 3D Star Icons · Interactive kit/avatar
          </span>
          <h3 className="text-[28px] sm:text-[36px] font-bold text-white font-['Oswald'] uppercase tracking-tight leading-tight">
            Choose Your Icon
          </h3>
          <p className="text-base text-[#94a3b8]">
            Tap any 3D star icon to trigger live <strong className="text-white">Wave</strong>,{' '}
            <strong className="text-white">Celebrate</strong> &amp; <strong className="text-white">Power-Up</strong>{' '}
            reactions, then download a pixel-matched SAMPLE passport PNG. In-app profile icons only — no player endorsement claimed.
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
            placeholder="Search Messi, Dhoni, Sindhu…"
            aria-label="Search public 3D star icons"
            className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#060b19] border border-slate-700 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Interactive Stage: REAL kit/avatar AvatarReactions + Live SAMPLE Passport Poster */}
      {activeAvatar && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Real AvatarReactions (Wave / Celebrate / Power-Up) */}
          <div className="lg:col-span-7 rounded-2xl bg-[#060b19] border border-amber-400/35 p-4 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-bold text-white font-['Oswald'] uppercase">
                    {activeAvatar.name}
                  </span>
                  {confirmedId === activeAvatar.id && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1">
                      <Star className="w-3 h-3 fill-current" /> Selected
                    </span>
                  )}
                </div>
                <p className="text-sm text-emerald-300 font-semibold">
                  {activeAvatar.sport} · Interactive <code className="text-cyan-300">AvatarReactions</code> Stage
                </p>
              </div>
              <button
                ref={lastTriggerRef}
                type="button"
                onClick={() => setModalOpen(true)}
                className="min-h-[44px] px-3.5 rounded-xl bg-[#0f172a] border border-slate-700 hover:border-cyan-400 text-sm font-bold text-slate-200 inline-flex items-center gap-1.5"
              >
                <Maximize2 className="w-4 h-4 text-cyan-300" /> Full Preview
              </button>
            </div>

            {/* Real kit/avatar.tsx interactive reaction component */}
            <div className="py-2">
              <AvatarReactions
                avatarUrl={activeAvatar.url}
                name={activeAvatar.name}
                onReact={(r) => {
                  setLastReaction(r);
                  trackShowcaseEvent('avatar_reaction', { icon_id: activeAvatar.id, reaction: r });
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setConfirmedId(activeAvatar.id);
                  setLastReaction('celebrate');
                  trackShowcaseEvent('avatar_selected_demo', { icon_id: activeAvatar.id });
                }}
                className="flex-1 min-h-[48px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Check className="w-4 h-4" />
                {confirmedId === activeAvatar.id ? 'Icon Confirmed (Sample)' : 'Use This Icon (Demo)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(publicAvatars[0]?.id || 'ms-dhoni');
                  setConfirmedId(null);
                  setLastReaction(null);
                  setPassportName('Arjun S (Sample)');
                }}
                className="min-h-[48px] px-4 rounded-xl bg-[#0f172a] border border-slate-700 hover:border-slate-500 text-slate-200 font-bold text-sm inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>
            {lastReaction && (
              <div role="status" className="text-xs font-semibold text-cyan-200">
                Triggered <strong className="uppercase text-amber-300">{lastReaction}</strong> animation on{' '}
                {activeAvatar.name}.
              </div>
            )}
          </div>

          {/* Right: Live SAMPLE Passport & Real kit/poster.ts Download */}
          <div className="lg:col-span-5 rounded-2xl bg-[#060b19] border border-slate-700 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  SAMPLE Passport · kit/poster.ts
                </span>
                <button
                  type="button"
                  onClick={() => setShareLang((l) => (l === 'en' ? 'ta' : 'en'))}
                  className="min-h-[36px] px-2.5 rounded-lg bg-[#0f172a] border border-slate-700 text-xs font-bold text-cyan-200"
                >
                  {shareLang === 'en' ? 'தமிழ்' : 'EN'}
                </button>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#94a3b8]">
                  Editable sample player name (updates PNG live)
                </span>
                <input
                  type="text"
                  maxLength={32}
                  value={passportName}
                  onChange={(e) => setPassportName(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#0f172a] border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-400"
                />
              </label>

              <div className="rounded-xl overflow-hidden border border-slate-700 bg-[#0f172a] min-h-[210px] flex items-center justify-center relative">
                {passportBusy && (
                  <div className="absolute inset-0 z-10 bg-[#060b19]/75 flex items-center justify-center text-xs font-bold text-cyan-200 gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" /> Rendering…
                  </div>
                )}
                {passportError ? (
                  <button
                    type="button"
                    onClick={() => setPassportRetry((t) => t + 1)}
                    className="min-h-[44px] px-4 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs"
                  >
                    Retry Poster Render
                  </button>
                ) : passportUrl ? (
                  <img
                    src={passportUrl}
                    alt={`${passportName} SAMPLE passport poster with ${activeAvatar.name} 3D star icon`}
                    className="w-full max-w-[200px] h-auto block py-2"
                  />
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={passportBusy || !passportBlob}
                onClick={downloadPassportPng}
                className="min-h-[46px] px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download PNG
              </button>
              <button
                type="button"
                onClick={() => onNotify('avatar_passport_cta')}
                className="min-h-[46px] px-3 rounded-xl bg-[#0f172a] border border-amber-400/50 text-amber-200 font-bold text-xs hover:bg-slate-800"
              >
                Get in App (Soon)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sport Filter Chips (exact live counts summing to 101 public) */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter star icons by sport">
        {sports.map((sp) => {
          const active = selectedSport === sp.name;
          return (
            <button
              key={sp.name}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedSport(sp.name);
                setPage(0);
              }}
              className={`min-h-[44px] px-3.5 rounded-xl text-sm font-bold border transition-colors tabular-nums ${
                active
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-[#060b19] border-slate-700 text-slate-200 hover:border-cyan-400/60'
              }`}
            >
              {sp.name} ({sp.count})
            </button>
          );
        })}
      </div>

      {/* Explicit Count Bar + Show All Toggle (Zero silent 48-cap!) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-[#94a3b8] tabular-nums">
          Showing <strong className="text-white">{visibleAvatars.length}</strong> of{' '}
          <strong className="text-white">{filtered.length}</strong> matching icons ({publicAvatars.length} public total)
        </span>
        {filtered.length > PAGE_SIZE && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowAll((v) => !v);
                setPage(0);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#060b19] border border-cyan-400/45 text-cyan-200 font-bold text-sm hover:bg-slate-800"
            >
              {showAll ? `Paginate (${PAGE_SIZE}/page)` : `Show All ${filtered.length} Icons`}
            </button>
          </div>
        )}
      </div>

      {/* Grid OR Friendly Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#060b19] border border-slate-800 p-6 text-center space-y-4">
          <p className="text-base font-bold text-white">No icons match “{rawQuery}”.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[44px] px-5 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm"
          >
            Reset Filters &amp; Show All {publicAvatars.length}
          </button>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
            {popularAvatars.map((av) => (
              <button
                key={av.id}
                type="button"
                onClick={() => {
                  resetFilters();
                  setSelectedId(av.id);
                }}
                className="rounded-xl p-2 bg-[#0f172a] border border-slate-700 hover:border-amber-400 flex flex-col items-center gap-1.5"
              >
                <img
                  src={av.url}
                  alt={av.name}
                  loading="lazy"
                  className="w-12 h-12 aspect-square rounded-lg object-cover"
                />
                <span className="text-xs font-bold text-slate-200 text-center leading-tight">
                  {av.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {visibleAvatars.map((av) => {
            const isSelected = activeAvatar?.id === av.id;
            const isConfirmed = confirmedId === av.id;
            return (
              <button
                key={av.id}
                type="button"
                aria-pressed={isSelected}
                aria-label={`Select ${av.name} (${av.sport})`}
                onClick={() => setSelectedId(av.id)}
                className={`group rounded-2xl p-2.5 border flex flex-col items-center gap-2 transition-colors min-h-[116px] ${
                  isSelected
                    ? 'bg-amber-400/10 border-amber-400 ring-2 ring-amber-400/60'
                    : 'bg-[#060b19] border-slate-800 hover:border-cyan-400/70'
                }`}
              >
                <div className="relative w-16 h-16 aspect-square shrink-0">
                  <img
                    src={av.url}
                    alt={`${av.name} — ${av.sport}`}
                    loading="lazy"
                    className="w-full h-full rounded-xl object-cover bg-slate-900"
                  />
                  {isConfirmed && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow">
                      <Star className="w-3 h-3 fill-current" />
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-100 text-center leading-snug w-full">
                  {av.name}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Pagination controls when not showing all */}
      {!showAll && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="min-h-[44px] px-4 rounded-xl bg-[#060b19] border border-slate-700 disabled:opacity-40 text-sm font-bold text-white"
          >
            Previous
          </button>
          <span className="text-sm font-bold text-[#94a3b8] px-3 tabular-nums">
            Page {safePage + 1} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="min-h-[44px] px-4 rounded-xl bg-[#060b19] border border-slate-700 disabled:opacity-40 text-sm font-bold text-white"
          >
            Next
          </button>
        </div>
      )}

      {/* Full-Screen Interactive AvatarReactions Modal (NOT a static image!) */}
      {modalOpen && activeAvatar && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeAvatar.name} interactive 3D preview`}
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#030814]/85 backdrop-blur-md"
          onClick={() => {
            setModalOpen(false);
            window.setTimeout(() => lastTriggerRef.current?.focus(), 0);
          }}
        >
          <div
            className="relative max-w-lg w-full rounded-3xl bg-[#0f172a] border border-amber-400/50 p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                window.setTimeout(() => lastTriggerRef.current?.focus(), 0);
              }}
              aria-label="Close interactive icon preview"
              className="absolute right-3 top-3 min-w-[44px] min-h-[44px] rounded-full bg-[#060b19] border border-slate-700 flex items-center justify-center text-slate-200 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-10">
              <div className="text-2xl font-bold text-white font-['Oswald'] uppercase">
                {activeAvatar.name}
              </div>
              <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                {activeAvatar.sport} · Real kit/avatar.tsx Reactions
              </div>
            </div>

            <AvatarReactions
              avatarUrl={activeAvatar.url}
              name={activeAvatar.name}
              onReact={(r) => setLastReaction(r)}
            />

            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                onNotify('avatar_preview');
              }}
              className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm"
            >
              Get This Icon in the App
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
