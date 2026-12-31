import React, { Suspense, useMemo, useState } from 'react';
import {
  Clock,
  Flame,
  Languages,
  Layers,
  Play,
  Smartphone,
  Sparkles,
  Trophy,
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
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import { CelebrationStage } from '../../components/animation/CelebrationStage.js';
import type { CelebrationEventPayload, CelebrationEventType } from '../../lib/celebrationEngine.js';
import type { CelebrationVariant, DeviceMotionTier } from '../../lib/motionTokens.js';
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';
import { DEMO_MOMENTS, trackShowcaseEvent } from './appShowcaseData.js';

// Real zero-prop interactive hubs — lazily loaded & unmounted when inactive (stops off-screen clocks CPU!)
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

// Crisp glossy shaded SVG sport icons matching HeroObject quality (NO flat emojis!)
const CARD_BADGE_FALLBACK: Record<string, React.ReactNode> = {
  'sport.moment.volleyball.spike': (
    <svg width="48" height="48" viewBox="0 0 64 64" className="drop-shadow-lg" aria-hidden="true">
      <defs>
        <radialGradient id="sgVbGrad" cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#0284c7" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="26" fill="url(#sgVbGrad)" stroke="#0f172a" strokeWidth="2.5" />
      <path d="M12 22c12-4 28-4 40 2" fill="none" stroke="#f5c542" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M18 52c-2-14 6-26 22-34" fill="none" stroke="#0369a1" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M52 28c-6 14-18 22-34 24" fill="none" stroke="#0f172a" strokeWidth="2.8" opacity="0.65" />
      <circle cx="23" cy="19" r="5" fill="#ffffff" opacity="0.55" />
    </svg>
  ),
  'sport.moment.basketball.dunk': (
    <svg width="48" height="48" viewBox="0 0 64 64" className="drop-shadow-lg" aria-hidden="true">
      <defs>
        <radialGradient id="sgBbGrad" cx="32%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#fed7aa" />
          <stop offset="45%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#9a3412" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="26" fill="url(#sgBbGrad)" stroke="#431407" strokeWidth="2.5" />
      <path d="M6 32h52M32 6v52" stroke="#431407" strokeWidth="2.6" />
      <path d="M14 14c10 10 10 26 0 36M50 14c-10 10-10 26 0 36" fill="none" stroke="#431407" strokeWidth="2.6" />
      <circle cx="23" cy="19" r="4.5" fill="#ffffff" opacity="0.4" />
    </svg>
  ),
};

const SIX_BENCHMARK_EVENT: Omit<CelebrationEventPayload, 'eventId' | 'timestamp'> = {
  matchId: 'showcase-six-benchmark',
  sport: 'Cricket',
  eventType: 'SIX',
  playerName: 'Vignesh R (Sample)',
  teamName: 'Chennai XI (Sample)',
  teamShort: 'CXI',
  teamColor: '#2563eb',
  photoUrl: ORIGINAL_SAMPLE_CREST_URL,
  playerScore: '34* (11)',
  teamScoreBefore: 47,
  teamScoreAfter: 53,
  wicketsAfter: 1,
  oversDisplay: '3.0',
  runRateAfter: '17.7',
};

const HUB_LOADING = (
  <div className="min-h-[240px] rounded-2xl bg-[#060b19] border border-slate-800 flex items-center justify-center text-sm font-semibold text-slate-300">
    Loading real interactive hub…
  </div>
);

export const CelebrationAndCoinTossDemo: React.FC = () => {
  const [stageEvent, setStageEvent] = useState<CelebrationEventPayload | null>(null);

  // Default to crisp opaque 'public' / 'scorer' quality stage so normal mode matches fast crisp feel!
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [soundOn, setSoundOn] = useState(false);
  const [hapticsOn, setHapticsOn] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [deviceTier, setDeviceTier] = useState<DeviceMotionTier>('high');
  const [stageVariant, setStageVariant] = useState<CelebrationVariant>('public');

  const [tapCount, setTapCount] = useState(0);
  // Open our own real CoinToss ceremony by default inside a styled arena card!
  const [tossKey, setTossKey] = useState(0);
  const [activeHub, setActiveHub] = useState<RealHubTab>('clocks');

  const ta = lang === 'ta';

  const systemReduced =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const effectiveReduced = reduceMotion || systemReduced;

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
    setTapCount((c) => c + 1);
    setStageEvent({
      ...SIX_BENCHMARK_EVENT,
      eventId: `demo-six-benchmark-${Date.now()}`,
      timestamp: new Date().toISOString(),
    });
    trackShowcaseEvent('demo_six_benchmark_play', { lang, tier: deviceTier, variant: stageVariant });
  };

  const playMoment = (m: (typeof DEMO_MOMENTS)[number]) => {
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
      mvpTotalPoints: 78,
      mvpPointsDelta: 10,
      mvpTopLines: [
        { label: 'Runs (48 × 1)', points: 48 },
        { label: 'Wickets (3 × 10)', points: 30 },
      ],
      resultSummary: 'Chennai XI Won by 14 Runs (SAMPLE)',
    });
  };

  return (
    <div className="space-y-8 text-base">
      {/* Exact Sports Ghuru CelebrationStage — powers BOTH the SIX benchmark AND all 16 sport cards! */}
      <CelebrationStage
        event={stageEvent}
        variant={stageVariant}
        onComplete={() => setStageEvent(null)}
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
              <Sparkles className="w-3.5 h-3.5 text-[#f5c542]" /> {registryCounts.total} Kit Animations · Live Arena
            </span>
            <h3 className="as-display-italic text-[28px] sm:text-[38px] font-bold text-white uppercase tracking-tight leading-tight">
              {ta ? 'தட்டவும். ஸ்டேடியத்தை உணரவும்.' : 'Tap Any Moment. Feel the Arena.'}
            </h3>
            <p className="text-sm text-[#f5c542] font-semibold">
              {ta
                ? 'SIX அடிச்சா ஸ்கிரீன் அதிரும் — நம்ம சொந்த Sports Ghuru CelebrationStage (SAMPLE).'
                : 'SIX adicha screen adhiranum — our exact Sports Ghuru WAAPI CelebrationStage (SAMPLE).'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-2xl bg-[#060b19] border border-[#f5c542]/40 text-right">
              <div className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider">Demo Taps</div>
              <div className="text-2xl font-extrabold text-[#f5c542] tabular-nums">{tapCount}</div>
            </div>
          </div>
        </div>

        {/* Clean Prototype Controls Bar */}
        <div className="relative z-10 flex flex-wrap gap-2 p-3 rounded-2xl bg-[#060b19] border border-slate-800">
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
            className="min-h-[42px] px-3.5 rounded-xl border border-cyan-400/45 bg-cyan-500/10 text-cyan-200 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Languages className="w-4 h-4" />
            {ta ? 'தமிழ் ON' : 'EN / தமிழ்'}
          </button>
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
              soundOn ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-slate-700 bg-[#0f172a] text-slate-300'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            Sound: {soundOn ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setHapticsOn((h) => !h)}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
              hapticsOn ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-slate-700 bg-[#0f172a] text-slate-300'
            }`}
          >
            <Vibrate className="w-4 h-4" />
            Haptics: {hapticsOn ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => setReduceMotion((r) => !r)}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
              reduceMotion ? 'border-amber-400 bg-amber-400/20 text-amber-200' : 'border-slate-700 bg-[#0f172a] text-slate-300'
            }`}
          >
            Motion: {effectiveReduced ? 'Reduced' : 'Full'}
          </button>
          <button
            type="button"
            onClick={() => setDeviceTier((t) => (t === 'high' ? 'low' : 'high'))}
            className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
              deviceTier === 'low' ? 'border-amber-400 bg-amber-400/20 text-amber-200' : 'border-slate-700 bg-[#0f172a] text-slate-300'
            }`}
          >
            <Zap className="w-4 h-4" />
            {deviceTier === 'low' ? 'Lite (0 particles)' : 'Full (120 particles)'}
          </button>
          <button
            type="button"
            onClick={() => setStageVariant((v) => (v === 'public' ? 'scorer' : 'public'))}
            className="min-h-[42px] px-3.5 rounded-xl border border-slate-700 bg-[#0f172a] text-slate-200 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
          >
            <Smartphone className="w-4 h-4 text-cyan-300" />
            Mode: {stageVariant === 'scorer' ? 'Scorer (Fast)' : 'Stadium (Full)'}
          </button>
        </div>

        {/* Signature SIX Benchmark Banner — fires our exact Sports Ghuru CelebrationStage */}
        <div className="relative z-10 rounded-2xl bg-gradient-to-r from-[#172554] via-[#060b19] to-[#064e3b] border border-[#f5c542]/50 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#f5c542]">
              Signature Benchmark · Sports Ghuru SIX!
            </div>
            <div className="text-lg sm:text-xl font-bold text-white">
              {ta ? 'சிக்ஸர்! 47/1 → 53/1 — நம்ம சொந்த ஸ்டேஜ்' : 'SIX! 47/1 → 53/1 — Bat Swing, Ball Arc, Sunburst & Confetti'}
            </div>
            <p className="text-sm text-slate-300">
              SAMPLE · Vignesh R 34* (11) · exact Sports Ghuru celebration with Tamil slam &amp; share pill.
            </p>
          </div>
          <button
            type="button"
            onClick={playSixBenchmark}
            className="min-h-[48px] px-6 rounded-xl bg-[#f5c542] hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            {ta ? 'SIX கொண்டாட்டம் இயக்கு' : 'Play Exact SIX Celebration'}
          </button>
        </div>

        {/* 16 Stadium-Grade Sport Moment Cards (speed stripes, bold Oswald italic, glossy SVG icons) */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {DEMO_MOMENTS.map((m) => {
            const entry = ANIMATION_REGISTRY.find((e) => e.id === m.id);
            const c1 = entry?.colors.primary ?? '#0B3D91';
            const c2 = entry?.colors.secondary ?? '#00C2FF';
            const c3 = entry?.colors.accent ?? '#FFC400';
            const fallbackIcon = CARD_BADGE_FALLBACK[m.id];
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => playMoment(m)}
                className="group relative overflow-hidden min-h-[140px] p-3.5 sm:p-4 rounded-2xl border text-left transition-all duration-200 hover:-translate-y-1.5 hover:shadow-2xl active:scale-[0.97] flex flex-col justify-between"
                style={{
                  background: `linear-gradient(142deg, ${c1} 0%, ${c2}99 68%, #050b18 100%)`,
                  borderColor: `${c3}88`,
                  boxShadow: `0 12px 30px ${c1}55, inset 0 1px 0 rgba(255,255,255,0.28)`,
                }}
              >
                {/* Prototype diagonal speed-stripe overlay */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-45"
                  style={{
                    background:
                      'repeating-linear-gradient(115deg, transparent 0 28px, rgba(255,255,255,0.09) 28px 30px, transparent 30px 68px)',
                  }}
                />
                {/* Soft radial spotlight glow behind right icon */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-5 -bottom-5 w-28 h-28 rounded-full blur-2xl opacity-55"
                  style={{ background: c3 }}
                />

                <div className="relative z-10 flex items-center justify-between gap-2 w-full">
                  <span
                    className="px-2.5 py-0.5 rounded-full bg-black/55 border text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-sm"
                    style={{ borderColor: `${c3}55` }}
                  >
                    {m.sport}
                  </span>
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110"
                    style={{ background: c3, color: '#07122b' }}
                  >
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-2 mt-2">
                  <div className="min-w-0">
                    <div className="as-display-italic text-[21px] sm:text-[23px] font-bold uppercase text-white leading-[0.98] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                      {ta ? m.tamil : m.label}
                    </div>
                    <div className="mt-1 text-xs font-extrabold text-amber-200 truncate drop-shadow">
                      {ta ? m.label : m.tamil}
                    </div>
                  </div>
                  <div className="shrink-0 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-200 drop-shadow-xl">
                    {fallbackIcon ? fallbackIcon : entry ? <HeroObject kind={entry.hero} size={48} /> : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Registry Proof Bar (crisp UTF-8!) */}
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

      {/* 2. OWN MATCH-DAY COIN TOSS ARENA (Open & prominently showcased with GhuruEyeMark!) */}
      <div
        className="rounded-3xl border border-[#f5c542]/40 p-5 sm:p-7 space-y-5 shadow-2xl overflow-hidden"
        style={{ background: 'linear-gradient(155deg, #0d214a 0%, #060b19 55%, #072d28 100%)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#060b19] border border-slate-700 flex items-center justify-center shrink-0 shadow-lg">
              <GhuruEyeMark size={34} className="w-8 h-8" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#f5c542]">
                <Trophy className="w-3.5 h-3.5" /> Approved Benchmark · Sports Ghuru CoinToss
              </span>
              <h3 className="as-display-italic text-2xl sm:text-3xl font-bold text-white uppercase leading-tight">
                {ta ? 'டாஸ் விழா (Coin Toss Ceremony)' : 'Match-Day Coin Toss Ceremony'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTossKey((k) => k + 1)}
            className="min-h-[44px] px-4 rounded-xl bg-[#060b19] hover:bg-slate-800 border border-[#f5c542]/50 text-[#f5c542] font-bold text-sm"
          >
            Reset Toss
          </button>
        </div>

        <div className="flex justify-center pt-1">
          <CoinToss
            key={tossKey}
            teamA={{ name: 'Chennai XI', short: 'CXI', colour: '#2563eb', captain: 'Captain A' }}
            teamB={{ name: 'Marina CC', short: 'MCC', colour: '#10b981', captain: 'Captain B' }}
            isSample
            onComplete={() => {}}
            onDone={() => setTossKey((k) => k + 1)}
          />
        </div>
      </div>

      {/* 3. REAL LAZY-LOADED HUBS: 7 Clocks · Top 10 Hooks · 74 Signatures */}
      <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-6">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
            Real Interactive Hubs · Lazy-Loaded
          </span>
          <h3 className="as-display-italic text-[24px] sm:text-[34px] font-bold text-white uppercase tracking-wide">
            7 Live Clocks · Top 10 Hooks · 74 Signatures
          </h3>
          <p className="text-sm text-[#94a3b8]">
            Mounted directly from <code className="text-cyan-300">MatchClocksHub</code>,{' '}
            <code className="text-cyan-300">AttentionTenHub</code> &amp;{' '}
            <code className="text-cyan-300">SignatureAnimationsHub</code> — only the active tab runs so off-screen clocks use zero CPU.
          </p>
        </div>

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
              <div className="text-xs text-[#94a3b8]">MatchClocksHub</div>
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
            <Flame className="w-5 h-5 text-[#f5c542] shrink-0" />
            <div>
              <div className="text-sm font-extrabold">Top {registryCounts.attention} Attention Hooks</div>
              <div className="text-xs text-[#94a3b8]">AttentionTenHub</div>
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
              <div className="text-xs text-[#94a3b8]">SignatureAnimationsHub</div>
            </div>
          </button>
        </div>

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
