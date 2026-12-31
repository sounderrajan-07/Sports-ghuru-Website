import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  HelpCircle,
  MapPin,
  Pause,
  Play,
  Radio,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import { HeroObject, type HeroKind } from '../../animations/kit/index.js';
import type { CelebrationEventPayload, CelebrationEventType } from '../../lib/celebrationEngine.js';
import {
  APP_FAQS,
  BADGE_META,
  EXACT_12_SPORTS,
  FEATURE_CHAPTERS,
  ROLE_ITEMS,
  trackShowcaseEvent,
} from './appShowcaseData.js';
import { PhoneMockup } from './PhoneMockup.js';
import {
  ComingSoonNotifyModal,
  NotifyLeadForm,
  STORAGE_AUTO_CLOSED,
  STORAGE_NOTIFY_KEY,
} from './ComingSoonNotifyModal.js';
import { RealChapterView } from './RealChapterView.js';
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';
import './appShowcase.css';

// Lazy-load heavy interactive sections below the fold so the Hero + PhoneMockup paints immediately!
const CelebrationStage = React.lazy(() => import('../../components/animation/CelebrationStage.js'));
const CelebrationAndCoinTossDemo = React.lazy(() =>
  import('./ShowcaseDemos.js').then((m) => ({ default: m.CelebrationAndCoinTossDemo }))
);
const CreateYourAvatarStudio = React.lazy(() =>
  import('./CreateYourAvatarStudio.js').then((m) => ({ default: m.CreateYourAvatarStudio }))
);
const ScorecardGalleryAndMvp = React.lazy(() =>
  import('./ScorecardGalleryAndMvp.js').then((m) => ({ default: m.ScorecardGalleryAndMvp }))
);

const SECTION_FALLBACK = (
  <div className="min-h-[280px] rounded-3xl bg-[#0b1220] border border-slate-800/80 animate-pulse flex items-center justify-center text-sm font-semibold text-slate-400">
    Loading interactive showcase…
  </div>
);

const SPORT_MARQUEE_META: Record<
  (typeof EXACT_12_SPORTS)[number],
  { hero: HeroKind; eventType: CelebrationEventType; color: string; photo?: string; player: string; scoreLine: string }
> = {
  Cricket: { hero: 'cricket-ball', eventType: 'SIX', color: '#2563eb', photo: ORIGINAL_SAMPLE_CREST_URL, player: 'Sample Batter', scoreLine: 'SIX! +6' },
  Kabaddi: { hero: 'raider', eventType: 'SUPER_RAID', color: '#ea580c', photo: ORIGINAL_SAMPLE_CREST_URL, player: 'Sample Raider', scoreLine: 'Super Raid +3' },
  Football: { hero: 'football', eventType: 'GOAL', color: '#16a34a', photo: ORIGINAL_SAMPLE_CREST_URL, player: 'Sample Striker', scoreLine: 'GOAL! 2-1' },
  Badminton: { hero: 'shuttle', eventType: 'SMASH', color: '#7c3aed', photo: ORIGINAL_SAMPLE_CREST_URL, player: 'Sample Player', scoreLine: 'Smash! 21-18' },
  Volleyball: { hero: 'volleyball', eventType: 'SUPER_SPIKE', color: '#0d9488', player: 'Sample Spiker', scoreLine: 'Spike!' },
  Basketball: { hero: 'basketball', eventType: 'SLAM_DUNK', color: '#c2410c', player: 'Sample Guard', scoreLine: 'Dunk +2' },
  Tennis: { hero: 'tennis-ball', eventType: 'TENNIS_ACE', color: '#4d7c0f', player: 'Sample Server', scoreLine: 'ACE! 40-15' },
  'Table Tennis': { hero: 'tt-bat', eventType: 'TT_SMASH', color: '#be185d', player: 'Sample Player', scoreLine: 'TT Smash!' },
  Hockey: { hero: 'hockey', eventType: 'HOCKEY_GOAL', color: '#0369a1', player: 'Sample Forward', scoreLine: 'GOAL! 3-2' },
  Athletics: { hero: 'medal', eventType: 'GOLD', color: '#ca8a04', player: 'Sample Runner', scoreLine: '10.62s Gold' },
  Swimming: { hero: 'wave', eventType: 'SWIM_GOLD', color: '#0891b2', player: 'Sample Swimmer', scoreLine: '26.44s Gold' },
  Chess: { hero: 'knight', eventType: 'CHECKMATE', color: '#92400e', player: 'Sample Player', scoreLine: 'Checkmate 1-0' },
};

const GooglePlayTriangleIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6 shrink-0' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="#00d2ff" d="M3.2 2.4c-.2.3-.3.7-.3 1.2v16.8c0 .5.1.9.3 1.2l.1.1 9.4-9.4v-.2L3.3 2.3l-.1.1z" />
    <path fill="#ffca28" d="M15.8 15.4l-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1.1.6 1.1 1.6 0 2.2l-3.7 2.1-.1-.1z" />
    <path fill="#ff5252" d="M15.9 15.3l-3.2-3.2-9.5 9.5c.4.4 1 .4 1.7 0l11-6.3z" />
    <path fill="#00e676" d="M15.9 8.7l-11-6.3c-.7-.4-1.3-.4-1.7 0l9.5 9.5 3.2-3.2z" />
  </svg>
);

const LOOP_STEPS = [
  { num: '1', title: 'INVITE', desc: 'WhatsApp, QR or mobile-number invites straight into the lineup. Your squad joins in one tap.', Icon: Send },
  { num: '2', title: 'PLAY', desc: 'Live scoring by real rules for 12 sports, with a server-authoritative coin toss ceremony.', Icon: Play },
  { num: '3', title: 'CELEBRATE', desc: 'Full-screen SIX, Super Raid and Buzzer Beater takeovers — 136 signature animations.', Icon: Star },
  { num: '4', title: 'DOWNLOAD', desc: 'Scorecard, MVP and passport posters in portrait, square and story sizes — ready to post.', Icon: Download },
  { num: '5', title: 'SHARE', desc: 'WhatsApp status maker, shareable scorecards and QR passports that bring your fans in.', Icon: Share2 },
];

export const AppShowcasePage: React.FC = () => {
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupSource, setPopupSource] = useState('hero_cta');
  const [popupTrigger, setPopupTrigger] = useState<'cta' | 'timed' | 'exit_intent'>('cta');
  const [showSticky, setShowSticky] = useState(false);
  const [stickyDismissed, setStickyDismissed] = useState(false);
  const [alreadyNotified, setAlreadyNotified] = useState(false);
  const [activeRole, setActiveRole] = useState(ROLE_ITEMS[0].id);
  const [openRoleMobile, setOpenRoleMobile] = useState(ROLE_ITEMS[0].id);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [marqueeStageEvent, setMarqueeStageEvent] = useState<CelebrationEventPayload | null>(null);
  const [loopStep, setLoopStep] = useState(0);
  const [loopPaused, setLoopPaused] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [checklistFilter, setChecklistFilter] = useState<'ALL' | 'LIVE_WEB' | 'COMING_APP' | 'IN_TESTING' | 'STAGED'>('ALL');
  const heroRef = useRef<HTMLElement>(null);
  const notifyRef = useRef<HTMLElement>(null);
  const autoFiredRef = useRef(false);

  // Auto-advance Signature Loop (respects pause & reduced motion)
  useEffect(() => {
    if (loopPaused || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setLoopStep((s) => (s + 1) % LOOP_STEPS.length);
    }, 3400);
    return () => window.clearInterval(t);
  }, [loopPaused]);

  const fireMarqueeSport = (sport: (typeof EXACT_12_SPORTS)[number]) => {
    const meta = SPORT_MARQUEE_META[sport];
    trackShowcaseEvent('marquee_sport_tap', { sport });
    setMarqueeStageEvent({
      eventId: `marquee-${sport}-${Date.now()}`,
      matchId: 'marquee-demo',
      timestamp: new Date().toISOString(),
      sport,
      eventType: meta.eventType,
      playerName: meta.player,
      teamName: 'Chennai XI (SAMPLE)',
      teamShort: 'CXI',
      teamColor: meta.color,
      photoUrl: meta.photo || null,
      playerScore: meta.scoreLine,
      teamScoreBefore: 88,
      teamScoreAfter: 94,
      wicketsAfter: 3,
      oversDisplay: '8.2',
      runRateAfter: '11.28',
      mvpTotalPoints: 78,
      mvpPointsDelta: 6,
      mvpTopLines: [{ label: 'Runs (48 × 1)', points: 48 }],
      resultSummary: 'SAMPLE moment from 12-sport marquee',
    });
  };

  const openNotify = (source: string, trigger: 'cta' | 'timed' | 'exit_intent' = 'cta') => {
    setPopupSource(source);
    setPopupTrigger(trigger);
    setPopupOpen(true);
  };

  // Document meta + honest WebPage / FAQPage JSON-LD (ZERO fake ratings/store links)
  useEffect(() => {
    document.title = 'Sports Ghuru App — Coming Soon | Live Scoring, Celebrations & Match Posters';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'The Sports Ghuru app is launching soon. Live scoring for 12 sports, 136 celebrations, MVP posters and academy trials — see what is coming, and use live features on web today.'
      );
    }
    trackShowcaseEvent('app_page_view');
    try {
      setAlreadyNotified(localStorage.getItem(STORAGE_NOTIFY_KEY) === 'registered');
    } catch {
      // ignore
    }
  }, []);

  // Scroll reveals (single shared IntersectionObserver)
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.app-showcase .as-reveal'));
    if (!els.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('is-revealed'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Sticky mini bar visibility + 45s/60% scroll & desktop exit-intent rules
  useEffect(() => {
    let timeReady = false;
    const timer = window.setTimeout(() => {
      timeReady = true;
    }, 45000);

    const canAutoFire = () => {
      if (autoFiredRef.current || popupOpen || alreadyNotified) return false;
      try {
        if (localStorage.getItem(STORAGE_NOTIFY_KEY) === 'registered') return false;
        const closed = localStorage.getItem(STORAGE_AUTO_CLOSED);
        if (closed && Date.now() - new Date(closed).getTime() < 7 * 24 * 60 * 60 * 1000) return false;
      } catch {
        // ignore
      }
      return true;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const heroH = heroRef.current?.offsetHeight || 540;
      const notifyRect = notifyRef.current?.getBoundingClientRect();
      const notifyInView = Boolean(notifyRect && notifyRect.top < window.innerHeight * 0.8 && notifyRect.bottom > 0);
      setShowSticky(y > heroH * 0.7 && !notifyInView && !popupOpen);

      const scrollPct = (y + window.innerHeight) / Math.max(1, document.documentElement.scrollHeight);
      if (timeReady && scrollPct >= 0.6 && canAutoFire()) {
        autoFiredRef.current = true;
        openNotify('timed_popup', 'timed');
      }
    };

    const onMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 4 && window.innerWidth >= 1024 && timeReady && canAutoFire()) {
        autoFiredRef.current = true;
        openNotify('exit_intent', 'exit_intent');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    onScroll();
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [popupOpen, alreadyNotified]);

  const jsonLd = useMemo(
    () =>
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            name: 'Sports Ghuru App — Coming Soon',
            description:
              'Sports Ghuru Android app showcase: live scoring across 12 sports, 136 celebrations, MVP posters, and Chennai academy discovery.',
          },
          {
            '@type': 'FAQPage',
            mainEntity: APP_FAQS.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ],
      }),
    []
  );

  const filteredChecklist =
    checklistFilter === 'ALL'
      ? FEATURE_CHAPTERS
      : FEATURE_CHAPTERS.filter((c) => c.badge === checklistFilter);

  const currentRole = ROLE_ITEMS.find((r) => r.id === activeRole) || ROLE_ITEMS[0];

  return (
    <div className="app-showcase min-h-screen pb-20 lg:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      {/* 1. HERO — Stadium Night Launch Stage (Full above-the-fold fit!) */}
      <section
        ref={heroRef}
        className="as-hero-stage relative overflow-x-clip overflow-y-clip pt-7 pb-10 sm:pt-9 sm:pb-12 lg:pt-10 lg:pb-12 px-4 sm:px-6 lg:px-8"
      >
        <div className="as-grid-bg absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="as-hero-beams" aria-hidden="true"><i /><i /><i /></div>
        <div className="as-hero-slashes" aria-hidden="true" />

        {/* Giant subtle GhuruEyeMark watermark anchoring right stadium depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:flex items-center justify-center absolute right-[4%] top-1/2 -translate-y-1/2 opacity-[0.06] scale-[4.2]"
        >
          <GhuruEyeMark size={120} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          <div className="lg:col-span-6 space-y-4 sm:space-y-5 text-center lg:text-left as-hero-enter">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/45 text-emerald-300 text-xs font-extrabold uppercase tracking-[0.16em] shadow-[0_0_24px_rgba(16,185,129,0.2)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Launching Soon on Google Play · Chennai
            </div>

            <div className="space-y-2">
              <h1 className="as-display-italic text-[52px] sm:text-[66px] lg:text-[78px] leading-[0.9] font-bold uppercase tracking-tight">
                <span className="block text-[#f8fafc] drop-shadow-[0_6px_24px_rgba(255,255,255,0.12)]">
                  PLAY.
                </span>
                <span className="block as-grad-text drop-shadow-[0_10px_28px_rgba(6,182,212,0.28)]">
                  SCORE.
                </span>
                <span className="block text-[#f5c542] as-hero-gold-underline">
                  SHOWCASE.
                </span>
              </h1>
              <p className="text-sm sm:text-base font-bold text-cyan-200/95 pt-1" lang="ta">
                உங்கள் ஆட்டம். உங்கள் அடையாளம். Every match feels like a final.
              </p>
            </div>

            <p className="text-sm sm:text-[16px] text-slate-300 leading-relaxed max-w-lg mx-auto lg:mx-0">
              Chennai&apos;s own multi-sport app brings{' '}
              <strong className="text-white">live scoring for 12 sports</strong>,{' '}
              <strong className="text-[#f5c542]">136 real celebrations</strong>, HD MVP posters, athlete passports &amp; academy trials — in{' '}
              <strong className="text-white">English, Tamil &amp; Tanglish</strong>.
            </p>

            {/* Clear Primary → Secondary → Tertiary CTA hierarchy */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1 justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => openNotify('hero_cta')}
                className="as-grad-btn min-h-[54px] px-6 rounded-2xl font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-[0_14px_34px_rgba(6,182,212,0.34)]"
              >
                <Bell className="w-4 h-4 shrink-0" />
                Notify Me on Launch
              </button>
              <button
                type="button"
                onClick={() => openNotify('hero_cta')}
                className="min-h-[54px] px-5 rounded-2xl bg-[#0b1220]/90 hover:bg-slate-800 border border-[#f5c542]/45 text-left inline-flex items-center justify-center sm:justify-start gap-2.5 transition shadow-lg"
              >
                <GooglePlayTriangleIcon className="w-5 h-5 shrink-0" />
                <span className="leading-tight">
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-[#f5c542]">
                    Soon On
                  </span>
                  <span className="block text-sm font-extrabold text-white">
                    Google Play
                  </span>
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-sm">
              <a
                href="#inside"
                className="font-bold text-slate-200 hover:text-white inline-flex items-center gap-1 transition"
              >
                Take the app tour ↓
              </a>
              <span className="hidden sm:inline text-slate-600" aria-hidden="true">|</span>
              <Link to="/" className="font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1">
                Already on the web? Explore <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Bold Above-The-Fold Fact Stat Strip (Oswald tabular numbers!) */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3 pt-2 max-w-lg mx-auto lg:mx-0">
              {[
                { value: '12', label: 'Sports', accent: 'text-white' },
                { value: '136', label: 'Celebrations', accent: 'text-[#f5c542]' },
                { value: 'DIY', label: 'Your Avatar', accent: 'text-cyan-300' },
                { value: 'CHN', label: 'Built First', accent: 'text-emerald-300' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="px-2 py-2.5 rounded-2xl bg-[#0b1220]/85 border border-slate-700/80 text-center shadow-inner"
                >
                  <div className={`as-display-italic text-2xl sm:text-[26px] font-bold leading-none tabular-nums ${stat.accent}`}>
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-400 truncate">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-center">
            <PhoneMockup />
          </div>
        </div>
      </section>

      {/* 2. MARQUEE 12-SPORT STRIP (Sleek Diamond Spark broadcast ribbon — tap fires CelebrationStage!) */}
      <section className="py-5 border-y border-cyan-400/15 bg-gradient-to-r from-[#071226] via-[#0b1830] to-[#062426] overflow-hidden space-y-3">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-300 flex items-center gap-2">
            <span className="w-2 h-2 rotate-45 bg-[#f5c542] inline-block" aria-hidden="true" />
            12 Sports · Tap Any Sport to Play Its Real Celebration
          </p>
          <button
            type="button"
            onClick={() => setMarqueePaused((p) => !p)}
            aria-label={marqueePaused ? 'Resume 12-sport marquee' : 'Pause 12-sport marquee'}
            className="min-h-[34px] px-3 rounded-full bg-[#060b19] border border-slate-700 hover:border-cyan-400/60 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
          >
            {marqueePaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            {marqueePaused ? 'Play' : 'Pause'}
          </button>
        </div>
        <div className="as-marquee-wrap">
          <div
            className="as-marquee-track gap-4 pr-4"
            style={{ animationPlayState: marqueePaused ? 'paused' : undefined }}
          >
            {[...EXACT_12_SPORTS, ...EXACT_12_SPORTS].map((sport, i) => {
              const meta = SPORT_MARQUEE_META[sport];
              return (
                <button
                  key={`${sport}-${i}`}
                  type="button"
                  aria-hidden={i >= EXACT_12_SPORTS.length}
                  tabIndex={i >= EXACT_12_SPORTS.length ? -1 : 0}
                  onClick={() => fireMarqueeSport(sport)}
                  className="group min-h-[46px] pl-2 pr-4 py-1.5 rounded-full bg-[#060b19]/90 hover:bg-[#11203b] border border-slate-700/80 hover:border-[#f5c542]/70 inline-flex items-center gap-2.5 text-white whitespace-nowrap transition-colors shrink-0"
                >
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-800 to-slate-950 border border-slate-700 flex items-center justify-center shrink-0">
                    <HeroObject kind={meta.hero} size={22} />
                  </span>
                  <span className="as-display-italic text-base font-bold uppercase tracking-wide group-hover:text-[#f5c542] transition-colors">
                    {sport}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {marqueeStageEvent && (
        <Suspense fallback={null}>
          <CelebrationStage
            event={marqueeStageEvent}
            variant="broadcast"
            onComplete={() => setMarqueeStageEvent(null)}
          />
        </Suspense>
      )}

      {/* 3. SIGNATURE LOOP (Matches exact EVERY MATCH BECOMES YOUR MOMENT design!) */}
      <section id="inside" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 as-reveal">
        <div className="space-y-3 max-w-3xl">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-300">
            The Sports Ghuru Loop
          </span>
          <h2 className="as-display-italic text-[34px] sm:text-[48px] lg:text-[56px] font-bold uppercase leading-[1.02] text-[#f8fafc]">
            Every Match Becomes{' '}
            <span className="as-grad-text">Your Moment</span>
          </h2>
          <p className="text-base text-[#94a3b8] leading-relaxed">
            You don&apos;t just play a match in Sports Ghuru. You invite your squad, play under live scoring, get celebrated like a star, download your poster and share it with the world.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {LOOP_STEPS.map((st, idx) => {
            const Icon = st.Icon;
            const active = loopStep === idx;
            return (
              <button
                key={st.num}
                type="button"
                onClick={() => {
                  setLoopPaused(true);
                  setLoopStep(idx);
                  trackShowcaseEvent('loop_step_tap', { step: st.num });
                }}
                className={`relative overflow-hidden rounded-3xl p-5 sm:p-6 border text-left transition-all min-h-[220px] flex flex-col justify-between ${
                  active
                    ? 'bg-[#0f1c33] border-cyan-400/70 shadow-[0_12px_36px_rgba(6,182,212,0.18)]'
                    : 'bg-[#0b1220] border-slate-800 hover:border-cyan-400/45'
                }`}
              >
                {/* Giant watermark numeral matching Image 3 */}
                <span
                  aria-hidden="true"
                  className="as-display-italic text-[86px] leading-none font-bold text-slate-700/35 select-none absolute right-3 top-1 pointer-events-none"
                >
                  {st.num}
                </span>

                <div className="relative z-10 w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-400/35 flex items-center justify-center text-cyan-300">
                  <Icon className="w-5 h-5" />
                </div>

                <div className="relative z-10 space-y-1.5 mt-6">
                  <div className="as-display-italic text-2xl font-bold text-white uppercase leading-none">
                    {st.title}
                  </div>
                  <p className="text-sm text-[#94a3b8] leading-relaxed">
                    {st.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="as-divider max-w-5xl mx-auto" />

      {/* 4. CELEBRATION TAP DEMO + COIN TOSS + 7 CLOCKS + TOP 10 */}
      <section id="demos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6 as-reveal">
        <Suspense fallback={SECTION_FALLBACK}>
          <CelebrationAndCoinTossDemo />
        </Suspense>
      </section>

      {/* 5. CREATE YOUR AVATAR STUDIO (Client-Side Only — Zero Star Faces) */}
      <section id="avatars" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 as-reveal">
        <Suspense fallback={SECTION_FALLBACK}>
          <CreateYourAvatarStudio onNotify={(src) => openNotify(src)} />
        </Suspense>
      </section>

      {/* 6. SCORECARD MODELS GALLERY (9 MODELS) + INTERACTIVE MVP ARITHMETIC */}
      <section id="scorecards" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 as-reveal">
        <Suspense fallback={SECTION_FALLBACK}>
          <ScorecardGalleryAndMvp onNotify={(src) => openNotify(src)} />
        </Suspense>
      </section>

      <div className="as-divider max-w-5xl mx-auto" />

      {/* 7. ALL 12 FEATURE CHAPTERS */}
      <section id="chapters" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2 as-reveal">
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-300">Complete Feature Tour</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            All 12 Chapters — Honestly Badged
          </h2>
          <p className="text-sm text-[#9fb6cc]">
            Every feature shows whether it is <strong className="text-emerald-300">Available on Web</strong>, <strong className="text-cyan-300">In Testing</strong>, <strong className="text-sky-300">Coming in App</strong>, or <strong className="text-amber-300">Staged</strong>.
          </p>
        </div>

        <div className="space-y-6">
          {FEATURE_CHAPTERS.map((ch, idx) => {
            const bm = BADGE_META[ch.badge];
            return (
              <div
                key={ch.id}
                id={`chapter-${ch.id}`}
                className="as-reveal as-panel p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center overflow-hidden min-w-0"
              >
                <div className={`lg:col-span-7 min-w-0 space-y-3.5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">{ch.eyebrow}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${bm.className}`}>
                      {bm.label}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{ch.title}</h3>
                  <p className="text-sm text-cyan-300 font-semibold">{ch.tanglish}</p>
                  <p className="text-[15px] text-[#9fb6cc] leading-relaxed">{ch.body}</p>
                  <ul className="space-y-1.5 text-[15px] text-slate-200">
                    {ch.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {ch.webRoute && (
                      <Link
                        to={ch.webRoute}
                        className="min-h-[44px] px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-bold text-sm inline-flex items-center gap-1.5"
                      >
                        {ch.webCtaLabel || 'Open on Web'} <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => openNotify(`chapter_${ch.id}`)}
                      className="min-h-[44px] px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-sky-300/20 text-white font-bold text-sm inline-flex items-center gap-1.5"
                    >
                      <Bell className="w-4 h-4 text-amber-300" /> Notify Me for App
                    </button>
                  </div>
                </div>

                <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <RealChapterView
                    ch={ch}
                    onJumpToDemos={() =>
                      document
                        .getElementById('demos')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. WEB-VS-APP HONESTY CHECKLIST — Modern Diamond Spark Feature Matrix */}
      <section id="checklist" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6 as-reveal">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Verified Status · Dec 2026
            </span>
            <h2 className="as-display-italic text-[30px] sm:text-[40px] font-bold text-white uppercase leading-tight">
              Everything, Clearly Listed
            </h2>
            <p className="text-sm text-[#94a3b8]">
              Enna irukku, enna varum — ellame clear-a. Zero hidden features or fake launches.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'LIVE_WEB', 'IN_TESTING', 'COMING_APP', 'STAGED'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setChecklistFilter(f)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold border transition ${
                  checklistFilter === f
                    ? 'bg-gradient-to-r from-[#2563eb]/30 to-[#10b981]/30 border-cyan-400 text-white shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                    : 'bg-[#0b1220] border-slate-700/80 text-slate-300 hover:border-cyan-400/50'
                }`}
              >
                {f === 'ALL' ? 'All' : BADGE_META[f].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-[#0b1220] border border-slate-700/80 overflow-hidden shadow-2xl">
          <div className="hidden sm:grid sm:grid-cols-12 px-6 py-4 bg-gradient-to-r from-[#0d214a] via-[#0a162e] to-[#062d28] border-b border-slate-700/80 text-xs font-extrabold uppercase tracking-[0.14em] text-cyan-200">
            <div className="col-span-6">Feature Module</div>
            <div className="col-span-3">On Web Today</div>
            <div className="col-span-3">In the App</div>
          </div>
          <div className="divide-y divide-slate-800/80">
            {filteredChecklist.map((ch, idx) => {
              const bm = BADGE_META[ch.badge];
              const isLive = ch.badge === 'LIVE_WEB';
              const isTest = ch.badge === 'IN_TESTING';
              const isStaged = ch.badge === 'STAGED';
              const webDisplay = bm.webCell === '—' ? 'App-first' : bm.webCell;
              const appDisplay = isStaged ? 'Roadmap / Staged' : bm.appCell === 'Coming' ? 'Coming on Launch' : bm.appCell;
              return (
                <div
                  key={ch.id}
                  className="px-4 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center hover:bg-slate-800/35 transition-colors"
                >
                  <div className="sm:col-span-6 flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 font-bold text-xs tabular-nums ${
                        isLive
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                          : isTest
                            ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                            : isStaged
                              ? 'bg-[#f5c542]/12 border-[#f5c542]/40 text-[#f5c542]'
                              : 'bg-blue-500/15 border-blue-400/40 text-blue-300'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-[15px] text-white leading-snug truncate">
                        {ch.title}
                      </div>
                      <div className="text-xs font-medium text-slate-400 truncate">
                        {ch.eyebrow}
                      </div>
                    </div>
                  </div>
                  <div className="sm:col-span-3 flex items-center">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                        isLive
                          ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                          : isTest
                            ? 'bg-cyan-500/15 border-cyan-400/45 text-cyan-200'
                            : 'bg-slate-800 border-slate-600/80 text-slate-300'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isLive ? 'bg-emerald-400' : isTest ? 'bg-cyan-300' : 'bg-[#f5c542]'
                        }`}
                      />
                      {webDisplay}
                    </span>
                  </div>
                  <div className="sm:col-span-3 flex items-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#060b19] border border-slate-700/80 text-xs font-bold text-slate-200">
                      {isStaged ? <Clock className="w-3.5 h-3.5 text-[#f5c542]" /> : <Sparkles className="w-3.5 h-3.5 text-cyan-300" />}
                      {appDisplay}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. ROLE SECTIONS (Desktop Tabs + Phone Visual, Mobile Accordion!) */}
      <section id="roles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6 as-reveal">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="as-display text-[28px] sm:text-[36px] font-bold text-[#f8fafc] uppercase">
            Made for Everyone on the Ground
          </h2>
          <p className="text-base text-cyan-300 font-semibold">
            Player-la irundhu academy varaikkum — ellarukkum.
          </p>
        </div>

        {/* Desktop Tabs (md+) */}
        <div className="hidden md:block space-y-6">
          <div
            className="flex flex-wrap justify-center gap-2"
            role="tablist"
            aria-label="Choose your Sports Ghuru role"
          >
            {ROLE_ITEMS.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={activeRole === r.id}
                onClick={() => {
                  setActiveRole(r.id);
                  trackShowcaseEvent('role_view', { role: r.id });
                }}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-bold border transition ${
                  activeRole === r.id
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                    : 'bg-[#0f172a] border-slate-700 text-slate-200 hover:border-cyan-400/60'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div
            className="rounded-3xl p-6 sm:p-9 max-w-5xl mx-auto grid grid-cols-12 gap-8 items-center border border-slate-700/80 shadow-2xl relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0b1936 0%, #091326 55%, #072624 100%)' }}
          >
            {/* Subtle corner spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-25"
              style={{ background: 'radial-gradient(circle, #06b6d4, #10b981, transparent)' }}
            />

            {/* Rich Multi-Row Role Phone Dashboard Preview */}
            <div className="col-span-5 flex justify-center relative z-10">
              <div className="w-[244px] rounded-[36px] p-[3px] bg-gradient-to-b from-slate-300/60 via-slate-600/40 to-slate-900 shadow-[0_28px_60px_rgba(0,0,0,0.65)]">
                <div className="rounded-[33px] bg-[#050a18] p-3.5 space-y-3 min-h-[384px] flex flex-col justify-between">
                  {/* Top app header */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5">
                      <GhuruEyeMark size={18} className="w-4.5 h-4.5" />
                      <span className="text-xs font-extrabold text-white uppercase tracking-wider">
                        {currentRole.label}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-xs font-extrabold text-emerald-300">
                      SAMPLE
                    </span>
                  </div>

                  {/* Hero metric band */}
                  <div
                    className="rounded-2xl p-3.5 border border-cyan-400/30 flex items-center gap-3 shadow-inner"
                    style={{ background: 'linear-gradient(135deg, #102a5e 0%, #073131 100%)' }}
                  >
                    <HeroObject
                      kind={
                        currentRole.id === 'player'
                          ? 'cricket-ball'
                          : currentRole.id === 'parent'
                            ? 'heart'
                            : currentRole.id === 'coach'
                              ? 'cap'
                              : currentRole.id === 'organiser'
                                ? 'trophy'
                                : currentRole.id === 'scorer'
                                  ? 'clock'
                                  : 'shield'
                      }
                      size={40}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#f5c542] uppercase tracking-wider">Sports Ghuru</div>
                      <div className="text-sm font-extrabold text-white leading-tight truncate">
                        {currentRole.label} Hub
                      </div>
                      <div className="text-xs font-semibold text-cyan-200/80">12 Sports Ready</div>
                    </div>
                  </div>

                  {/* Realistic mini-rows tailored to role bullets */}
                  <div className="space-y-2 flex-1">
                    {currentRole.bullets.map((b, i) => (
                      <div
                        key={b}
                        className="px-3 py-2.5 rounded-xl bg-[#0f172a] border border-slate-700/80 flex items-center gap-2.5 text-left"
                      >
                        <span
                          className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                            i === 0
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : i === 1
                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                                : 'bg-[#f5c542]/20 text-[#f5c542] border border-[#f5c542]/40'
                          }`}
                        >
                          {i + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-200 leading-tight line-clamp-2">
                          {b}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="h-9 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981] flex items-center justify-center text-xs font-extrabold text-slate-950 shadow-lg">
                    {currentRole.ctaLabel}
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-7 space-y-4 text-left relative z-10">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold ${BADGE_META[currentRole.badge].className}`}>
                {BADGE_META[currentRole.badge].label}
              </span>
              <h3 className="as-display-italic text-3xl sm:text-[42px] font-bold text-white uppercase leading-[0.98]">
                {currentRole.headline}
              </h3>
              <p className="text-base text-cyan-300 font-semibold">{currentRole.tanglish}</p>
              <div className="space-y-2.5 pt-1">
                {currentRole.bullets.map((b, i) => {
                  const icons = [
                    <Radio key="r" className="w-4 h-4 text-emerald-300" />,
                    <Zap key="z" className="w-4 h-4 text-cyan-300" />,
                    <ShieldCheck key="s" className="w-4 h-4 text-[#f5c542]" />,
                  ];
                  const tileStyles = [
                    'bg-emerald-500/15 border-emerald-400/40',
                    'bg-cyan-500/15 border-cyan-400/40',
                    'bg-[#f5c542]/15 border-[#f5c542]/45',
                  ];
                  return (
                    <div
                      key={b}
                      className="p-3.5 rounded-2xl bg-[#060b19]/90 border border-slate-700/80 hover:border-cyan-400/50 transition text-sm font-semibold text-slate-100 flex items-center gap-3.5"
                    >
                      <span className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${tileStyles[i % 3]}`}>
                        {icons[i % 3]}
                      </span>
                      <span className="leading-snug">{b}</span>
                    </div>
                  );
                })}
              </div>
              <div className="pt-2">
                {currentRole.ctaRoute ? (
                  <Link
                    to={currentRole.ctaRoute}
                    className="as-grad-btn min-h-[50px] px-7 rounded-2xl font-extrabold text-sm inline-flex items-center gap-2 shadow-[0_12px_28px_rgba(6,182,212,0.28)]"
                  >
                    {currentRole.ctaLabel} <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openNotify(`role_${currentRole.id}`)}
                    className="as-grad-btn min-h-[50px] px-7 rounded-2xl font-extrabold text-sm inline-flex items-center gap-2 shadow-[0_12px_28px_rgba(6,182,212,0.28)]"
                  >
                    <Bell className="w-4 h-4" /> {currentRole.ctaLabel}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Accordion (<md) */}
        <div className="md:hidden space-y-2.5">
          {ROLE_ITEMS.map((r) => {
            const expanded = openRoleMobile === r.id;
            return (
              <div key={r.id} className="as-panel overflow-hidden">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenRoleMobile(expanded ? '' : r.id)}
                  className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <HeroObject
                      kind={
                        r.id === 'player'
                          ? 'cricket-ball'
                          : r.id === 'parent'
                            ? 'heart'
                            : r.id === 'coach'
                              ? 'cap'
                              : r.id === 'organiser'
                                ? 'trophy'
                                : r.id === 'scorer'
                                  ? 'clock'
                                  : 'shield'
                      }
                      size={30}
                    />
                    <span className="text-base font-bold text-white">{r.label}</span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-cyan-300 transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <div className="px-4 pb-5 space-y-3 border-t border-slate-800 pt-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold ${BADGE_META[r.badge].className}`}>
                      {BADGE_META[r.badge].label}
                    </span>
                    <div className="text-xl font-bold text-white font-['Oswald'] uppercase">
                      {r.headline}
                    </div>
                    <p className="text-sm text-cyan-300 font-semibold">{r.tanglish}</p>
                    <ul className="space-y-1.5 text-sm text-slate-200">
                      {r.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2">
                          <Trophy className="w-4 h-4 text-[#f5c542] shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    {r.ctaRoute ? (
                      <Link
                        to={r.ctaRoute}
                        className="as-grad-btn w-full min-h-[48px] px-4 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2"
                      >
                        {r.ctaLabel} <ArrowRight className="w-4 h-4" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openNotify(`role_${r.id}`)}
                        className="as-grad-btn w-full min-h-[48px] px-4 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2"
                      >
                        <Bell className="w-4 h-4" /> {r.ctaLabel}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. INLINE NOTIFY SECTION */}
      <section ref={notifyRef} id="notify" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 as-reveal">
        <div className="rounded-3xl p-6 sm:p-9 bg-gradient-to-br from-[#091c38] via-[#0a1626] to-[#062925] border border-cyan-400/35 shadow-[0_24px_70px_rgba(6,182,212,0.18)] space-y-5">
          <div className="text-center space-y-2">
            <GhuruEyeMark size={52} className="w-13 h-13 mx-auto" />
            <h2 className="text-3xl font-extrabold text-white">Be First on the Ground</h2>
            <p className="text-sm text-cyan-300 font-semibold">Launch day, first message unakku dhaan.</p>
            <p className="text-[15px] text-slate-300 max-w-lg mx-auto">
              Launching soon on Google Play. Join the notify list and we will message you the moment it is live.
            </p>
          </div>
          <NotifyLeadForm sourceCta="notify_section" compact onSuccess={() => setAlreadyNotified(true)} />
        </div>
      </section>

      {/* 11. HONEST FAQ — Numbered Diamond Spark Accordion */}
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6 as-reveal relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -top-10 -translate-x-1/2 w-80 h-40 rounded-full blur-3xl opacity-20"
          style={{ background: 'radial-gradient(circle, #06b6d4, #2563eb, transparent)' }}
        />
        <div className="text-center space-y-2 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" /> Quick FAQ
          </span>
          <h2 className="as-display-italic text-[30px] sm:text-[40px] font-bold text-white uppercase leading-tight">
            Questions? Clear Answers.
          </h2>
          <p className="text-sm text-cyan-300 font-semibold">Doubt irukka? Inga clear-a irukku.</p>
        </div>

        <div className="space-y-3 relative z-10">
          {APP_FAQS.map((f, i) => {
            const open = openFaq === i;
            return (
              <div
                key={f.q}
                className={`rounded-2xl border overflow-hidden transition-all duration-200 ${
                  open
                    ? 'bg-gradient-to-r from-[#0d1f3d] via-[#0b152a] to-[#082626] border-cyan-400/60 shadow-[0_14px_34px_rgba(6,182,212,0.14)]'
                    : 'bg-[#0b1220] border-slate-700/80 hover:border-slate-500'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? -1 : i)}
                  className="w-full min-h-[60px] px-4 sm:px-5 py-3.5 text-left flex items-center gap-3.5"
                >
                  <span
                    className={`as-display-italic text-xl font-bold tabular-nums w-8 shrink-0 ${
                      open ? 'text-[#f5c542]' : 'text-slate-500'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 text-[15px] font-bold text-white leading-snug">
                    {f.q}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                      open ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' : 'bg-[#060b19] border-slate-700 text-slate-400'
                    }`}
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {open && (
                  <div className="px-4 sm:px-5 pb-4 pl-[60px] sm:pl-[68px] text-[15px] text-slate-300 leading-relaxed">
                    {f.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="relative z-10 rounded-2xl bg-[#0b1220] border border-slate-700/80 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-slate-300">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Still have a question for our Chennai team?</span>
          </div>
          <Link
            to="/contact"
            className="min-h-[40px] px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/45 text-emerald-300 text-xs font-extrabold inline-flex items-center gap-1.5 transition"
          >
            Contact Support <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 12. FINAL CTA BANNER (Matches exact CHENNAI'S GAME. LIVE. LOUD. YOURS. banner!) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 as-reveal">
        <div
          className="relative overflow-hidden rounded-3xl border border-emerald-400/25 p-7 sm:p-12 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8"
          style={{
            background: 'linear-gradient(115deg, #0d2a5c 0%, #071226 52%, #06312d 100%)',
          }}
        >
          {/* Oversized faint Ghuru Eye watermark on the right */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -right-10 top-1/2 -translate-y-1/2 opacity-15 pointer-events-none select-none"
          >
            <GhuruEyeMark size={300} className="w-[300px] h-[300px]" />
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#040a18] border border-slate-700/80 flex items-center justify-center shadow-2xl shrink-0">
              <GhuruEyeMark size={74} className="w-[74px] h-[74px]" />
            </div>
            <div className="space-y-2.5 max-w-xl">
              <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#f5c542]">
                Google Play · Coming Soon
              </div>
              <h2 className="as-display-italic text-[34px] sm:text-[46px] font-bold uppercase leading-[0.98]">
                <span className="block text-[#f8fafc]">Chennai&apos;s Game.</span>
                <span className="block as-grad-text">Live. Loud. Yours.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#94a3b8] leading-relaxed">
                The Sports Ghuru app is in its final stretch. Be first on the ground when it launches — get the launch alert the moment it hits the Play Store.
              </p>
            </div>
          </div>

          <div className="relative z-10 flex flex-col gap-3 w-full sm:w-[240px] shrink-0">
            <button
              type="button"
              onClick={() => openNotify('final_cta')}
              className="w-full min-h-[56px] px-5 rounded-2xl bg-[#060b19] hover:bg-slate-900 border border-slate-600 inline-flex items-center justify-center gap-3 text-left transition"
            >
              <GooglePlayTriangleIcon className="w-6 h-6 shrink-0" />
              <span className="leading-tight">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-[#f5c542]">
                  Soon Available On
                </span>
                <span className="block text-base font-extrabold text-white">
                  Google Play
                </span>
              </span>
            </button>
            <a
              href="#notify"
              className="w-full min-h-[50px] px-5 rounded-2xl bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981] hover:opacity-95 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center shadow-lg transition"
            >
              Notify me at launch
            </a>
          </div>
        </div>
      </section>

      {/* STICKY MINI BAR — Compact bottom-right corner on desktop (NEVER covers centred CTAs/tables!) + dismiss X */}
      {showSticky && !stickyDismissed && (
        <div className="fixed bottom-16 lg:bottom-4 inset-x-0 z-40 px-3 lg:px-5 pointer-events-none flex justify-center lg:justify-end">
          <div className="pointer-events-auto w-full max-w-[390px] lg:max-w-[360px] rounded-full bg-[#0b1220]/95 border border-cyan-400/35 backdrop-blur-md shadow-2xl pl-3 pr-1.5 py-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <GhuruEyeMark size={22} className="w-5.5 h-5.5 shrink-0" />
              <div className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                Sports Ghuru App
                <span className="px-1.5 py-0.5 rounded-full bg-[#f5c542] text-slate-950 text-xs font-black leading-none">SOON</span>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openNotify('sticky_cta')}
                className="min-h-[34px] px-3.5 rounded-full bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981] text-slate-950 text-xs font-extrabold"
              >
                {alreadyNotified ? 'On List' : 'Notify Me'}
              </button>
              <button
                type="button"
                onClick={() => setStickyDismissed(true)}
                aria-label="Dismiss app bar"
                className="w-8 h-8 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <ComingSoonNotifyModal
        isOpen={popupOpen}
        sourceCta={popupSource}
        trigger={popupTrigger}
        onClose={() => setPopupOpen(false)}
      />
    </div>
  );
};

export default AppShowcasePage;
