import React from 'react';

interface StarOfDavidIconProps {
  className?: string;
  strokeWidth?: number;
}

/**
 * Geometrically exact 6-pointed Star of David (Magen David) SVG watermark/icon.
 */
export const StarOfDavidIcon: React.FC<StarOfDavidIconProps> = ({
  className = 'w-24 h-24',
  strokeWidth = 3.5,
}) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <polygon
      points="50,8 86.37,71 13.63,71"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="miter"
    />
    <polygon
      points="50,92 13.63,29 86.37,29"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="miter"
    />
  </svg>
);
