import React, { useEffect, useState } from 'react';
import { Award, Clock, MapPin, Pause, Play, Radio, RotateCcw } from 'lucide-react';
import { AvatarReactions, generatePosterBlob } from '../../animations/kit/index.js';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';

const SLIDES = [
  { key: 'app-ui', title: 'App UI' },
  { key: 'result-poster', title: 'Result Poster' },
  { key: 'mvp-poster', title: 'MVP +78' },
  { key: 'passport', title: 'Your Avatar' },
  { key: 'raid-clock', title: '30s Clock' },
] as const;

export const PhoneMockup: React.FC = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: -3 });
  const [posterResultUrl, setPosterResultUrl] = useState('');
  const [posterMvpUrl, setPosterMvpUrl] = useState('');
  const [raidSecs, setRaidSecs] = useState(30);
  const [clockRunning, setClockRunning] = useState(true);

  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  // Lazy-generate real kit/poster.ts PNG blobs (with OUR real Diamond Spark Ghuru Eye PNG!)
  useEffect(() => {
    if (active === 1 && !posterResultUrl) {
      let alive = true;
      generatePosterBlob(
        {
          title: 'Chennai XI Win by 14 Runs',
          subtitle: 'SAMPLE · T20 Result Poster',
          playerName: 'Chennai XI vs Marina CC',
          avatarUrl: ORIGINAL_SAMPLE_CREST_URL,
          teamName: 'Chennai XI',
          teamColour: '#10b981',
          scoreLine: '186/4 (20) vs 172/8 (20)',
          stats: [
            { label: 'Top Scorer', value: 'Arjun 64' },
            { label: 'Best Bowl', value: 'Vignesh 3/28' },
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

  useEffect(() => {
    return () => {
      if (posterResultUrl) URL.revokeObjectURL(posterResultUrl);
      if (posterMvpUrl) URL.revokeObjectURL(posterMvpUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || typeof window === 'undefined') return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => window.clearInterval(t);
  }, [paused, reducedMotion]);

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
    const rx = (0.5 - (e.clientY - rect.top) / rect.height) * 6;
    const ry = -3 + ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    setTilt({ rx, ry });
  };

  // SVG circular raid clock progress geometry
  const ringR = 64;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - raidSecs / 30);
  const ringStroke = raidSecs <= 5 ? '#ef4444' : raidSecs <= 10 ? '#f5c542' : '#10b981';

  return (
    <div
      className="relative mx-auto w-full max-w-[390px] select-none flex flex-col items-center gap-3.5"
      style={{ perspective: '1300px' }}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: -3 })}
    >
      {/* Non-overlapping status chips cleanly ABOVE phone bezel (ZERO screen overlap at ALL widths!) */}
      <div className="flex flex-wrap items-center justify-center gap-2 z-20">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b1220] border border-slate-700 shadow-lg text-xs font-extrabold text-white">
          <Radio className="w-3.5 h-3.5 text-[#ef4444]" />
          <span className="text-[#ef4444]">SAMPLE</span> · Chennai XI 186/4
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b1220] border border-[#f5c542]/50 shadow-lg text-xs font-extrabold text-[#f5c542]">
          <Award className="w-3.5 h-3.5" /> IT&apos;S A SIX!
        </span>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b1220] border border-emerald-400/45 shadow-lg text-xs font-extrabold text-emerald-300">
          <MapPin className="w-3.5 h-3.5" /> 12 Sports
        </span>
      </div>

      {/* Realistic Titanium Smartphone Chassis */}
      <div className="relative w-[min(78vw,312px)] sm:w-[322px]">
        {/* Ambient Diamond Spark halo */}
        <div
          className="as-orb-drift absolute -inset-8 rounded-full blur-3xl pointer-events-none opacity-75"
          style={{
            background:
              'radial-gradient(circle at 28% 22%, rgba(37,99,235,0.55), transparent 55%), radial-gradient(circle at 75% 75%, rgba(16,185,129,0.5), transparent 55%), radial-gradient(circle at 65% 20%, rgba(245,197,66,0.28), transparent 50%)',
          }}
          aria-hidden="true"
        />

        <div className="as-phone-float relative z-10">
          {/* Metallic outer frame + realistic hardware side buttons */}
          <div
            className="relative rounded-[48px] p-[3px] bg-gradient-to-b from-slate-300/60 via-slate-600/40 to-slate-800/80 shadow-[0_38px_90px_rgba(0,0,0,0.88)] transition-transform duration-300 ease-out"
            style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
          >
            {/* Hardware side keys */}
            <span aria-hidden="true" className="hidden sm:block absolute -left-[3px] top-24 w-[3px] h-9 rounded-l bg-slate-500/80" />
            <span aria-hidden="true" className="hidden sm:block absolute -left-[3px] top-36 w-[3px] h-14 rounded-l bg-slate-500/80" />
            <span aria-hidden="true" className="hidden sm:block absolute -right-[3px] top-28 w-[3px] h-16 rounded-r bg-slate-500/80" />

            {/* Inner dark glass bezel */}
            <div className="relative rounded-[45px] p-[8px] bg-[#04070f]">
              {/* Dynamic Island + camera lens */}
              <div className="absolute top-[16px] left-1/2 -translate-x-1/2 w-24 h-[22px] rounded-full bg-black z-30 flex items-center justify-end pr-2 shadow-inner border border-slate-800/80" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-900 ring-1 ring-cyan-400/40" />
              </div>

              {/* Exact 9:16 OLED screen */}
              <div
                className="relative rounded-[38px] overflow-hidden aspect-[9/16] bg-[#060b19]"
                aria-live="off"
                aria-label={`App preview slide ${active + 1} of ${SLIDES.length}: ${SLIDES[active].title}`}
              >
                {/* Glass edge reflection sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20"
                  style={{
                    background: 'linear-gradient(125deg, rgba(255,255,255,0.09) 0%, transparent 28%, transparent 78%, rgba(34,211,238,0.05) 100%)',
                  }}
                />

                {/* Slide 0: EXACT Owner-Uploaded mobile-app-ui.jpg (1080x1920) */}
                {active === 0 && (
                  <img
                    src="/brand/mobile-app-ui.jpg"
                    alt="Sports Ghuru Mobile App UI — Play. Score. Showcase."
                    className="w-full h-full object-cover select-none"
                    draggable={false}
                  />
                )}

                {/* Slide 1: REAL kit/poster.ts Result Poster (uses OUR real Ghuru Eye PNG!) */}
                {active === 1 && (
                  <div className="w-full h-full bg-[#060b19] flex flex-col items-center justify-center p-2 pt-11 pb-8">
                    {posterResultUrl ? (
                      <img
                        src={posterResultUrl}
                        alt="Real kit/poster.ts Result Poster with Sports Ghuru logo"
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
                  <div className="w-full h-full bg-[#060b19] flex flex-col items-center justify-center p-2 pt-11 pb-8">
                    {posterMvpUrl ? (
                      <img
                        src={posterMvpUrl}
                        alt="Real kit/poster.ts MVP +78 PTS Poster"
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
                  <div className="w-full h-full bg-gradient-to-b from-[#0b1f44] via-[#060b19] to-[#06312d] p-3 pt-12 pb-9 flex flex-col justify-between items-center text-center">
                    <div className="space-y-0.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#f5c542]">
                        Athlete Passport
                      </div>
                      <div className="as-display-italic text-xl font-bold text-white uppercase">
                        Create Your Avatar
                      </div>
                    </div>
                    <div className="w-full scale-[0.88] origin-center">
                      <AvatarReactions
                        avatarUrl={ORIGINAL_SAMPLE_CREST_URL}
                        name="Sample Athlete"
                      />
                    </div>
                    <div className="text-xs text-cyan-200 font-semibold">
                      Wave · Celebrate · Power Up
                    </div>
                  </div>
                )}

                {/* Slide 4: Rich Broadcast Kabaddi 30s Raid Clock */}
                {active === 4 && (
                  <div
                    className="w-full h-full p-4 pt-12 pb-9 flex flex-col justify-between items-center text-center"
                    style={{
                      background: 'radial-gradient(circle at 50% 42%, rgba(16,185,129,0.22), transparent 55%), linear-gradient(175deg, #0b1b3a 0%, #060b19 60%, #051c1a 100%)',
                    }}
                  >
                    {/* Top app bar with our real Ghuru Eye */}
                    <div className="w-full flex items-center justify-between px-1">
                      <div className="flex items-center gap-1.5">
                        <GhuruEyeMark size={20} className="w-5 h-5" />
                        <span className="text-xs font-extrabold text-white">KABADDI</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#ef4444]/20 border border-[#ef4444]/50 text-xs font-extrabold text-red-200 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> SAMPLE
                      </span>
                    </div>

                    {/* Live score strip */}
                    <div className="w-full rounded-xl bg-[#0f172a]/90 border border-slate-700/80 px-3 py-2 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200">T. Nagar</span>
                      <span className="font-black text-white tabular-nums text-sm">
                        <span className="text-emerald-400">34</span>
                        <span className="text-slate-500 mx-1">–</span>
                        <span className="text-[#f5c542]">31</span>
                      </span>
                      <span className="font-bold text-slate-200">Adyar</span>
                    </div>

                    {/* Glowing SVG Circular Progress Gauge */}
                    <div className="relative w-40 h-40 flex items-center justify-center">
                      <svg className="w-40 h-40 -rotate-90" viewBox="0 0 150 150" aria-hidden="true">
                        <circle cx="75" cy="75" r={ringR} fill="rgba(15,23,42,0.75)" stroke="#1e293b" strokeWidth="10" />
                        <circle
                          cx="75"
                          cy="75"
                          r={ringR}
                          fill="none"
                          stroke={ringStroke}
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={ringC}
                          strokeDashoffset={ringOffset}
                          style={{ transition: 'stroke-dashoffset 0.8s linear, stroke 0.3s ease' }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="as-display-italic text-6xl font-bold text-white tabular-nums leading-none">
                          {String(raidSecs).padStart(2, '0')}
                        </span>
                        <span className={`text-xs font-extrabold uppercase mt-1 ${raidSecs <= 5 ? 'text-[#ef4444]' : 'text-emerald-300'}`}>
                          {raidSecs <= 5 ? 'Do-or-Die!' : 'Raid Clock'}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-[#94a3b8]">
                      Half 2 · Mat A · 7v7 Pro Format
                    </div>

                    <div className="flex items-center gap-2 w-full">
                      <button
                        type="button"
                        onClick={() => {
                          setPaused(true);
                          setClockRunning((r) => !r);
                        }}
                        className="flex-1 min-h-[42px] px-3 rounded-xl bg-gradient-to-r from-[#06b6d4] to-[#10b981] text-slate-950 font-extrabold text-xs inline-flex items-center justify-center gap-1.5"
                      >
                        {clockRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {clockRunning ? 'Pause' : 'Start'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPaused(true);
                          setRaidSecs(30);
                        }}
                        className="min-h-[42px] px-3 rounded-xl bg-[#0f172a] border border-slate-700 text-white font-bold text-xs inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                      </button>
                    </div>
                  </div>
                )}

                {/* Slide indicator dots docked inside bottom edge */}
                <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5 z-20">
                  {SLIDES.map((s, i) => (
                    <button
                      key={s.key}
                      type="button"
                      aria-label={`Show preview ${i + 1}: ${s.title}`}
                      onClick={() => {
                        setPaused(true);
                        setActive(i);
                      }}
                      className={`h-1.5 rounded-full transition-all shadow ${
                        i === active ? 'w-6 bg-[#f5c542]' : 'w-1.5 bg-white/45'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Switcher Pills cleanly below chassis */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 z-20">
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => {
              setPaused(true);
              setActive(i);
            }}
            className={`min-h-[34px] px-2.5 py-1 rounded-full text-xs font-bold border transition ${
              active === i
                ? 'bg-[#f5c542]/20 border-[#f5c542] text-[#f5c542]'
                : 'bg-[#0b1220] border-slate-700 text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            {s.title}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume preview carousel' : 'Pause preview carousel'}
          className="min-h-[34px] px-2.5 py-1 rounded-full text-xs font-bold border border-slate-700 bg-[#0b1220] text-cyan-200 inline-flex items-center gap-1"
        >
          {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </div>
  );
};
