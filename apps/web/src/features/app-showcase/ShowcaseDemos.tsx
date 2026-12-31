import React, { Suspense, useMemo, useState } from 'react';
import {
  Clock,
  Flame,
  Languages,
  Layers,
  Play,
  Search,
  Smartphone,
  Sparkles,
  Vibrate,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  ANIMATION_REGISTRY,
  CoinToss,
  HeroObject,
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
