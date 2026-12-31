import React, { useEffect, useState } from 'react';
import { Award, MapPin, Radio } from 'lucide-react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';

const SLIDES = [
  {
    key: 'score',
    badge: 'LIVE · SAMPLE',
    title: 'SIX! MAXIMUM +6',
    sub: 'Chennai XI 94/3 (8.2 ov)',
    detail: 'Sample Batter 42* (22) · 4s:4 · 6s:3',
    accent: 'from-blue-600/35 via-cyan-500/25 to-emerald-500/35',
  },
  {
    key: 'mvp',
    badge: 'MVP · SAMPLE',
    title: 'MVP +72 PTS',
    sub: '1 run = 1 · 1 wicket = 10',
    detail: 'Runs 42×1 + Wickets 3×10 = 72',
    accent: 'from-amber-500/25 via-cyan-500/20 to-emerald-500/30',
  },
  {
    key: 'academy',
    badge: 'CHENNAI · SAMPLE',
    title: 'Anna Nagar Academy',
    sub: 'Cricket · Badminton · Kabaddi',
    detail: 'Book a Trial · Morning & Evening',
    accent: 'from-emerald-500/30 via-blue-600/20 to-cyan-500/25',
  },
];

export const PhoneMockup: React.FC = () => {
  const [active, setActive] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: -6 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      if (document.hidden) return;
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 3600);
    return () => window.clearInterval(t);
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (0.5 - (e.clientY - rect.top) / rect.height) * 10;
    const ry = -6 + ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    setTilt({ rx, ry });
  };

  const slide = SLIDES[active];

  return (
    <div
      className="relative mx-auto w-[min(76vw,300px)] sm:w-[320px] select-none"
      style={{ perspective: '1200px' }}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: -6 })}
    >
      {/* Diamond Spark radial glow behind phone */}
      <div
        className="as-orb-drift absolute -inset-6 rounded-full bg-gradient-to-tr from-blue-600/35 via-cyan-400/25 to-emerald-400/30 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Orbiting chips (hidden overflow safely clipped inside .app-showcase) */}
      <div className="as-chip-a hidden min-[400px]:flex items-center gap-1.5 absolute -left-3 sm:-left-10 top-14 z-20 px-3 py-1.5 rounded-full bg-[#0a1626]/95 border border-cyan-400/40 shadow-lg text-xs font-extrabold text-cyan-300">
        <Radio className="w-3.5 h-3.5 text-emerald-400" /> SIX!
      </div>
      <div className="as-chip-b hidden min-[400px]:flex items-center gap-1.5 absolute -right-2 sm:-right-9 top-36 z-20 px-3 py-1.5 rounded-full bg-[#0a1626]/95 border border-amber-400/40 shadow-lg text-xs font-extrabold text-amber-300">
        <Award className="w-3.5 h-3.5" /> MVP +72 pts
      </div>
      <div className="as-chip-c hidden sm:flex items-center gap-1.5 absolute -left-8 bottom-20 z-20 px-3 py-1.5 rounded-full bg-[#0a1626]/95 border border-emerald-400/40 shadow-lg text-xs font-extrabold text-emerald-300">
        <MapPin className="w-3.5 h-3.5" /> Chennai-First
      </div>

      {/* Float wrapper (separate from tilt transform) */}
      <div className="as-phone-float relative z-10">
        <div
          className="relative rounded-[42px] p-2.5 bg-gradient-to-b from-slate-700 via-slate-900 to-slate-950 shadow-[0_32px_70px_rgba(0,0,0,0.65)] border border-sky-200/25 transition-transform duration-300 ease-out"
          style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
        >
          {/* Punch hole */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-4 rounded-full bg-black z-30" aria-hidden="true" />

          {/* Screen */}
          <div className="relative rounded-[34px] overflow-hidden bg-[#050b14] aspect-[9/19] flex flex-col justify-between p-4 pt-9">
            {/* Top Brand Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <GhuruEyeMark size={24} className="w-6 h-6" />
                <span className="text-xs font-extrabold text-white tracking-wide">SPORTS GHURU</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300">
                SAMPLE
              </span>
            </div>

            {/* Active cycling screen */}
            <div className={`my-auto rounded-2xl p-4 bg-gradient-to-br ${slide.accent} border border-sky-200/20 text-center space-y-2.5 transition-all duration-500`}>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-black/40 text-cyan-200 tracking-wider">
                {slide.badge}
              </span>
              <div className="text-2xl font-extrabold text-white tracking-tight leading-tight">
                {slide.title}
              </div>
              <div className="text-sm font-bold text-emerald-300">{slide.sub}</div>
              <div className="text-xs text-slate-200/90 tabular-nums">{slide.detail}</div>
            </div>

            {/* Bottom preview bar */}
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-1.5 text-center">
                {['0', '4', '6'].map((b) => (
                  <div key={b} className="py-2 rounded-xl bg-white/5 border border-white/10 text-sm font-extrabold text-white">
                    {b}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-1.5">
                {SLIDES.map((s, i) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-label={`Show preview ${i + 1}: ${s.title}`}
                    onClick={() => setActive(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === active ? 'w-6 bg-cyan-400' : 'w-2 bg-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-slate-400">
        Illustrative preview · SAMPLE data shown
      </p>
    </div>
  );
};
