import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 22 : 26}
        height={compact ? 19 : 22}
        viewBox="0 0 26 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="0" y="0" width="16" height="5" fill="#0F1115" />
        <rect x="20" y="0" width="6" height="5" fill="#D9381E" />
        <rect x="0" y="8.5" width="16" height="5" fill="#0F1115" />
        <rect x="0" y="17" width="26" height="5" fill="#0F1115" />
      </svg>
      <span className="font-sans font-semibold tracking-tight text-headline-lg text-on-surface leading-none">
        lino
      </span>
    </div>
  );
};
