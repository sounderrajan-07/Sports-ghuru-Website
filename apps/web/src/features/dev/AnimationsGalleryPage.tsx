import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { DevAnimationsGallery } from '../../animations/kit/DevAnimationsGallery.js';
import {
  WalkoutEntrance,
  WhatsAppStatusMaker,
  BirthdayWish,
  JerseyReveal,
  AuctionHammer,
  LastBallThriller,
  ScratchCard,
  SpinWheel,
  FanCamMeter,
  DerbyDay,
} from '../../animations/kit/attention.js';
import {
  KabaddiRaidClock,
  FootballClock,
  AthleticsClock,
  BasketballShotClock,
  ChessClock,
  CricketChaseClock,
  ServeClock,
} from '../../animations/kit/clocks.js';
import { AvatarReactions } from '../../animations/kit/avatar.js';
import { getChosenAvatarId, findStarAvatar } from '../../lib/starAvatars.js';

export const AnimationsGalleryPage: React.FC = () => {
  const [tab, setTab] = React.useState<'registry' | 'clocks' | 'attention' | 'reactions'>('registry');
  const chosen = findStarAvatar(getChosenAvatarId()) || findStarAvatar('ms-dhoni');
  const demoAvatarUrl = chosen?.url || '/avatars/ms-dhoni.jpg';
  const demoName = chosen?.name || 'MS Dhoni';

  return (
    <div className="min-h-screen bg-[#060b19] text-slate-100 pb-24">
      <div className="max-w-6xl mx-auto px-4 pt-6 space-y-4">
        <div className="rounded-2xl bg-[#0b152b] border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10.5px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Official Animation Code Kit · 136 Entries
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Click any Play button to launch its full-screen hero takeover with real domain-object SVG art, beats, confetti &amp; skip.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['registry', 'All 136 Gallery'],
              ['clocks', '7 Clocks'],
              ['attention', 'Top 10'],
              ['reactions', 'Avatar Reactions'],
            ] as const).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                  tab === k
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-slate-500'
                }`}
              >
                {lbl}
              </button>
            ))}
            <Link
              to="/demo/celebration"
              className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-400 text-slate-950"
            >
              Prototype Hubs
            </Link>
          </div>
        </div>

        {tab === 'registry' && <DevAnimationsGallery />}

        {tab === 'clocks' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <KabaddiRaidClock doOrDie={false} onOutcome={() => {}} />
            <FootballClock />
            <AthleticsClock />
            <BasketballShotClock />
            <ChessClock />
            <CricketChaseClock target={181} score={148} wickets={3} ballsBowled={96} totalBalls={120} />
            <ServeClock />
          </div>
        )}

        {tab === 'attention' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <WalkoutEntrance playerName={demoName} avatarUrl={demoAvatarUrl} teamName="CSK" />
            <WhatsAppStatusMaker playerName={demoName} avatarUrl={demoAvatarUrl} teamColour="#F9CD05" />
            <BirthdayWish playerName={demoName} avatarUrl={demoAvatarUrl} />
            <JerseyReveal playerName={demoName} jerseyNumber={7} teamName="CSK" teamColour="#F9CD05" />
            <AuctionHammer playerName={demoName} avatarUrl={demoAvatarUrl} basePrice={200000} amount={850000} />
            <LastBallThriller scenario={`Last ball — ${demoName} on strike vs M. Siraj`} result="six" />
            <ScratchCard prize="+25 XP" title="Scratch & Win" />
            <SpinWheel />
            <FanCamMeter />
            <DerbyDay
              teamA={{ name: 'CSK', colour: '#F9CD05', votes: 1240 }}
              teamB={{ name: 'RCB', colour: '#C8102E', votes: 980 }}
            />
          </div>
        )}

        {tab === 'reactions' && (
          <div className="max-w-md mx-auto rounded-3xl bg-[#0b152b] border border-slate-800 p-6">
            <AvatarReactions avatarUrl={demoAvatarUrl} name={demoName} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AnimationsGalleryPage;
