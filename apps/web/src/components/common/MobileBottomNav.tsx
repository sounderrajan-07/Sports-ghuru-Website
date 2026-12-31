import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Radio,
  CalendarPlus,
  Newspaper,
  User,
  ShieldCheck,
  MapPin,
  Trophy,
  PlayCircle,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { BottomSheet } from '../ui/BottomSheet.js';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [showBookSheet, setShowBookSheet] = useState(false);
  const path = location.pathname;

  const profilePath = !isAuthenticated
    ? '/login'
    : user?.role === 'ACADEMY_OWNER' || user?.role === 'ACADEMY_STAFF'
    ? '/academy-portal'
    : user?.role === 'COACH'
    ? '/coach-portal'
    : user?.role === 'TOURNAMENT_ORGANISER'
    ? '/organiser-portal'
    : user?.role === 'SUPER_ADMIN' || user?.role === 'SPORTS_ADMIN' || user?.role === 'EDITOR'
    ? '/admin'
    : '/athletes/me';

  const isProfileActive =
    path.startsWith('/athlete-portal') ||
    path.startsWith('/athletes/me') ||
    path.startsWith('/academy-portal') ||
    path.startsWith('/coach-portal') ||
    path.startsWith('/organiser-portal') ||
    path === '/login';

  const isBookActive =
    path.startsWith('/academies') ||
    path.startsWith('/facilities') ||
    path.startsWith('/tournaments');

  const go = (to: string) => {
    setShowBookSheet(false);
    navigate(to);
  };

  return (
    <>
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-brand-midnight/95 backdrop-blur-lg border-t border-slate-800 px-2 pt-1.5 safe-bottom-bar flex items-center justify-around shadow-[0_-8px_24px_rgba(0,0,0,0.65)]"
      >
        <Link
          to="/"
          className={`touch-target flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-xl transition-colors min-w-[56px] ${
            path === '/' ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Home className={`w-5 h-5 ${path === '/' ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-xs font-bold tracking-tight">Home</span>
        </Link>

        <Link
          to="/app"
          className={`touch-target relative flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-xl transition-colors min-w-[56px] ${
            path.startsWith('/app') ? 'text-amber-300 bg-amber-400/15' : 'text-amber-300/90 hover:text-amber-200'
          }`}
        >
          <span className="absolute -top-0.5 right-0.5 px-1 rounded bg-amber-400 text-slate-950 text-[9px] font-black leading-tight">
            SOON
          </span>
          <Smartphone className="w-5 h-5 stroke-2" />
          <span className="text-xs font-bold tracking-tight">App</span>
        </Link>

        {/* Central Book / Play Trigger (Web conversion focus) */}
        <button
          type="button"
          onClick={() => setShowBookSheet(true)}
          aria-label="Open Book Menu"
          className="flex flex-col items-center justify-center -mt-4 px-2 focus:outline-none"
        >
          <span
            className={`w-12 h-12 rounded-2xl sg-avatar-grad text-white flex items-center justify-center shadow-lg border active:scale-95 transition-transform ${
              isBookActive ? 'border-emerald-300' : 'border-white/15'
            }`}
          >
            <CalendarPlus className="w-6 h-6 stroke-[2.25]" />
          </span>
          <span className="text-xs font-black text-emerald-300 mt-0.5">Book</span>
        </button>

        <Link
          to="/scores"
          className={`touch-target flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-xl transition-colors min-w-[56px] ${
            path.startsWith('/scores') ? 'sg-nav-active bg-[var(--sg-chip-bg)]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className={`w-5 h-5 ${path.startsWith('/scores') ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-xs font-bold tracking-tight">Scores</span>
        </Link>

        <Link
          to={profilePath}
          className={`touch-target flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-xl transition-colors min-w-[56px] ${
            isProfileActive ? 'sg-nav-active bg-[var(--sg-chip-bg)]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <User className={`w-5 h-5 ${isProfileActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-xs font-bold tracking-tight">
            {isAuthenticated ? 'Profile' : 'Sign In'}
          </span>
        </Link>
      </nav>

      <BottomSheet
        isOpen={showBookSheet}
        onClose={() => setShowBookSheet(false)}
        title="Book & Play on Sports Ghuru"
        subtitle="Zero app install required — book trials, turfs, tournaments, or start scoring"
        maxWidthClass="md:max-w-lg"
      >
        <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
          {[
            {
              title: 'Free Academy Trial',
              desc: 'Find verified Chennai academies',
              Icon: ShieldCheck,
              accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/35',
              onClick: () => go('/academies'),
            },
            {
              title: 'Enquire a Turf',
              desc: 'Football, badminton & cricket nets',
              Icon: MapPin,
              accent: 'text-blue-400 bg-blue-500/15 border-blue-500/35',
              onClick: () => go('/facilities'),
            },
            {
              title: 'Join Tournament',
              desc: 'Fixtures, draws & UPI entry',
              Icon: Trophy,
              accent: 'text-amber-400 bg-amber-500/15 border-amber-500/35',
              onClick: () => go('/tournaments'),
            },
            {
              title: 'Start Live Match',
              desc: '12-sport scoring & celebrations',
              Icon: PlayCircle,
              accent: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/35',
              onClick: () => go('/matches/new'),
            },
          ].map(({ title, desc, Icon, accent, onClick }) => (
            <button
              key={title}
              type="button"
              onClick={onClick}
              className="touch-target p-4 rounded-2xl bg-brand-navy hover:bg-brand-elevated border border-slate-800 hover:border-emerald-500/40 text-left flex items-start gap-3 transition-all"
            >
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black text-white">{title}</div>
                <div className="text-xs text-slate-400 mt-0.5 leading-snug">{desc}</div>
              </div>
            </button>
          ))}
        </div>
      </BottomSheet>
    </>
  );
};
