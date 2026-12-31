import React, { useEffect, useState } from 'react';
import { Award, Clock, MapPin, Pause, Play, Radio, RotateCcw } from 'lucide-react';
import { AvatarReactions, generatePosterBlob } from '../../animations/kit/index.js';
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';

const SLIDES = [
  { key: 'app-ui', title: 'App UI' },
  { key: 'result-poster', title: 'Result Poster' },
  { key: 'mvp-poster', title: 'MVP +78' },
  { key: 'passport', title: '3D Avatar' },
  { key: 'raid-clock', title: '30s Clock' },
] as const;

export const PhoneMockup: React.FC = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: -4 });
  const [posterResultUrl, setPosterResultUrl] = useState('');
  const [posterMvpUrl, setPosterMvpUrl] = useState('');
  const [raidSecs, setRaidSecs] = useState(30);
  const [clockRunning, setClockRunning] = useState(true);

  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // Lazy-generate real kit/poster.ts PNG blobs when Slides 1 or 2 are mounted
  useEffect(() => {
    if (active === 1 && !posterResultUrl) {
      let alive = true;
      generatePosterBlob(
        {
          title: 'Chennai XI Win by 14 Runs',
          subtitle: 'SAMPLE · T20 Result Poster',
          playerName: 'Chennai XI vs Marina CC',
          avatarUrl: ORIGINAL_SAMPLE_CREST_URL,
          iconLabel: 'Sample Crest',
          teamName: 'Chennai XI',
          teamColour: '#10b981',
          scoreLine: '186/4 (20) vs 172/8 (20)',
          stats: [
            { label: 'Top', value: 'Arjun 64' },
            { label: 'Bowl', value: 'Vignesh 3/28' },
          ],
          badges: ['SAMPLE', '1080×1350'],
          handle: 'sports-ghuru.app/app',
          footer: 'SAMPLE DEMO · Sports Ghuru',
        },
        'portrait'
      )
        .then((blob) => {
          if (alive) setPosterResultUrl(URL.createObjectURL(blob));
        })
        .catch(() => {});
      return () => {
        alive = false;
      };
    }
    if (active === 2 && !posterMvpUrl) {
      let alive = true;
      generatePosterBlob(
        {
          title: 'Player of the Match',
          subtitle: 'SAMPLE · Transparent Points',
          playerName: 'Vignesh R (Sample)',
          avatarUrl: ORIGINAL_SAMPLE_CREST_URL,
          iconLabel: 'Sample Crest',
          teamName: 'Chennai XI',
          teamColour: '#f5c542',
          scoreLine: '78 MVP PTS',
          stats: [
            { label: '48 runs', value: '48 pts' },
            { label: '3 wkts', value: '30 pts' },
          ],
          badges: ['SAMPLE', '1 RUN = 1', '1 WKT = 10'],
          handle: 'sports-ghuru.app/app',
          footer: 'SAMPLE DEMO · Sports Ghuru',
        },
        'portrait'
      )
        .then((blob) => {
          if (alive) setPosterMvpUrl(URL.createObjectURL(blob));
        })
        .catch(() => {});
      return () => {
        alive = false;
      };
    }
  }, [active, posterResultUrl, posterMvpUrl]);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (posterResultUrl) URL.revokeObjectURL(posterResultUrl);
      if (posterMvpUrl) URL.revokeObjectURL(posterMvpUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-rotate slides (paused on interaction or reduced-motion)
  useEffect(() => {
    if (paused || reducedMotion || typeof window === 'undefined') return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => window.clearInterval(t);
  }, [paused, reducedMotion]);

  // Real ticking Kabaddi 30s raid clock on Slide 4 ONLY
  useEffect(() => {
    if (active !== 4 || !clockRunning || typeof window === 'undefined') return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setRaidSecs((s) => (s > 0 ? s - 1 : 30));
    }, 1000);
    return () => window.clearInterval(t);
  }, [active, clockRunning]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (0.5 - (e.clientY - rect.top) / rect.height) * 7;
    const ry = -4 + ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    setTilt({ rx, ry });
  };

  return (
    <div
      className="relative mx-auto w-full max-w-[360px] select-none flex flex-col items-center gap-4"
      style={{ perspective: '1200px' }}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: -4 })}
    >
      {/* Floating Chips — Visible at ALL widths without overlapping headline, CTA or bezel */}
      <div className="flex flex-wrap items-center justify-center gap-2 xl:hidden">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0f172a] border border-cyan-400/50 text-xs font-extrabold text-cyan-200">
          <Radio className="w-3.5 h-3.5 text-[#ef4444]" /> SIX! +6
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0f172a] border border-amber-400/55 text-xs font-extrabold text-[#f5c542]">
          <Award className="w-3.5 h-3.5" /> MVP +78 pts
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0f172a] border border-emerald-400/50 text-xs font-extrabold text-emerald-300">
          <MapPin className="w-3.5 h-3.5" /> 12 Sports
        </span>
      </div>

      <div className="relative w-[min(78vw,310px)] sm:w-[318px]">
        {/* Diamond Spark + gold ambient aura */}
        <div
          className="as-orb-drift absolute -inset-8 rounded-full blur-3xl pointer-events-none opacity-80"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(37,99,235,0.5), transparent 55%), radial-gradient(circle at 75% 70%, rgba(16,185,129,0.45), transparent 55%), radial-gradient(circle at 60% 20%, rgba(245,197,66,0.28), transparent 50%)',
          }}
          aria-hidden="true"
        />

        {/* Desktop side chips matching Image 2 (strictly outside bezel, SAMPLE-labelled!) */}
        <div className="as-chip-a hidden xl:block absolute -left-28 top-14 z-20 px-3.5 py-2 rounded-2xl bg-[#0b1220]/95 border border-slate-700 shadow-2xl whitespace-nowrap">
          <div className="text-xs font-bold text-[#ef4444] tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#ef4444]" /> SAMPLE · T20 · CHENNAI
          </div>
          <div className="text-sm font-extrabold text-white tabular-nums">
            Chennai XI 186/4 <span className="text-[#94a3b8] font-semibold">(18.4 ov)</span>
          </div>
        </div>
        <div className="as-chip-b hidden xl:block absolute -right-24 top-48 z-20 px-4 py-2.5 rounded-2xl bg-[#0b1220]/95 border border-slate-700 shadow-2xl text-center whitespace-nowrap">
          <div className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider">It&apos;s a</div>
          <div className="as-display-italic text-2xl font-bold text-[#f5c542] leading-none">SIX!</div>
        </div>

        {/* Float wrapper */}
        <div className="as-phone-float relative z-10">
          <div
            className="relative rounded-[44px] p-2.5 bg-gradient-to-b from-slate-500 via-slate-900 to-slate-950 shadow-[0_32px_75px_rgba(0,0,0,0.78)] border border-slate-500/40 transition-transform duration-300 ease-out"
            style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
          >
            {/* Punch hole */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-4 rounded-full bg-black z-30" aria-hidden="true" />

            {/* Exact 9:16 screen */}
            <div
              className="relative rounded-[35px] overflow-hidden aspect-[9/16] bg-[#060b19]"
              aria-live="off"
              aria-label={`App preview slide ${active + 1} of ${SLIDES.length}: ${SLIDES[active].title}`}
            >
              {/* Slide 0: EXACT Owner-Uploaded mobile-app-ui.jpg (1080x1920) */}
              {active === 0 && (
                <img
                  src="/brand/mobile-app-ui.jpg"
                  alt="Sports Ghuru Mobile App UI — Play. Score. Showcase."
                  className="w-full h-full object-cover select-none"
                  draggable={false}
                />
              )}

              {/* Slide 1: REAL kit/poster.ts Result Poster (fallback mobile-app-ui.jpg if loading) */}
              {active === 1 && (
                <div className="w-full h-full bg-[#060b19] flex flex-col items-center justify-center p-2 pt-8 pb-8">
                  {posterResultUrl ? (
                    <img
                      src={posterResultUrl}
                      alt="Real kit/poster.ts Result Poster preview"
                      className="w-full h-full object-contain rounded-2xl"
                    />
                  ) : (
                    <img
                      src="/brand/mobile-app-ui.jpg"
                      alt="Sports Ghuru App preview fallback"
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  )}
                </div>
              )}

              {/* Slide 2: REAL kit/poster.ts MVP +78 PTS Poster */}
              {active === 2 && (
                <div className="w-full h-full bg-[#060b19] flex flex-col items-center justify-center p-2 pt-8 pb-8">
                  {posterMvpUrl ? (
                    <img
                      src={posterMvpUrl}
                      alt="Real kit/poster.ts MVP +78 PTS Poster preview"
                      className="w-full h-full object-contain rounded-2xl"
                    />
                  ) : (
                    <img
                      src="/brand/mobile-app-ui.jpg"
                      alt="Sports Ghuru App preview fallback"
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  )}
                </div>
              )}

              {/* Slide 3: REAL kit/avatar.tsx AvatarReactions inside phone */}
              {active === 3 && (
                <div className="w-full h-full bg-[#060b19] p-3 pt-10 pb-8 flex flex-col justify-between items-center text-center">
                  <div className="space-y-0.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#f5c542]">
                      Real kit/avatar.tsx
                    </div>
                    <div className="text-lg font-bold text-white font-['Oswald'] uppercase">
                      Create Your Avatar
                    </div>
                  </div>
                  <div className="w-full scale-90 origin-center">
                    <AvatarReactions
                      avatarUrl={ORIGINAL_SAMPLE_CREST_URL}
                      name="Sample Athlete"
                    />
                  </div>
                  <div className="text-xs text-[#94a3b8] font-semibold">
                    Tap Wave · Celebrate · Power-Up
                  </div>
                </div>
              )}

              {/* Slide 4: REAL Ticking Kabaddi 30s Raid Clock */}
              {active === 4 && (
                <div className="w-full h-full bg-[#060b19] p-4 pt-12 pb-10 flex flex-col justify-between items-center text-center">
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ef4444]/20 border border-[#ef4444]/50 text-xs font-extrabold text-red-200">
                      <Clock className="w-3.5 h-3.5" /> SAMPLE · 30s RAID CLOCK
                    </span>
                    <div className="text-lg font-bold text-white font-['Oswald'] uppercase mt-1">
                      Kabaddi Raid Timer
                    </div>
                  </div>

                  <div
                    className={`w-44 h-44 rounded-full border-4 flex flex-col items-center justify-center shadow-2xl transition-colors ${
                      raidSecs <= 5
                        ? 'border-[#ef4444] bg-[#ef4444]/15'
                        : raidSecs <= 10
                          ? 'border-[#f5c542] bg-[#f5c542]/10'
                          : 'border-[#10b981] bg-[#10b981]/10'
                    }`}
                  >
                    <span className="text-6xl font-bold text-white font-['Oswald'] tabular-nums leading-none">
                      {String(raidSecs).padStart(2, '0')}
                    </span>
                    <span className="text-xs font-bold text-[#94a3b8] mt-1 uppercase">
                      {raidSecs <= 5 ? 'Do-or-Die!' : 'Seconds Left'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPaused(true);
                        setClockRunning((r) => !r);
                      }}
                      className="min-h-[44px] px-4 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5"
                    >
                      {clockRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {clockRunning ? 'Pause' : 'Start'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaused(true);
                        setRaidSecs(30);
                      }}
                      className="min-h-[44px] px-3 rounded-xl bg-[#0f172a] border border-slate-700 text-white font-bold text-xs inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-4 h-4" /> Reset
                    </button>
                  </div>
                </div>
              )}

              {/* Slide dots docked cleanly inside bottom edge */}
              <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1.5 z-20">
                {SLIDES.map((s, i) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-label={`Show preview ${i + 1}: ${s.title}`}
                    onClick={() => {
                      setPaused(true);
                      setActive(i);
                    }}
                    className={`h-2 rounded-full transition-all shadow ${
                      i === active ? 'w-6 bg-[#f5c542]' : 'w-2 bg-white/45'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls cleanly below bezel: 5 slide pills + explicit Pause/Play */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => {
              setPaused(true);
              setActive(i);
            }}
            className={`min-h-[36px] px-2.5 py-1 rounded-full text-xs font-bold border transition ${
              active === i
                ? 'bg-[#f5c542]/20 border-[#f5c542] text-[#f5c542]'
                : 'bg-[#0f172a] border-slate-700 text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            {s.title}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume preview carousel' : 'Pause preview carousel'}
          className="min-h-[36px] px-2.5 py-1 rounded-full text-xs font-bold border border-slate-700 bg-[#0f172a] text-cyan-200 inline-flex items-center gap-1"
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </div>
  );
};
