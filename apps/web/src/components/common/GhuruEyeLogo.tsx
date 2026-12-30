import React from 'react';

interface GhuruEyeLogoProps {
  className?: string;
  size?: number;
}

/**
 * Official Diamond Spark Ghuru Eye logo mark — renders the exact approved PNG
 * artwork (cropped cleanly from `Sports ghuru logo.png`) instead of a hand-drawn SVG.
 */
export const GhuruEyeMark: React.FC<GhuruEyeLogoProps> = ({ className = '', size = 36 }) => {
  return (
    <img
      src="/brand/sports-ghuru-mark.png"
      alt="Sports Ghuru"
      width={size}
      height={size}
      className={`object-contain rounded-xl select-none shrink-0 ${className}`}
      style={{ background: '#01032d' }}
      draggable={false}
    />
  );
};

export default GhuruEyeMark;
