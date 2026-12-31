import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Download,
  ExternalLink,
  FileText,
  Languages,
  Maximize2,
  MessageCircle,
  Play,
  RefreshCw,
  Share2,
  Smartphone,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  calculateMvpPoints,
  generatePosterBlob,
  POSTER_DIMENSIONS,
  type PosterSize,
} from '../../animations/kit/poster.js';
import { buildOriginalCrestDataUrl } from '../../lib/starAvatars.js';
import { MvpRaceCard } from '../../components/matches/MvpRaceCard.js';
import {
  CricketWagonWheel,
  ScorecardExportBar,
} from '../../components/matches/ScorecardExportCard.js';
import { AfterMatchFinaleModal } from '../../components/animation/AfterMatchFinaleModal.js';
import { TournamentPosterStudio } from '../../components/tournaments/TournamentPosterStudio.js';
import {
  buildPosterDataForModel,
  SAMPLE_ATHLETICS_MATCH,
  SAMPLE_BASKETBALL_MATCH,
  SAMPLE_CHESS_MATCH,
  SAMPLE_CRICKET_MATCH,
  SAMPLE_FINALE_DATA,
  SAMPLE_FOOTBALL_MATCH,
  SAMPLE_HOCKEY_MATCH,
  SAMPLE_KABADDI_MATCH,
  SAMPLE_MATCH_URL,
  SAMPLE_RACKET_BADMINTON_MATCH,
  SAMPLE_RACKET_TENNIS_MATCH,
  SAMPLE_SWIMMING_MATCH,
  SAMPLE_TABLETENNIS_MATCH,
  SAMPLE_TOURNAMENT,
  SAMPLE_VOLLEYBALL_MATCH,
  SCORECARD_MODELS_9,
  type ScorecardModelId,
} from './appShowcaseSampleData.js';

// Lazy-load all 11 real sport ScorecardViews (covers all 12 sports; Badminton & Tennis share RacketScorecardView)
const CricketScorecardView = React.lazy(() =>
  import('../../components/scoring/cricket/CricketScorecardView.js').then((m) => ({
    default: m.CricketScorecardView,
  }))
);
const KabaddiScorecardView = React.lazy(() =>
  import('../../components/scoring/kabaddi/KabaddiScorecardView.js').then((m) => ({
    default: m.KabaddiScorecardView,
  }))
);
const FootballScorecardView = React.lazy(() =>
  import('../../components/scoring/football/FootballScorecardView.js').then((m) => ({
    default: m.FootballScorecardView,
  }))
);
const BasketballScorecardView = React.lazy(() =>
  import('../../components/scoring/basketball/BasketballScorecardView.js').then((m) => ({
    default: m.BasketballScorecardView,
  }))
);
const VolleyballScorecardView = React.lazy(() =>
  import('../../components/scoring/volleyball/VolleyballScorecardView.js').then((m) => ({
    default: m.VolleyballScorecardView,
  }))
);
const RacketScorecardView = React.lazy(() =>
  import('../../components/scoring/racket/RacketScorecardView.js').then((m) => ({
    default: m.RacketScorecardView,
  }))
);
const HockeyScorecardView = React.lazy(() =>
  import('../../components/scoring/hockey/HockeyScorecardView.js').then((m) => ({
    default: m.HockeyScorecardView,
  }))
);
const TableTennisScorecardView = React.lazy(() =>
  import('../../components/scoring/tabletennis/TableTennisScorecardView.js').then((m) => ({
    default: m.TableTennisScorecardView,
  }))
);
const AthleticsScorecardView = React.lazy(() =>
  import('../../components/scoring/athletics/AthleticsScorecardView.js').then((m) => ({
    default: m.AthleticsScorecardView,
  }))
);
const SwimmingScorecardView = React.lazy(() =>
  import('../../components/scoring/swimming/SwimmingScorecardView.js').then((m) => ({
    default: m.SwimmingScorecardView,
  }))
);
const ChessScorecardView = React.lazy(() =>
  import('../../components/scoring/chess/ChessScorecardView.js').then((m) => ({
    default: m.ChessScorecardView,
  }))
);

type SportChipId =
  | 'Cricket'
  | 'Kabaddi'
  | 'Football'
  | 'Basketball'
  | 'Volleyball'
  | 'Badminton'
  | 'Tennis'
  | 'Hockey'
  | 'Table Tennis'
  | 'Athletics'
  | 'Swimming'
  | 'Chess';

const SPORT_CHIPS: SportChipId[] = [
  'Cricket',
  'Kabaddi',
  'Football',
  'Basketball',
  'Volleyball',
  'Badminton',
  'Tennis',
  'Hockey',
  'Table Tennis',
  'Athletics',
  'Swimming',
  'Chess',
];

const POSTER_SIZE_OPTIONS: Array<{ id: PosterSize; label: string; px: string }> = [
  { id: 'portrait', label: 'Portrait', px: '1080×1350' },
  { id: 'square', label: 'Square', px: '1080×1080' },
  { id: 'story', label: 'Story 9:16', px: '1080×1920' },
];

const POSTER_MODEL_IDS: ScorecardModelId[] = [
  'result',
  'mvp',
  'milestone',
  'playing-xi',
  'toss',
  'passport',
];

const VIEW_FALLBACK = (
  <div className="min-h-[220px] flex items-center justify-center rounded-2xl bg-[#060b19] border border-slate-800 text-sm font-semibold text-slate-300">
    Loading real scorecard engine…
  </div>
);

export const ScorecardGalleryAndMvp: React.FC<{ onNotify: (source: string) => void }> = ({
  onNotify,
}) => {
  // Original Sports Ghuru athlete crests ONLY (zero third-party star faces or names)
  const publicStarChoices = useMemo(
    () => [
      { id: 'crest-blue', name: 'Diamond Blue', url: buildOriginalCrestDataUrl({ initials: 'AR', jersey: '07', primaryColor: '#1d4ed8', secondaryColor: '#06b6d4', haloColor: '#22d3ee' }) },
      { id: 'crest-emerald', name: 'Emerald XI', url: buildOriginalCrestDataUrl({ initials: 'VR', jersey: '18', primaryColor: '#047857', secondaryColor: '#10b981', haloColor: '#34d399' }) },
      { id: 'crest-gold', name: 'Champion Gold', url: buildOriginalCrestDataUrl({ initials: 'SK', jersey: '10', primaryColor: '#b45309', secondaryColor: '#f5c542', haloColor: '#fde047' }) },
      { id: 'crest-cyan', name: 'Spark Cyan', url: buildOriginalCrestDataUrl({ initials: 'DK', jersey: '24', primaryColor: '#0e7490', secondaryColor: '#2563eb', haloColor: '#38bdf8' }) },
    ],
    []
  );

  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [selectedModelId, setSelectedModelId] = useState<ScorecardModelId>('result');
  const [posterSize, setPosterSize] = useState<PosterSize>('portrait');
  const [selectedIconId, setSelectedIconId] = useState<string>('crest-blue');

  // Interactive MVP calculator anchored to real kit/poster calculateMvpPoints (1 run = 1 pt, 1 wicket = 10 pts)
  const [runs, setRuns] = useState(48);
  const [wickets, setWickets] = useState(3);

  // Exact blob-backed preview === exact downloaded PNG bytes!
  const [posterBlob, setPosterBlob] = useState<Blob | null>(null);
  const [posterUrl, setPosterUrl] = useState<string>('');
  const [posterBusy, setPosterBusy] = useState(false);
  const [posterError, setPosterError] = useState<string | null>(null);
  const [genMs, setGenMs] = useState<number | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  // Real modals for After-Match Finale & Tournament Poster Studio
  const [finaleOpen, setFinaleOpen] = useState(false);
  const [finaleEmbedded, setFinaleEmbedded] = useState(true);
  const [studioOpen, setStudioOpen] = useState(false);

  // Real 12-sport ScorecardView switcher
  const [activeSport, setActiveSport] = useState<SportChipId>('Cricket');
  const [cricketInningsIdx, setCricketInningsIdx] = useState(0);
  const [inspectedPlayer, setInspectedPlayer] = useState<{ name: string; team: string } | null>(
    null
  );

  const ta = lang === 'ta';
  const chosenAvatar = useMemo(
    () => publicStarChoices.find((a) => a.id === selectedIconId) || publicStarChoices[0],
    [publicStarChoices, selectedIconId]
  );

  const mvpBreakdown = useMemo(
    () => calculateMvpPoints({ runs, wickets }),
    [runs, wickets]
  );

  const activePosterModelId: ScorecardModelId = POSTER_MODEL_IDS.includes(selectedModelId)
    ? selectedModelId
    : 'result';

  const activeModelMeta =
    SCORECARD_MODELS_9.find((m) => m.id === selectedModelId) || SCORECARD_MODELS_9[0];

  const posterData = useMemo(
    () =>
      buildPosterDataForModel(activePosterModelId, {
        lang,
        avatarUrl: chosenAvatar?.url || publicStarChoices[0].url,
        iconLabel: chosenAvatar?.name || 'Original Crest',
        mvpRuns: runs,
        mvpWickets: wickets,
        mvpTotal: mvpBreakdown.total,
      }),
    [activePosterModelId, lang, chosenAvatar, runs, wickets, mvpBreakdown.total]
  );

  // Generate real PNG blob via kit/poster.ts — the preview IS the exact downloaded blob
  useEffect(() => {
    let cancelled = false;
    let localUrl = '';
    setPosterBusy(true);
    setPosterError(null);
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();

    generatePosterBlob(posterData, posterSize)
      .then((blob) => {
        if (cancelled) return;
        const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
        localUrl = URL.createObjectURL(blob);
        setPosterBlob(blob);
        setPosterUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return localUrl;
        });
        setGenMs(Math.round(t1 - t0));
      })
      .catch((err) => {
        if (cancelled) return;
        setPosterError(err?.message || 'Poster rendering failed. Please retry.');
        setPosterBlob(null);
      })
      .finally(() => {
        if (!cancelled) setPosterBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [posterData, posterSize, retryTick]);

  // Cleanup final object URL on unmount
  useEffect(() => {
    return () => {
      if (posterUrl) URL.revokeObjectURL(posterUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const downloadExactPreviewBlob = () => {
    if (!posterBlob) return;
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const filename = `sports-ghuru-${activePosterModelId}-${posterSize}-${lang}.png`;
    const url = URL.createObjectURL(posterBlob);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setDownloadToast(
        isOffline
          ? `Saved offline (${filename}) — exact preview match.`
          : `Downloaded ${filename} (${POSTER_DIMENSIONS[posterSize].width}×${POSTER_DIMENSIONS[posterSize].height}px) — pixel-identical to preview.`
      );
      window.setTimeout(() => setDownloadToast(null), 4000);
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
  };

  const shareExactPreviewBlob = async () => {
    if (!posterBlob) return;
    const filename = `sports-ghuru-${activePosterModelId}-${posterSize}-${lang}.png`;
    const file = new File([posterBlob], filename, { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({
          files: [file],
          title: posterData.title,
          text: `${posterData.title} — Sports Ghuru (SAMPLE) ${SAMPLE_MATCH_URL}`,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    downloadExactPreviewBlob();
  };

  const shareToWhatsApp = () => {
    const text = [
      `🏆 ${posterData.title} (SAMPLE)`,
      posterData.scoreLine ? `${posterData.scoreLine}` : '',
      `MVP Points: ${mvpBreakdown.total} (${runs}×1 + ${wickets}×10)`,
      `Preview all 9 poster models: ${SAMPLE_MATCH_URL}`,
    ]
      .filter(Boolean)
      .join('\n');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const printA4FromExactBlob = () => {
    if (!posterUrl) return;
    const win = window.open('', '_blank', 'width=900,height=1100');
    if (!win) {
      setDownloadToast('Popup blocked — please allow popups to export A4 PDF.');
      return;
    }
    win.document.write(
      `<!doctype html><html><head><title>${posterData.title} — Sports Ghuru A4</title><style>@page{size:A4 portrait;margin:10mm}body{margin:0;background:#060b19;display:flex;justify-content:center;align-items:center;min-height:100vh}img{max-width:100%;max-height:95vh;height:auto}@media print{body{background:#fff}}</style></head><body><img src="${posterUrl}" onload="window.print()" /></body></html>`
    );
    win.document.close();
  };

  const renderRealSportScorecard = () => {
    switch (activeSport) {
      case 'Cricket':
        return (
          <div className="space-y-4">
            <CricketScorecardView
              match={SAMPLE_CRICKET_MATCH}
              selectedInnings={cricketInningsIdx}
              onSelectInnings={setCricketInningsIdx}
              onInspectPlayer={(player, teamName) =>
                setInspectedPlayer({ name: player?.playerName || 'Player', team: teamName })
              }
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7">
                <ScorecardExportBar match={SAMPLE_CRICKET_MATCH} />
              </div>
              <div className="lg:col-span-5">
                <CricketWagonWheel shotZones={SAMPLE_CRICKET_MATCH.shotZones} />
              </div>
            </div>
          </div>
        );
      case 'Kabaddi':
        return <KabaddiScorecardView match={SAMPLE_KABADDI_MATCH} activeEvents={[]} />;
      case 'Football':
        return <FootballScorecardView match={SAMPLE_FOOTBALL_MATCH} activeEvents={[]} />;
      case 'Basketball':
        return <BasketballScorecardView match={SAMPLE_BASKETBALL_MATCH} activeEvents={[]} />;
      case 'Volleyball':
        return <VolleyballScorecardView match={SAMPLE_VOLLEYBALL_MATCH} activeEvents={[]} />;
      case 'Badminton':
        return <RacketScorecardView match={SAMPLE_RACKET_BADMINTON_MATCH} />;
      case 'Tennis':
        return <RacketScorecardView match={SAMPLE_RACKET_TENNIS_MATCH} />;
      case 'Hockey':
        return <HockeyScorecardView match={SAMPLE_HOCKEY_MATCH} />;
      case 'Table Tennis':
        return <TableTennisScorecardView match={SAMPLE_TABLETENNIS_MATCH} />;
      case 'Athletics':
        return <AthleticsScorecardView match={SAMPLE_ATHLETICS_MATCH} />;
      case 'Swimming':
        return <SwimmingScorecardView match={SAMPLE_SWIMMING_MATCH} />;
      case 'Chess':
        return <ChessScorecardView match={SAMPLE_CHESS_MATCH} />;
    }
  };

  return (
    <div className="space-y-10 text-base">
      {/* SECTION HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-xs font-extrabold uppercase tracking-wider text-amber-300">
            <Award className="w-4 h-4" /> Real Engines · Zero Mock Cards
          </div>
          <h2 className="text-[28px] sm:text-[36px] font-bold tracking-tight text-white font-['Oswald'] uppercase leading-tight">
            {ta ? '9 போஸ்டர் மாடல்கள் & 12 விளையாட்டு ஸ்கோர்கார்டுகள்' : '9 Scorecard & Poster Models + Live MVP'}
          </h2>
          <p className="text-base text-[#94a3b8] leading-relaxed">
            {ta
              ? 'பார்க்கும் படமும் பதிவிறக்கும் PNG-யும் 100% ஒரே real kit/poster.ts வெளியீடு — SAMPLE டேட்டா மட்டும்.'
              : 'Every preview below is rendered directly by our real repo engines (kit/poster.ts, ScorecardExportBar, AfterMatchFinaleModal, TournamentPosterStudio, MvpRaceCard & 11 sport ScorecardViews). The PNG you download is the exact preview blob.'}
          </p>
        </div>

        {/* EN / தமிழ் Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
            className="min-h-[44px] px-4 rounded-xl bg-[#0f172a] border border-cyan-400/40 text-sm font-bold text-cyan-200 inline-flex items-center gap-2 hover:bg-slate-800 transition-colors"
            aria-label="Toggle English or Tamil scorecard labels"
          >
            <Languages className="w-4 h-4" />
            {ta ? 'English-க்கு மாற்று' : 'தமிழ்-க்கு மாற்று'}
          </button>
          <span className="px-3 py-2 rounded-xl bg-amber-400/15 border border-amber-400/40 text-xs font-extrabold text-amber-300">
            SAMPLE
          </span>
        </div>
      </div>

      {/* 1. REAL 9-MODEL STUDIO (Preview === Exact Downloaded PNG Blob) */}
      <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-['Oswald'] uppercase tracking-wide">
              {ta ? '1. 9 போஸ்டர் & ஸ்கோர்கார்டு மாடல்கள்' : '1. All 9 Models — Real Engine Selector'}
            </h3>
            <p className="text-sm text-[#94a3b8]">
              Preview pixels = downloaded PNG bytes · QR points to <code className="text-cyan-300">/app</code> · zero private phone/email
            </p>
          </div>
          {genMs !== null && !posterBusy && (
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-xs font-bold text-emerald-300 tabular-nums">
              Generated in {genMs}ms
            </span>
          )}
        </div>

        {/* 9 Model Buttons (keyboard navigable) */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          role="tablist"
          aria-label="9 Scorecard and Poster Models"
        >
          {SCORECARD_MODELS_9.map((m) => {
            const active = selectedModelId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedModelId(m.id);
                  if (POSTER_MODEL_IDS.includes(m.id)) {
                    setPosterSize(m.defaultSize);
                  } else if (m.id === 'finale') {
                    setFinaleEmbedded(true);
                    setFinaleOpen(true);
                  } else if (m.id === 'series') {
                    setStudioOpen(true);
                  }
                }}
                className={`min-h-[68px] p-3.5 rounded-2xl border text-left transition-colors flex flex-col justify-between gap-1 ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-400 text-white'
                    : 'bg-[#060b19] border-slate-700/80 text-slate-200 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-300 tracking-wider">
                    {m.badge}
                  </span>
                  <span className="text-xs font-semibold text-cyan-300 truncate">{m.engine}</span>
                </div>
                <div className="text-base font-bold leading-snug">
                  {ta ? m.labelTa : m.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Real Engine Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2 border-t border-slate-800">
          {/* Left: Real Canvas PNG Preview (exact blob === download) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-[#060b19] border border-slate-700/80 p-3 sm:p-4 flex flex-col items-center justify-center min-h-[380px] relative">
              {posterBusy && (
                <div className="absolute inset-0 z-10 bg-[#060b19]/80 rounded-2xl flex flex-col items-center justify-center gap-2 text-sm font-bold text-cyan-200">
                  <RefreshCw className="w-6 h-6 animate-spin" />
                  Rendering real PNG via kit/poster.ts…
                </div>
              )}

              {posterError ? (
                <div className="text-center space-y-3 p-6">
                  <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
                  <p className="text-sm text-red-200 font-semibold">{posterError}</p>
                  <button
                    type="button"
                    onClick={() => setRetryTick((t) => t + 1)}
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm inline-flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" /> Retry Poster Render
                  </button>
                </div>
              ) : posterUrl ? (
                <div className="w-full max-w-[360px] mx-auto rounded-2xl overflow-hidden border border-slate-600 shadow-2xl">
                  <img
                    src={posterUrl}
                    alt={`${activeModelMeta.label} generated by kit/poster.ts at ${POSTER_DIMENSIONS[posterSize].width} by ${POSTER_DIMENSIONS[posterSize].height}`}
                    className="w-full h-auto block"
                  />
                </div>
              ) : null}
            </div>

            {downloadToast && (
              <div
                role="status"
                className="px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-sm font-semibold text-emerald-200 flex items-center gap-2"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>{downloadToast}</span>
              </div>
            )}
          </div>

          {/* Right: Controls (Size, Original Crest, Actions, Launchers) */}
          <div className="lg:col-span-6 space-y-5">
            {/* Output Size Selector */}
            <div className="space-y-2">
              <div className="text-sm font-bold text-white">
                {ta ? 'அளவு தேர்வு' : 'Poster Size (Pixel-Matched Export)'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {POSTER_SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPosterSize(opt.id)}
                    className={`min-h-[52px] px-2.5 py-2 rounded-xl border text-center transition-colors ${
                      posterSize === opt.id
                        ? 'bg-emerald-500/20 border-emerald-400 text-white'
                        : 'bg-[#060b19] border-slate-700 text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="text-sm font-bold">{opt.label}</div>
                    <div className="text-xs text-amber-300 tabular-nums">{opt.px}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Original Crest Picker (Proves Same Crest Inside PNG) */}
            <div className="space-y-2">
              <div className="text-sm font-bold text-white">
                {ta ? 'ஒரிஜினல் கிரெஸ்ட் (PNG-இல் உடனே மாறும்)' : 'Original Athlete Crest (Updates Preview & PNG)'}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {publicStarChoices.map((av) => {
                  const active = av.id === selectedIconId;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setSelectedIconId(av.id)}
                      aria-label={`Use ${av.name} crest in poster`}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-transform ${
                        active
                          ? 'border-amber-400 scale-105'
                          : 'border-slate-700 hover:border-cyan-400/70'
                      }`}
                    >
                      <img
                        src={av.url}
                        alt={av.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#94a3b8]">
                Selected: <strong className="text-amber-300">{chosenAvatar?.name}</strong> — rendered straight into the downloaded PNG. Upload your own photo in Create Your Avatar below!
              </p>
            </div>

            {/* Download & Share Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={posterBusy || !posterBlob}
                onClick={downloadExactPreviewBlob}
                aria-label={`Download ${activeModelMeta.label} PNG ${POSTER_DIMENSIONS[posterSize].width}x${POSTER_DIMENSIONS[posterSize].height}`}
                className="min-h-[48px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download PNG ({POSTER_DIMENSIONS[posterSize].width}×{POSTER_DIMENSIONS[posterSize].height})
              </button>
              <button
                type="button"
                disabled={posterBusy || !posterUrl}
                onClick={printA4FromExactBlob}
                aria-label={`Export ${activeModelMeta.label} as A4 PDF print`}
                className="min-h-[48px] px-4 rounded-xl bg-[#060b19] hover:bg-slate-800 border border-slate-600 disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <FileText className="w-4 h-4 text-cyan-300" />
                A4 PDF Print
              </button>
              <button
                type="button"
                disabled={posterBusy || !posterBlob}
                onClick={() => void shareExactPreviewBlob()}
                className="min-h-[48px] px-4 rounded-xl bg-[#060b19] hover:bg-slate-800 border border-slate-600 disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Share2 className="w-4 h-4 text-emerald-300" />
                Share PNG
              </button>
              <button
                type="button"
                onClick={shareToWhatsApp}
                className="min-h-[48px] px-4 rounded-xl bg-[#060b19] hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Share
              </button>
            </div>

            {/* Real Interactive Modal Launchers */}
            <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setFinaleEmbedded(false);
                  setFinaleOpen(true);
                }}
                className="min-h-[52px] px-4 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/45 text-amber-200 font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                Play After-Match Finale
              </button>
              <button
                type="button"
                onClick={() => setStudioOpen(true)}
                className="min-h-[52px] px-4 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-cyan-200 font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4 text-cyan-300" />
                Open Tournament Poster Studio
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. EMBEDDED AFTER-MATCH FINALE CEREMONY (Phone Frame Preview) */}
      <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-['Oswald'] uppercase tracking-wide">
              {ta ? '2. போட்டி முடிவு விழா (After-Match Finale)' : '2. After-Match Finale Ceremony (Real Modal)'}
            </h3>
            <p className="text-sm text-[#94a3b8]">
              Trophy → Winner Slam (EN/TA) → MVP Count-Up → 1080×1350 Scorecard PNG via <code className="text-cyan-300">AfterMatchFinaleModal</code>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setFinaleEmbedded(true);
                setFinaleOpen(true);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2"
            >
              <Smartphone className="w-4 h-4" /> Play in Phone Frame
            </button>
            <button
              type="button"
              onClick={() => {
                setFinaleEmbedded(false);
                setFinaleOpen(true);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#060b19] hover:bg-slate-800 border border-amber-400/50 text-amber-300 font-bold text-sm inline-flex items-center gap-2"
            >
              <Maximize2 className="w-4 h-4" /> Full-Screen Takeover
            </button>
          </div>
        </div>

        {finaleOpen && finaleEmbedded ? (
          <div className="mx-auto max-w-[400px] min-h-[640px] rounded-[34px] border-4 border-slate-700 bg-[#060b19] overflow-hidden relative shadow-2xl">
            <AfterMatchFinaleModal
              open={true}
              data={SAMPLE_FINALE_DATA}
              embedded={true}
              onClose={() => setFinaleOpen(false)}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setFinaleEmbedded(true);
              setFinaleOpen(true);
            }}
            className="w-full rounded-2xl border border-[#f5c542]/45 hover:border-[#f5c542] text-left p-6 sm:p-8 transition-all flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl"
            style={{ background: 'linear-gradient(125deg, #271a05 0%, #060b19 52%, #052e27 100%)' }}
          >
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              <div className="w-20 h-20 rounded-3xl bg-[#f5c542]/15 border border-[#f5c542]/50 flex items-center justify-center shrink-0 shadow-[0_0_40px_rgba(245,197,66,0.28)]">
                <Trophy className="w-10 h-10 text-[#f5c542]" />
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#f5c542]">
                  SAMPLE · 3-Phase Finale Experience
                </div>
                <div className="as-display-italic text-2xl sm:text-3xl font-bold text-white uppercase leading-tight">
                  Chennai XI Won by 14 Runs · MVP 88 pts
                </div>
                <p className="text-sm text-[#94a3b8]">
                  Phase 1: Trophy &amp; Winner Slam (EN/TA) → Phase 2: MVP Points Count-Up → Phase 3: 1080×1350 Scorecard PNG
                </p>
              </div>
            </div>
            <span className="min-h-[48px] px-6 rounded-xl bg-[#f5c542] hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shrink-0">
              <Play className="w-4 h-4 fill-current" /> Launch Finale
            </span>
          </button>
        )}
      </div>

      {/* 3. REAL MVP ARITHMETIC + REAL MvpRaceCard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-6 space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-1">
              <Sparkles className="w-4 h-4" /> Real kit/poster calculateMvpPoints
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-['Oswald'] uppercase">
              {ta ? '3. வெளிப்படையான MVP கணக்கீடு' : '3. Zero-Guesswork MVP Points'}
            </h3>
            <p className="text-sm text-[#94a3b8]">
              Adjust runs &amp; wickets — updates both the arithmetic below and the downloaded MVP poster PNG live.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="rounded-2xl bg-[#060b19] border border-slate-700 p-4 space-y-2 block">
              <div className="flex justify-between text-sm font-bold">
                <span className="text-slate-200">{ta ? 'ரன்கள்' : 'Runs'} (×1 pt)</span>
                <span className="text-emerald-300 tabular-nums">{runs}</span>
              </div>
              <input
                type="range"
                min={0}
                max={120}
                value={runs}
                onChange={(e) => {
                  setRuns(Number(e.target.value));
                  setSelectedModelId('mvp');
                }}
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="rounded-2xl bg-[#060b19] border border-slate-700 p-4 space-y-2 block">
              <div className="flex justify-between text-sm font-bold">
                <span className="text-slate-200">{ta ? 'விக்கெட்' : 'Wickets'} (×10 pts)</span>
                <span className="text-amber-300 tabular-nums">{wickets}</span>
              </div>
              <input
                type="range"
                min={0}
                max={7}
                value={wickets}
                onChange={(e) => {
                  setWickets(Number(e.target.value));
                  setSelectedModelId('mvp');
                }}
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          {/* Exact Line-by-Line Sum */}
          <div className="rounded-2xl bg-[#060b19] border border-slate-800 divide-y divide-slate-800 px-4">
            {mvpBreakdown.lines.map((line) => (
              <div key={line.label} className="py-3 flex items-center justify-between text-sm">
                <span className="text-slate-200 font-semibold">{line.label}</span>
                <span className="font-bold text-emerald-300 tabular-nums">+{line.points} pts</span>
              </div>
            ))}
            <div className="py-3.5 flex items-center justify-between text-base">
              <span className="font-bold text-white">{ta ? 'மொத்த MVP புள்ளிகள்' : 'Total (Exact Sum)'}</span>
              <span className="text-xl font-black text-amber-300 tabular-nums">
                {mvpBreakdown.total} pts
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNotify('scorecards_mvp_cta')}
            className="w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm"
          >
            Notify Me When Mobile App Launches
          </button>
        </div>

        {/* Real MvpRaceCard reading SAMPLE_CRICKET_MATCH via @sports-ghuru/shared */}
        <div className="lg:col-span-6 space-y-3">
          <MvpRaceCard
            match={SAMPLE_CRICKET_MATCH}
            onSharePersonalCard={() => {
              setSelectedModelId('mvp');
              setPosterSize('portrait');
              document
                .getElementById('scorecards')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
          <p className="text-xs text-[#94a3b8] px-1">
            Rendered directly by <code className="text-cyan-300">MvpRaceCard.tsx</code> using{' '}
            <code className="text-amber-300">extractCricketMvpRaceFromMatch</code> (SAMPLE data). Tap any player row for the full bottom-sheet breakdown.
          </p>
        </div>
      </div>

      {/* 4. REAL 12-SPORT SCORECARD VIEWS (11 real repo components) */}
      <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-['Oswald'] uppercase tracking-wide">
              {ta ? '4. 12 விளையாட்டு ஸ்கோர்கார்டுகள் (Real Views)' : '4. Live Sport Scorecard Views (All 12 Sports)'}
            </h3>
            <p className="text-sm text-[#94a3b8]">
              Switch sport chips to mount the exact production <code className="text-cyan-300">*ScorecardView.tsx</code> component with Chennai SAMPLE data (4s/6s/SR &amp; O/M/R/W/Econ visible at 360px).
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-xs font-extrabold text-amber-300">
            {activeSport === 'Badminton' || activeSport === 'Tennis'
              ? 'RacketScorecardView.tsx'
              : `${activeSport.replace(/\s+/g, '')}ScorecardView.tsx`}
          </span>
        </div>

        {/* Sport Filter Chips */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Select sport scorecard view"
        >
          {SPORT_CHIPS.map((sp) => (
            <button
              key={sp}
              type="button"
              role="tab"
              aria-selected={activeSport === sp}
              onClick={() => {
                setActiveSport(sp);
                setInspectedPlayer(null);
              }}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold border transition-colors ${
                activeSport === sp
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-[#060b19] text-slate-200 border-slate-700 hover:border-cyan-400/60'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>

        {inspectedPlayer && (
          <div className="px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-400/35 text-sm text-cyan-200 flex items-center justify-between">
            <span>
              SAMPLE athlete tap: <strong>{inspectedPlayer.name}</strong> ({inspectedPlayer.team})
            </span>
            <button
              type="button"
              onClick={() => setInspectedPlayer(null)}
              className="text-xs font-bold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <Suspense fallback={VIEW_FALLBACK}>{renderRealSportScorecard()}</Suspense>
      </div>

      {/* Full-Screen After-Match Finale Portal */}
      {finaleOpen && !finaleEmbedded && (
        <AfterMatchFinaleModal
          open={true}
          data={SAMPLE_FINALE_DATA}
          embedded={false}
          onClose={() => setFinaleOpen(false)}
        />
      )}

      {/* Real Tournament Poster Studio (6 templates, Story & Square, QR) */}
      <TournamentPosterStudio
        isOpen={studioOpen}
        onClose={() => setStudioOpen(false)}
        tournament={SAMPLE_TOURNAMENT}
        defaultTemplate="CHAMPION"
      />
    </div>
  );
};
