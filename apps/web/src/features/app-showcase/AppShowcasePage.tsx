import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  Download,
  Play,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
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
import { AvatarIconStudio, CelebrationAndCoinTossDemo } from './ShowcaseDemos.js';
import { ScorecardGalleryAndMvp } from './ScorecardGalleryAndMvp.js';
import './appShowcase.css';

const LOOP_STEPS = [
  { num: '1', title: 'Invite', tanglish: 'Team-a koopdu, match set pannu', desc: 'Send one link — your whole squad joins the match.', Icon: Users },
  { num: '2', title: 'Play', tanglish: 'Ball-by-ball, live-a paarunga', desc: 'Every ball, raid, goal, and point scored live.', Icon: Play },
  { num: '3', title: 'Celebrate', tanglish: 'SIX adicha, screen-eh adhirum', desc: 'Full-screen celebrations for your biggest moments.', Icon: Sparkles },
  { num: '4', title: 'Download', tanglish: 'Un poster, un phone-la', desc: 'MVP and match posters ready in one tap.', Icon: Download },
  { num: '5', title: 'Share', tanglish: 'Status-la podu, ellarum paarpaanga', desc: 'Post everywhere — your game deserves an audience.', Icon: Share2 },
];

export const AppShowcasePage: React.FC = () => {
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupSource, setPopupSource] = useState('hero_cta');
  const [popupTrigger, setPopupTrigger] = useState<'cta' | 'timed' | 'exit_intent'>('cta');
  const [showSticky, setShowSticky] = useState(false);
  const [alreadyNotified, setAlreadyNotified] = useState(false);
  const [activeRole, setActiveRole] = useState(ROLE_ITEMS[0].id);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [checklistFilter, setChecklistFilter] = useState<'ALL' | 'LIVE_WEB' | 'COMING_APP' | 'IN_TESTING' | 'STAGED'>('ALL');
  const heroRef = useRef<HTMLElement>(null);
  const notifyRef = useRef<HTMLElement>(null);
  const autoFiredRef = useRef(false);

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

            <h1 className="text-[36px] sm:text-[52px] lg:text-[62px] leading-[1.06] font-extrabold tracking-tight text-[#f2f8ff]">
              Your Match.{' '}
              <span className="as-grad-text">Your Moment.</span>{' '}
              Your Poster.
            </h1>

            <p className="text-base sm:text-lg text-cyan-300 font-semibold">
              Match mudinjadhum — un poster ready, un peru perusa.
            </p>

            <p className="text-[15px] sm:text-lg text-[#9fb6cc] leading-relaxed max-w-xl mx-auto lg:mx-0">
              Live scoring for 12 sports, full-screen celebrations, and a downloadable MVP poster after every match. Launching soon on Google Play — see everything coming, and start on the web today.
            </p>

            {/* Primary CTAs — Store control is a <button>, ZERO external store URLs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1 justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => openNotify('hero_cta')}
                className="as-grad-btn min-h-[54px] px-6 rounded-2xl font-extrabold text-[15px] inline-flex items-center justify-center gap-2.5 shadow-[0_12px_36px_rgba(6,182,212,0.28)]"
              >
                <Play className="w-4 h-4 fill-current" />
                Google Play — Coming Soon
              </button>
              <a
                href="#notify"
                className="min-h-[54px] px-6 rounded-2xl bg-white/5 hover:bg-white/10 border border-sky-300/25 text-white font-bold text-[15px] inline-flex items-center justify-center gap-2 transition"
              >
                <Bell className="w-4 h-4 text-amber-300" />
                Notify Me on Launch
              </a>
            </div>

            <div className="pt-1">
              <Link to="/" className="text-sm font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1">
                Already on the web? Explore Sports Ghuru <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Verified Build Fact Chips (NO fake user/download counts!) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 pt-3 justify-center lg:justify-start">
              {[
                '12 Sports',
                '136 Celebrations',
                '102 Star Icons*',
                'Chennai-First',
              ].map((chip) => (
                <span
                  key={chip}
                  className="px-3.5 py-2 rounded-xl bg-white/5 border border-sky-300/20 text-[13px] font-bold text-slate-200 tabular-nums"
                >
                  {chip}
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-400">
              *101 star icons shown publicly while 1 slot is being updated. Zero fake ratings or download counts.
            </p>
          </div>

          <div className="lg:col-span-5">
            <PhoneMockup />
          </div>
        </div>
      </section>

      {/* 2. MARQUEE 12-SPORT STRIP */}
      <section className="py-5 border-y border-sky-300/10 bg-[#07101f]/70 overflow-hidden">
        <p className="text-center text-xs font-extrabold uppercase tracking-[0.18em] text-slate-400 mb-3">
          One app. Every ground you play on. <span className="text-cyan-300 normal-case tracking-normal">· Un sport, un ground, un app.</span>
        </p>
        <div className="as-marquee-wrap">
          <div className="as-marquee-track gap-6 pr-6">
            {[...EXACT_12_SPORTS, ...EXACT_12_SPORTS].map((sport, i) => (
              <span
                key={`${sport}-${i}`}
                aria-hidden={i >= EXACT_12_SPORTS.length}
                className="inline-flex items-center gap-3 text-base sm:text-lg font-extrabold text-slate-200 whitespace-nowrap"
              >
                <span className="w-2 h-2 rotate-45 bg-gradient-to-tr from-blue-500 via-cyan-400 to-emerald-400 inline-block" />
                {sport}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SIGNATURE LOOP */}
      <section id="inside" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 as-reveal">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-300">Signature Loop</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Invite. Play. Celebrate. Download. Share.
          </h2>
          <p className="text-sm sm:text-base text-cyan-300 font-semibold">
            Koopdu, aadu, celebrate pannu, poster podu.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {LOOP_STEPS.map((st) => {
            const Icon = st.Icon;
            return (
              <div key={st.num} className="as-glass p-5 space-y-2.5 flex flex-col">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-500 text-white text-sm font-extrabold flex items-center justify-center">
                    {st.num}
                  </span>
                  <Icon className="w-5 h-5 text-cyan-300" />
                </div>
                <div className="text-lg font-extrabold text-white">{st.title}</div>
                <div className="text-xs font-semibold text-cyan-300">{st.tanglish}</div>
                <p className="text-sm text-[#9fb6cc] leading-relaxed">{st.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="as-divider max-w-5xl mx-auto" />

      {/* 4. CELEBRATION TAP DEMO + COIN TOSS + 7 CLOCKS + TOP 10 */}
      <section id="demos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6 as-reveal">
        <CelebrationAndCoinTossDemo />
      </section>

      {/* 5. 101 PUBLIC 3D STAR AVATARS */}
      <section id="avatars" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 as-reveal">
        <AvatarIconStudio onNotify={(src) => openNotify(src)} />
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
                className="as-reveal as-glass p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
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
                  <div className="rounded-2xl bg-[#050b14] border border-sky-300/20 p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-amber-300 tracking-wider">{ch.sampleTag}</span>
                      <GhuruEyeMark size={22} className="w-5.5 h-5.5" />
                    </div>
                    <div className="text-lg font-extrabold text-white">{ch.sampleTitle}</div>
                    <div className="space-y-1.5 pt-1">
                      {ch.sampleLines.map((ln) => (
                        <div key={ln} className="px-3 py-2 rounded-xl bg-white/5 text-[13px] text-slate-200 border border-white/10">
                          {ln}
                        </div>
                      ))}
                    </div>
                  </div>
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

        <div className="as-glass overflow-hidden">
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

      {/* 9. ROLE SECTIONS */}
      <section id="roles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6 as-reveal">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Made for Everyone on the Ground</h2>
          <p className="text-sm text-cyan-300 font-semibold">Player-la irundhu academy varaikkum — ellarukkum.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {ROLE_ITEMS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveRole(r.id)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold border transition ${
                activeRole === r.id
                  ? 'as-grad-btn border-cyan-300/50'
                  : 'bg-white/5 border-sky-300/15 text-slate-300 hover:border-cyan-400/40'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="as-glass p-6 sm:p-8 max-w-3xl mx-auto space-y-4 text-center">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold ${BADGE_META[currentRole.badge].className}`}>
            {BADGE_META[currentRole.badge].label}
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">{currentRole.headline}</h3>
          <p className="text-sm text-cyan-300 font-semibold">{currentRole.tanglish}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-2">
            {currentRole.bullets.map((b) => (
              <div key={b} className="p-3.5 rounded-xl bg-[#050b14] border border-sky-300/15 text-sm font-semibold text-slate-200 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{b}</span>
              </div>
            ))}
          </div>
          <div className="pt-2">
            {currentRole.ctaRoute ? (
              <Link
                to={currentRole.ctaRoute}
                className="as-grad-btn min-h-[48px] px-6 rounded-xl font-bold text-[15px] inline-flex items-center gap-2"
              >
                {currentRole.ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openNotify(`role_${currentRole.id}`)}
                className="as-grad-btn min-h-[48px] px-6 rounded-xl font-bold text-[15px] inline-flex items-center gap-2"
              >
                <Bell className="w-4 h-4" /> {currentRole.ctaLabel}
              </button>
            )}
          </div>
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
              <div key={f.q} className="as-glass overflow-hidden">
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

      {/* STICKY MINI BAR */}
      {showSticky && (
        <div className="fixed bottom-16 lg:bottom-4 inset-x-0 z-40 px-3 pointer-events-none flex justify-center">
          <div className="pointer-events-auto w-full max-w-[560px] rounded-2xl bg-[#0a1626]/95 border border-cyan-400/35 backdrop-blur-md shadow-2xl px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <GhuruEyeMark size={28} className="w-7 h-7 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-white truncate flex items-center gap-1.5">
                  Sports Ghuru App
                  <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-xs font-extrabold">SOON</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openNotify('sticky_cta')}
              className="as-grad-btn min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-extrabold shrink-0"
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
