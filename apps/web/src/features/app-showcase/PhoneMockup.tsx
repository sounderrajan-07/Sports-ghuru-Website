import React, { useEffect, useState } from 'react';
import { Award, MapPin, Radio } from 'lucide-react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import { HeroObject } from '../../animations/kit/index.js';

const SLIDES = [
  { key: 'splash', title: 'Mobile App UI' },
  { key: 'six', title: 'Live SIX! Scoring' },
  { key: 'mvp', title: 'MVP +72 PTS Poster' },
] as const;

export const PhoneMockup: React.FC = () => {
  const [active, setActive] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: -5 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (0.5 - (e.clientY - rect.top) / rect.height) * 8;
    const ry = -5 + ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    setTilt({ rx, ry });
  };

  return (
    <div
      className="relative mx-auto w-[min(78vw,310px)] sm:w-[320px] select-none"
      style={{ perspective: '1200px' }}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: -5 })}
    >
      {/* Diamond Spark + gold aura behind phone */}
      <div
        className="as-orb-drift absolute -inset-8 rounded-full blur-3xl pointer-events-none opacity-85"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, rgba(37,99,235,0.55), transparent 55%), radial-gradient(circle at 75% 70%, rgba(16,185,129,0.5), transparent 55%), radial-gradient(circle at 60% 20%, rgba(245,196,81,0.32), transparent 50%)',
        }}
        aria-hidden="true"
      />

      {/* Side chips strictly OUTSIDE the phone on wide screens only (ZERO overlap with bezel/UI!) */}
      <div className="as-chip-a hidden 2xl:flex items-center gap-1.5 absolute -left-32 top-16 z-20 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 border border-cyan-200/60 shadow-[0_8px_24px_rgba(6,182,212,0.45)] text-xs font-extrabold text-white whitespace-nowrap">
        <Radio className="w-3.5 h-3.5" /> SIX! +6
      </div>
      <div className="as-chip-b hidden 2xl:flex items-center gap-1.5 absolute -right-32 top-44 z-20 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 border border-amber-200/60 shadow-[0_8px_24px_rgba(245,158,11,0.45)] text-xs font-extrabold text-slate-950 whitespace-nowrap">
        <Award className="w-3.5 h-3.5" /> MVP +72 pts
      </div>
      <div className="as-chip-c hidden 2xl:flex items-center gap-1.5 absolute -left-28 bottom-24 z-20 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 border border-emerald-200/60 shadow-[0_8px_24px_rgba(16,185,129,0.4)] text-xs font-extrabold text-slate-950 whitespace-nowrap">
        <MapPin className="w-3.5 h-3.5" /> 12 Sports
      </div>

      {/* Float wrapper */}
      <div className="as-phone-float relative z-10">
        <div
          className="relative rounded-[44px] p-2.5 bg-gradient-to-b from-slate-500 via-slate-900 to-slate-950 shadow-[0_32px_75px_rgba(0,0,0,0.75)] border border-sky-200/35 transition-transform duration-300 ease-out"
          style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
        >
          {/* Punch hole */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-4 rounded-full bg-black z-30" aria-hidden="true" />

          {/* Exact 9:16 screen */}
          <div className="relative rounded-[35px] overflow-hidden aspect-[9/16] bg-[#050b14]">
            {/* Slide 0: EXACT Owner-Uploaded Mobile app ui.jfif (1080x1920) */}
            {active === 0 && (
              <img
                src="/brand/mobile-app-ui.jpg"
                alt="Sports Ghuru Mobile App UI — Play. Score. Showcase. Academies, Turfs & Tournaments"
                className="w-full h-full object-cover select-none"
                draggable={false}
              />
            )}

            {/* Slide 1: Live SIX! Broadcast Scoring Screen */}
            {active === 1 && (
              <div
                className="w-full h-full flex flex-col justify-between p-4 pt-10"
                style={{ background: 'linear-gradient(155deg, #0b3d91 0%, #062856 50%, #064e3b 100%)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <GhuruEyeMark size={22} className="w-5.5 h-5.5" />
                    <span className="text-xs font-extrabold text-white">SPORTS GHURU</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-400 text-slate-950">SAMPLE</span>
                </div>
                <div className="flex flex-col items-center text-center space-y-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-black/45 border border-white/20 text-cyan-200">
                    LIVE · CRICKET
                  </span>
                  <div className="w-28 h-28 rounded-3xl flex items-center justify-center shadow-[0_0_36px_rgba(0,194,255,0.5)]">
                    <HeroObject kind="cricket-ball" size={92} />
                  </div>
                  <div className="text-2xl font-extrabold text-white leading-none">SIX! MAXIMUM +6</div>
                  <div className="text-sm font-bold text-amber-300">சிக்ஸர்!</div>
                  <div className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2">
                    <div className="text-sm font-extrabold text-emerald-300 tabular-nums">Chennai XI 94/3 (8.2 ov)</div>
                    <div className="text-xs text-slate-200 tabular-nums">Sample Batter 42* (22) · 4s:4 · 6s:3</div>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center pb-5">
                  {[
                    { label: '0', cls: 'bg-white/10 text-white' },
                    { label: '4', cls: 'bg-blue-500 text-white' },
                    { label: '6', cls: 'bg-emerald-500 text-slate-950' },
                    { label: 'W', cls: 'bg-rose-500 text-white' },
                  ].map((b) => (
                    <div key={b.label} className={`py-2 rounded-xl text-sm font-extrabold ${b.cls}`}>
                      {b.label}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Slide 2: MVP +72 PTS Poster */}
            {active === 2 && (
              <div
                className="w-full h-full flex flex-col justify-between items-center text-center p-4 pt-10 pb-8"
                style={{ background: 'linear-gradient(155deg, #422006 0%, #0f1f3d 48%, #064e3b 100%)' }}
              >
                <div className="w-full flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-300">MATCH MVP</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-400 text-slate-950">SAMPLE</span>
                </div>
                <div className="flex flex-col items-center space-y-2.5">
                  <div className="flex items-center gap-2">
                    <img src="/avatars/ms-dhoni.jpg" alt="" className="w-16 h-16 rounded-2xl object-cover ring-2 ring-amber-400 shadow-lg" />
                    <HeroObject kind="trophy" size={58} />
                  </div>
                  <div className="text-xl font-extrabold text-white">Demo Player</div>
                  <div className="text-6xl font-extrabold text-amber-300 tabular-nums leading-none">72</div>
                  <div className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">
                    Transparent MVP Pts
                  </div>
                  <div className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-slate-200 tabular-nums">
                    42 Runs (42) + 3 Wkts (30) = <strong className="text-amber-300">72 pts</strong>
                  </div>
                </div>
                <div className="text-xs text-cyan-200 font-bold">1080×1350 Poster Ready</div>
              </div>
            )}

            {/* Slide dots docked cleanly inside bottom edge */}
            <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1.5 z-20">
              {SLIDES.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  aria-label={`Show preview ${i + 1}: ${s.title}`}
                  onClick={() => setActive(i)}
                  className={`h-2 rounded-full transition-all shadow ${
                    i === active ? 'w-6 bg-amber-300' : 'w-2 bg-white/45'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compact badge row cleanly below the phone (zero overlap at any width!) */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setActive(i)}
            className={`px-2.5 py-1 rounded-full text-xs font-bold border transition ${
              active === i
                ? 'bg-amber-400/20 border-amber-400/60 text-amber-300'
                : 'bg-white/5 border-sky-300/15 text-slate-300 hover:border-cyan-400/40'
            }`}
          >
            {s.title}
          </button>
        ))}
      </div>
    </div>
  );
};
