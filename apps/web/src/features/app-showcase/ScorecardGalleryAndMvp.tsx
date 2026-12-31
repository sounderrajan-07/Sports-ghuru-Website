import React, { useState } from 'react';
import { Download, Minus, Plus } from 'lucide-react';
import { MVP_POINTS_CONFIG, SCORECARD_MODELS, trackShowcaseEvent } from './appShowcaseData.js';

function downloadSamplePosterPng(opts: {
  title: string;
  subtitle: string;
  lines: string[];
  accent?: string;
  fileName: string;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, '#050b14');
  grad.addColorStop(0.55, '#0b1d36');
  grad.addColorStop(1, '#062b26');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.strokeStyle = opts.accent || '#22d3ee';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 984, 1254);

  ctx.fillStyle = '#f5c451';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPORTS GHURU · SAMPLE POSTER', 540, 130);

  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(opts.title.toUpperCase(), 540, 260);

  ctx.fillStyle = '#f2f8ff';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(opts.subtitle, 540, 390);

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(110, 480, 860, 560);
  ctx.strokeStyle = 'rgba(125,211,252,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(110, 480, 860, 560);

  ctx.textAlign = 'left';
  ctx.font = '600 38px sans-serif';
  opts.lines.forEach((line, idx) => {
    ctx.fillStyle = idx === opts.lines.length - 1 ? '#34d399' : '#e2eef8';
    ctx.fillText(line, 160, 580 + idx * 96);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fb6cc';
  ctx.font = '600 28px sans-serif';
  ctx.fillText('Illustrative Demo · Coming Soon on Google Play', 540, 1180);
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('sports-ghuru-website.vercel.app/app', 540, 1235);

  const link = document.createElement('a');
  link.download = opts.fileName;
  link.href = canvas.toDataURL('image/png');
  link.click();
  trackShowcaseEvent('app_poster_download');
}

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
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
            Interactive Demo · Exact MVP Math
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            MVP With Zero Guesswork
          </h3>
          <p className="text-sm text-cyan-300 font-semibold">
            MVP yaaru-nu sanda vendaam — points-eh sollum.
          </p>

          {/* Bounded +/- steppers */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#0a1626] border border-sky-300/15 p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-400 uppercase">Runs (×{MVP_POINTS_CONFIG.run} pt)</div>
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

            <div className="rounded-2xl bg-[#0a1626] border border-sky-300/15 p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-400 uppercase">Wickets (×{MVP_POINTS_CONFIG.wicket} pts)</div>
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

          <div className="rounded-2xl bg-[#050b14] border border-sky-300/15 p-4 text-sm space-y-1.5 tabular-nums">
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

        {/* Live Poster Card Preview */}
        <div className="mx-auto w-full max-w-[320px] aspect-[4/5] rounded-3xl p-5 bg-gradient-to-br from-[#071224] via-[#0c2240] to-[#07312a] border-2 border-cyan-400/50 shadow-[0_24px_60px_rgba(0,0,0,0.6)] flex flex-col justify-between text-center">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-amber-300">SPORTS GHURU</span>
            <span className="px-2 py-0.5 rounded bg-black/40 text-cyan-300">SAMPLE</span>
          </div>
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-300">
              Match MVP Award
            </div>
            <div className="text-2xl font-extrabold text-white">Demo Player</div>
            <div className="text-xs font-bold text-slate-300">Demo XI</div>
            <div className="text-6xl font-extrabold as-grad-text tabular-nums pt-2">
              {totalPts}
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              Transparent MVP Points
            </div>
          </div>
          <div className="text-xs text-slate-300 bg-black/30 rounded-xl p-2.5 tabular-nums">
            {runs} Runs ({runPts}) + {wickets} Wkts ({wicketPts}) = <strong className="text-white">{totalPts} pts</strong>
          </div>
        </div>
      </div>

      {/* 9 Scorecard Models Gallery with EN/TA Toggle */}
      <div className="as-glass p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-2xl font-extrabold text-white">9 Scorecard &amp; Poster Models</h3>
            <p className="text-sm text-slate-300">Designed for WhatsApp Status &amp; Instagram — download any SAMPLE PNG.</p>
          </div>
          <div className="inline-flex rounded-xl bg-[#050b14] border border-sky-300/20 p-1 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`min-h-[36px] px-3 rounded-lg ${lang === 'en' ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('ta')}
              className={`min-h-[36px] px-3 rounded-lg ${lang === 'ta' ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400'}`}
            >
              தமிழ்
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SCORECARD_MODELS.map((m) => (
            <div key={m.id} className="rounded-2xl bg-[#0a1626] border border-sky-300/15 p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-extrabold text-amber-300 tabular-nums">{m.ratio}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-xs font-bold">SAMPLE</span>
                </div>
                <div className="text-base font-extrabold text-white">{lang === 'en' ? m.titleEn : m.titleTa}</div>
                <div className="text-[13px] text-slate-300 mt-1">{lang === 'en' ? m.lineEn : m.lineTa}</div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-sky-300/10">
                <button
                  type="button"
                  onClick={() =>
                    downloadSamplePosterPng({
                      title: m.titleEn,
                      subtitle: m.titleTa,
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
                  className="min-h-[40px] px-3 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-xs font-bold text-cyan-200"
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
