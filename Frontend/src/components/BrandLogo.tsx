import React from 'react';

interface BrandLogoProps {
  variant?: 'full' | 'icon';
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 32, title: 'text-base', sub: 'text-[10px]' },
  md: { box: 38, title: 'text-lg', sub: 'text-[11px]' },
  lg: { box: 46, title: 'text-2xl', sub: 'text-xs' },
};

/**
 * Original geometric CampusCare brand mark combining an academic campus facade
 * with a protective teal care arc.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  theme = 'light',
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const { box, title, sub } = SIZE_MAP[size];
  const isDarkSurface = theme === 'dark';

  const mark = (
    <svg
      width={box}
      height={box}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        width="40"
        height="40"
        rx="10"
        fill={isDarkSurface ? '#16A6A1' : '#142B4A'}
      />
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="8.5"
        stroke={isDarkSurface ? 'rgba(255,255,255,0.22)' : '#1E3A5F'}
        strokeWidth="1"
      />
      {/* Pediment roof */}
      <path d="M20 7.5L9.5 14.5H30.5L20 7.5Z" fill="#FFFFFF" />
      {/* Three campus pillars */}
      <rect x="12" y="16.5" width="3.2" height="9.5" rx="1" fill="#FFFFFF" />
      <rect x="18.4" y="16.5" width="3.2" height="9.5" rx="1" fill="#FFFFFF" />
      <rect x="24.8" y="16.5" width="3.2" height="9.5" rx="1" fill="#FFFFFF" />
      {/* Care / protection sweep */}
      <path
        d="M8.5 27.2C12.2 31.1 16.5 32.5 20 32.5C24.5 32.5 28.8 30.2 31.8 26.1"
        stroke={isDarkSurface ? '#0B1930' : '#16A6A1'}
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Focal beacon */}
      <circle
        cx="20"
        cy="11.8"
        r="1.4"
        fill={isDarkSurface ? '#0B1930' : '#16A6A1'}
      />
    </svg>
  );

  if (variant === 'icon') {
    return <span className={`inline-flex items-center ${className}`}>{mark}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {mark}
      <span className="flex flex-col leading-none">
        <span
          className={`font-bold tracking-tight ${title} ${
            isDarkSurface ? 'text-white' : 'text-[#142B4A]'
          }`}
        >
          Campus<span className={isDarkSurface ? 'text-[#E5F6F4]' : 'text-[#16A6A1]'}>Care</span>
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 font-medium tracking-wide ${sub} ${
              isDarkSurface ? 'text-slate-300' : 'text-[#718096]'
            }`}
          >
            Smarter Campus. Better Living.
          </span>
        )}
      </span>
    </span>
  );
};
