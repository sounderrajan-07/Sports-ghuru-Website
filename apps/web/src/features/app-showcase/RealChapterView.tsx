import React, { Suspense, useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Languages,
  MapPin,
  Play,
  Trophy,
  Users,
} from 'lucide-react';
import {
  AvatarReactions,
  generatePosterBlob,
  HeroObject,
} from '../../animations/kit/index.js';
import { MvpRaceCard } from '../../components/matches/MvpRaceCard.js';
import { TournamentPosterStudio } from '../../components/tournaments/TournamentPosterStudio.js';
import {
  SAMPLE_CRICKET_MATCH,
  SAMPLE_MATCH_URL,
  SAMPLE_TOURNAMENT,
} from './appShowcaseSampleData.js';
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';
import type { FeatureChapterItem } from './appShowcaseData.js';

const CricketScorecardView = React.lazy(() =>
  import('../../components/scoring/cricket/CricketScorecardView.js').then((m) => ({
    default: m.CricketScorecardView,
  }))
);

const VIEW_LOADING = (
  <div className="min-h-[200px] rounded-2xl bg-[#060b19] border border-slate-800 flex items-center justify-center text-sm font-semibold text-[#94a3b8]">
    Loading real component…
  </div>
);

const PosterChapterPreview: React.FC = () => {
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState('');

  useEffect(() => {
    let alive = true;
    generatePosterBlob(
      {
        title: 'Chennai XI Win by 14 Runs',
        subtitle: 'SAMPLE · Real kit/poster.ts Output',
        playerName: 'Vignesh R (Sample)',
        avatarUrl: ORIGINAL_SAMPLE_CREST_URL,
        iconLabel: 'Sample Crest',
        teamName: 'Chennai XI',
        teamColour: '#10b981',
        scoreLine: '186/4 vs 172/8 · MVP 78 pts',
        stats: [
          { label: 'Runs', value: '48' },
          { label: 'Wkts', value: '3' },
        ],
        badges: ['SAMPLE', '1080×1350'],
        handle: 'sports-ghuru.app/app',
        footer: 'SAMPLE DEMO · Sports Ghuru',
      },
      'portrait'
    )
      .then((b) => {
        if (!alive) return;
        setBlob(b);
        setUrl(URL.createObjectURL(b));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const download = () => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = 'sports-ghuru-chapter-sample.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(u), 4000);
  };

  return (
    <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-4 flex flex-col items-center gap-3">
      {url ? (
        <img
          src={url}
          alt="Real kit/poster.ts sample match poster"
          loading="lazy"
          className="w-full max-w-[230px] h-auto rounded-xl border border-slate-700 shadow-xl"
        />
      ) : (
        <div className="w-[230px] aspect-[4/5] rounded-xl bg-[#0f172a] border border-slate-800 flex items-center justify-center text-xs text-[#94a3b8]">
          Rendering poster…
        </div>
      )}
      <button
        type="button"
        disabled={!blob}
        onClick={download}
        className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2"
      >
        <Download className="w-4 h-4" /> Download This Real PNG
      </button>
    </div>
  );
};

const InviteChapterPreview: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_MATCH_URL);
    } catch {}
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };
  return (
    <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-4 space-y-3 flex flex-col items-center text-center">
      <div className="w-40 rounded-[26px] border-2 border-slate-600 overflow-hidden aspect-[9/16] bg-[#0f172a] shadow-xl">
        <img
          src="/brand/mobile-app-ui.jpg"
          alt="Sports Ghuru match invite flow preview"
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="w-full space-y-2">
        <div className="text-xs font-extrabold text-[#f5c542] uppercase tracking-wider">
          SAMPLE · One-Link Squad Join
        </div>
        <button
          type="button"
          onClick={() => void copy()}
          className="w-full min-h-[44px] px-4 rounded-xl bg-[#0f172a] border border-cyan-400/50 text-cyan-200 font-bold text-sm inline-flex items-center justify-center gap-2"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Sample Link Copied!' : 'Copy Sample Match Link'}
        </button>
      </div>
    </div>
  );
};

const TurfSlotChapterPreview: React.FC = () => {
  const slots = ['6:00 AM', '7:00 AM', '6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM'];
  const [picked, setPicked] = useState('7:00 PM');
  return (
    <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <MapPin className="w-4 h-4 text-emerald-400" /> Anna Nagar Turf (SAMPLE)
        </div>
        <span className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-xs font-extrabold text-[#f5c542]">
          SAMPLE
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {slots.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setPicked(s)}
            className={`min-h-[44px] rounded-xl border text-sm font-bold transition-colors ${
              picked === s
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-[#0f172a] text-slate-200 border-slate-700 hover:border-cyan-400'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="px-3.5 py-2.5 rounded-xl bg-[#0f172a] border border-slate-800 text-xs text-[#94a3b8]">
        Selected sample slot: <strong className="text-emerald-300">{picked}</strong> (UPI pay flow staged — no real booking charged).
      </div>
    </div>
  );
};

const CoachBatchChapterPreview: React.FC = () => {
  const [rows, setRows] = useState([
    { name: 'Arjun S', present: true },
    { name: 'Karthik M', present: true },
    { name: 'Vignesh R', present: false },
    { name: 'Dinesh K', present: true },
  ]);
  const presentCount = rows.filter((r) => r.present).length;
  return (
    <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Users className="w-4 h-4 text-cyan-300" /> U-17 Batch Roll (SAMPLE)
        </div>
        <span className="text-xs font-extrabold text-emerald-300 tabular-nums">
          {presentCount}/{rows.length} Present
        </span>
      </div>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <button
            key={r.name}
            type="button"
            onClick={() =>
              setRows((prev) =>
                prev.map((x, idx) => (idx === i ? { ...x, present: !x.present } : x))
              )
            }
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0f172a] border border-slate-800 flex items-center justify-between text-sm"
          >
            <span className="font-semibold text-white">{r.name} (Sample)</span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                r.present
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-amber-400/20 text-amber-300'
              }`}
            >
              {r.present ? 'Present' : 'Absent'}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

const NewsChapterPreview: React.FC = () => {
  const [ta, setTa] = useState(false);
  return (
    <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-xs font-extrabold text-emerald-300">
          {ta ? 'தமிழ் பதிப்பு' : 'ENGLISH EDITION'}
        </span>
        <button
          type="button"
          onClick={() => setTa((v) => !v)}
          className="min-h-[40px] px-3 rounded-xl bg-[#0f172a] border border-cyan-400/45 text-xs font-bold text-cyan-200 inline-flex items-center gap-1.5"
        >
          <Languages className="w-3.5 h-3.5" /> {ta ? 'EN' : 'தமிழ்'}
        </button>
      </div>
      <div className="space-y-1.5">
        <div className="text-lg font-bold text-white leading-snug">
          {ta
            ? 'சென்னை மாவட்டக் கோப்பை — இறுதிப் போட்டி அட்டவணை வெளியீடு (SAMPLE)'
            : 'Chennai District Cup — Final Fixtures Published (SAMPLE)'}
        </div>
        <p className="text-sm text-[#94a3b8]">
          {ta
            ? 'ஆசிரியர் சரிபார்த்த செய்திகள் மட்டுமே — நேரடித் திருத்தக் கட்டுப்பாடுகளுடன்.'
            : 'Editor-verified manual newsroom with bilingual EN/Tamil publishing & source attribution.'}
        </p>
      </div>
    </div>
  );
};

export const RealChapterView: React.FC<{
  ch: FeatureChapterItem;
  onJumpToDemos: () => void;
}> = ({ ch, onJumpToDemos }) => {
  const [studioOpen, setStudioOpen] = useState(false);
  const [inningsIdx, setInningsIdx] = useState(0);

  switch (ch.id) {
    case 'live-scoring':
      return (
        <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-3 max-h-[380px] overflow-y-auto">
          <Suspense fallback={VIEW_LOADING}>
            <CricketScorecardView
              match={SAMPLE_CRICKET_MATCH}
              selectedInnings={inningsIdx}
              onSelectInnings={setInningsIdx}
              onInspectPlayer={() => {}}
            />
          </Suspense>
        </div>
      );

    case 'tournaments':
      return (
        <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Trophy className="w-4 h-4 text-[#f5c542]" /> {SAMPLE_TOURNAMENT.name}
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-xs font-extrabold text-[#f5c542]">
              SAMPLE
            </span>
          </div>
          <div className="space-y-2">
            {SAMPLE_TOURNAMENT.fixtures.map((f) => (
              <div
                key={`${f.team1Name}-${f.team2Name}`}
                className="p-3 rounded-xl bg-[#0f172a] border border-slate-800 flex items-center justify-between text-sm gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">
                    {f.team1Name} vs {f.team2Name}
                  </div>
                  <div className="text-xs text-[#94a3b8]">
                    {f.timeLabel} · {f.venue}
                  </div>
                </div>
                <span className="text-xs font-extrabold text-emerald-300 tabular-nums shrink-0">
                  {f.team1Score} / {f.team2Score}
                </span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            className="w-full min-h-[44px] rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" /> Open Tournament Poster Studio
          </button>
          <TournamentPosterStudio
            isOpen={studioOpen}
            onClose={() => setStudioOpen(false)}
            tournament={SAMPLE_TOURNAMENT}
            defaultTemplate="CHAMPION"
          />
        </div>
      );

    case 'invitations':
      return <InviteChapterPreview />;

    case 'posters':
      return <PosterChapterPreview />;

    case 'mvp-points':
      return (
        <MvpRaceCard
          match={SAMPLE_CRICKET_MATCH}
          onSharePersonalCard={() => {
            document
              .getElementById('scorecards')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />
      );

    case 'athlete-passport':
      return (
        <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-4">
          <AvatarReactions avatarUrl={ORIGINAL_SAMPLE_CREST_URL} name="Sample Athlete" />
        </div>
      );

    case 'academies':
      return (
        <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
              Chennai Trials Directory
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-xs font-extrabold text-[#f5c542]">
              SAMPLE
            </span>
          </div>
          <div className="text-lg font-bold text-white">Multi-Sport Academy Trial Card</div>
          <p className="text-sm text-[#94a3b8]">
            Verified trial booking flow with masked guardian phone, status tracking &amp; instant WhatsApp confirmation.
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-bold text-slate-200">
            <span className="px-2.5 py-1 rounded-lg bg-[#0f172a] border border-slate-800 inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-cyan-300" /> U-13 / U-17 Trials
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#0f172a] border border-slate-800 inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Chennai Zones
            </span>
          </div>
        </div>
      );

    case 'turfs':
      return <TurfSlotChapterPreview />;

    case 'coach-portal':
      return <CoachBatchChapterPreview />;

    case 'scorer-earnings':
      return (
        <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-5 space-y-3">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-xs font-extrabold text-[#f5c542]">
            STAGED · COMING SOON
          </span>
          <div className="text-lg font-bold text-white">Match Scorer Assignments</div>
          <p className="text-sm text-[#94a3b8]">
            Transparent per-match booking status and UPI payout workflow staged for mobile launch. No fabricated earnings figures shown.
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
              <div className="text-[#94a3b8]">Status</div>
              <div className="font-bold text-emerald-300 mt-0.5">Staged</div>
            </div>
            <div className="p-3 rounded-xl bg-[#0f172a] border border-slate-800">
              <div className="text-[#94a3b8]">Payout Mode</div>
              <div className="font-bold text-white mt-0.5">UPI Option</div>
            </div>
          </div>
        </div>
      );

    case 'sports-news':
      return <NewsChapterPreview />;

    case 'celebrations':
    default:
      return (
        <div
          className="rounded-2xl border border-[#f5c542]/35 p-6 space-y-4 text-center"
          style={{ background: 'linear-gradient(145deg, #0d214a 0%, #060b19 55%, #072d28 100%)' }}
        >
          <div className="flex items-center justify-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#0b1220] border border-slate-700 flex items-center justify-center shadow-lg">
              <HeroObject kind="cricket-ball" size={44} />
            </div>
            <div className="w-20 h-20 rounded-2xl bg-[#f5c542]/15 border border-[#f5c542]/50 flex items-center justify-center shadow-xl">
              <HeroObject kind="trophy" size={52} />
            </div>
            <div className="w-16 h-16 rounded-2xl bg-[#0b1220] border border-slate-700 flex items-center justify-center shadow-lg">
              <HeroObject kind="football" size={44} />
            </div>
          </div>
          <div className="as-display-italic text-xl font-bold text-white uppercase">
            136 Kit Animations · 7 Clocks · Top 10 Hooks
          </div>
          <p className="text-xs text-[#94a3b8]">
            Exact Sports Ghuru WAAPI celebrations with EN/தமிழ் hero slams and tap-to-skip.
          </p>
          <button
            type="button"
            onClick={onJumpToDemos}
            className="min-h-[44px] px-5 rounded-xl bg-[#f5c542] hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" /> Launch Live Celebration Arena
          </button>
        </div>
      );
  }
};
