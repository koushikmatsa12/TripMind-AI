import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  className?: string;
  variant?: 'full' | 'mark-only' | 'light-on-yellow';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
}) => {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7',
    lg: 'w-9 h-9',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  const isLightOnYellow = variant === 'light-on-yellow';

  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 group select-none ${className}`}>
      {/* Fine Architectural Compass Rose Emblem */}
      <div
        className={`relative ${iconSizes[size]} transition-transform duration-500 ease-out group-hover:rotate-45 flex-shrink-0 flex items-center justify-center`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <circle
            cx="18"
            cy="18"
            r="16"
            stroke="currentColor"
            strokeWidth="1.25"
            className="text-tripmind-charcoal-900/25 dark:text-white/25"
          />
          <path
            d="M18 3L20.8 15.2L33 18L20.8 20.8L18 33L15.2 20.8L3 18L15.2 15.2L18 3Z"
            fill="#B84233"
          />
          <circle cx="18" cy="18" r="2.6" fill="#F8F4EC" />
        </svg>
      </div>

      {variant !== 'mark-only' && (
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-serif font-semibold tracking-tight ${textSizes[size]} ${
              isLightOnYellow
                ? 'text-tripmind-charcoal-900'
                : 'text-tripmind-charcoal-900 dark:text-tripmind-ivory-50'
            }`}
          >
            TripMind
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-tripmind-coral dark:text-tripmind-gold font-medium">
            atelier
          </span>
        </div>
      )}
    </Link>
  );
};
