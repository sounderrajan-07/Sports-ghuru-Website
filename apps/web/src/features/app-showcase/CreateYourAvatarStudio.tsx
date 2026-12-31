import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Download,
  Languages,
  Lock,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  AvatarReactions,
  generatePosterBlob,
  type AvatarReaction,
} from '../../animations/kit/index.js';
import {
  buildOriginalCrestDataUrl,
  ORIGINAL_SAMPLE_CREST_URL,
} from '../../lib/starAvatars.js';
import { EXACT_12_SPORTS, trackShowcaseEvent } from './appShowcaseData.js';

type StartMode = 'sample' | 'upload' | 'initials';
type HaloId = 'blue' | 'cyan' | 'emerald' | 'gold';

const HALO_OPTIONS: Array<{ id: HaloId; label: string; hex: string }> = [
  { id: 'blue', label: 'Diamond Blue', hex: '#2563eb' },
  { id: 'cyan', label: 'Spark Cyan', hex: '#06b6d4' },
  { id: 'emerald', label: 'Pitch Emerald', hex: '#10b981' },
  { id: 'gold', label: 'MVP Gold', hex: '#f5c542' },
];

const TEAM_COLOURS = ['#0f172a', '#1d4ed8', '#047857', '#b45309', '#7c3aed', '#be123c'];
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

function getInitialsFromName(name: string): string {
  const parts = String(name || 'SG').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
  return (parts[0] || 'SG').slice(0, 2).toUpperCase();
}

/**
 * Redraws a user-selected image onto an off-screen square canvas.
 * Side effect: strips ALL EXIF/GPS metadata client-side!
 * Zero face recognition, zero biometric templates, zero network uploads.
 */
function renderFramedAvatarDataUrl(params: {
  sourceImg: HTMLImageElement;
  zoom: number;
  offsetX: number;
  offsetY: number;
  rotateDeg: number;
  haloHex: string;
  teamHex: string;
}): string {
  const SIZE = 512;
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  grad.addColorStop(0, params.teamHex);
  grad.addColorStop(0.6, '#060b19');
  grad.addColorStop(1, params.haloHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Circular clip frame
  ctx.save();
  ctx.beginPath();
  ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 22, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  // Manual framing transform (no face recognition)
  const iw = params.sourceImg.naturalWidth || 1;
  const ih = params.sourceImg.naturalHeight || 1;
  const coverScale = Math.max(SIZE / iw, SIZE / ih) * params.zoom;

  ctx.translate(SIZE / 2 + params.offsetX * 2, SIZE / 2 + params.offsetY * 2);
  ctx.rotate((params.rotateDeg * Math.PI) / 180);
  ctx.drawImage(
    params.sourceImg,
    (-iw * coverScale) / 2,
    (-ih * coverScale) / 2,
    iw * coverScale,
    ih * coverScale
  );
  ctx.restore();

  // Diamond Spark halo ring
  ctx.strokeStyle = params.haloHex;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 18, 0, Math.PI * 2);
  ctx.stroke();

  return canvas.toDataURL('image/png');
}

export const CreateYourAvatarStudio: React.FC<{ onNotify: (source: string) => void }> = ({
  onNotify,
}) => {
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const ta = lang === 'ta';

  const [mode, setMode] = useState<StartMode>('sample');
  const [rawImageUrl, setRawImageUrl] = useState<string>('');
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);

  // Manual framing (drag / sliders — NO face recognition)
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [rotateDeg, setRotateDeg] = useState(0);
  const [guideMode, setGuideMode] = useState<'circle' | 'poster'>('circle');
  const dragRef = useRef<{ active: boolean; x: number; y: number; ox: number; oy: number }>({
    active: false,
    x: 0,
    y: 0,
    ox: 0,
    oy: 0,
  });

  // Style options
  const [haloId, setHaloId] = useState<HaloId>('cyan');
  const [teamHex, setTeamHex] = useState('#1d4ed8');
  const [jerseyNumber, setJerseyNumber] = useState('07');
  const [displayName, setDisplayName] = useState('Arjun S (Sample)');
  const [sport, setSport] = useState<string>('Cricket');
  const [area, setArea] = useState('Chennai');

  // Consent & minor safety
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [isUnder18, setIsUnder18] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);

  // Reactions & export blob (preview === downloaded PNG bytes)
  const [lastReaction, setLastReaction] = useState<AvatarReaction | null>(null);
  const [posterBlob, setPosterBlob] = useState<Blob | null>(null);
  const [posterUrl, setPosterUrl] = useState('');
  const [posterBusy, setPosterBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const haloHex = HALO_OPTIONS.find((h) => h.id === haloId)?.hex || '#06b6d4';

  // Auto-clear uploaded demo object URL on unmount (zero retention)
  useEffect(() => {
    return () => {
      if (rawImageUrl) URL.revokeObjectURL(rawImageUrl);
    };
  }, [rawImageUrl]);

  // Load Image element whenever rawImageUrl changes
  useEffect(() => {
    if (!rawImageUrl) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      setLoadedImg(img);
      setUploadError(null);
      setLoadingFile(false);
    };
    img.onerror = () => {
      setLoadedImg(null);
      setLoadingFile(false);
      setUploadError(
        ta
          ? 'படத்தை படிக்க முடியவில்லை. வேறு JPG/PNG/WebP படத்தை தேர்வு செய்யுங்கள்.'
          : 'Could not read that image. Please try another JPG, PNG, or WebP file.'
      );
    };
    img.src = rawImageUrl;
  }, [rawImageUrl, ta]);

  // Compute current avatar data URL (EXIF stripped via canvas redraw for uploads!)
  const framedAvatarUrl = useMemo(() => {
    if (mode === 'upload' && loadedImg) {
      return renderFramedAvatarDataUrl({
        sourceImg: loadedImg,
        zoom,
        offsetX,
        offsetY,
        rotateDeg,
        haloHex,
        teamHex,
      });
    }
    if (mode === 'initials') {
      return buildOriginalCrestDataUrl({
        initials: getInitialsFromName(displayName),
        jersey: jerseyNumber.replace(/\D/g, '').slice(0, 2),
        primaryColor: teamHex,
        secondaryColor: '#060b19',
        haloColor: haloHex,
      });
    }
    return buildOriginalCrestDataUrl({
      initials: getInitialsFromName(displayName),
      jersey: jerseyNumber.replace(/\D/g, '').slice(0, 2) || '07',
      primaryColor: teamHex,
      secondaryColor: '#10b981',
      haloColor: haloHex,
    });
  }, [mode, loadedImg, zoom, offsetX, offsetY, rotateDeg, haloHex, teamHex, displayName, jerseyNumber]);

  // Build exact 1080×1350 PNG preview === downloaded PNG blob via kit/poster.ts
  useEffect(() => {
    let cancelled = false;
    setPosterBusy(true);
    const safeName = displayName.trim() || 'Sample Athlete';
    const safeJersey = jerseyNumber.replace(/\D/g, '').slice(0, 2);

    generatePosterBlob(
      {
        title: ta ? 'என் விளையாட்டு பாஸ்போர்ட்' : 'My Athlete Passport Card',
        subtitle: `${sport}${area.trim() ? ` · ${area.trim()}` : ''} · SAMPLE DEMO`,
        playerName: safeName,
        avatarUrl: framedAvatarUrl,
        iconLabel: safeJersey ? `Jersey #${safeJersey}` : 'Custom Avatar',
        teamName: area.trim() ? `${area.trim()} Squad (Sample)` : 'Chennai Squad (Sample)',
        teamColour: haloHex,
        scoreLine: `${sport.toUpperCase()}${safeJersey ? ` · #${safeJersey}` : ''}`,
        stats: [
          { label: 'Sport', value: sport },
          { label: 'Jersey', value: safeJersey ? `#${safeJersey}` : '—' },
          { label: 'Mode', value: 'SAMPLE' },
        ],
        badges: ['SAMPLE', 'YOUR AVATAR', 'NO UPLOAD'],
        handle: 'sports-ghuru.app/app',
        footer: ta
          ? 'SAMPLE · டெமோ படம் போனிலேயே இருக்கும்'
          : 'SAMPLE DEMO · Photo stays on your device · EXIF stripped',
      },
      'portrait'
    )
      .then((blob) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        setPosterBlob(blob);
        setPosterUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setPosterBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [framedAvatarUrl, displayName, sport, area, jerseyNumber, haloHex, ta]);

  useEffect(() => {
    return () => {
      if (posterUrl) URL.revokeObjectURL(posterUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME.includes(file.type)) {
      setUploadError(
        ta
          ? 'JPG, PNG அல்லது WebP படத்தை மட்டுமே பதிவேற்றவும்.'
          : 'Only JPG, PNG, or WebP images are supported.'
      );
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError(
        ta
          ? 'படம் 8 MB-ஐ விட குறைவாக இருக்க வேண்டும்.'
          : 'Image must be 8 MB or smaller.'
      );
      return;
    }

    setLoadingFile(true);
    setUploadError(null);
    setRawImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setMode('upload');
    setZoom(1.1);
    setOffsetX(0);
    setOffsetY(0);
    setRotateDeg(0);
    trackShowcaseEvent('avatar_demo_local_pick', { has_file: true });
  };

  const resetAll = () => {
    setRawImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setMode('sample');
    setZoom(1.1);
    setOffsetX(0);
    setOffsetY(0);
    setRotateDeg(0);
    setUploadError(null);
    setConsentError(null);
    setPermissionChecked(false);
    setIsUnder18(false);
    setGuardianName('');
    setGuardianConsent(false);
  };

  const validateConsent = (): boolean => {
    if (mode === 'upload' && !permissionChecked) {
      setConsentError(
        ta
          ? 'தொடர புகைப்பட அனுமதி பெட்டியை டிக் செய்யுங்கள்.'
          : 'Please tick the permission checkbox confirming this is your photo.'
      );
      return false;
    }
    if (isUnder18 && (!guardianName.trim() || !guardianConsent)) {
      setConsentError(
        ta
          ? '18 வயதுக்கு குறைவானவர் எனில் பெற்றோர் பெயர் மற்றும் ஒப்புதல் அவசியம்.'
          : 'For under-18 athletes, guardian name and guardian consent are required.'
      );
      return false;
    }
    setConsentError(null);
    return true;
  };

  const handleDownload = () => {
    if (!posterBlob || !validateConsent()) return;
    const filename = `sports-ghuru-avatar-${sport.toLowerCase().replace(/\s+/g, '-')}-1080x1350.png`;
    const u = URL.createObjectURL(posterBlob);
    const a = document.createElement('a');
    a.href = u;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(u), 4000);
    setToast(`Downloaded ${filename} (1080×1350 PNG · EXIF stripped)`);
    window.setTimeout(() => setToast(null), 3500);
    trackShowcaseEvent('avatar_demo_download', { mode });
  };

  const handleShare = async () => {
    if (!posterBlob || !validateConsent()) return;
    const file = new File([posterBlob], 'sports-ghuru-my-avatar.png', { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({
          files: [file],
          title: 'My Sports Ghuru Avatar (SAMPLE)',
          text: 'Created my athlete passport card on Sports Ghuru (SAMPLE demo — nothing uploaded).',
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    handleDownload();
  };

  return (
    <div className="rounded-3xl bg-[#0f172a] border border-slate-700/80 p-5 sm:p-7 space-y-6 text-base">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#f5c542]" /> Client-Side Demo · Zero Upload
          </span>
          <h3 className="text-[28px] sm:text-[36px] font-bold text-white font-['Oswald'] uppercase tracking-tight leading-tight">
            {ta ? 'உங்கள் அவதாரை உருவாக்குங்கள்' : 'Create Your Avatar'}
          </h3>
          <p className="text-base text-cyan-300 font-semibold">
            {ta
              ? 'உங்கள் புகைப்படம். உங்கள் ஸ்டைல். உங்கள் தருணம்.'
              : 'Ungal photo. Ungal style. Ungal moment.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
          className="min-h-[44px] px-4 rounded-xl bg-[#060b19] border border-cyan-400/45 text-sm font-bold text-cyan-200 inline-flex items-center gap-2 shrink-0"
        >
          <Languages className="w-4 h-4" />
          {ta ? 'English' : 'தமிழ்'}
        </button>
      </div>

      {/* Prominent Privacy Banner (EN / TA) */}
      <div className="rounded-2xl bg-[#060b19] border border-emerald-500/40 px-4 py-3 flex items-start gap-3 text-sm">
        <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <div className="font-bold text-emerald-300">
            {ta
              ? 'டெமோ புகைப்படம் உங்கள் போனிலேயே இருக்கும். எதுவும் பதிவேற்றம் செய்யப்படாது.'
              : 'Demo photo stays on your phone. Nothing is uploaded.'}
          </div>
          <div className="text-xs text-[#94a3b8]">
            EXIF/GPS metadata stripped in-browser before preview &amp; download. Zero face recognition or biometrics.
          </div>
        </div>
      </div>

      {/* Start Choices Row */}
      <div className="flex flex-wrap gap-2.5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          id="sg-avatar-file-input"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`min-h-[48px] px-5 rounded-xl font-extrabold text-sm inline-flex items-center gap-2 border transition-colors ${
            mode === 'upload'
              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
              : 'bg-[#060b19] text-white border-cyan-400/50 hover:bg-slate-800'
          }`}
        >
          <Camera className="w-4 h-4" />
          {ta ? 'என் படத்தை தேர்வு செய்' : 'Upload My Photo'}
        </button>
        <button
          type="button"
          onClick={() => setMode('sample')}
          className={`min-h-[48px] px-4 rounded-xl font-bold text-sm border transition-colors ${
            mode === 'sample'
              ? 'bg-amber-400 text-slate-950 border-amber-300'
              : 'bg-[#060b19] text-slate-200 border-slate-700 hover:border-amber-400/60'
          }`}
        >
          {ta ? 'மாதிரி கிரெஸ்ட்' : 'Try Sample Crest'}
        </button>
        <button
          type="button"
          onClick={() => setMode('initials')}
          className={`min-h-[48px] px-4 rounded-xl font-bold text-sm border transition-colors ${
            mode === 'initials'
              ? 'bg-cyan-500 text-slate-950 border-cyan-400'
              : 'bg-[#060b19] text-slate-200 border-slate-700 hover:border-cyan-400/60'
          }`}
        >
          {ta ? 'எழுத்துக்கள் மட்டும்' : 'Use Initials'}
        </button>
        <button
          type="button"
          onClick={resetAll}
          className="min-h-[48px] px-4 rounded-xl bg-[#060b19] border border-red-400/40 text-red-200 font-bold text-sm inline-flex items-center gap-1.5 hover:bg-red-950/40 ml-auto"
        >
          <Trash2 className="w-4 h-4" />
          {ta ? 'நீக்கு / மீட்டமை' : 'Reset / Remove Photo'}
        </button>
      </div>

      {loadingFile && (
        <div className="text-sm text-cyan-200 font-semibold flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin" /> Loading &amp; stripping EXIF locally…
        </div>
      )}
      {uploadError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-red-950/50 border border-red-500/45 text-sm font-semibold text-red-200 flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Main 2-Column Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Controls (Crop + Style + Consent) */}
        <div className="lg:col-span-6 space-y-5">
          {/* Manual Framing Controls */}
          <div className="rounded-2xl bg-[#060b19] border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-white">
                {ta ? 'கையால் படம் சரிசெய் (Manual Frame)' : 'Manual Framing (No Face Recognition)'}
              </div>
              <div className="flex gap-1.5">
                {(['circle', 'poster'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGuideMode(g)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-bold border ${
                      guideMode === g
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-[#0f172a] border-slate-700 text-slate-300'
                    }`}
                  >
                    {g === 'circle' ? 'Circle Guide' : 'Poster Guide'}
                  </button>
                ))}
              </div>
            </div>

            {mode === 'upload' && loadedImg ? (
              <div className="space-y-3">
                <div
                  className="mx-auto w-44 h-44 relative rounded-2xl overflow-hidden border-2 border-dashed border-cyan-400/60 cursor-grab active:cursor-grabbing touch-none select-none"
                  onPointerDown={(e) => {
                    dragRef.current = { active: true, x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (!dragRef.current.active) return;
                    setOffsetX(Math.max(-90, Math.min(90, dragRef.current.ox + (e.clientX - dragRef.current.x))));
                    setOffsetY(Math.max(-90, Math.min(90, dragRef.current.oy + (e.clientY - dragRef.current.y))));
                  }}
                  onPointerUp={() => {
                    dragRef.current.active = false;
                  }}
                >
                  <img
                    src={framedAvatarUrl}
                    alt="Framed avatar preview"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  <div
                    className={`absolute inset-2 pointer-events-none border-2 border-white/60 ${
                      guideMode === 'circle' ? 'rounded-full' : 'rounded-xl'
                    }`}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-bold text-slate-200">
                  <label className="space-y-1">
                    <span className="flex justify-between">
                      <span>Zoom</span>
                      <span className="text-cyan-300 tabular-nums">{zoom.toFixed(2)}×</span>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={2.5}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="flex justify-between">
                      <span>Rotate</span>
                      <span className="text-amber-300 tabular-nums">{rotateDeg}°</span>
                    </span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={rotateDeg}
                      onChange={(e) => setRotateDeg(Number(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#94a3b8]">
                {ta
                  ? 'இப்போது ஒரிஜினல் Sports Ghuru கிரெஸ்ட் காட்டப்படுகிறது. உங்கள் படத்தை இழுத்து, பெரிதாக்கி, சுழற்ற “Upload My Photo” தட்டவும்.'
                  : 'Currently showing an original Sports Ghuru crest (no real person). Tap “Upload My Photo” to drag, zoom & rotate your own photo locally.'}
              </p>
            )}
          </div>

          {/* Style Controls */}
          <div className="rounded-2xl bg-[#060b19] border border-slate-800 p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-xs font-bold text-[#94a3b8]">Display Name</span>
                <input
                  type="text"
                  maxLength={30}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#0f172a] border border-slate-700 text-base text-white focus:outline-none focus:border-cyan-400"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-bold text-[#94a3b8]">Jersey # (0–99)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  value={jerseyNumber}
                  onChange={(e) => setJerseyNumber(e.target.value.replace(/\D/g, '').slice(0, 2))}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#0f172a] border border-slate-700 text-base text-white tabular-nums focus:outline-none focus:border-amber-400"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-bold text-[#94a3b8]">Sport</span>
                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#0f172a] border border-slate-700 text-base text-white focus:outline-none focus:border-emerald-400"
                >
                  {EXACT_12_SPORTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-bold text-[#94a3b8]">Area (Optional)</span>
                <input
                  type="text"
                  maxLength={30}
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Chennai"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#0f172a] border border-slate-700 text-base text-white focus:outline-none focus:border-cyan-400"
                />
              </label>
            </div>

            {/* Diamond Spark Halo Colour */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#94a3b8]">Halo Colour (Diamond Spark)</div>
              <div className="flex flex-wrap gap-2">
                {HALO_OPTIONS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHaloId(h.id)}
                    className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-2 ${
                      haloId === h.id
                        ? 'border-white bg-slate-800 text-white'
                        : 'border-slate-700 bg-[#0f172a] text-slate-300'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full" style={{ background: h.hex }} />
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Team Accent Picker */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#94a3b8]">Team Frame Colour</div>
              <div className="flex flex-wrap gap-2">
                {TEAM_COLOURS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Set team colour ${hex}`}
                    onClick={() => setTeamHex(hex)}
                    className={`w-10 h-10 rounded-xl border-2 transition-transform ${
                      teamHex === hex ? 'border-white scale-110' : 'border-slate-700'
                    }`}
                    style={{ background: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Consent & Under-18 Guardian Gate */}
          <div className="rounded-2xl bg-[#060b19] border border-slate-800 p-4 space-y-3 text-sm">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={permissionChecked}
                onChange={(e) => {
                  setPermissionChecked(e.target.checked);
                  setConsentError(null);
                }}
                className="mt-1 w-4 h-4 accent-emerald-400 shrink-0"
              />
              <span className="text-slate-200 leading-snug">
                {ta
                  ? 'இது என் புகைப்படம் / பயன்படுத்த எனக்கு அனுமதி உள்ளது.'
                  : 'This is my photo / I have permission to use it.'}
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isUnder18}
                onChange={(e) => {
                  setIsUnder18(e.target.checked);
                  setConsentError(null);
                }}
                className="w-4 h-4 accent-amber-400 shrink-0"
              />
              <span className="text-amber-300 font-semibold text-xs">
                Athlete is under 18 (guardian consent path)
              </span>
            </label>

            {isUnder18 && (
              <div className="pl-6 space-y-2 pt-1">
                <input
                  type="text"
                  maxLength={50}
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="Parent / Guardian Name"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[#0f172a] border border-amber-400/40 text-base text-white"
                />
                <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={guardianConsent}
                    onChange={(e) => {
                      setGuardianConsent(e.target.checked);
                      setConsentError(null);
                    }}
                    className="mt-0.5 w-4 h-4 accent-amber-400 shrink-0"
                  />
                  <span>Guardian gives permission for on-device demo poster creation.</span>
                </label>
              </div>
            )}

            {consentError && (
              <div role="alert" className="text-xs font-bold text-red-300">
                {consentError}
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Phone Card + Real Reactions + Exact-Blob 1080×1350 PNG Download */}
        <div className="lg:col-span-6 space-y-5">
          {/* Interactive Wave / Celebrate / Power-Up Reactions on YOUR Avatar */}
          <div className="rounded-2xl bg-[#060b19] border border-amber-400/35 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#f5c542]">
                SAMPLE · Live Reactions on Your Avatar
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-300">
                kit/avatar.tsx
              </span>
            </div>
            <AvatarReactions
              avatarUrl={framedAvatarUrl || ORIGINAL_SAMPLE_CREST_URL}
              name={displayName || 'Sample Athlete'}
              onReact={(r) => setLastReaction(r)}
            />
            {lastReaction && (
              <div role="status" className="text-xs text-center text-cyan-200 font-semibold">
                Playing <strong className="uppercase text-[#f5c542]">{lastReaction}</strong> on your avatar!
              </div>
            )}
          </div>

          {/* Exact-Blob 1080×1350 Passport Poster Preview */}
          <div className="rounded-2xl bg-[#060b19] border border-slate-700 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                1080×1350 Passport Poster (Preview = Download)
              </span>
              {posterBusy && <RefreshCw className="w-4 h-4 animate-spin text-cyan-300" />}
            </div>

            {posterUrl && (
              <img
                src={posterUrl}
                alt="Your SAMPLE Athlete Passport Poster"
                className="w-full max-w-[260px] mx-auto h-auto rounded-xl border border-slate-700 shadow-2xl block"
              />
            )}

            {toast && (
              <div
                role="status"
                className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-200 flex items-center gap-2"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>{toast}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={posterBusy || !posterBlob}
                onClick={handleDownload}
                className="min-h-[48px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" /> Download 1080×1350 PNG
              </button>
              <button
                type="button"
                disabled={posterBusy || !posterBlob}
                onClick={() => void handleShare()}
                className="min-h-[48px] px-4 rounded-xl bg-[#0f172a] hover:bg-slate-800 border border-slate-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4 text-cyan-300" /> Share Poster
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs text-[#94a3b8]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Private by default in the app
              </span>
              <button
                type="button"
                onClick={() => onNotify('create_avatar_cta')}
                className="font-bold text-[#f5c542] hover:underline inline-flex items-center gap-1"
              >
                <UserCheck className="w-3.5 h-3.5" /> Get Full Studio in App
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tiny footnote confirming zero third-party likenesses */}
      <div className="flex items-center gap-2 text-xs text-[#94a3b8]">
        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
        <span>
          All third-party star faces removed. Leaving this page automatically clears any demo photo from memory.
        </span>
      </div>
    </div>
  );
};
