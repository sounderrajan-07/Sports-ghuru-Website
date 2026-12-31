import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Building2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { GhuruEyeMark, GhuruFullLogo } from './GhuruEyeLogo.js';

const TOP_SPORTS = [
  { label: 'Cricket Academies', to: '/academies?sport=Cricket' },
  { label: 'Kabaddi Training', to: '/academies?sport=Kabaddi' },
  { label: 'Football Academies', to: '/academies?sport=Football' },
  { label: 'Badminton Arenas', to: '/academies?sport=Badminton' },
  { label: 'Basketball Courts', to: '/academies?sport=Basketball' },
  { label: 'Swimming & Chess', to: '/academies?sport=Swimming' },
];

const EXPLORE_LINKS = [
  { label: 'Live Scores', to: '/scores' },
  { label: 'Turfs & Grounds', to: '/facilities' },
  { label: 'Tournaments', to: '/tournaments' },
  { label: 'Sports News (EN/TA)', to: '/news' },
  { label: 'Anna Nagar & Velachery', to: '/academies?locality=Anna+Nagar' },
  { label: 'About Sports Ghuru', to: '/about' },
];

const POLICY_LINKS = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms of Service', to: '/terms' },
  { label: 'UPI & Refund Policy', to: '/refund' },
  { label: 'Child Safety', to: '/child-safety' },
  { label: 'Support', to: '/contact' },
];

export const Footer: React.FC = () => {
  return (
    <footer
      className="sg-on-dark relative overflow-hidden pt-12 pb-28 lg:pb-16 safe-bottom-bar"
      style={{
        background:
          'linear-gradient(180deg, #060b19 0%, #050916 55%, #03060f 100%)',
      }}
    >
      {/* Signature Diamond Spark Top Electric Edge */}
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981]"
      />
      {/* Subtle diagonal stadium stripes + ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            'repeating-linear-gradient(115deg, transparent 0 54px, rgba(56,189,248,0.03) 54px 56px, transparent 56px 128px)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 w-[480px] h-[220px] rounded-full blur-3xl opacity-20"
        style={{ background: 'radial-gradient(circle, #06b6d4, #2563eb, transparent)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 w-[420px] h-[200px] rounded-full blur-3xl opacity-15"
        style={{ background: 'radial-gradient(circle, #10b981, #f5c542, transparent)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Compact Pre-Footer Stadium Action Strip */}
        <div
          className="relative overflow-hidden rounded-3xl border border-cyan-400/25 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          style={{
            background:
              'linear-gradient(115deg, #0d214a 0%, #091326 55%, #072d28 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute -right-8 top-1/2 -translate-y-1/2 opacity-[0.09]"
          >
            <GhuruEyeMark size={200} className="w-[200px] h-[200px]" />
          </div>

          <div className="relative z-10 space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#f5c542]">
              <Sparkles className="w-3.5 h-3.5" /> Play. Score. Showcase.
            </div>
            <h3
              className="text-2xl sm:text-3xl font-bold italic uppercase text-white leading-tight"
              style={{ fontFamily: "'Oswald', 'Noto Sans Tamil', sans-serif" }}
            >
              Ready to Step Onto Chennai&apos;s Ground?
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Score live across 12 sports, book free academy trials, or get notified the day our Android app hits Google Play.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row gap-2.5 shrink-0">
            <Link
              to="/app"
              className="min-h-[48px] px-5 rounded-2xl bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981] hover:brightness-110 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(6,182,212,0.3)] transition whitespace-nowrap"
            >
              <Bell className="w-4 h-4 shrink-0" />
              App Soon · Notify Me
            </Link>
            <Link
              to="/list-your-academy"
              className="min-h-[48px] px-5 rounded-2xl bg-[#060b19]/85 hover:bg-slate-800 border border-slate-600/80 hover:border-emerald-400/50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition whitespace-nowrap"
            >
              <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
              List Your Academy
            </Link>
          </div>
        </div>

        {/* Main 5-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center group"
              aria-label="Sports Ghuru Home"
            >
              <GhuruFullLogo className="h-12 sm:h-14 group-hover:scale-[1.03] transition-transform" />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Play. Celebrate. Showcase. Chennai&apos;s multi-sport platform for live scoring across 12 sports, verified athlete passports, free academy trials, tournaments, and English &amp; Tamil sports news.
            </p>

            {/* Quick Brand Fact Chips */}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/35 px-3 py-1.5 rounded-xl">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                Verified &amp; Child-Safe
              </span>
              <span className="inline-flex items-center text-xs font-bold text-cyan-200 bg-cyan-500/10 border border-cyan-400/30 px-3 py-1.5 rounded-xl">
                12 Sports · EN / தமிழ்
              </span>
            </div>

            {/* Editorial Partners */}
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Editorial partners:</span>
              <span className="px-2.5 py-1 rounded-lg bg-[#0b1328] border border-slate-700/80 text-slate-200 font-bold">
                News Ghuru
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#0b1328] border border-slate-700/80 text-slate-200 font-bold">
                Amaze Times
              </span>
            </div>
          </div>

          {/* Top Sports Column */}
          <div className="lg:col-span-2">
            <h4 className="flex items-center gap-2 text-xs font-extrabold text-white uppercase tracking-[0.16em] mb-4">
              <span className="w-2 h-2 rotate-45 bg-[#f5c542] shrink-0" aria-hidden="true" />
              Top Sports
            </h4>
            <ul className="space-y-2.5 text-sm">
              {TOP_SPORTS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
                  >
                    <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-[#f5c542] group-hover:translate-x-0.5 transition-all shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore Column */}
          <div className="lg:col-span-3">
            <h4 className="flex items-center gap-2 text-xs font-extrabold text-white uppercase tracking-[0.16em] mb-4">
              <span className="w-2 h-2 rotate-45 bg-[#06b6d4] shrink-0" aria-hidden="true" />
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
                  >
                    <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Get in Touch Column — Sleek Dark Glass Contact Cards */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="flex items-center gap-2 text-xs font-extrabold text-white uppercase tracking-[0.16em] mb-4">
              <span className="w-2 h-2 rotate-45 bg-[#10b981] shrink-0" aria-hidden="true" />
              Get in Touch
            </h4>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#0b1328]/90 border border-slate-800 hover:border-emerald-400/35 transition">
              <span className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-emerald-400" />
              </span>
              <span className="text-xs sm:text-sm text-slate-300 leading-snug">
                Anna Nagar, Chennai,<br />Tamil Nadu 600040
              </span>
            </div>

            <a
              href="tel:+919840112233"
              className="flex items-center gap-3 p-3 rounded-2xl bg-[#0b1328]/90 border border-slate-800 hover:border-cyan-400/45 text-slate-300 hover:text-white transition"
            >
              <span className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-cyan-300" />
              </span>
              <span className="text-sm font-semibold">+91 98401 12233</span>
            </a>

            <a
              href="mailto:support@sportsghuru.in"
              className="flex items-center gap-3 p-3 rounded-2xl bg-[#0b1328]/90 border border-slate-800 hover:border-[#f5c542]/45 text-slate-300 hover:text-white transition min-w-0"
            >
              <span className="w-8 h-8 rounded-xl bg-[#f5c542]/15 border border-[#f5c542]/30 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#f5c542]" />
              </span>
              <span className="text-sm font-semibold truncate">support@sportsghuru.in</span>
            </a>
          </div>
        </div>

        {/* Bottom Copyright & Policy Bar */}
        <div className="pt-6 border-t border-slate-800/90 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <p>© {new Date().getFullYear()} Sports Ghuru. All rights reserved.</p>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              Built in Chennai
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {POLICY_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="font-semibold text-slate-400 hover:text-cyan-300 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
