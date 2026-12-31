import React, { Suspense, useMemo, useState } from 'react';
import {
  Clock,
  Flame,
  Languages,
  Layers,
  Play,
  Smartphone,
  Sparkles,
  Vibrate,
  Volume2,
  VolumeX,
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
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';
import { DEMO_MOMENTS, trackShowcaseEvent } from './appShowcaseData.js';

// Real zero-prop interactive hubs â€” lazily loaded & unmounted when inactive (stops off-screen clocks CPU!)
const MatchClocksHub = React.lazy(() => import('../../components/animation/MatchClocksHub.js'));
const AttentionTenHub = React.lazy(() => import('../../components/animation/AttentionTenHub.js'));
const SignatureAnimationsHub = React.lazy(() => import('../../components/animation/SignatureAnimationsHub.js'));

type RealHubTab = 'clocks' | 'attention' | 'signatures';

/** Maps each showcase moment ID to the EXACT WAAPI CelebrationStage eventType from Prototype (3).html! */
const PROTO3_EVENT_MAP: Record<string, { eventType: CelebrationEventType; sport: string; photo?: string; color: string }> = {
  'core.cricket.six': { eventType: 'SIX', sport: 'Cricket', photo: ORIGINAL_SAMPLE_CREST_URL, color: '#2563eb' },
  'core.cricket.four': { eventType: 'FOUR', sport: 'Cricket', photo: ORIGINAL_SAMPLE_CREST_URL, color: '#0284c7' },
  'core.cricket.wicket': { eventType: 'WICKET', sport: 'Cricket', photo: ORIGINAL_SAMPLE_CREST_URL, color: '#dc2626' },
  'core.cricket.fifty': { eventType: 'FIFTY', sport: 'Cricket', photo: ORIGINAL_SAMPLE_CREST_URL, color: '#d97706' },
  'sport.moment.kabaddi.super-raid': { eventType: 'SUPER_RAID', sport: 'Kabaddi', photo: ORIGINAL_SAMPLE_CREST_URL, color: '#ea580c' },
  'sport.moment.football.goal': { eventType: 'GOAL', sport: 'Football', photo: ORIGINAL_SAMPLE_CREST_URL, color: '#16a34a' },
  'sport.moment.badminton.smash': { eventType: 'SMASH', sport: 'Badminton', photo: ORIGINAL_SAMPLE_CREST_URL, color: '#7c3aed' },
  'sport.moment.volleyball.spike': { eventType: 'SUPER_SPIKE', sport: 'Volleyball', color: '#0d9488' },
  'sport.moment.basketball.dunk': { eventType: 'SLAM_DUNK', sport: 'Basketball', color: '#c2410c' },
  'sport.moment.tennis.ace': { eventType: 'TENNIS_ACE', sport: 'Tennis', color: '#4d7c0f' },
  'sport.moment.table-tennis.smash': { eventType: 'TT_SMASH', sport: 'Table Tennis', color: '#be185d' },
  'sport.moment.hockey.goal': { eventType: 'HOCKEY_GOAL', sport: 'Hockey', color: '#0369a1' },
  'sport.moment.athletics.gold': { eventType: 'GOLD', sport: 'Athletics', color: '#ca8a04' },
  'sport.moment.swimming.gold': { eventType: 'SWIM_GOLD', sport: 'Swimming', color: '#0891b2' },
  'sport.moment.chess.checkmate': { eventType: 'CHECKMATE', sport: 'Chess', color: '#92400e' },
  'after.match.mvp-reveal': { eventType: 'MVP_ANNOUNCED', sport: 'Cricket', photo: ORIGINAL_SAMPLE_CREST_URL, color: '#d97706' },
};

const SIX_BENCHMARK_SAMPLE: SixMomentSample = {
  playerName: 'Vignesh R (Sample)',
  teamName: 'Chennai XI (Sample)',
  teamShort: 'CXI',
  teamColorKey: 'yellow',
  photoUrl: ORIGINAL_SAMPLE_CREST_URL,
  playerScore: '34* (11)',
  teamScoreBefore: 47,
  teamScoreAfter: 53,
  wickets: 1,
  oversDisplay: '3.0',
  runRateAfter: '17.7',
};

const HUB_LOADING = (
  <div className="min-h-[240px] rounded-2xl bg-[#060b19] border border-slate-800 flex items-center justify-center text-sm font-semibold text-slate-300">
    Loading real interactive hubâ€¦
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
        { label: 'Runs (42 Ã— 1)', points: 42 },
        { label: 'Wickets (3 Ã— 10)', points: 30 },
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

      {/* LOCKED SIX BENCHMARK (SixPrototypeStage â€” anticipation â†’ slam â†’ count-up â†’ confetti â†’ <300ms skip) */}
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
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> {registryCounts.total} Kit Animations Â· Zero Overlay Mocks
            </span>
            <h3 className="text-[28px] sm:text-[36px] font-bold text-white font-['Oswald'] uppercase tracking-tight leading-tight">
              {ta ? 'à®¤à®Ÿà¯à®Ÿà®µà¯à®®à¯. à®¸à¯à®Ÿà¯‡à®Ÿà®¿à®¯à®¤à¯à®¤à¯ˆ à®‰à®£à®°à®µà¯à®®à¯.' : 'Tap Any Moment. Feel the Arena.'}
            </h3>
            <p className="text-sm text-amber-300 font-semibold">
              {ta
                ? 'SIX à®…à®Ÿà®¿à®šà¯à®šà®¾ à®¸à¯à®•à®¿à®°à¯€à®©à¯ à®…à®¤à®¿à®°à¯à®®à¯ â€” SixPrototypeStage + CelebrationStage (SAMPLE).'
                : 'SIX adicha screen adhiranum â€” exact Prototype (3) WAAPI stages + locked SIX benchmark (SAMPLE).'}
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

        {/* Interactive Settings Strip â€” Every toggle genuinely updates stage props */}
        <div className="relative z-10 flex flex-wrap gap-2 p-3 rounded-2xl bg-[#060b19] border border-slate-800">
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
            className="min-h-[44px] px-3.5 rounded-xl border border-cyan-400/45 bg-cyan-500/10 text-cyan-200 text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Languages className="w-4 h-4" />
            {ta ? 'à®¤à®®à®¿à®´à¯ ON' : 'EN / à®¤à®®à®¿à®´à¯'}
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
              Locked Benchmark Â· SixPrototypeStage.tsx
            </div>
            <div className="text-lg sm:text-xl font-bold text-white">
              {ta ? 'à®šà®¿à®•à¯à®¸à®°à¯! 47/1 â†’ 53/1 (à®šà®¾à®¤à®©à¯ˆ à®®à®¾à®¤à®¿à®°à®¿)' : 'SIX! 47/1 â†’ 53/1 â€” Anticipation, Hero Slam & Count-Up'}
            </div>
            <p className="text-sm text-slate-300">
              SAMPLE Â· Vignesh R 34* (11) Â· tap anywhere or X to test &lt;300ms skip latency.
            </p>
          </div>
          <button
            type="button"
            onClick={playSixBenchmark}
            className="min-h-[48px] px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            {ta ? 'SIX à®ªà¯†à®žà¯à®šà¯à®®à®¾à®°à¯à®•à¯ à®‡à®¯à®•à¯à®•à¯' : 'Play Exact SIX Benchmark'}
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
          <span className="text-emerald-300 font-bold">Sound OFF default Â· Tap X to skip</span>
        </div>
      </div>

      {/* 2. COIN TOSS LAUNCH CARD (Collapsed by default â€” zero clutter!) */}
      <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              Approved Benchmark Â· CoinToss.tsx
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-['Oswald'] uppercase tracking-wide">
              {ta ? 'à®Ÿà®¾à®¸à¯ à®µà®¿à®´à®¾ (Coin Toss Ceremony)' : 'Match-Day Coin Toss Ceremony'}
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
              Real Interactive Hubs Â· Lazy-Loaded
            </span>
            <h3 className="text-[24px] sm:text-[32px] font-bold text-white font-['Oswald'] uppercase tracking-wide">
              7 Live Clocks Â· Top 10 Hooks Â· 74 Signatures
            </h3>
            <p className="text-sm text-[#94a3b8]">
              Mounted directly from <code className="text-cyan-300">MatchClocksHub</code>,{' '}
              <code className="text-cyan-300">AttentionTenHub</code> &amp;{' '}
              <code className="text-cyan-300">SignatureAnimationsHub</code> â€” only the active tab runs so off-screen clocks use zero CPU.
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
          Client-side <strong className="text-white">SAMPLE</strong> demo only â€” clocks are illustrative (not official match timing), and scratch/spin/auction rewards carry no real points or money.
        </p>
      </div>
    </div>
  );
};

