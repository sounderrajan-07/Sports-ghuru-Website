import React, { useState } from 'react';
import { Download, Minus, Plus, QrCode, Trophy } from 'lucide-react';
import { HeroObject } from '../../animations/kit/index.js';
import { MVP_POINTS_CONFIG, SCORECARD_MODELS, trackShowcaseEvent } from './appShowcaseData.js';

function downloadSamplePosterPng(opts: {
  title: string;
  subtitle: string;
  lines: string[];
  gradient?: [string, string, string];
  fileName: string;
  story?: boolean;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = opts.story ? 1920 : 1350;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const [c1, c2, c3] = opts.gradient || ['#0b3d91', '#0b1d36', '#064e3b'];
  const grad = ctx.createLinearGradient(0, 0, 1080, H);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.55, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, H);

  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 984, H - 96);

  // Team crest badges
  ctx.fillStyle = '#2563eb';
  ctx.beginPath(); ctx.arc(210, 210, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath(); ctx.arc(870, 210, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CXI', 210, 222);
  ctx.fillText('MCC', 870, 222);

  ctx.fillStyle = '#f5c451';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('SPORTS GHURU · SAMPLE', 540, 130);

  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(opts.title.toUpperCase(), 540, 345);

  ctx.fillStyle = '#f2f8ff';
  ctx.font = 'bold 62px sans-serif';
  ctx.fillText(opts.subtitle, 540, 445);

  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(100, 520, 880, H - 780);
  ctx.strokeStyle = 'rgba(125,211,252,0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(100, 520, 880, H - 780);

  ctx.textAlign = 'left';
  ctx.font = 'bold 36px sans-serif';
  opts.lines.forEach((line, idx) => {
    ctx.fillStyle = idx === opts.lines.length - 1 ? '#34d399' : '#f2f8ff';
    ctx.fillText(line, 155, 620 + idx * 96);
  });

  // QR placeholder box
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(830, H - 220, 110, 110);
  ctx.fillStyle = '#050b14';
  ctx.fillRect(845, H - 205, 34, 34);
  ctx.fillRect(890, H - 205, 34, 34);
  ctx.fillRect(845, H - 160, 34, 34);
  ctx.fillRect(895, H - 155, 24, 24);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 28px sans-serif';
  ctx.fillText('Illustrative Demo · Coming Soon on Google Play', 110, H - 170);
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('sports-ghuru-website.vercel.app/app', 110, H - 125);

  const link = document.createElement('a');
  link.download = opts.fileName;
  link.href = canvas.toDataURL('image/png');
  link.click();
  trackShowcaseEvent('app_poster_download');
}

const MiniPosterVisual: React.FC<{ id: string; lang: 'en' | 'ta'; totalPts: number }> = ({ id, lang, totalPts }) => {
  const ta = lang === 'ta';
  if (id === 'result') {
    return (
      <div className="aspect-[4/5] rounded-2xl p-4 bg-gradient-to-br from-[#0b3d91] via-[#072146] to-[#064e3b] border border-cyan-300/40 flex flex-col justify-between text-white">
        <div className="flex justify-between text-[11px] font-extrabold">
          <span className="text-amber-300">RESULT</span>
          <span className="px-1.5 py-0.5 rounded bg-black/40 text-cyan-200">SAMPLE</span>
        </div>
        <div className="flex items-center justify-around">
          <div className="w-11 h-11 rounded-full bg-blue-600 border-2 border-white/80 flex items-center justify-center font-extrabold text-xs">CXI</div>
          <span className="text-xs font-extrabold text-amber-300">VS</span>
          <div className="w-11 h-11 rounded-full bg-emerald-600 border-2 border-white/80 flex items-center justify-center font-extrabold text-xs">MCC</div>
        </div>
        <div className="text-center space-y-1">
          <div className="text-xs font-bold text-cyan-200">{ta ? 'வெற்றி!' : 'MATCH WINNER'}</div>
          <div className="text-xl font-extrabold text-amber-300 leading-tight">CHENNAI XI</div>
          <div className="text-xs font-extrabold text-emerald-300">WON BY 18 RUNS</div>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-white/15 text-[11px]">
          <span className="tabular-nums text-white/85">112/4 vs 94/7</span>
          <QrCode className="w-5 h-5 text-white bg-white/10 rounded p-0.5" />
        </div>
      </div>
    );
  }
  if (id === 'innings') {
    return (
      <div className="aspect-[4/5] rounded-2xl p-3.5 bg-gradient-to-br from-[#0f172a] via-[#132c52] to-[#083344] border border-sky-300/40 flex flex-col justify-between text-white">
        <div className="flex justify-between text-[11px] font-extrabold">
          <span className="text-cyan-300">{ta ? 'ஸ்கோர்கார்ட்' : 'SCORECARD'}</span>
          <span className="text-amber-300">112/4 (10)</span>
        </div>
        <div className="space-y-1 text-[11px] tabular-nums">
          <div className="grid grid-cols-5 text-slate-300 font-bold border-b border-white/15 pb-1">
            <span className="col-span-2">{ta ? 'பேட்டர்' : 'BATTER'}</span><span>R(B)</span><span>4/6</span><span className="text-right">SR</span>
          </div>
          {[
            ['Sample A*', '42(22)', '4/3', '191'],
            ['Sample B', '28(18)', '3/1', '156'],
            ['Sample C', '19(11)', '2/1', '173'],
          ].map((r) => (
            <div key={r[0]} className="grid grid-cols-5 bg-white/5 rounded px-1 py-1">
              <span className="col-span-2 truncate font-bold">{r[0]}</span>
              <span>{r[1]}</span><span>{r[2]}</span><span className="text-right text-emerald-300">{r[3]}</span>
            </div>
          ))}
        </div>
        <div className="space-y-1 text-[11px] tabular-nums">
          <div className="grid grid-cols-4 text-slate-300 font-bold border-b border-white/15 pb-0.5">
            <span className="col-span-2">{ta ? 'பவுலர்' : 'BOWLER'}</span><span>O-R-W</span><span className="text-right">EC</span>
          </div>
          <div className="grid grid-cols-4 bg-white/5 rounded px-1 py-1">
            <span className="col-span-2 truncate font-bold">Sample X</span><span>2-14-2</span><span className="text-right text-amber-300">7.0</span>
          </div>
        </div>
      </div>
    );
  }
  if (id === 'mvp') {
    return (
      <div className="aspect-[4/5] rounded-2xl p-4 bg-gradient-to-br from-[#422006] via-[#0e1f3a] to-[#064e3b] border border-amber-400/50 flex flex-col justify-between items-center text-center text-white">
        <div className="w-full flex justify-between text-[11px] font-extrabold">
          <span className="text-amber-300">MVP AWARD</span>
          <span className="text-emerald-300">EXACT</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <img src="/avatars/ms-dhoni.jpg" alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-400" />
          <HeroObject kind="trophy" size={44} />
        </div>
        <div>
          <div className="text-4xl font-extrabold text-amber-300 tabular-nums leading-none">{totalPts}</div>
          <div className="text-[11px] font-bold uppercase text-cyan-200 mt-1">{ta ? 'புள்ளிகள்' : 'MVP POINTS'}</div>
        </div>
        <div className="w-full rounded-lg bg-black/35 p-2 text-[11px] text-emerald-300 font-bold tabular-nums">
          1 run = 1 · 1 wkt = 10
        </div>
      </div>
    );
  }
  if (id === 'milestone') {
    return (
      <div className="aspect-[4/5] rounded-2xl p-4 bg-gradient-to-br from-[#7c2d12] via-[#451a03] to-[#0b1930] border border-orange-400/50 flex flex-col justify-between items-center text-center text-white">
        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold">
          {ta ? 'அரைசதம்!' : 'FIFTY!'}
        </span>
        <HeroObject kind="bat" size={62} />
        <div>
          <div className="text-3xl font-extrabold text-white tabular-nums">50* (28)</div>
          <div className="text-xs font-bold text-amber-200">5×4 · 3×6 · SR 178</div>
        </div>
        <div className="text-[11px] text-white/80 font-bold">Super 10 · High 5 · 100</div>
      </div>
    );
  }
  if (id === 'playing-xi') {
    return (
      <div className="aspect-[4/5] rounded-2xl p-3.5 bg-gradient-to-br from-[#1e3a8a] via-[#0c1d3e] to-[#0f172a] border border-blue-400/45 flex flex-col justify-between text-white">
        <div className="text-center text-xs font-extrabold text-cyan-200">{ta ? 'விளையாடும் 11' : 'PLAYING XI · SAMPLE'}</div>
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {['P1 (C)', 'P2 (WK)', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10'].map((p) => (
            <div key={p} className="px-2 py-1 rounded bg-white/10 font-bold truncate">{p}</div>
          ))}
        </div>
        <div className="text-center text-[11px] font-bold text-amber-300">P11 · Squad Confirmed ✓</div>
      </div>
    );
  }
  if (id === 'toss') {
    return (
      <div className="aspect-[4/5] rounded-2xl p-4 bg-gradient-to-br from-[#0e7490] via-[#172554] to-[#713f12] border border-amber-300/50 flex flex-col justify-between items-center text-center text-white">
        <span className="text-[11px] font-extrabold text-amber-300 tracking-wider">{ta ? 'டாஸ்' : 'COIN TOSS'}</span>
        <HeroObject kind="coin" size={62} />
        <div>
          <div className="text-2xl font-extrabold text-amber-300">HEADS!</div>
          <div className="text-xs font-bold text-emerald-300">Elected to Bat First</div>
        </div>
        <div className="px-2 py-1 rounded bg-black/40 font-mono text-[11px] text-cyan-200">SG-TOSS-PROOF</div>
      </div>
    );
  }
  if (id === 'series') {
    return (
      <div className="aspect-[4/5] rounded-2xl p-4 bg-gradient-to-br from-[#4c1d95] via-[#1e1b4b] to-[#0b3d91] border border-violet-400/50 flex flex-col justify-between items-center text-center text-white">
        <span className="text-[11px] font-extrabold text-violet-200">{ta ? 'தொடர்' : '3-MATCH SERIES'}</span>
        <div className="text-4xl font-extrabold text-amber-300 tabular-nums">2 – 1</div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold">W</span>
          <span className="px-2 py-1 rounded-full bg-rose-500 text-white text-[11px] font-extrabold">L</span>
          <span className="px-2 py-1 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold">W</span>
        </div>
        <div className="text-xs font-bold text-cyan-200">Player of the Series</div>
      </div>
    );
  }
  if (id === 'passport') {
    return (
      <div className="aspect-[4/5] rounded-2xl p-4 bg-gradient-to-br from-[#064e3b] via-[#0b2545] to-[#050b14] border border-emerald-400/50 flex flex-col justify-between items-center text-center text-white">
        <span className="text-[11px] font-extrabold text-emerald-300">{ta ? 'பாஸ்போர்ட்' : 'ATHLETE PASSPORT'}</span>
        <img src="/avatars/virat-kohli.jpg" alt="" className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-400 shadow-lg" />
        <div>
          <div className="text-base font-extrabold">Demo Athlete</div>
          <div className="text-[11px] text-cyan-200">Chennai · Cricket · Kabaddi</div>
        </div>
        <div className="w-full flex justify-around text-[11px] font-bold bg-black/35 rounded-lg py-1.5 tabular-nums">
          <span>12 M</span><span>340 R</span><span>9 W</span>
        </div>
      </div>
    );
  }
  return (
    <div className="aspect-[4/5] rounded-2xl p-4 bg-gradient-to-br from-[#075e54] via-[#0b1f3a] to-[#2563eb] border border-emerald-300/50 flex flex-col justify-between items-center text-center text-white">
      <span className="text-[11px] font-extrabold text-emerald-200">WA 9:16 + 1080²</span>
      <div className="w-16 h-28 rounded-xl border-2 border-emerald-300 bg-gradient-to-b from-blue-600/40 to-emerald-500/40 flex flex-col items-center justify-center gap-1 p-1">
        <HeroObject kind="cricket-ball" size={32} />
        <span className="text-[11px] font-extrabold leading-none">SIX!</span>
      </div>
      <div className="text-xs font-bold text-amber-300">{ta ? 'ஸ்டேட்டஸ் தயார்' : 'Status Ready'}</div>
    </div>
  );
};

export const ScorecardGalleryAndMvp: React.FC<{ onNotify: (source: string) => void }> = ({ onNotify }) => {
  const [lang, setLang] = useState<'en' | 'ta'>('en');
  const [runs, setRuns] = useState(42);
  const [wickets, setWickets] = useState(3);

  const runPts = runs * MVP_POINTS_CONFIG.run;
  const wicketPts = wickets * MVP_POINTS_CONFIG.wicket;
  const totalPts = runPts + wicketPts;

  return (
    <div className="space-y-8">
      {/* Interactive MVP Poster Arithmetic Demo */}
      <div className="as-glass p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
            Interactive Demo · Exact MVP Math
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            MVP With Zero Guesswork
          </h3>
          <p className="text-sm text-cyan-300 font-semibold">
            MVP yaaru-nu sanda vendaam — points-eh sollum.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#0a1626] border border-sky-300/20 p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-300 uppercase">Runs (×{MVP_POINTS_CONFIG.run} pt)</div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Decrease runs"
                  onClick={() => setRuns((r) => Math.max(0, r - 1))}
                  className="min-w-[42px] min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-2xl font-extrabold text-white tabular-nums">{runs}</span>
                <button
                  type="button"
                  aria-label="Increase runs"
                  onClick={() => setRuns((r) => Math.min(200, r + 1))}
                  className="min-w-[42px] min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0a1626] border border-sky-300/20 p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-300 uppercase">Wickets (×{MVP_POINTS_CONFIG.wicket} pts)</div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Decrease wickets"
                  onClick={() => setWickets((w) => Math.max(0, w - 1))}
                  className="min-w-[42px] min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-2xl font-extrabold text-white tabular-nums">{wickets}</span>
                <button
                  type="button"
                  aria-label="Increase wickets"
                  onClick={() => setWickets((w) => Math.min(10, w + 1))}
                  className="min-w-[42px] min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#050b14] border border-sky-300/20 p-4 text-sm space-y-1.5 tabular-nums">
            <div className="flex justify-between text-slate-300">
              <span>Runs: {runs} × {MVP_POINTS_CONFIG.run} pt</span>
              <span className="font-bold text-white">{runPts}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Wickets: {wickets} × {MVP_POINTS_CONFIG.wicket} pts</span>
              <span className="font-bold text-white">{wicketPts}</span>
            </div>
            <div className="border-t border-sky-300/15 pt-2 flex justify-between text-base font-extrabold text-emerald-300">
              <span>Total MVP Points</span>
              <span>{totalPts} pts</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              downloadSamplePosterPng({
                title: 'MVP Transparent Points',
                subtitle: `Demo Player · ${totalPts} PTS`,
                gradient: ['#422006', '#0e1f3a', '#064e3b'],
                lines: [
                  'Team: Demo XI (Sample)',
                  `Runs: ${runs} × ${MVP_POINTS_CONFIG.run} pt = ${runPts} pts`,
                  `Wickets: ${wickets} × ${MVP_POINTS_CONFIG.wicket} pts = ${wicketPts} pts`,
                  `Exact Total: ${totalPts} MVP pts`,
                ],
                fileName: 'sports-ghuru-sample-mvp-poster.png',
              })
            }
            className="as-grad-btn w-full min-h-[52px] rounded-xl font-bold text-[15px] inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Download Sample MVP PNG (1080×1350)
          </button>
        </div>

        {/* Vibrant Live Poster Card Preview */}
        <div className="mx-auto w-full max-w-[330px] aspect-[4/5] rounded-3xl p-5 bg-gradient-to-br from-[#451a03] via-[#0c2244] to-[#064e3b] border-2 border-amber-400/60 shadow-[0_24px_70px_rgba(245,158,11,0.22)] flex flex-col justify-between text-center">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-amber-300 flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> SPORTS GHURU</span>
            <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950">SAMPLE</span>
          </div>
          <div className="space-y-2 flex flex-col items-center">
            <div className="flex items-center gap-3">
              <img src="/avatars/ms-dhoni.jpg" alt="" className="w-16 h-16 rounded-2xl object-cover ring-2 ring-amber-400 shadow-xl" />
              <HeroObject kind="trophy" size={58} />
            </div>
            <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-300">
              Match MVP Award
            </div>
            <div className="text-2xl font-extrabold text-white leading-tight">Demo Player</div>
            <div className="text-6xl font-extrabold text-amber-300 tabular-nums leading-none drop-shadow">
              {totalPts}
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              Transparent MVP Points
            </div>
          </div>
          <div className="text-xs text-slate-200 bg-black/40 border border-white/15 rounded-xl p-2.5 tabular-nums">
            {runs} Runs ({runPts}) + {wickets} Wkts ({wicketPts}) = <strong className="text-amber-300">{totalPts} pts</strong>
          </div>
        </div>
      </div>

      {/* 9 COLORFUL VISUAL SCORECARD MODELS GALLERY */}
      <div className="as-glass p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold uppercase tracking-wider mb-1.5">
              Actual Visual Poster Previews
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">9 Scorecard &amp; Poster Models</h3>
            <p className="text-sm text-slate-300">Toggle English / தமிழ் and download any SAMPLE PNG (1080×1350 or 1080×1920).</p>
          </div>
          <div className="inline-flex rounded-xl bg-[#050b14] border border-sky-300/25 p-1 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`min-h-[38px] px-4 rounded-lg ${lang === 'en' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('ta')}
              className={`min-h-[38px] px-4 rounded-lg ${lang === 'ta' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'}`}
            >
              தமிழ்
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SCORECARD_MODELS.map((m) => (
            <div key={m.id} className="rounded-2xl bg-[#071122] border border-sky-300/20 p-3 flex flex-col justify-between gap-3 hover:border-cyan-400/50 transition">
              <MiniPosterVisual id={m.id} lang={lang} totalPts={totalPts} />
              <div className="space-y-1 px-0.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-base font-extrabold text-white truncate">{lang === 'en' ? m.titleEn : m.titleTa}</div>
                  <span className="text-xs font-extrabold text-amber-300 tabular-nums shrink-0">{m.ratio}</span>
                </div>
                <div className="text-xs text-slate-300">{lang === 'en' ? m.lineEn : m.lineTa}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadSamplePosterPng({
                      title: m.titleEn,
                      subtitle: m.titleTa,
                      story: m.id === 'wa-status',
                      lines: [m.lineEn, `Format: ${m.ratio}`, 'Both team logos + QR code ready', 'SAMPLE — No private data'],
                      fileName: `sports-ghuru-sample-${m.id}.png`,
                    })
                  }
                  className="flex-1 min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Sample PNG
                </button>
                <button
                  type="button"
                  onClick={() => onNotify(`poster_${m.id}`)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-xs font-bold text-cyan-200"
                >
                  In App
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
