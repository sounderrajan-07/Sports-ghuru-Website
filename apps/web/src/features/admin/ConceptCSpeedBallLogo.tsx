import React from 'react';
import { GhuruEyeMark } from '../../components/common/GhuruEyeLogo.js';

interface ConceptCSpeedBallLogoProps {
  compact?: boolean;
}

/**
 * Admin Command Centre logo — upgraded to official Diamond Spark Ghuru Eye mark
 * while keeping the exported component name for drop-in compatibility.
 */
export const ConceptCSpeedBallLogo: React.FC<ConceptCSpeedBallLogoProps> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 min-w-0">
    <div className="w-9 h-9 rounded-xl sg-logo-grad p-0.5 flex items-center justify-center shrink-0">
      <div className="w-full h-full bg-[#060B19] rounded-[10px] flex items-center justify-center overflow-hidden">
        <GhuruEyeMark size={28} className="w-7 h-7" />
      </div>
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
