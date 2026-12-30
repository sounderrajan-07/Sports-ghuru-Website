import { useId } from 'react';
import type { HeroKind } from './types';

/**
 * HeroObject — shaded SVG hero for every HeroKind. No external assets.
 * Each instance gets unique gradient ids (useId) so many heroes can
 * share a page without gradient collisions.
 */

type Palette = readonly [light: string, main: string, dark: string, accent: string];

const PALETTES: Record<HeroKind, Palette> = {
  'cricket-ball': ['#ff8a7a', '#d7263d', '#7f1020', '#ffffff'],
  'cricket-ball-white': ['#ffffff', '#eef1f5', '#aeb8c6', '#d7263d'],
  stumps: ['#ffd98a', '#e8a93d', '#9a6214', '#d7263d'],
  bat: ['#f3d9ae', '#d9a45f', '#8f5a24', '#173a6b'],
  coin: ['#ffe9a3', '#f4b942', '#a86e0a', '#fff7dd'],
  raider: ['#5eead4', '#0d9488', '#083f3a', '#fbbf24'],
  football: ['#ffffff', '#e8edf3', '#93a3b8', '#14213d'],
  shuttle: ['#ffffff', '#eef2f7', '#9fb0c3', '#e11d48'],
  volleyball: ['#ffffff', '#dbeafe', '#7aa5d2', '#f59e0b'],
  basketball: ['#ffb26b', '#f97316', '#9a3412', '#431407'],
  'tennis-ball': ['#e7f98a', '#b8d92e', '#5f7a08', '#ffffff'],
  'tt-bat': ['#ff8a7a', '#dc2626', '#7f1d1d', '#f3d9ae'],
  hockey: ['#f3d9ae', '#c98a45', '#7c4a16', '#ffffff'],
  medal: ['#ffe9a3', '#f4b942', '#a86e0a', '#2563eb'],
  wave: ['#7dd3fc', '#0284c7', '#0c3a5e', '#5eead4'],
  knight: ['#e2e8f0', '#94a3b8', '#334155', '#f4b942'],
  trophy: ['#ffe9a3', '#f4b942', '#a86e0a', '#fff7dd'],
  crown: ['#ffe9a3', '#f4b942', '#a86e0a', '#e11d48'],
  flame: ['#fde68a', '#f97316', '#b91c1c', '#fff7cc'],
  star: ['#fff3b0', '#fbbf24', '#b45309', '#ffffff'],
  jersey: ['#60a5fa', '#2563eb', '#172554', '#ffffff'],
  hammer: ['#f3d9ae', '#b07a3f', '#5f3a14', '#f4b942'],
  scratch: ['#c4b5fd', '#7c3aed', '#3b1470', '#f4b942'],
  wheel: ['#fda4af', '#e11d48', '#881337', '#fbbf24'],
  cap: ['#5eead4', '#0d9488', '#083f3a', '#fbbf24'],
  glove: ['#ff8a7a', '#dc2626', '#7f1d1d', '#ffffff'],
  boot: ['#475569', '#1e293b', '#020617', '#5eead4'],
  heart: ['#fda4af', '#e11d48', '#881337', '#ffffff'],
  shield: ['#7dd3fc', '#2563eb', '#172554', '#f4b942'],
  clock: ['#ffffff', '#e8edf3', '#64748b', '#e11d48'],
  'generic-star': ['#fff3b0', '#fbbf24', '#b45309', '#ffffff'],
};

function starPoints(cx: number, cy: number, outer: number, inner: number, points = 5): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / points) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function wedge(cx: number, cy: number, r: number, fromDeg: number, toDeg: number): string {
  const p = (deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  };
  return `M ${cx} ${cy} L ${p(fromDeg)} A ${r} ${r} 0 0 1 ${p(toDeg)} Z`;
}

interface Ids { main: string; metal: string; glow: string }

function Ball({ fill, children }: { fill: string; children?: React.ReactNode }) {
  return (
    <>
      <circle cx="100" cy="98" r="64" fill={fill} />
      {children}
      <ellipse cx="76" cy="66" rx="26" ry="16" fill="#fff" opacity="0.45" transform="rotate(-28 76 66)" />
      <circle cx="100" cy="98" r="64" fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="2" />
    </>
  );
}

function content(kind: HeroKind, ids: Ids, pal: Palette): React.ReactNode {
  const main = `url(#${ids.main})`;
  const metal = `url(#${ids.metal})`;
  const [, , dark, accent] = pal;
  switch (kind) {
    case 'cricket-ball':
    case 'cricket-ball-white': {
      const seam = kind === 'cricket-ball' ? '#fff' : accent;
      return (
        <Ball fill={main}>
          <path d="M62 44 Q92 98 62 152" fill="none" stroke={seam} strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" />
          <path d="M138 44 Q108 98 138 152" fill="none" stroke={seam} strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" />
          <path d="M52 52 Q82 98 52 144M148 52 Q118 98 148 144" fill="none" stroke={seam} strokeWidth="2" opacity="0.55" strokeDasharray="6 6" />
        </Ball>
      );
    }
    case 'stumps':
      return (
        <>
          {[58, 92, 126].map((x) => (
            <g key={x}>
              <rect x={x} y="46" width="16" height="118" rx="7" fill={metal} stroke={dark} strokeWidth="2" />
              <rect x={x + 3} y="52" width="4" height="104" rx="2" fill="#fff" opacity="0.4" />
            </g>
          ))}
          <rect x="62" y="36" width="34" height="9" rx="4.5" fill={accent} transform="rotate(-7 79 40)" />
          <rect x="104" y="36" width="34" height="9" rx="4.5" fill={accent} transform="rotate(7 121 40)" />
          <circle cx="152" cy="150" r="17" fill={main} />
          <path d="M143 138 Q152 150 143 162" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="4 3" />
        </>
      );
    case 'bat':
      return (
        <g transform="rotate(24 100 100)">
          <rect x="92" y="14" width="16" height="58" rx="7" fill={accent} />
          {[24, 36, 48].map((y) => <rect key={y} x="92" y={y} width="16" height="4" fill="#fff" opacity="0.5" />)}
          <path d="M78 68 h44 l6 78 q1 22 -20 22 h-16 q-21 0 -20 -22 Z" fill={metal} stroke={dark} strokeWidth="2.5" />
          <path d="M100 74 v88" stroke={dark} strokeWidth="3" opacity="0.35" strokeLinecap="round" />
          <polygon points={starPoints(100, 116, 15, 6)} fill={accent} opacity="0.9" />
        </g>
      );
    case 'coin':
      return (
        <>
          <circle cx="100" cy="98" r="66" fill={main} stroke={dark} strokeWidth="3" />
          <circle cx="100" cy="98" r="54" fill="none" stroke={dark} strokeWidth="2.5" strokeDasharray="4 5" opacity="0.65" />
          <path d="M64 118 L58 76 L84 96 L100 64 L116 96 L142 76 L136 118 Z" fill={metal} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <rect x="64" y="118" width="72" height="11" rx="5" fill={metal} stroke={dark} strokeWidth="3" />
          {[70, 100, 130].map((x) => <circle key={x} cx={x} cy={x === 100 ? 58 : 70} r="6" fill={accent} stroke={dark} strokeWidth="2" />)}
          <ellipse cx="74" cy="62" rx="24" ry="13" fill="#fff" opacity="0.5" transform="rotate(-30 74 62)" />
        </>
      );
    case 'raider':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="122" cy="42" r="15" fill="#8a4b2a" />
          <path d="M112 58 Q92 84 78 108" fill="none" stroke={main} strokeWidth="24" />
          <path d="M104 70 L142 88 L164 74" fill="none" stroke="#8a4b2a" strokeWidth="13" />
          <path d="M96 80 L58 96 L38 84" fill="none" stroke="#8a4b2a" strokeWidth="13" />
          <path d="M80 106 L52 140 L34 162" fill="none" stroke={dark} strokeWidth="16" />
          <path d="M82 108 L118 128 L152 126" fill="none" stroke={dark} strokeWidth="16" />
          <path d="M104 64 Q92 86 84 102" fill="none" stroke={accent} strokeWidth="7" />
          <path d="M22 168 H178" stroke={accent} strokeWidth="5" strokeDasharray="12 8" />
        </g>
      );
    case 'football':
      return (
        <Ball fill={main}>
          <polygon points={starPoints(100, 98, 27, 27, 5)} fill={accent} transform="rotate(18 100 98)" />
          {[0, 72, 144, 216, 288].map((deg) => {
            const a = ((deg - 72) * Math.PI) / 180;
            const x = 100 + 58 * Math.cos(a);
            const y = 98 + 58 * Math.sin(a);
            return <polygon key={deg} points={starPoints(x, y, 17, 17, 5)} fill={accent} opacity="0.92" transform={`rotate(${deg} ${x} ${y})`} />;
          })}
          <path d="M100 71 V44M126 90 L150 78M116 120 L132 142M84 120 L68 142M74 90 L50 78" stroke={accent} strokeWidth="3" opacity="0.6" />
        </Ball>
      );
    case 'shuttle':
      return (
        <>
          <path d="M70 128 L44 44 L74 36 L88 120 ZM92 124 L86 34 L114 34 L108 124 ZM110 120 L126 36 L156 44 L130 128 Z" fill={main} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M52 78 H148M62 104 H138" stroke={accent} strokeWidth="4" opacity="0.75" />
          <path d="M64 132 a36 30 0 0 0 72 0 Z" fill={metal} stroke={dark} strokeWidth="2.5" />
          <path d="M64 132 h72" stroke={accent} strokeWidth="7" />
        </>
      );
    case 'volleyball':
      return (
        <Ball fill={main}>
          <path d="M40 74 Q100 44 160 74 Q104 96 40 74Z" fill="#2563eb" opacity="0.9" />
          <path d="M46 132 Q84 92 78 40 Q122 78 116 140 Q78 154 46 132Z" fill={accent} opacity="0.92" />
          <path d="M116 140 Q150 112 160 74 Q136 118 116 140Z" fill="#0d9488" opacity="0.9" />
          <path d="M40 74 Q100 44 160 74M78 40 Q84 92 46 132M116 140 Q122 78 160 74" fill="none" stroke={dark} strokeWidth="3" opacity="0.55" />
        </Ball>
      );
    case 'basketball':
      return (
        <Ball fill={main}>
          <g fill="none" stroke={dark} strokeWidth="4">
            <path d="M36 98 H164M100 34 V162" />
            <path d="M52 48 Q92 98 52 148M148 48 Q108 98 148 148" />
          </g>
        </Ball>
      );
    case 'tennis-ball':
      return (
        <Ball fill={main}>
          <path d="M48 48 Q100 98 48 148M152 48 Q100 98 152 148" fill="none" stroke="#fff" strokeWidth="7" />
        </Ball>
      );
    case 'tt-bat':
      return (
        <>
          <rect x="88" y="128" width="24" height="48" rx="9" fill={accent} stroke={dark} strokeWidth="2.5" transform="rotate(-14 100 150)" />
          <circle cx="94" cy="88" r="58" fill={main} stroke={dark} strokeWidth="3" />
          <circle cx="94" cy="88" r="47" fill="none" stroke="#fff" strokeWidth="2.5" opacity="0.45" />
          <ellipse cx="70" cy="58" rx="22" ry="12" fill="#fff" opacity="0.4" transform="rotate(-28 70 58)" />
          <circle cx="156" cy="140" r="18" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
          <ellipse cx="149" cy="132" rx="7" ry="4" fill="#e2e8f0" transform="rotate(-25 149 132)" />
        </>
      );
    case 'hockey':
      return (
        <>
          <path d="M132 24 L84 128 Q76 152 48 152 H34" fill="none" stroke={metal} strokeWidth="17" strokeLinecap="round" />
          <path d="M132 24 L84 128 Q76 152 48 152 H34" fill="none" stroke={dark} strokeWidth="17" strokeLinecap="round" strokeDasharray="0 999" opacity="0" />
          <path d="M126 34 L88 122" stroke="#fff" strokeWidth="4" opacity="0.45" strokeLinecap="round" />
          <rect x="120" y="16" width="24" height="34" rx="8" fill="#173a6b" transform="rotate(24 132 33)" />
          <circle cx="140" cy="150" r="19" fill="#fff" stroke="#94a3b8" strokeWidth="2.5" />
          <ellipse cx="133" cy="142" rx="7" ry="4" fill="#e2e8f0" transform="rotate(-25 133 142)" />
        </>
      );
    case 'medal':
      return (
        <>
          <path d="M72 18 L100 84 L58 96 L44 30 Z" fill={accent} />
          <path d="M128 18 L100 84 L142 96 L156 30 Z" fill="#e11d48" />
          <path d="M72 18 L100 84 L86 90 L60 26 ZM128 18 L100 84 L114 90 L140 26 Z" fill="#fff" opacity="0.35" />
          <circle cx="100" cy="122" r="46" fill={main} stroke={dark} strokeWidth="3" />
          <circle cx="100" cy="122" r="36" fill="none" stroke={dark} strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
          <polygon points={starPoints(100, 122, 24, 10)} fill={metal} stroke={dark} strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    case 'wave':
      return (
        <>
          <circle cx="126" cy="52" r="15" fill="#8a4b2a" />
          <path d="M118 66 Q92 78 76 96" fill="none" stroke="#8a4b2a" strokeWidth="13" strokeLinecap="round" />
          <path d="M20 118 Q52 82 84 112 Q112 138 138 104 Q158 78 182 102 L182 168 Q150 142 118 164 Q86 186 54 162 Q34 148 20 160 Z" fill={main} />
          <path d="M20 132 Q54 102 88 128 Q120 152 150 120 Q168 102 182 116" fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" />
          <path d="M28 156 Q62 132 96 154 Q130 176 172 148" fill="none" stroke="#e0f2fe" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
          {[44, 66, 158].map((x, i) => <circle key={x} cx={x} cy={70 + i * 14} r={5 - i} fill="#bae6fd" />)}
        </>
      );
    case 'knight':
      return (
        <>
          <path d="M64 168 V138 Q64 122 82 112 L62 92 Q54 82 66 74 L92 52 Q96 34 112 28 L116 48 Q140 58 140 88 V168 Z" fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <path d="M92 52 Q84 84 92 112" fill="none" stroke={dark} strokeWidth="4" opacity="0.45" />
          <circle cx="104" cy="66" r="6" fill={dark} />
          <circle cx="76" cy="84" r="4" fill={dark} />
          <path d="M64 140 H140" stroke={accent} strokeWidth="7" />
          <rect x="52" y="164" width="96" height="12" rx="6" fill={metal} stroke={dark} strokeWidth="2" />
        </>
      );
    case 'trophy':
      return (
        <>
          <path d="M58 34 Q24 38 34 72 Q42 98 72 100M142 34 Q176 38 166 72 Q158 98 128 100" fill="none" stroke={metal} strokeWidth="11" />
          <path d="M56 26 H144 L138 84 Q134 116 100 116 Q66 116 62 84 Z" fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <polygon points={starPoints(100, 66, 22, 9)} fill={accent} stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="90" y="114" width="20" height="26" fill={metal} stroke={dark} strokeWidth="2" />
          <path d="M68 142 H132 L140 166 H60 Z" fill={metal} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="80" cy="48" rx="10" ry="22" fill="#fff" opacity="0.45" transform="rotate(-12 80 48)" />
        </>
      );
    case 'crown':
      return (
        <>
          <path d="M36 140 L28 62 L72 96 L100 42 L128 96 L172 62 L164 140 Z" fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <rect x="36" y="140" width="128" height="24" rx="9" fill={metal} stroke={dark} strokeWidth="3" />
          {[28, 100, 172].map((x, i) => <circle key={x} cx={x} cy={i === 1 ? 36 : 56} r="10" fill={i === 1 ? accent : '#2563eb'} stroke={dark} strokeWidth="2.5" />)}
          {[68, 100, 132].map((x, i) => <circle key={x} cx={x} cy="118" r="9" fill={['#2563eb', accent, '#0d9488'][i]} stroke="#fff" strokeWidth="2" />)}
          <path d="M52 128 L48 84 L76 106" fill="none" stroke="#fff" strokeWidth="5" opacity="0.45" strokeLinejoin="round" />
        </>
      );
    case 'flame':
      return (
        <>
          <path d="M100 16 Q112 52 140 78 Q164 102 156 134 Q148 168 100 168 Q52 168 44 132 Q38 102 64 76 Q58 96 76 104 Q70 62 100 16Z" fill={main} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M100 78 Q124 104 120 132 Q116 156 100 156 Q82 156 78 132 Q76 106 100 78Z" fill={accent} />
          <path d="M100 116 Q112 130 108 144 Q104 154 100 154 Q94 154 92 142 Q92 128 100 116Z" fill="#fff" />
        </>
      );
    case 'star':
    case 'generic-star':
      return (
        <>
          {kind === 'generic-star' && (
            <>
              <circle cx="100" cy="98" r="76" fill="none" stroke={accent} strokeWidth="3" strokeDasharray="5 9" opacity="0.8" />
              {[36, 164, 150].map((x, i) => (
                <polygon key={x} points={starPoints(x, [44, 52, 150][i], 11, 4.5, 4)} fill={accent} />
              ))}
            </>
          )}
          <polygon points={starPoints(100, 98, 68, 28)} fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <polygon points={starPoints(92, 90, 38, 16)} fill="#fff" opacity="0.35" strokeLinejoin="round" />
        </>
      );
    case 'jersey':
      return (
        <>
          <path d="M70 34 L36 52 L52 92 L66 84 V166 H134 V84 L148 92 L164 52 L130 34 Q100 56 70 34Z" fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <path d="M70 34 Q100 56 130 34 Q124 62 100 62 Q76 62 70 34Z" fill={accent} />
          <path d="M66 132 H134" stroke={accent} strokeWidth="9" />
          <text x="100" y="122" textAnchor="middle" fontSize="44" fontWeight="800" fill="#fff" fontFamily="inherit">10</text>
          <path d="M52 92 L66 84M148 92 L134 84" stroke={accent} strokeWidth="6" />
        </>
      );
    case 'hammer':
      return (
        <g transform="rotate(-28 100 100)">
          <rect x="90" y="82" width="20" height="92" rx="9" fill={metal} stroke={dark} strokeWidth="2.5" />
          <rect x="42" y="34" width="116" height="48" rx="16" fill={main} stroke={dark} strokeWidth="3" />
          <rect x="42" y="34" width="22" height="48" rx="11" fill={accent} />
          <rect x="136" y="34" width="22" height="48" rx="11" fill={accent} />
          <rect x="88" y="34" width="24" height="48" fill="#fff" opacity="0.3" />
        </g>
      );
    case 'scratch':
      return (
        <>
          <rect x="30" y="44" width="140" height="112" rx="16" fill={main} stroke={dark} strokeWidth="3" transform="rotate(-5 100 100)" />
          <g transform="rotate(-5 100 100)">
            <rect x="46" y="62" width="108" height="52" rx="12" fill="#cbd5e1" />
            {[66, 92, 118, 140].map((x, i) => <circle key={x} cx={x} cy={80 + (i % 2) * 18} r="13" fill="#e2e8f0" opacity="0.9" />)}
            <polygon points={starPoints(100, 88, 19, 8)} fill={accent} stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
            <rect x="58" y="128" width="84" height="10" rx="5" fill="#fff" opacity="0.75" />
          </g>
          <circle cx="158" cy="140" r="17" fill={metal} stroke={dark} strokeWidth="2" />
          <text x="158" y="147" textAnchor="middle" fontSize="19" fontWeight="800" fill={dark}>₹</text>
        </>
      );
    case 'wheel': {
      const cols = ['#e11d48', '#f59e0b', '#0d9488', '#2563eb', '#7c3aed', '#f97316', '#0891b2', '#65a30d'];
      return (
        <>
          {cols.map((c, i) => <path key={c} d={wedge(100, 100, 66, i * 45, i * 45 + 45)} fill={c} stroke="#fff" strokeWidth="3" />)}
          <circle cx="100" cy="100" r="66" fill="none" stroke={dark} strokeWidth="4" />
          <circle cx="100" cy="100" r="20" fill={metal} stroke={dark} strokeWidth="3" />
          <polygon points={starPoints(100, 100, 12, 5)} fill={dark} />
          <path d="M100 14 L86 40 H114 Z" fill={accent} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      );
    }
    case 'cap':
      return (
        <>
          <path d="M38 116 Q42 56 100 52 Q158 56 162 116 Z" fill={main} stroke={dark} strokeWidth="3" />
          <path d="M100 52 Q84 82 82 116M100 52 Q116 82 118 116" fill="none" stroke={dark} strokeWidth="3" opacity="0.4" />
          <path d="M24 118 Q100 96 182 118 Q186 138 158 140 H52 Q22 138 24 118Z" fill={metal} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="100" cy="50" r="9" fill={accent} stroke={dark} strokeWidth="2" />
          <polygon points={starPoints(100, 90, 17, 7)} fill={accent} strokeLinejoin="round" />
        </>
      );
    case 'glove':
      return (
        <>
          <path d="M62 158 V92 Q62 40 104 40 Q142 40 142 84 L142 108 Q164 96 170 116 Q174 136 144 146 V158 Z" fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <path d="M78 58 Q70 92 76 124" fill="none" stroke="#fff" strokeWidth="7" opacity="0.45" strokeLinecap="round" />
          <path d="M104 44 Q112 76 108 104" fill="none" stroke={dark} strokeWidth="3" opacity="0.35" />
          <rect x="58" y="154" width="90" height="20" rx="8" fill={accent} stroke={dark} strokeWidth="2.5" />
          <path d="M74 164 H132" stroke={dark} strokeWidth="3" strokeDasharray="6 5" opacity="0.5" />
        </>
      );
    case 'boot':
      return (
        <>
          <path d="M42 52 Q66 44 84 66 L104 92 Q138 104 164 116 Q180 124 176 140 H44 Q34 140 36 126 L40 66 Q40 54 42 52Z" fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <path d="M44 140 H176" stroke={accent} strokeWidth="8" />
          {[58, 88, 118, 152].map((x) => <path key={x} d={`M${x} 146 h14 l-4 14 h-7 Z`} fill={accent} />)}
          {[64, 80, 96].map((x, i) => <path key={x} d={`M${x} ${62 + i * 12} l18 8`} stroke="#fff" strokeWidth="5" strokeLinecap="round" />)}
          <path d="M118 104 Q142 112 162 122" fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round" />
        </>
      );
    case 'heart':
      return (
        <>
          <path d="M100 166 Q30 116 34 68 Q38 32 72 34 Q94 36 100 56 Q106 36 128 34 Q162 32 166 68 Q170 116 100 166Z" fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <path d="M46 96 H78 L90 74 L106 116 L116 96 H154" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="68" cy="58" rx="18" ry="10" fill="#fff" opacity="0.5" transform="rotate(-28 68 58)" />
        </>
      );
    case 'shield':
      return (
        <>
          <path d="M100 22 L158 42 V96 Q158 146 100 176 Q42 146 42 96 V42 Z" fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
          <path d="M100 36 L144 52 V96 Q144 134 100 160 Q56 134 56 96 V52 Z" fill="none" stroke={accent} strokeWidth="4" opacity="0.9" />
          <polygon points={starPoints(100, 94, 30, 13)} fill={accent} stroke={dark} strokeWidth="2" strokeLinejoin="round" />
          <path d="M62 52 Q58 96 74 128" fill="none" stroke="#fff" strokeWidth="6" opacity="0.4" strokeLinecap="round" />
        </>
      );
    case 'clock':
      return (
        <>
          <circle cx="100" cy="100" r="68" fill={main} stroke={dark} strokeWidth="5" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            const long = i % 3 === 0;
            return (
              <line key={i} x1={100 + (long ? 50 : 55) * Math.sin(a)} y1={100 - (long ? 50 : 55) * Math.cos(a)}
                x2={100 + 60 * Math.sin(a)} y2={100 - 60 * Math.cos(a)} stroke={dark} strokeWidth={long ? 5 : 3} strokeLinecap="round" />
            );
          })}
          <path d="M100 100 L100 58M100 100 L132 116" stroke={dark} strokeWidth="8" strokeLinecap="round" />
          <path d="M100 100 L74 130" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <circle cx="100" cy="100" r="8" fill={accent} stroke="#fff" strokeWidth="2.5" />
          <ellipse cx="74" cy="62" rx="24" ry="13" fill="#fff" opacity="0.55" transform="rotate(-28 74 62)" />
        </>
      );
    default:
      return <polygon points={starPoints(100, 98, 68, 28)} fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round" />;
  }
}

export function HeroObject({ kind, size = 160 }: { kind: HeroKind; size?: number }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ids: Ids = { main: `sg-h-${raw}-m`, metal: `sg-h-${raw}-t`, glow: `sg-h-${raw}-g` };
  const pal = PALETTES[kind] ?? PALETTES['generic-star'];
  const [light, mainCol, dark] = pal;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={ids.main} cx="35%" cy="28%" r="85%">
          <stop offset="0%" stopColor={light} />
          <stop offset="55%" stopColor={mainCol} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
        <linearGradient id={ids.metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="55%" stopColor={mainCol} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <radialGradient id={ids.glow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={light} stopOpacity="0.55" />
          <stop offset="100%" stopColor={light} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="96" r="84" fill={`url(#${ids.glow})`} />
      <ellipse cx="100" cy="174" rx="54" ry="10" fill="#000" opacity="0.28" />
      {content(kind, ids, pal)}
    </svg>
  );
}
