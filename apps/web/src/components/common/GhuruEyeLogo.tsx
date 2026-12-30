import React from 'react';

interface GhuruEyeLogoProps {
  className?: string;
  size?: number;
}

/**
 * Square Diamond Spark Ghuru Eye mark — used for compact/icon slots.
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

interface GhuruFullLogoProps {
  className?: string;
  alt?: string;
}

/**
 * Full official horizontal Sports Ghuru logo (Diamond Spark Eye + SPORTS GHURU wordmark + swoosh).
 * Tightly cropped from `Sports ghuru logo.png` (1760x518).
 */
export const GhuruFullLogo: React.FC<GhuruFullLogoProps> = ({
  className = 'h-9 sm:h-11',
  alt = 'Sports Ghuru',
}) => {
  return (
    <img
      src="/brand/sports-ghuru-full.png"
      alt={alt}
      className={`w-auto object-contain rounded-lg select-none shrink-0 px-1.5 py-0.5 ${className}`}
      style={{ background: '#01032d' }}
      draggable={false}
    />
  );
};

export default GhuruEyeMark;
