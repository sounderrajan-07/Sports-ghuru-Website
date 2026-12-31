import React, { Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api.js';
import {
  Trophy,
  Newspaper,
  Calendar,
  Search,
  Menu,
  X,
  PlusCircle,
  Plus,
  User,
  Home,
  SlidersHorizontal,
  ChevronDown,
  Medal,
  Tent,
  GraduationCap,
  ClipboardList,
  Gauge,
  Building2,
  MapPin,
  BarChart3,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { NotificationBell } from './NotificationBell.js';
import { GhuruFullLogo } from './GhuruEyeLogo.js';

// Lazy-load non-critical drawers/modals so anonymous visitors download leaner JS!
const PersonalizeModal = React.lazy(() =>
  import('./PersonalizeModal.js').then((m) => ({ default: m.PersonalizeModal }))
);
const CreateActionSheet = React.lazy(() =>
  import('./CreateActionSheet.js').then((m) => ({ default: m.CreateActionSheet }))
);
const UserDrawer = React.lazy(() =>
  import('./UserDrawer.js').then((m) => ({ default: m.UserDrawer }))
);

function getPageContextLabel(pathname: string): string {
  if (pathname === '/') return 'Home';
  if (pathname.startsWith('/app')) return 'App';
  if (pathname.startsWith('/scores')) return 'Live Scores';
  if (pathname.startsWith('/matches')) return 'Match Center';
  if (pathname.startsWith('/teams')) return 'Teams';
  if (pathname.startsWith('/athletes')) return 'Athletes';
  if (pathname.startsWith('/leaderboards')) return 'Leaderboards';
  if (pathname.startsWith('/academies')) return 'Academies';
  if (pathname.startsWith('/tournaments') || pathname.startsWith('/organiser-portal')) return 'Tournaments';
  if (pathname.startsWith('/coaches') || pathname.startsWith('/coach-portal')) return 'Coaches';
  if (pathname.startsWith('/academy-portal')) return 'Academy Portal';
  if (pathname.startsWith('/courses')) return 'Courses';
  if (pathname.startsWith('/news')) return 'Sports News';
  if (pathname.startsWith('/events')) return 'Events';
  if (pathname.startsWith('/facilities')) return 'Turfs';
  if (pathname.startsWith('/notifications')) return 'Alerts';
  return 'Multi-Sport Hub';
}

interface NavItem {
  to: string;
  label: string;
  Icon?: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  iconClass: string;
  accent: string;
  tier?: 'xl';
  liveDot?: boolean;
  soonPill?: boolean;
  match: (pathname: string) => boolean;
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/', label: 'Home', Icon: Home, iconClass: '', accent: '', match: (p) => p === '/' },
  { to: '/app', label: 'App', Icon: Smartphone, iconClass: 'text-amber-300', accent: '', soonPill: true, match: (p) => p.startsWith('/app') },
  { to: '/scores', label: 'Live Scores', liveDot: true, iconClass: '', accent: '', match: (p) => p.startsWith('/scores') },
  { to: '/academies', label: 'Academies', Icon: Search, iconClass: '', accent: '', match: (p) => p.startsWith('/academies') },
  { to: '/tournaments', label: 'Tournaments', Icon: Trophy, iconClass: '', accent: '', match: (p) => p.startsWith('/tournaments') },
  { to: '/news', label: 'News', Icon: Newspaper, iconClass: '', accent: '', tier: 'xl', match: (p) => p.startsWith('/news') },
];

const MORE_NAV: NavItem[] = [
  { to: '/facilities', label: 'Turfs & Grounds', Icon: MapPin, iconClass: '', accent: '', match: (p) => p.startsWith('/facilities') },
  { to: '/coaches', label: 'Coaches', Icon: User, iconClass: '', accent: '', match: (p) => p.startsWith('/coaches') },
  { to: '/events', label: 'Events & Trials', Icon: Calendar, iconClass: '', accent: '', match: (p) => p.startsWith('/events') },
  { to: '/camps', label: 'Holiday Camps', Icon: Tent, iconClass: '', accent: '', match: (p) => p.startsWith('/camps') },
  { to: '/athletes', label: 'Athletes', Icon: Medal, iconClass: '', accent: '', match: (p) => p.startsWith('/athletes') },
  { to: '/leaderboards', label: 'Leaderboards', Icon: BarChart3, iconClass: '', accent: '', match: (p) => p.startsWith('/leaderboards') },
  { to: '/list-your-academy', label: 'List Your Academy', Icon: Building2, iconClass: '', accent: '', match: (p) => p === '/list-your-academy' },
];

export const Navbar: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showPersonalize, setShowPersonalize] = useState(false);
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const [showUserDrawer, setShowUserDrawer] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const publicSettingsQuery = useQuery({
    queryKey: ['public-curation'],
    queryFn: async () => {
      const res = await api.get('/curation');
      return res.data?.success ? res.data.data : null;
    },
    staleTime: 5 * 60_000,
  });
  const generalSettings = publicSettingsQuery.data?.settings?.general;
  const customLogoUrl = generalSettings?.logoUrl || '';
  const customSiteName = generalSettings?.siteName || '';
  const customTagline = generalSettings?.tagline || 'Live Scoring • Athletes • Academies';

  const pageLabel = getPageContextLabel(location.pathname);
  const isAppPage = location.pathname.startsWith('/app');

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowMoreMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!showMoreMenu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowMoreMenu(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showMoreMenu]);

  return (
    <header className="sticky top-0 z-50 w-full overflow-x-clip backdrop-blur-xl bg-[#060b19]/92 border-b border-cyan-400/20 shadow-[0_12px_36px_rgba(0,0,0,0.45)]">
      {/* Signature Diamond Spark Top Electric Accent Strip */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981]"
      />

      {/* Main Bar */}
      <div className="max-w-[1600px] w-full mx-auto px-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex items-center justify-between gap-3 h-16 sm:h-[70px] xl:h-[74px]">
          {/* Logo Brand + Compact Mobile Context Pill */}
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <Link to="/" className="flex items-center gap-2 group shrink-0" aria-label={customSiteName || 'Sports Ghuru Home'}>
              <GhuruFullLogo
                alt={customSiteName || 'Sports Ghuru'}
                className="h-10 sm:h-11 xl:h-12 max-w-[230px] sm:max-w-none group-hover:scale-[1.03] transition-transform"
              />
            </Link>
            <span className="hidden min-[420px]:inline-flex lg:hidden px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-bold truncate max-w-[108px]">
              {pageLabel}
            </span>
          </div>

          {/* Desktop Nav — Centered Floating Glass Pill Rail */}
          <nav
            aria-label="Main Desktop Navigation"
            className="hidden lg:flex items-center justify-center min-w-0"
          >
            <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#0b1328]/90 border border-slate-700/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_24px_rgba(0,0,0,0.35)]">
              {PRIMARY_NAV.map((item) => {
                const isActive = item.match(location.pathname);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative shrink-0 px-3 xl:px-3.5 2xl:px-4 py-2 text-[13px] 2xl:text-sm font-bold rounded-xl transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 border ${
                      item.tier === 'xl' ? 'hidden xl:flex ' : ''
                    }${
                      isActive
                        ? 'bg-gradient-to-r from-[#2563eb]/30 via-[#06b6d4]/25 to-[#10b981]/25 border-cyan-400/55 text-white shadow-[0_0_18px_rgba(6,182,212,0.22)]'
                        : item.soonPill
                          ? 'border-transparent text-amber-200 hover:bg-amber-400/10 hover:border-amber-400/35'
                          : 'border-transparent text-slate-300 hover:text-white hover:bg-white/6'
                    }`}
                  >
                    {item.liveDot ? (
                      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                    ) : item.Icon ? (
                      <item.Icon
                        className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-cyan-300' : item.iconClass}`}
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>{item.label}</span>
                    {item.soonPill && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#f5c542] leading-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f5c542]" aria-hidden="true" />
                        Soon
                      </span>
                    )}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-[5px] left-1/2 -translate-x-1/2 w-6 h-[2.5px] rounded-full bg-gradient-to-r from-[#06b6d4] to-[#10b981]"
                      />
                    )}
                  </Link>
                );
              })}

              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowMoreMenu((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={showMoreMenu}
                  className={`touch-target px-3 xl:px-3.5 py-2 text-[13px] 2xl:text-sm font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1 border ${
                    showMoreMenu
                      ? 'bg-white/10 border-cyan-400/50 text-white'
                      : 'border-transparent text-slate-300 hover:text-white hover:bg-white/6'
                  }`}
                >
                  More
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMoreMenu ? 'rotate-180 text-cyan-300' : ''}`} aria-hidden="true" />
                </button>
                {showMoreMenu && (
                  <>
                    <div className="fixed inset-0 z-[64] cursor-default" onClick={() => setShowMoreMenu(false)} aria-hidden="true" />
                    <div
                      role="menu"
                      aria-label="More navigation"
                      className="animate-modal-spring absolute right-0 top-full mt-3 z-[70] w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0b1328]/98 backdrop-blur-xl border border-cyan-400/30 shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden p-2"
                      style={{ transformOrigin: 'top right' }}
                    >
                      {MORE_NAV.map((item) => {
                        const Icon = item.Icon;
                        if (!Icon) return null;
                        const active = item.match(location.pathname);
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            role="menuitem"
                            aria-current={active ? 'page' : undefined}
                            onClick={() => setShowMoreMenu(false)}
                            className={`touch-target flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                              active
                                ? 'bg-cyan-500/15 text-cyan-200'
                                : 'text-slate-200 hover:bg-white/8 hover:text-white'
                            }`}
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#060b19] border border-slate-700/80 flex items-center justify-center shrink-0">
                              <Icon className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                            </span>
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          </nav>

          {/* Desktop Right Controls */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
              className="touch-target xl:hidden flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-700/70"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {isAuthenticated && <NotificationBell />}

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setShowCreateSheet(true)}
                className="touch-target hidden xl:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981] text-slate-950 font-extrabold text-xs shadow-[0_6px_20px_rgba(6,182,212,0.3)] hover:brightness-110 transition whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" /> Create
              </button>
            )}

            <Link
              to="/list-your-academy"
              className="touch-target hidden 2xl:inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/35 px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5 shrink-0" />
              List Academy
            </Link>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setShowUserDrawer(true)}
                className="touch-target h-10 pl-1.5 pr-3 py-1 rounded-xl bg-[#0b1328] hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-400/45 flex items-center gap-2 transition-colors"
                title="Open Account Navigation"
              >
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#2563eb] via-[#06b6d4] to-[#10b981] text-slate-950 font-black text-xs flex items-center justify-center">
                  {(user?.fullName || 'SG').slice(0, 1).toUpperCase()}
                </span>
                <div className="hidden min-[1680px]:block text-left leading-tight">
                  <div className="text-xs font-bold text-white max-w-[90px] truncate">
                    {user?.fullName?.split(' ')[0] || 'Account'}
                  </div>
                  <div className="text-xs text-emerald-400 font-semibold">
                    {user?.role === 'PARENT' ? 'Athlete' : String(user?.role || '').toLowerCase().replace('_', ' ')}
                  </div>
                </div>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="touch-target px-3.5 py-2 text-xs font-bold text-slate-200 hover:text-white rounded-xl border border-slate-700/80 hover:border-cyan-400/50 bg-[#0b1328]/80 hidden xl:inline-flex items-center transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="touch-target px-4 py-2 text-xs font-extrabold bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981] hover:brightness-110 text-slate-950 rounded-xl inline-flex items-center shadow-[0_6px_22px_rgba(6,182,212,0.34)] transition whitespace-nowrap"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Compact Header Actions (< lg) */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            {isAuthenticated && <NotificationBell />}
            <button
              type="button"
              onClick={() => setShowUserDrawer(true)}
              aria-label="Open Profile Menu"
              className="touch-target flex items-center justify-center rounded-xl bg-[#0b1328] border border-slate-700/80 text-slate-200 hover:text-white"
            >
              {isAuthenticated ? (
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#2563eb] via-[#06b6d4] to-[#10b981] text-slate-950 font-black text-xs flex items-center justify-center">
                  {(user?.fullName || 'S').slice(0, 1).toUpperCase()}
                </span>
              ) : (
                <User className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
              className="touch-target flex items-center justify-center rounded-xl bg-[#0b1328] border border-slate-700/80 text-slate-200 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Sub-bar with Pill-Styled Sports Categories (hidden on /app so the Hero shines cleanly!) */}
      {!isAppPage && (
        <div className="hidden md:block border-t border-slate-800/80 bg-[#050a18]/90 px-3 sm:px-6 lg:px-8 xl:px-10 py-2 overflow-x-auto no-scrollbar">
          <div className="max-w-[1600px] mx-auto flex items-center gap-2 xl:gap-2.5 text-xs font-bold">
            <span className="text-slate-500 uppercase tracking-[0.14em] text-xs shrink-0 mr-1">
              Sports
            </span>
            <Link
              to="/news?sport=GIRLS_SPORTS"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-pink-500/20 to-amber-400/20 border border-pink-400/45 text-pink-200 hover:border-pink-300 whitespace-nowrap text-xs font-extrabold transition-all shrink-0"
            >
              Women &amp; Girls
            </Link>
            {[
              { label: 'Cricket', path: '/scores?sport=Cricket' },
              { label: 'Football', path: '/scores?sport=Football' },
              { label: 'Basketball', path: '/scores?sport=Basketball' },
              { label: 'Volleyball', path: '/scores?sport=Volleyball' },
              { label: 'Kabaddi', path: '/scores?sport=Kabaddi' },
              { label: 'Badminton', path: '/scores?sport=Badminton' },
              { label: 'Tennis', path: '/scores?sport=Tennis' },
              { label: 'Silambam', path: '/news?sport=Silambam' },
              { label: 'Sports News', path: '/news' },
            ].map((cat) => (
              <Link
                key={cat.label}
                to={cat.path}
                className="whitespace-nowrap px-3 py-1.5 rounded-full bg-[#0b1328] border border-slate-700/75 text-slate-300 hover:text-white hover:border-cyan-400/50 hover:bg-cyan-500/10 transition-all shrink-0"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Secondary Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-cyan-400/20 bg-[#060b19]/98 backdrop-blur-xl px-4 pt-3 pb-6 space-y-1.5 max-h-[75vh] overflow-y-auto md:w-[380px] md:ml-auto md:border-l md:shadow-2xl">
          {[
            { label: 'Sports Ghuru App (Soon)', to: '/app', accent: 'text-[#f5c542] bg-amber-400/10 border border-amber-400/30' },
            { label: 'Home', to: '/', accent: 'text-slate-100' },
            { label: 'Live Score Center', to: '/scores', accent: 'text-slate-100' },
            { label: 'Academies & Free Trials', to: '/academies', accent: 'text-slate-100' },
            { label: 'Turfs & Grounds', to: '/facilities', accent: 'text-slate-100' },
            { label: 'Tournaments & Cups', to: '/tournaments', accent: 'text-slate-100' },
            { label: 'Sports News (EN/TA)', to: '/news', accent: 'text-slate-100' },
            { label: 'Certified Coaches', to: '/coaches', accent: 'text-slate-100' },
            { label: 'Events & Trials', to: '/events', accent: 'text-slate-100' },
            { label: 'Holiday Camps', to: '/camps', accent: 'text-slate-100' },
            { label: 'Athletes', to: '/athletes', accent: 'text-slate-100' },
            { label: 'List Your Academy', to: '/list-your-academy', accent: 'text-emerald-300' },
            ...(isAuthenticated ? [{ label: 'Match Center & Scoring', to: '/matches', accent: 'text-cyan-200' }] : []),
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={`touch-target flex items-center px-3.5 py-2.5 text-sm font-bold ${item.accent} hover:bg-white/8 rounded-xl transition`}
            >
              {item.label}
            </Link>
          ))}

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setShowCreateSheet(true);
              }}
              className="touch-target sg-btn-primary w-full justify-start"
            >
              <Plus className="w-4 h-4" /> Create Match, Team, Tournament…
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setShowPersonalize(true);
            }}
            className="touch-target w-full text-left px-3 py-2.5 text-sm font-bold sg-text-ink hover:bg-[var(--sg-chip-bg)] rounded-xl flex items-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4 sg-primary-text" /> Personalize Area &amp; Sports
          </button>
        </div>
      )}

      {showPersonalize && (
        <Suspense fallback={null}>
          <PersonalizeModal isOpen={showPersonalize} onClose={() => setShowPersonalize(false)} />
        </Suspense>
      )}
      {showCreateSheet && (
        <Suspense fallback={null}>
          <CreateActionSheet isOpen={showCreateSheet} onClose={() => setShowCreateSheet(false)} placement="dropdown" />
        </Suspense>
      )}
      {showUserDrawer && (
        <Suspense fallback={null}>
          <UserDrawer
            isOpen={showUserDrawer}
            onClose={() => setShowUserDrawer(false)}
            onOpenSettings={() => setShowPersonalize(true)}
          />
        </Suspense>
      )}
    </header>
  );
};
