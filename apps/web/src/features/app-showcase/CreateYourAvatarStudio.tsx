import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Download,
  Lock,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';
import { EXACT_12_SPORTS, trackShowcaseEvent } from './appShowcaseData.js';

type FrameColourId = 'cyan' | 'gold' | 'emerald' | 'blue' | 'coral' | 'violet';
type BgThemeId = 'diamond' | 'stadium' | 'gold' | 'turf';
type PhotoStyleId = 'original' | 'vivid' | 'golden' | 'mono';
type FrameShapeId = 'rounded' | 'circle' | 'shield';
type ReactionKind = 'wave' | 'celebrate' | 'powerup' | null;

const FRAME_COLOURS: Array<{ id: FrameColourId; label: string; ring: string; glow: string; grad: string }> = [
  { id: 'cyan', label: 'Cyan', ring: '#22d3ee', glow: 'rgba(34,211,238,0.45)', grad: 'linear-gradient(135deg, #06b6d4, #22d3ee)' },
  { id: 'gold', label: 'Gold', ring: '#f5c542', glow: 'rgba(245,197,66,0.5)', grad: 'linear-gradient(135deg, #f59e0b, #fde047)' },
  { id: 'emerald', label: 'Emerald', ring: '#10b981', glow: 'rgba(16,185,129,0.45)', grad: 'linear-gradient(135deg, #059669, #34d399)' },
  { id: 'blue', label: 'Blue', ring: '#3b82f6', glow: 'rgba(59,130,246,0.45)', grad: 'linear-gradient(135deg, #2563eb, #60a5fa)' },
  { id: 'coral', label: 'Coral', ring: '#fb7185', glow: 'rgba(251,113,133,0.45)', grad: 'linear-gradient(135deg, #e11d48, #fb7185)' },
  { id: 'violet', label: 'Violet', ring: '#a78bfa', glow: 'rgba(167,139,250,0.45)', grad: 'linear-gradient(135deg, #7c3aed, #c4b5fd)' },
];

const BG_THEMES: Array<{ id: BgThemeId; label: string; css: string; c1: string; c2: string; c3: string }> = [
  { id: 'diamond', label: 'Diamond Spark', css: 'linear-gradient(155deg, #0c2459 0%, #060b19 52%, #064e3b 100%)', c1: '#0c2459', c2: '#060b19', c3: '#064e3b' },
  { id: 'stadium', label: 'Stadium Night', css: 'linear-gradient(155deg, #0f172a 0%, #040914 55%, #1e293b 100%)', c1: '#0f172a', c2: '#040914', c3: '#1e293b' },
  { id: 'gold', label: 'Gold Rush', css: 'linear-gradient(155deg, #422006 0%, #1c1205 55%, #3a2304 100%)', c1: '#422006', c2: '#1c1205', c3: '#3a2304' },
  { id: 'turf', label: 'Emerald Turf', css: 'linear-gradient(155deg, #064e3b 0%, #04201a 55%, #065f46 100%)', c1: '#064e3b', c2: '#04201a', c3: '#065f46' },
];

const PHOTO_STYLES: Array<{ id: PhotoStyleId; label: string; filter: string }> = [
  { id: 'original', label: 'Original', filter: 'none' },
  { id: 'vivid', label: 'Vivid', filter: 'saturate(1.38) contrast(1.08)' },
  { id: 'golden', label: 'Golden', filter: 'sepia(0.28) saturate(1.25) contrast(1.06) brightness(1.04)' },
  { id: 'mono', label: 'Mono', filter: 'grayscale(1) contrast(1.18)' },
];

const FRAME_SHAPES: Array<{ id: FrameShapeId; label: string }> = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'shield', label: 'Shield' },
];

const SPORT_BADGES: Record<string, string> = {
  Cricket: '🏏',
  Kabaddi: '🤼',
  Football: '⚽',
  Basketball: '🏀',
  Volleyball: '🏐',
  Badminton: '🏸',
  Tennis: '🎾',
  'Table Tennis': '🏓',
  Hockey: '🏑',
  Athletics: '🏃',
  Swimming: '🏊',
  Chess: '♟️',
};

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

function drawShapePath(ctx: CanvasRenderingContext2D, shape: FrameShapeId, x: number, y: number, w: number, h: number) {
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
  } else if (shape === 'shield') {
    const cx = x + w / 2;
    ctx.moveTo(x + w * 0.12, y);
    ctx.lineTo(x + w * 0.88, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + h * 0.14);
    ctx.lineTo(x + w, y + h * 0.56);
    ctx.quadraticCurveTo(x + w, y + h * 0.84, cx, y + h);
    ctx.quadraticCurveTo(x, y + h * 0.84, x, y + h * 0.56);
    ctx.lineTo(x, y + h * 0.14);
    ctx.quadraticCurveTo(x, y, x + w * 0.12, y);
  } else {
    const r = Math.min(w, h) * 0.16;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
  }
  ctx.closePath();
}

function renderAvatarFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  boxX: number,
  boxY: number,
  boxSize: number,
  opts: {
    img: HTMLImageElement | null;
    shape: FrameShapeId;
    frameRing: string;
    bgC1: string;
    bgC2: string;
    filter: string;
    zoom: number;
    offsetX: number;
    offsetY: number;
    name: string;
    sport: string;
  }
) {
  ctx.save();
  drawShapePath(ctx, opts.shape, boxX, boxY, boxSize, boxSize);
  ctx.clip();

  const innerGrad = ctx.createLinearGradient(boxX, boxY, boxX + boxSize, boxY + boxSize);
  innerGrad.addColorStop(0, '#1e3a8a');
  innerGrad.addColorStop(1, '#060b19');
  ctx.fillStyle = innerGrad;
  ctx.fillRect(boxX, boxY, boxSize, boxSize);

  if (opts.img) {
    ctx.filter = opts.filter;
    const iw = opts.img.naturalWidth || 1;
    const ih = opts.img.naturalHeight || 1;
    const scale = Math.max(boxSize / iw, boxSize / ih) * opts.zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    const cx = boxX + boxSize / 2 + (opts.offsetX / 100) * boxSize;
    const cy = boxY + boxSize / 2 + (opts.offsetY / 100) * boxSize;
    ctx.drawImage(opts.img, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.filter = 'none';
  } else {
    // Clean original silhouette placeholder (zero real-person likeness)
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(boxX + boxSize / 2, boxY + boxSize * 0.34, boxSize * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(boxX + boxSize / 2, boxY + boxSize * 0.72, boxSize * 0.24, Math.PI, 0, false);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `italic 800 ${Math.round(boxSize * 0.11)}px Oswald, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('YOU', boxX + boxSize / 2, boxY + boxSize * 0.85);
    ctx.font = `600 ${Math.round(boxSize * 0.045)}px Manrope, sans-serif`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Your photo goes here', boxX + boxSize / 2, boxY + boxSize * 0.92);
  }
  ctx.restore();

  // Outer coloured frame border
  ctx.save();
  drawShapePath(ctx, opts.shape, boxX, boxY, boxSize, boxSize);
  ctx.strokeStyle = opts.frameRing;
  ctx.lineWidth = Math.max(8, Math.round(boxSize * 0.02));
  ctx.stroke();
  ctx.restore();

  // Bottom-right sport badge circle
  const badgeR = Math.round(boxSize * 0.1);
  const bx = boxX + boxSize - badgeR * 0.85;
  const by = boxY + boxSize - badgeR * 0.85;
  ctx.save();
  ctx.beginPath();
  ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = opts.frameRing;
  ctx.fill();
  ctx.strokeStyle = '#060b19';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = `${Math.round(badgeR * 1.1)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(SPORT_BADGES[opts.sport] || '🏆', bx, by + 2);
  ctx.restore();
}

export const CreateYourAvatarStudio: React.FC<{ onNotify: (source: string) => void }> = ({
  onNotify,
}) => {
  const [rawUrl, setRawUrl] = useState('');
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [city, setCity] = useState('Chennai');
  const [sport, setSport] = useState<string>('Cricket');
  const [frameColourId, setFrameColourId] = useState<FrameColourId>('gold');
  const [bgThemeId, setBgThemeId] = useState<BgThemeId>('gold');
  const [photoStyleId, setPhotoStyleId] = useState<PhotoStyleId>('original');
  const [frameShapeId, setFrameShapeId] = useState<FrameShapeId>('rounded');

  const [zoom, setZoom] = useState(1.05);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [reaction, setReaction] = useState<ReactionKind>(null);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number; ox: number; oy: number }>({
    active: false,
    x: 0,
    y: 0,
    ox: 0,
    oy: 0,
  });

  const frameColour = useMemo(
    () => FRAME_COLOURS.find((c) => c.id === frameColourId) || FRAME_COLOURS[1],
    [frameColourId]
  );
  const bgTheme = useMemo(
    () => BG_THEMES.find((b) => b.id === bgThemeId) || BG_THEMES[2],
    [bgThemeId]
  );
  const photoStyle = useMemo(
    () => PHOTO_STYLES.find((p) => p.id === photoStyleId) || PHOTO_STYLES[0],
    [photoStyleId]
  );

  useEffect(() => {
    return () => {
      if (rawUrl) URL.revokeObjectURL(rawUrl);
    };
  }, [rawUrl]);

  useEffect(() => {
    if (!rawUrl) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      setLoadedImg(img);
      setUploadError(null);
    };
    img.onerror = () => {
      setLoadedImg(null);
      setUploadError('Could not read that image. Try another JPG, PNG, or WebP file.');
    };
    img.src = rawUrl;
  }, [rawUrl]);

  const acceptFile = (file?: File | null) => {
    if (!file) return;
    if (!ALLOWED_MIME.includes(file.type)) {
      setUploadError('Only JPG, PNG, or WebP images are supported.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Image must be 8 MB or smaller.');
      return;
    }
    setUploadError(null);
    setRawUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
    setZoom(1.05);
    setOffsetX(0);
    setOffsetY(0);
    trackShowcaseEvent('avatar_studio_pick_local', { ok: true });
  };

  const resetTransform = () => {
    setZoom(1.05);
    setOffsetX(0);
    setOffsetY(0);
  };

  const clearPhoto = () => {
    setRawUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setPermissionChecked(false);
    setConsentError(null);
    resetTransform();
  };

  const triggerReaction = (kind: Exclude<ReactionKind, null>) => {
    setReaction(kind);
    window.setTimeout(() => setReaction(null), 1300);
  };

  const ensureConsentIfPhoto = () => {
    if (loadedImg && !permissionChecked) {
      setConsentError('Please tick the photo permission box below before downloading.');
      return false;
    }
    setConsentError(null);
    return true;
  };

  const downloadCanvasPng = (type: 'avatar' | 'passport') => {
    if (!ensureConsentIfPhoto()) return;
    const isPassport = type === 'passport';
    const W = 1080;
    const H = isPassport ? 1350 : 1080;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    // Background (matches preview exactly; EXIF stripped automatically by canvas draw!)
    const bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, bgTheme.c1);
    bg.addColorStop(0.55, bgTheme.c2);
    bg.addColorStop(1, bgTheme.c3);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle outer border
    ctx.strokeStyle = frameColour.ring;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.globalAlpha = 1;

    const displayName = (name.trim() || 'YOUR NAME').toUpperCase();
    const subtitle = `${sport.toUpperCase()}${city.trim() ? ` · ${city.trim().toUpperCase()}` : ''}`;

    if (isPassport) {
      // Top brand header
      ctx.fillStyle = frameColour.ring;
      ctx.font = '800 28px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ATHLETE PASSPORT  •  SPORTS GHURU', W / 2, 102);

      // Avatar Frame
      renderAvatarFrameToCanvas(ctx, (W - 640) / 2, 165, 640, {
        img: loadedImg,
        shape: frameShapeId,
        frameRing: frameColour.ring,
        bgC1: bgTheme.c1,
        bgC2: bgTheme.c2,
        filter: photoStyle.filter,
        zoom,
        offsetX,
        offsetY,
        name: displayName,
        sport,
      });

      // Name & Sport
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'italic 800 84px Oswald, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(displayName.slice(0, 18), W / 2, 935);

      ctx.fillStyle = '#22d3ee';
      ctx.font = '800 34px Manrope, sans-serif';
      ctx.fillText(subtitle, W / 2, 995);

      ctx.fillStyle = '#f5c542';
      ctx.font = '700 26px Manrope, sans-serif';
      ctx.fillText('SAMPLE PASSPORT • CREATED ON DEVICE • EXIF STRIPPED', W / 2, 1255);
    } else {
      // Square 1080×1080 Avatar
      renderAvatarFrameToCanvas(ctx, (W - 840) / 2, (H - 840) / 2, 840, {
        img: loadedImg,
        shape: frameShapeId,
        frameRing: frameColour.ring,
        bgC1: bgTheme.c1,
        bgC2: bgTheme.c2,
        filter: photoStyle.filter,
        zoom,
        offsetX,
        offsetY,
        name: displayName,
        sport,
      });
    }

    canvas.toBlob((blob) => {
      if (!blob) return;
      const filename = `sports-ghuru-${type}-${sport.toLowerCase().replace(/\s+/g, '-')}-${W}x${H}.png`;
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(u), 4000);
      setToast(`Downloaded ${filename}`);
      window.setTimeout(() => setToast(null), 3500);
      trackShowcaseEvent('avatar_studio_download', { type, sport });
    }, 'image/png');
  };

  const shapeClass =
    frameShapeId === 'circle'
      ? 'rounded-full'
      : frameShapeId === 'shield'
        ? 'rounded-t-[28px] rounded-b-[110px]'
        : 'rounded-[32px]';

  const reactionAnimClass =
    reaction === 'wave'
      ? 'animate-bounce'
      : reaction === 'celebrate'
        ? 'scale-105 -rotate-2'
        : reaction === 'powerup'
          ? 'scale-110'
          : '';

  return (
    <div className="space-y-8 text-base">
      {/* Header matching uploaded design */}
      <div className="space-y-3 max-w-3xl">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-300">
          Create Your Avatar · Live Demo
        </span>
        <h2 className="as-display-italic text-[40px] sm:text-[56px] lg:text-[64px] font-bold leading-[1.02] uppercase text-[#f8fafc]">
          Your Photo.{' '}
          <span className="as-grad-text">Your Icon.</span>
        </h2>
        <p className="text-base text-[#94a3b8] leading-relaxed">
          Why borrow a star&apos;s face when the star is you? Upload your own photo, style it for your sport, and download your Sports Ghuru avatar and Athlete Passport poster. Try the full creator right here — this is the demo for the main site and the app.
        </p>
      </div>

      {/* 3 Step Strip: 1 UPLOAD | 2 STYLE | 3 DOWNLOAD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {[
          { num: '1', title: 'UPLOAD', desc: 'Pick a photo from your gallery or camera — a clear face photo works best.' },
          { num: '2', title: 'STYLE', desc: 'Choose your sport, frame colour, background and photo style. Drag and zoom to fit.' },
          { num: '3', title: 'DOWNLOAD', desc: 'Get your 1080×1080 avatar and 1080×1350 passport poster, ready to share.' },
        ].map((st) => (
          <div key={st.num} className="rounded-2xl bg-[#0b1220] border border-slate-800 p-5 space-y-1.5">
            <div className="as-display-italic text-2xl font-bold text-white flex items-baseline gap-2">
              <span className="text-[#f5c542]">{st.num}</span>
              <span>{st.title}</span>
            </div>
            <p className="text-sm text-[#94a3b8] leading-relaxed">{st.desc}</p>
          </div>
        ))}
      </div>

      {/* Main 2-Column Creator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Live Athlete Passport Card + 2 Download Buttons */}
        <div className="lg:col-span-5 space-y-3.5">
          <div
            className="rounded-3xl p-5 sm:p-6 border-2 shadow-2xl transition-all duration-300"
            style={{
              background: bgTheme.css,
              borderColor: `${frameColour.ring}88`,
              boxShadow: `0 24px 60px ${frameColour.glow}33`,
            }}
          >
            {/* Top Passport Bar */}
            <div className="flex items-center justify-between gap-2 mb-5">
              <GhuruEyeMark size={30} className="w-8 h-8 shrink-0" />
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#f5c542]">
                Athlete Passport
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                Sports Ghuru
              </span>
            </div>

            {/* Interactive Drag Avatar Frame */}
            <div className="flex justify-center">
              <div
                className={`relative w-[240px] h-[240px] sm:w-[270px] sm:h-[270px] transition-transform duration-300 ${reactionAnimClass}`}
              >
                <div
                  className={`w-full h-full overflow-hidden border-[6px] relative bg-gradient-to-br from-[#1e3a8a] via-[#0a1626] to-[#060b19] ${shapeClass} ${
                    loadedImg ? 'cursor-grab active:cursor-grabbing touch-none' : ''
                  }`}
                  style={{
                    borderColor: frameColour.ring,
                    boxShadow: `0 0 38px ${frameColour.glow}`,
                  }}
                  onPointerDown={(e) => {
                    if (!loadedImg) return;
                    dragRef.current = { active: true, x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (!dragRef.current.active || !loadedImg) return;
                    setOffsetX(Math.max(-45, Math.min(45, dragRef.current.ox + (e.clientX - dragRef.current.x) * 0.35)));
                    setOffsetY(Math.max(-45, Math.min(45, dragRef.current.oy + (e.clientY - dragRef.current.y) * 0.35)));
                  }}
                  onPointerUp={() => {
                    dragRef.current.active = false;
                  }}
                >
                  {loadedImg ? (
                    <img
                      src={rawUrl}
                      alt="Your custom avatar preview"
                      draggable={false}
                      className="w-full h-full object-cover pointer-events-none select-none"
                      style={{
                        filter: photoStyle.filter,
                        transform: `translate(${offsetX}%, ${offsetY}%) scale(${zoom})`,
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 select-none">
                      <div className="w-24 h-24 rounded-full bg-slate-300/90 flex items-center justify-center mb-3 shadow-inner">
                        <User className="w-14 h-14 text-slate-600" />
                      </div>
                      <div className="as-display-italic text-3xl font-bold text-white leading-none">YOU</div>
                      <div className="text-xs font-semibold text-slate-300 mt-1">Your photo goes here</div>
                    </div>
                  )}
                </div>

                {/* Sport Badge Circle */}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 w-12 h-12 rounded-full border-4 border-[#060b19] flex items-center justify-center text-xl shadow-lg"
                  style={{ background: frameColour.ring }}
                >
                  {SPORT_BADGES[sport] || '🏆'}
                </span>
              </div>
            </div>

            {/* Name + Sport/City */}
            <div className="text-center mt-5 space-y-1">
              <div className="as-display-italic text-3xl sm:text-4xl font-bold text-white uppercase leading-none truncate">
                {name.trim() || 'Your Name'}
              </div>
              <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-cyan-300">
                {sport} · {city.trim() || 'Chennai'}
              </div>
            </div>

            {/* Reaction Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => triggerReaction('wave')}
                className="min-h-[40px] px-4 rounded-full bg-[#060b19]/80 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                👋 Wave
              </button>
              <button
                type="button"
                onClick={() => triggerReaction('celebrate')}
                className="min-h-[40px] px-4 rounded-full bg-[#060b19]/80 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#f5c542]" /> Celebrate
              </button>
              <button
                type="button"
                onClick={() => triggerReaction('powerup')}
                className="min-h-[40px] px-4 rounded-full bg-[#060b19]/80 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" /> Power Up
              </button>
            </div>

            <p className="text-xs text-slate-300/80 text-center mt-3 leading-snug">
              Profile Visit · Wave · Celebrate · Power Up — your avatar reacts on your profile.
            </p>
          </div>

          {/* Toast */}
          {toast && (
            <div role="status" className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-200 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" /> {toast}
            </div>
          )}
          {consentError && (
            <div role="alert" className="px-4 py-2.5 rounded-xl bg-red-950/60 border border-red-500/45 text-xs font-bold text-red-200">
              {consentError}
            </div>
          )}

          {/* Dual Download Buttons matching Image 1 */}
          <button
            type="button"
            onClick={() => downloadCanvasPng('avatar')}
            className="w-full min-h-[52px] px-5 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#06b6d4] to-[#10b981] hover:opacity-95 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-lg"
          >
            <Download className="w-4 h-4" /> Download avatar · 1080×1080
          </button>
          <button
            type="button"
            onClick={() => downloadCanvasPng('passport')}
            className="w-full min-h-[50px] px-5 rounded-xl bg-[#0f172a] hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4 text-cyan-300" /> Download passport poster · 1080×1350
          </button>
        </div>

        {/* RIGHT: Upload Dropzone & Style Controls */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0b1220] border border-slate-800 p-5 sm:p-6 space-y-5">
          {/* Dashed Gold Upload Box */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => acceptFile(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFile(false);
              acceptFile(e.dataTransfer.files?.[0]);
            }}
            className={`w-full rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors flex flex-col items-center justify-center gap-2 ${
              isDraggingFile
                ? 'border-emerald-400 bg-emerald-500/10'
                : 'border-[#f5c542] bg-[#1e293b]/55 hover:bg-[#1e293b]/80'
            }`}
          >
            <Camera className="w-9 h-9 text-slate-200" />
            <div className="as-display-italic text-2xl sm:text-3xl font-bold text-white uppercase tracking-wide">
              {loadedImg ? 'Change Your Photo' : 'Upload Your Photo'}
            </div>
            <p className="text-sm text-slate-300">
              Tap to choose from gallery or camera, or drag &amp; drop here. JPG, PNG or WebP (max 8 MB).
            </p>
          </button>

          {uploadError && (
            <div role="alert" className="px-3.5 py-2.5 rounded-xl bg-red-950/60 border border-red-500/45 text-xs font-bold text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" /> {uploadError}
            </div>
          )}

          {/* Privacy Guarantee Line */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              Your photo stays on your device in this demo — it is styled and downloaded right here, never uploaded.
            </p>
            {loadedImg && (
              <button
                type="button"
                onClick={clearPhoto}
                className="text-xs font-bold text-rose-300 hover:underline"
              >
                Remove photo
              </button>
            )}
          </div>

          {/* Name & City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">Your Name</span>
              <input
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#060b19] border border-slate-700 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">Your City</span>
              <input
                type="text"
                maxLength={24}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Chennai"
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#060b19] border border-slate-700 text-base text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </label>
          </div>

          {/* 12 Sports Chips */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">Your Sport</div>
            <div className="flex flex-wrap gap-2">
              {EXACT_12_SPORTS.map((s) => {
                const active = sport === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSport(s)}
                    className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold border transition-all inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-gradient-to-r from-[#06b6d4] to-[#10b981] text-slate-950 border-transparent shadow'
                        : 'bg-[#060b19] border-slate-700 text-slate-200 hover:border-cyan-400/60'
                    }`}
                  >
                    <span aria-hidden="true">{SPORT_BADGES[s]}</span>
                    <span>{s}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Frame Colour Swatches (6) */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">Frame Colour</div>
            <div className="flex flex-wrap gap-3">
              {FRAME_COLOURS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`Frame colour ${c.label}`}
                  onClick={() => setFrameColourId(c.id)}
                  className={`w-11 h-11 rounded-full transition-transform ${
                    frameColourId === c.id ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0b1220] scale-110' : ''
                  }`}
                  style={{ background: c.grad }}
                />
              ))}
            </div>
          </div>

          {/* Background Theme Pills (4) */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">Background</div>
            <div className="flex flex-wrap gap-2">
              {BG_THEMES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBgThemeId(b.id)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition ${
                    bgThemeId === b.id
                      ? 'bg-gradient-to-r from-[#2563eb] to-[#10b981] text-white border-transparent'
                      : 'bg-[#060b19] border-slate-700 text-slate-200 hover:border-cyan-400/50'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Photo Style Pills (4) */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">Photo Style</div>
            <div className="flex flex-wrap gap-2">
              {PHOTO_STYLES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPhotoStyleId(p.id)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition ${
                    photoStyleId === p.id
                      ? 'bg-gradient-to-r from-[#06b6d4] to-[#10b981] text-slate-950 border-transparent'
                      : 'bg-[#060b19] border-slate-700 text-slate-200 hover:border-cyan-400/50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Frame Shape Pills (3) */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">Frame Shape</div>
            <div className="flex flex-wrap gap-2">
              {FRAME_SHAPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setFrameShapeId(s.id)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold border transition ${
                    frameShapeId === s.id
                      ? 'bg-gradient-to-r from-[#06b6d4] to-[#10b981] text-slate-950 border-transparent'
                      : 'bg-[#060b19] border-slate-700 text-slate-200 hover:border-cyan-400/50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Zoom Slider + Reset */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
              Zoom — Drag the photo to position it
            </div>
            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-bold select-none">−</span>
              <input
                type="range"
                min={1}
                max={2.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="flex-1 accent-emerald-400"
              />
              <span className="text-slate-400 font-bold select-none">+</span>
              <button
                type="button"
                onClick={resetTransform}
                className="min-h-[40px] px-4 rounded-full bg-[#060b19] border border-slate-700 hover:border-cyan-400 text-xs font-bold text-white"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Consent checkbox when user uploads their own photo */}
          {loadedImg && (
            <label className="flex items-start gap-2.5 pt-2 border-t border-slate-800 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={permissionChecked}
                onChange={(e) => {
                  setPermissionChecked(e.target.checked);
                  setConsentError(null);
                }}
                className="mt-0.5 w-4 h-4 accent-emerald-400 shrink-0"
              />
              <span>This is my photo / I have permission to use it (EXIF stripped on export).</span>
            </label>
          )}

          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={() => onNotify('create_avatar_full_studio')}
              className="text-xs font-bold text-[#f5c542] hover:underline"
            >
              Get full Avatar Studio in the app →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
