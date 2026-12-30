import React from 'react';
import { GhuruEyeMark, GhuruFullLogo } from '../../components/common/GhuruEyeLogo.js';

interface ConceptCSpeedBallLogoProps {
  compact?: boolean;
}

/**
 * Admin Command Centre logo — renders the exact approved full horizontal Sports Ghuru PNG.
 */
export const ConceptCSpeedBallLogo: React.FC<ConceptCSpeedBallLogoProps> = ({ compact = false }) => (
  <div className="flex items-center gap-2 min-w-0">
    {compact ? (
      <div className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center shrink-0" style={{ background: 'var(--sg-logo-bg)' }}>
        <GhuruEyeMark size={36} className="w-full h-full" />
      </div>
    ) : (
      <div className="min-w-0 space-y-0.5">
        <GhuruFullLogo className="h-9" />
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-400 pl-1.5 truncate">
          Command Centre
        </div>
      </div>
    )}
  </div>
);
