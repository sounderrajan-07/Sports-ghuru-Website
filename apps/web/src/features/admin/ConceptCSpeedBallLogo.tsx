import React from 'react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';

interface ConceptCSpeedBallLogoProps {
  compact?: boolean;
}

/**
 * Admin Command Centre logo — renders the exact approved Diamond Spark Ghuru Eye PNG.
 */
export const ConceptCSpeedBallLogo: React.FC<ConceptCSpeedBallLogoProps> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 min-w-0">
    <div className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center ring-1 ring-cyan-400/25 shrink-0" style={{ background: '#01032d' }}>
      <GhuruEyeMark size={36} className="w-full h-full" />
    </div>
    {!compact && (
      <div className="min-w-0 leading-tight">
        <div className="text-sm font-black italic tracking-tight text-white truncate flex items-center gap-1">
          <span>SPORTS</span>
          <span className="bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            GHURU
          </span>
        </div>
        <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 truncate">
          Command Centre
        </div>
      </div>
    )}
  </div>
);
