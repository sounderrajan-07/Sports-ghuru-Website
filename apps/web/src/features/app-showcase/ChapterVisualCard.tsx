import React from 'react';
import { CalendarCheck, CheckCircle2, MapPin, Newspaper, ShieldCheck, Trophy, Users } from 'lucide-react';
import { HeroObject } from '../../animations/kit/index.js';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import type { FeatureChapterItem } from './appShowcaseData.js';

/**
 * Colorful, authentic Mobile App UI mockup cards for all 12 feature chapters.
 * Replaces plain text boxes with vibrant product visuals matching Sports Ghuru's real UI.
 */
export const ChapterVisualCard: React.FC<{ ch: FeatureChapterItem }> = ({ ch }) => {
  switch (ch.id) {
    case 'live-scoring':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#0b3d91] via-[#082047] to-[#064e3b] border border-cyan-400/40 shadow-2xl space-y-3 text-white">
          <div className="flex justify-between items-center text-xs font-extrabold">
            <span className="px-2 py-0.5 rounded-full bg-red-600 text-white">● LIVE · T10</span>
            <span className="text-amber-300">SAMPLE</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-extrabold">Chennai XI</div>
              <div className="text-xs text-cyan-200">Sample Batter 42* (22)</div>
            </div>
            <div className="text-right tabular-nums">
              <div className="text-2xl font-extrabold text-emerald-300">94/3</div>
              <div className="text-xs text-white/80">8.2 ov · CRR 11.28</div>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-center font-extrabold text-sm">
            {[['0', 'bg-white/10'], ['1', 'bg-white/15'], ['4', 'bg-blue-500'], ['6', 'bg-emerald-500 text-slate-950'], ['W', 'bg-rose-500']].map(([l, c]) => (
              <div key={l} className={`py-2.5 rounded-xl ${c}`}>{l}</div>
            ))}
          </div>
        </div>
      );

    case 'tournaments':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#1e3a8a] via-[#102041] to-[#312e81] border border-blue-400/40 shadow-2xl space-y-2.5 text-white">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="flex items-center gap-1.5 text-amber-300"><Trophy className="w-4 h-4" /> CHENNAI CUP · GROUP A</span>
            <span className="text-cyan-200">SAMPLE</span>
          </div>
          {[
            ['1', 'Sample Kings', '3W', '6 pts', 'bg-emerald-500/20 text-emerald-300'],
            ['2', 'Sample Strikers', '2W', '4 pts', 'bg-blue-500/20 text-blue-200'],
            ['3', 'Sample Warriors', '1W', '2 pts', 'bg-white/10 text-slate-300'],
          ].map((r) => (
            <div key={r[0]} className={`rounded-xl px-3 py-2 flex items-center justify-between text-xs font-bold ${r[4]}`}>
              <span>#{r[0]} {r[1]}</span>
              <span className="tabular-nums">{r[2]} · {r[3]}</span>
            </div>
          ))}
        </div>
      );

    case 'invitations':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#065f46] via-[#0b273f] to-[#1e3a8a] border border-emerald-400/40 shadow-2xl space-y-3 text-white">
          <div className="flex items-center justify-between text-xs font-extrabold text-emerald-300">
            <span className="flex items-center gap-1"><Users className="w-4 h-4" /> WHATSAPP INVITE CARD</span>
            <span className="text-amber-300">SAMPLE</span>
          </div>
          <div className="text-base font-extrabold">Sunday Morning T10 · Anna Nagar</div>
          <div className="flex -space-x-2">
            {['/avatars/ms-dhoni.jpg', '/avatars/virat-kohli.jpg', '/avatars/rohit-sharma.jpg', '/avatars/jasprit-bumrah.jpg'].map((u) => (
              <img key={u} src={u} alt="" className="w-10 h-10 rounded-full object-cover ring-2 ring-[#065f46]" />
            ))}
            <span className="w-10 h-10 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center justify-center ring-2 ring-[#065f46]">+10</span>
          </div>
          <div className="py-2 rounded-xl bg-emerald-500 text-slate-950 text-center text-xs font-extrabold">
            14 / 16 Players Joined · Join Match
          </div>
        </div>
      );

    case 'posters':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#0b3d91] via-[#06284d] to-[#064e3b] border border-cyan-300/45 shadow-2xl flex items-center gap-4 text-white">
          <div className="w-24 shrink-0 rounded-2xl p-2 bg-black/35 border border-amber-400/40 flex flex-col items-center">
            <HeroObject kind="trophy" size={50} />
            <span className="text-[11px] font-extrabold text-amber-300 mt-1">1080×1350</span>
          </div>
          <div className="space-y-1.5 min-w-0">
            <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[11px] font-extrabold">9 MODELS</span>
            <div className="text-base font-extrabold leading-tight">Feed + WA Status 9:16</div>
            <div className="text-xs text-cyan-200">Both team logos, 4s/6s stats, QR code &amp; EN/தமிழ் toggle.</div>
          </div>
        </div>
      );

    case 'mvp-points':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#451a03] via-[#172554] to-[#064e3b] border border-amber-400/50 shadow-2xl space-y-2.5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src="/avatars/ms-dhoni.jpg" alt="" className="w-11 h-11 rounded-full object-cover ring-2 ring-amber-400" />
              <div>
                <div className="text-sm font-extrabold">Demo Player</div>
                <div className="text-xs text-amber-300">Exact Formula</div>
              </div>
            </div>
            <div className="text-3xl font-extrabold text-amber-300 tabular-nums">72</div>
          </div>
          <div className="space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between"><span>Runs 42 × 1</span><span className="text-cyan-300 font-bold">42 pts</span></div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full w-[58%] bg-cyan-400" /></div>
            <div className="flex justify-between"><span>Wickets 3 × 10</span><span className="text-emerald-300 font-bold">30 pts</span></div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full w-[42%] bg-emerald-400" /></div>
          </div>
        </div>
      );

    case 'athlete-passport':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#064e3b] via-[#0c2244] to-[#312e81] border border-emerald-400/45 shadow-2xl space-y-3 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-emerald-300">VERIFIED PASSPORT</span>
            <GhuruEyeMark size={22} className="w-5.5 h-5.5" />
          </div>
          <div className="flex items-center gap-2 justify-center">
            {['/avatars/virat-kohli.jpg', '/avatars/pardeep-narwal.jpg', '/avatars/pv-sindhu.jpg', '/avatars/sunil-chhetri.jpg'].map((u) => (
              <img key={u} src={u} alt="" className="w-12 h-12 rounded-2xl object-cover ring-2 ring-cyan-400/60" />
            ))}
          </div>
          <div className="text-center text-xs font-extrabold text-amber-300">101 Public 3D Star Icons Ready</div>
        </div>
      );

    case 'academies':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#0e7490] via-[#0f172a] to-[#064e3b] border border-cyan-400/40 shadow-2xl space-y-2.5 text-white">
          <div className="flex items-center justify-between text-xs font-extrabold text-cyan-200">
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> ANNA NAGAR · CHENNAI</span>
            <span className="text-amber-300">SAMPLE</span>
          </div>
          <div className="text-base font-extrabold">Multi-Sport Training Hub</div>
          <div className="flex flex-wrap gap-1.5 text-xs font-bold">
            {['Cricket', 'Badminton', 'Kabaddi'].map((s) => (
              <span key={s} className="px-2.5 py-1 rounded-full bg-white/15">{s}</span>
            ))}
          </div>
          <div className="py-2 rounded-xl bg-emerald-500 text-slate-950 text-center text-xs font-extrabold">
            Request a Trial →
          </div>
        </div>
      );

    case 'turfs':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#14532d] via-[#0a2335] to-[#0b1220] border border-emerald-400/40 shadow-2xl space-y-2.5 text-white">
          <div className="text-xs font-extrabold text-emerald-300">FLOODLIGHT BOX TURF · VELACHERY</div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
            <div className="p-2 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-200">6 PM<br />Open</div>
            <div className="p-2 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-200">7 PM<br />Enquire</div>
            <div className="p-2 rounded-xl bg-white/10 border border-white/15 text-slate-400">8 PM<br />Booked</div>
          </div>
          <div className="text-xs text-slate-300 text-center">Instant booking staged for future app phase</div>
        </div>
      );

    case 'coach-portal':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#3b0764] via-[#172554] to-[#0b1220] border border-purple-400/40 shadow-2xl space-y-2 text-white">
          <div className="text-xs font-extrabold text-purple-200 flex items-center gap-1.5">
            <CalendarCheck className="w-4 h-4" /> U-14 EVENING BATCH (SAMPLE)
          </div>
          {['Attendance: 16 / 18 Present', 'Focus: Footwork & Fielding', 'Next: Tomorrow 4:30 PM'].map((ln) => (
            <div key={ln} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> {ln}
            </div>
          ))}
        </div>
      );

    case 'scorer-earnings':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#451a03] via-[#1e293b] to-[#0b1220] border border-amber-400/40 shadow-2xl space-y-2 text-center text-white">
          <ShieldCheck className="w-9 h-9 text-amber-300 mx-auto" />
          <div className="text-base font-extrabold">Verified Scorer Programme</div>
          <div className="text-xs text-amber-200">Launching staged — no rates or ₹ figures invented yet.</div>
        </div>
      );

    case 'sports-news':
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#064e3b] border border-cyan-400/40 shadow-2xl space-y-2.5 text-white">
          <div className="flex items-center justify-between text-xs font-extrabold text-cyan-200">
            <span className="flex items-center gap-1"><Newspaper className="w-4 h-4" /> EN / தமிழ் DESK</span>
            <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950">MANUAL</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/10 text-xs font-bold">
            Chennai Local Finals — Match Report &amp; Scorecard
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs font-bold text-emerald-200">
            சென்னை போட்டி முடிவுகள் — விரிவான செய்தி
          </div>
        </div>
      );

    default:
      return (
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#0b3d91] via-[#5e35b1] to-[#e65100] border border-amber-300/50 shadow-2xl space-y-3 text-white">
          <div className="flex items-center justify-around py-1">
            <HeroObject kind="cricket-ball" size={50} />
            <HeroObject kind="raider" size={50} />
            <HeroObject kind="trophy" size={50} />
            <HeroObject kind="coin" size={44} />
          </div>
          <div className="text-center text-sm font-extrabold text-amber-200">
            136 Real Kit Animations · 12 Sports
          </div>
        </div>
      );
  }
};
