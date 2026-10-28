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
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const isLightOnYellow = variant === 'light-on-yellow';

  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 group select-none ${className}`}>
      {/* Bespoke TripMind Asterisk-Compass Emblem */}
      <div
        className={`relative ${iconSizes[size]} transition-transform duration-300 group-hover:rotate-45 group-hover:scale-105 flex-shrink-0 flex items-center justify-center`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
        >
          {/* Coral 8-Point Compass Asterisk Petals */}
          <rect x="16" y="2" width="4" height="32" rx="2" fill="#E65353" />
          <rect x="2" y="16" width="32" height="4" rx="2" fill="#E65353" />
          <rect
            x="6.1"
            y="7.5"
            width="4"
            height="30"
            rx="2"
            transform="rotate(-45 6.1 7.5)"
            fill="#E65353"
          />
          <rect
            x="27.3"
            y="4.7"
            width="4"
            height="30"
            rx="2"
            transform="rotate(45 27.3 4.7)"
            fill="#E65353"
          />
          {/* Center Golden Core */}
          <circle cx="18" cy="18" r="4.5" fill="#F5BE38" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      </div>

      {variant !== 'mark-only' && (
        <div className="flex items-center gap-1.5">
          <span
            className={`font-black tracking-tight ${textSizes[size]} ${
              isLightOnYellow
                ? 'text-tripmind-charcoal-900'
                : 'text-tripmind-charcoal-900 dark:text-tripmind-charcoal-50'
            }`}
          >
            TripMind
          </span>
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
              isLightOnYellow
                ? 'bg-tripmind-charcoal-900 text-tripmind-yellow-300'
                : 'bg-tripmind-yellow text-tripmind-charcoal-900'
            }`}
          >
            AI
          </span>
        </div>
      )}
    </Link>
  );
};

