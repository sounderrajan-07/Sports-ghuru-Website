import React, { useEffect, useState } from 'react';
import { Award, MapPin, Radio } from 'lucide-react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import { HeroObject } from '../../animations/kit/index.js';
import type { HeroKind } from '../../animations/kit/types.js';

const SLIDES: Array<{
  key: string;
  badge: string;
  hero: HeroKind;
  title: string;
  tamil: string;
  sub: string;
  detail: string;
  bg: string;
  ring: string;
  avatarUrl?: string;
}> = [
  {
    key: 'six',
    badge: 'LIVE · CRICKET',
    hero: 'cricket-ball',
    title: 'SIX! MAXIMUM +6',
    tamil: 'சிக்ஸர்!',
    sub: 'Chennai XI  94/3 (8.2 ov)',
    detail: 'Sample Batter 42* (22) · 4s: 4 · 6s: 3',
    bg: 'linear-gradient(155deg, #0b3d91 0%, #062856 50%, #064e3b 100%)',
    ring: 'rgba(0, 194, 255, 0.5)',
  },
  {
    key: 'mvp',
    badge: 'MVP POSTER',
    hero: 'trophy',
    title: 'MVP +72 PTS',
    tamil: 'ஆட்டநாயகன்',
    sub: '1 run = 1 · 1 wicket = 10',
    detail: 'Runs 42×1 (42) + Wkts 3×10 (30) = 72',
    bg: 'linear-gradient(155deg, #422006 0%, #0f1f3d 48%, #064e3b 100%)',
    ring: 'rgba(245, 196, 81, 0.55)',
    avatarUrl: '/avatars/ms-dhoni.jpg',
  },
  {
    key: 'kabaddi',
    badge: 'PRO KABADDI',
    hero: 'raider',
    title: 'SUPER RAID! +3',
    tamil: 'சூப்பர் ரெய்டு!',
    sub: 'Tigers VII  28 – 24  Marina',
    detail: 'Raid Clock 00:12 · Bonus + 2 Touch',
    bg: 'linear-gradient(155deg, #7c2d12 0%, #431407 48%, #0c1f3a 100%)',
    ring: 'rgba(255, 143, 0, 0.55)',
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
      className="relative mx-auto w-[min(78vw,310px)] sm:w-[330px] select-none"
      style={{ perspective: '1200px' }}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: -6 })}
    >
      {/* Vibrant Diamond Spark + gold aura behind phone */}
      <div
        className="as-orb-drift absolute -inset-7 rounded-full blur-3xl pointer-events-none opacity-80"
        style={{
          background: 'radial-gradient(circle at 30% 25%, rgba(37,99,235,0.55), transparent 55%), radial-gradient(circle at 75% 70%, rgba(16,185,129,0.5), transparent 55%), radial-gradient(circle at 60% 20%, rgba(245,196,81,0.3), transparent 50%)',
        }}
        aria-hidden="true"
      />

      {/* Orbiting colorful chips */}
      <div className="as-chip-a hidden min-[400px]:flex items-center gap-1.5 absolute -left-3 sm:-left-11 top-14 z-20 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 border border-cyan-200/60 shadow-[0_8px_24px_rgba(6,182,212,0.45)] text-xs font-extrabold text-white">
        <Radio className="w-3.5 h-3.5" /> SIX! +6
      </div>
      <div className="as-chip-b hidden min-[400px]:flex items-center gap-1.5 absolute -right-2 sm:-right-10 top-36 z-20 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 border border-amber-200/60 shadow-[0_8px_24px_rgba(245,158,11,0.45)] text-xs font-extrabold text-slate-950">
        <Award className="w-3.5 h-3.5" /> MVP +72 pts
      </div>
      <div className="as-chip-c hidden sm:flex items-center gap-1.5 absolute -left-9 bottom-24 z-20 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 border border-emerald-200/60 shadow-[0_8px_24px_rgba(16,185,129,0.4)] text-xs font-extrabold text-slate-950">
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

          {/* Colorful live screen */}
          <div
            className="relative rounded-[35px] overflow-hidden aspect-[9/19] flex flex-col justify-between p-4 pt-9 transition-all duration-500"
            style={{ background: slide.bg }}
          >
            {/* Top Brand Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <GhuruEyeMark size={24} className="w-6 h-6" />
                <span className="text-xs font-extrabold text-white tracking-wide">SPORTS GHURU</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-400 text-slate-950">
                SAMPLE
              </span>
            </div>

            {/* Center Real Kit HeroObject Showcase */}
            <div className="my-auto flex flex-col items-center text-center space-y-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-black/45 border border-white/20 text-cyan-200 tracking-wider">
                {slide.badge}
              </span>
              <div
                className="relative w-28 h-28 rounded-3xl flex items-center justify-center my-1"
                style={{
                  background: 'radial-gradient(circle, rgba(255,255,255,0.16), transparent 70%)',
                  boxShadow: `0 0 36px ${slide.ring}`,
                }}
              >
                <HeroObject kind={slide.hero} size={96} />
              </div>
              <div className="text-2xl font-extrabold text-white tracking-tight leading-none drop-shadow">
                {slide.title}
              </div>
              <div className="text-sm font-bold text-amber-300">{slide.tamil}</div>
              <div className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 space-y-0.5">
                <div className="text-sm font-extrabold text-emerald-300 tabular-nums">{slide.sub}</div>
                <div className="text-xs text-slate-200 tabular-nums">{slide.detail}</div>
              </div>
            </div>

            {/* Colorful Scoring Tap Deck */}
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {[
                  { label: '0', cls: 'bg-white/10 text-white' },
                  { label: '4', cls: 'bg-blue-500 text-white shadow-md' },
                  { label: '6', cls: 'bg-emerald-500 text-slate-950 shadow-md' },
                  { label: 'W', cls: 'bg-rose-500 text-white shadow-md' },
                ].map((b) => (
                  <div key={b.label} className={`py-2 rounded-xl text-sm font-extrabold ${b.cls}`}>
                    {b.label}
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
                      i === active ? 'w-6 bg-amber-300' : 'w-2 bg-white/30'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-slate-400">
        Powered by real Sports Ghuru animation kit · SAMPLE data
      </p>
    </div>
  );
};
