import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  Download,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import { HeroObject, type HeroKind } from '../../animations/kit/index.js';
import { CelebrationStage } from '../../components/animation/CelebrationStage.js';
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
import { CelebrationAndCoinTossDemo } from './ShowcaseDemos.js';
import { CreateYourAvatarStudio } from './CreateYourAvatarStudio.js';
import { ScorecardGalleryAndMvp } from './ScorecardGalleryAndMvp.js';
import { RealChapterView } from './RealChapterView.js';
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';
import './appShowcase.css';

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

const LOOP_STEPS = [
  { num: '1', title: 'Invite', tanglish: 'Team-a koopdu, match set pannu', desc: 'Send one link — your whole squad joins the match.', Icon: Users, thumb: 'app-ui' as const },
  { num: '2', title: 'Play', tanglish: 'Ball-by-ball, live-a paarunga', desc: 'Every ball, raid, goal, and point scored live.', Icon: Play, thumb: 'scorecard' as const },
  { num: '3', title: 'Celebrate', tanglish: 'SIX adicha, screen-eh adhirum', desc: 'Full-screen celebrations for your biggest moments.', Icon: Sparkles, thumb: 'celebrate' as const },
  { num: '4', title: 'Download', tanglish: 'Un poster, un phone-la', desc: 'MVP and match posters ready in one tap.', Icon: Download, thumb: 'poster' as const },
  { num: '5', title: 'Share', tanglish: 'Status-la podu, ellarum paarpaanga', desc: 'Post everywhere — your game deserves an audience.', Icon: Share2, thumb: 'share' as const },
];

export const AppShowcasePage: React.FC = () => {
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupSource, setPopupSource] = useState('hero_cta');
  const [popupTrigger, setPopupTrigger] = useState<'cta' | 'timed' | 'exit_intent'>('cta');
  const [showSticky, setShowSticky] = useState(false);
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

      {/* 1. HERO */}
      <section ref={heroRef} className="relative overflow-x-clip pt-10 pb-14 sm:pt-14 sm:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="as-grid-bg absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left as-hero-enter">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold uppercase tracking-[0.14em]">
              <Smartphone className="w-3.5 h-3.5" />
              Sports Ghuru App — Coming Soon
            </div>

            <h1 className="as-display text-[38px] sm:text-[52px] lg:text-[64px] leading-[1.04] font-bold tracking-tight uppercase text-[#f8fafc]">
              Your Match.{' '}
              <span className="as-grad-text">Your Moment.</span>{' '}
              Your Poster.
            </h1>

            <p className="text-base sm:text-lg text-cyan-300 font-semibold">
              Match mudinjadhum — un poster ready, un peru perusa.
            </p>

            <p className="text-base text-[#94a3b8] leading-relaxed max-w-xl mx-auto lg:mx-0">
              Live scoring for 12 sports, 136 celebrations, and downloadable MVP posters after every match. Launching soon on Google Play — explore real engines below, or start on the web today.
            </p>

            {/* Primary CTAs — Store control is a <button>, ZERO external store URLs */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1 justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => openNotify('hero_cta')}
                className="as-grad-btn min-h-[52px] px-6 rounded-2xl font-extrabold text-sm inline-flex items-center justify-center gap-2.5 shadow-[0_12px_36px_rgba(6,182,212,0.28)]"
              >
                <Play className="w-4 h-4 fill-current" />
                Get the App — Coming Soon
              </button>
              <a
                href="#demos"
                className="min-h-[52px] px-5 rounded-2xl bg-[#0f172a] hover:bg-slate-800 border border-emerald-400/50 text-emerald-300 font-bold text-sm inline-flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4" />
                Watch Celebrations
              </a>
              <a
                href="#notify"
                className="min-h-[52px] px-5 rounded-2xl bg-[#0f172a] hover:bg-slate-800 border border-slate-600 text-[#f8fafc] font-bold text-sm inline-flex items-center justify-center gap-2 transition"
              >
                <Bell className="w-4 h-4 text-[#f5c542]" />
                Notify Me
              </a>
            </div>

            <div className="pt-1">
              <Link to="/" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1">
                Already on the web? Explore Sports Ghuru <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Exact Count-Gate Fact Chips (Owner Update v3: Create Your Avatar) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 pt-3 justify-center lg:justify-start">
              {[
                '12 Sports',
                '136 Celebrations',
                'Create Your Avatar',
                'Chennai-First',
              ].map((chip) => (
                <span
                  key={chip}
                  className="px-3.5 py-2 rounded-xl bg-[#0f172a] border border-slate-700 text-sm font-bold text-[#f8fafc] tabular-nums"
                >
                  {chip}
                </span>
              ))}
            </div>
            <p className="text-xs text-[#94a3b8]">
              Honest build facts verified from source. Zero fake ratings, reviews, or download counts.
            </p>
          </div>

          <div className="lg:col-span-5">
            <PhoneMockup />
          </div>
        </div>
      </section>

      {/* 2. MARQUEE 12-SPORT STRIP (Real HeroObject artwork, tap fires CelebrationStage!) */}
      <section className="py-6 border-y border-slate-800 bg-[#0b1220] overflow-hidden space-y-3">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#94a3b8]">
            Tap any sport to fire its real celebration{' '}
            <span className="text-cyan-300 normal-case tracking-normal">· Un sport, un moment.</span>
          </p>
          <button
            type="button"
            onClick={() => setMarqueePaused((p) => !p)}
            aria-label={marqueePaused ? 'Resume 12-sport marquee' : 'Pause 12-sport marquee'}
            className="min-h-[36px] px-3 rounded-full bg-[#0f172a] border border-slate-700 text-xs font-bold text-cyan-200 inline-flex items-center gap-1.5"
          >
            {marqueePaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {marqueePaused ? 'Play Strip' : 'Pause Strip'}
          </button>
        </div>
        <div className="as-marquee-wrap">
          <div
            className="as-marquee-track gap-3 pr-3"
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
                  className="min-h-[48px] px-3.5 py-2 rounded-2xl bg-[#0f172a] hover:bg-slate-800 border border-slate-700 hover:border-amber-400/70 inline-flex items-center gap-2.5 text-sm font-bold text-[#f8fafc] whitespace-nowrap transition-colors shrink-0"
                >
                  <HeroObject kind={meta.hero} size={28} />
                  <span>{sport}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <CelebrationStage
        event={marqueeStageEvent}
        variant="broadcast"
        onComplete={() => setMarqueeStageEvent(null)}
      />

      {/* 3. SIGNATURE LOOP (Real Phone Thumbnails + Animated Progress Line) */}
      <section id="inside" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 as-reveal">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-300">Signature Loop</span>
            <h2 className="as-display text-[28px] sm:text-[36px] font-bold text-[#f8fafc] uppercase leading-tight">
              Invite. Play. Celebrate. Download. Share.
            </h2>
            <p className="text-base text-cyan-300 font-semibold">
              Koopdu, aadu, celebrate pannu, poster podu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLoopPaused((p) => !p)}
            className="min-h-[44px] px-4 rounded-xl bg-[#0f172a] border border-slate-700 text-sm font-bold text-cyan-200 inline-flex items-center gap-2"
          >
            {loopPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            {loopPaused ? 'Resume Loop' : 'Pause Loop'}
          </button>
        </div>

        {/* Animated Progress Line */}
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981] transition-all duration-500 ease-out"
            style={{ width: `${((loopStep + 1) / LOOP_STEPS.length) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 5 interactive step cards */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
                  className={`p-4 rounded-2xl border text-left space-y-2 transition-colors min-h-[140px] flex flex-col justify-between ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-400 text-white'
                      : 'bg-[#0f172a] border-slate-700 text-slate-300 hover:border-cyan-400/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`w-8 h-8 rounded-xl text-sm font-extrabold flex items-center justify-center ${
                        active ? 'bg-[#f5c542] text-slate-950' : 'bg-slate-800 text-white'
                      }`}
                    >
                      {st.num}
                    </span>
                    <Icon className={`w-4 h-4 ${active ? 'text-emerald-300' : 'text-cyan-300'}`} />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-white">{st.title}</div>
                    <div className="text-xs font-semibold text-cyan-300 mt-0.5">{st.tanglish}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Highlighted Step Phone Thumbnail */}
          <div className="lg:col-span-4 flex flex-col items-center gap-3">
            <div className="w-[210px] aspect-[9/16] rounded-[30px] border-4 border-slate-700 bg-[#060b19] overflow-hidden shadow-2xl relative flex flex-col items-center justify-center p-4 text-center">
              {loopStep === 0 && (
                <img
                  src="/brand/mobile-app-ui.jpg"
                  alt="Step 1: Invite squad on Sports Ghuru"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              {loopStep === 1 && (
                <div className="space-y-3">
                  <HeroObject kind="cricket-ball" size={64} />
                  <div className="as-display text-2xl font-bold text-white uppercase">94/3 (8.2)</div>
                  <div className="text-xs text-emerald-300 font-bold">Live ball-by-ball (SAMPLE)</div>
                </div>
              )}
              {loopStep === 2 && (
                <div className="space-y-3">
                  <HeroObject kind="trophy" size={70} />
                  <div className="as-display text-3xl font-bold text-[#f5c542] uppercase">SIX! +6</div>
                  <button
                    type="button"
                    onClick={() => fireMarqueeSport('Cricket')}
                    className="min-h-[40px] px-4 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs"
                  >
                    Play SIX!
                  </button>
                </div>
              )}
              {loopStep === 3 && (
                <div className="space-y-3">
                  <HeroObject kind="star" size={64} />
                  <div className="as-display text-2xl font-bold text-white uppercase">1080×1350</div>
                  <a
                    href="#scorecards"
                    className="min-h-[40px] px-4 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs inline-flex items-center"
                  >
                    Try Posters
                  </a>
                </div>
              )}
              {loopStep === 4 && (
                <div className="space-y-3">
                  <HeroObject kind="crown" size={64} />
                  <div className="as-display text-2xl font-bold text-emerald-300 uppercase">9:16 Status</div>
                  <div className="text-xs text-[#94a3b8]">One-tap WhatsApp &amp; share sheet</div>
                </div>
              )}
            </div>
            <p className="text-sm font-semibold text-[#94a3b8] text-center max-w-[260px]">
              <strong className="text-white">Step {LOOP_STEPS[loopStep].num}:</strong> {LOOP_STEPS[loopStep].desc}
            </p>
          </div>
        </div>
      </section>

      <div className="as-divider max-w-5xl mx-auto" />

      {/* 4. CELEBRATION TAP DEMO + COIN TOSS + 7 CLOCKS + TOP 10 */}
      <section id="demos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6 as-reveal">
        <CelebrationAndCoinTossDemo />
      </section>

      {/* 5. CREATE YOUR AVATAR STUDIO (Client-Side Only — Zero Star Faces) */}
      <section id="avatars" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 as-reveal">
        <CreateYourAvatarStudio onNotify={(src) => openNotify(src)} />
      </section>

      {/* 6. SCORECARD MODELS GALLERY (9 MODELS) + INTERACTIVE MVP ARITHMETIC */}
      <section id="scorecards" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 as-reveal">
        <ScorecardGalleryAndMvp onNotify={(src) => openNotify(src)} />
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
                className="as-reveal as-panel p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                <div className={`lg:col-span-7 space-y-3.5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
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

      {/* 8. WEB-VS-APP HONESTY CHECKLIST */}
      <section id="checklist" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-5 as-reveal">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Everything, Clearly Listed</h2>
            <p className="text-sm text-[#9fb6cc]">
              Enna irukku, enna varum — ellame clear-a. Status verified as of Dec 2026.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'LIVE_WEB', 'IN_TESTING', 'COMING_APP', 'STAGED'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setChecklistFilter(f)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-bold border ${
                  checklistFilter === f
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                    : 'bg-white/5 border-sky-300/15 text-slate-300'
                }`}
              >
                {f === 'ALL' ? 'All' : BADGE_META[f].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="as-panel overflow-hidden">
          <div className="hidden sm:grid sm:grid-cols-12 px-5 py-3 bg-white/5 text-xs font-extrabold uppercase tracking-wider text-slate-400">
            <div className="col-span-6">Feature</div>
            <div className="col-span-3">On Web Today</div>
            <div className="col-span-3">In the App</div>
          </div>
          <div className="divide-y divide-sky-300/10">
            {filteredChecklist.map((ch) => {
              const bm = BADGE_META[ch.badge];
              return (
                <div key={ch.id} className="px-4 sm:px-5 py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <div className="sm:col-span-6 font-bold text-[15px] text-white">{ch.title}</div>
                  <div className="sm:col-span-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${bm.className}`}>
                      {bm.webCell}
                    </span>
                  </div>
                  <div className="sm:col-span-3 text-sm font-semibold text-slate-300">{bm.appCell}</div>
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

          <div className="as-panel p-6 sm:p-8 max-w-4xl mx-auto grid grid-cols-12 gap-6 items-center">
            {/* Role Phone Visual */}
            <div className="col-span-4 flex justify-center">
              <div className="w-[180px] aspect-[9/16] rounded-[28px] border-4 border-slate-700 bg-[#060b19] p-3 flex flex-col items-center justify-between text-center shadow-2xl">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#f5c542]">
                  {currentRole.label}
                </span>
                <div className="space-y-2 flex flex-col items-center">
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
                    size={62}
                  />
                  <div className="text-xs font-bold text-white leading-snug">
                    {currentRole.headline}
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-xs font-extrabold text-emerald-300">
                  SAMPLE
                </span>
              </div>
            </div>

            <div className="col-span-8 space-y-4 text-left">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold ${BADGE_META[currentRole.badge].className}`}>
                {BADGE_META[currentRole.badge].label}
              </span>
              <h3 className="as-display text-3xl font-bold text-white uppercase">
                {currentRole.headline}
              </h3>
              <p className="text-sm text-cyan-300 font-semibold">{currentRole.tanglish}</p>
              <div className="space-y-2 pt-1">
                {currentRole.bullets.map((b) => (
                  <div key={b} className="p-3 rounded-xl bg-[#060b19] border border-slate-800 text-sm font-semibold text-slate-200 flex items-center gap-2.5">
                    <Trophy className="w-4 h-4 text-[#f5c542] shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                {currentRole.ctaRoute ? (
                  <Link
                    to={currentRole.ctaRoute}
                    className="as-grad-btn min-h-[48px] px-6 rounded-xl font-bold text-sm inline-flex items-center gap-2"
                  >
                    {currentRole.ctaLabel} <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openNotify(`role_${currentRole.id}`)}
                    className="as-grad-btn min-h-[48px] px-6 rounded-xl font-bold text-sm inline-flex items-center gap-2"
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

      {/* 11. HONEST FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-4 as-reveal">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Questions? Clear Answers.</h2>
          <p className="text-sm text-cyan-300 font-semibold">Doubt irukka? Inga clear-a irukku.</p>
        </div>
        <div className="space-y-2.5">
          {APP_FAQS.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={f.q} className="as-panel overflow-hidden">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? -1 : i)}
                  className="w-full min-h-[56px] px-5 py-3.5 text-left flex items-center justify-between gap-3 text-[15px] font-bold text-white"
                >
                  <span>{f.q}</span>
                  <ChevronDown className={`w-5 h-5 text-cyan-300 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="px-5 pb-4 text-[15px] text-[#9fb6cc] leading-relaxed">
                    {f.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 12. FINAL CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 text-center space-y-5 as-reveal">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
          Your Next Match Deserves an Audience.
        </h2>
        <p className="text-base text-cyan-300 font-semibold">Adutha match-la irundhu, nee dhaan star.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => openNotify('final_cta')}
            className="as-grad-btn min-h-[54px] px-7 rounded-2xl font-extrabold text-[15px] inline-flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" /> Google Play — Coming Soon
          </button>
          <a
            href="#notify"
            className="min-h-[54px] px-7 rounded-2xl bg-white/5 hover:bg-white/10 border border-sky-300/25 text-white font-bold text-[15px] inline-flex items-center justify-center gap-2"
          >
            <Bell className="w-4 h-4 text-amber-300" /> Notify Me on Launch
          </a>
        </div>
        <p className="text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" /> Launching soon · Chennai-first · 12 sports
        </p>
      </section>

      {/* STICKY MINI BAR (compact, sleek pill — never blocks reading) */}
      {showSticky && (
        <div className="fixed bottom-16 lg:bottom-3 inset-x-0 z-40 px-3 pointer-events-none flex justify-center">
          <div className="pointer-events-auto w-full max-w-[420px] rounded-full bg-[#0a1626]/92 border border-cyan-400/35 backdrop-blur-md shadow-xl pl-3 pr-1.5 py-1.5 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <GhuruEyeMark size={24} className="w-6 h-6 shrink-0" />
              <div className="text-xs sm:text-sm font-extrabold text-white truncate flex items-center gap-1.5">
                Sports Ghuru App
                <span className="px-1.5 py-0.5 rounded-full bg-[#f5c542] text-slate-950 text-xs font-black leading-none">SOON</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openNotify('sticky_cta')}
              className="as-grad-btn min-h-[36px] px-4 rounded-full text-xs font-extrabold shrink-0"
            >
              {alreadyNotified ? 'On List ✓' : 'Notify Me'}
            </button>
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
