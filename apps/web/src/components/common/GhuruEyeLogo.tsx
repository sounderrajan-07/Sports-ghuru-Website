import React from 'react';

interface GhuruEyeLogoProps {
  className?: string;
  size?: number;
}

/**
 * Square transparent Diamond Spark Ghuru Eye mark — floats cleanly on dark surfaces.
 */
export const GhuruEyeMark: React.FC<GhuruEyeLogoProps> = ({ className = '', size = 36 }) => {
  return (
    <img
      src="/brand/sports-ghuru-mark.png"
      alt="Sports Ghuru"
      width={size}
      height={size}
      className={`object-contain select-none shrink-0 ${className}`}
      draggable={false}
    />
  );
};

interface GhuruFullLogoProps {
  className?: string;
  alt?: string;
}

/**
 * Official transparent horizontal Sports Ghuru logo (Diamond Spark Eye + SPORTS GHURU + swoosh).
 * Floats borderless on dark surfaces; gains a subtle deep-navy pill only in Light Mode so white
 * "SPORTS" letters stay razor-sharp.
 */
export const GhuruFullLogo: React.FC<GhuruFullLogoProps> = ({
  className = 'h-10 sm:h-11',
  alt = 'Sports Ghuru',
}) => {
  return (
    <span className="inline-flex items-center rounded-xl transition-colors [[data-theme=light]_&]:bg-[#060B19] [[data-theme=light]_&]:px-2 [[data-theme=light]_&]:py-1">
      <img
        src="/brand/sports-ghuru-full.png"
        alt={alt}
        className={`w-auto object-contain select-none shrink-0 ${className}`}
        draggable={false}
      />
    </span>
  );
};

export default GhuruEyeMark;
