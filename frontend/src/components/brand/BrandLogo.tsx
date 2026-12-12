import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  className?: string;
  variant?: 'full' | 'mark-only' | 'light-on-yellow' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-9 h-9',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const isLightText = variant === 'light';

  return (
    <Link to="/" className={`inline-flex items-center gap-2 group select-none ${className}`}>
      {/* Clean Consumer Travel Waypoint Mark */}
      <div
        className={`relative ${iconSizes[size]} flex-shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
      >
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <path
            d="M16 3C10.477 3 6 7.477 6 13C6 20.5 16 29 16 29C16 29 26 20.5 26 13C26 7.477 21.523 3 16 3Z"
            fill="#FF385C"
          />
          <circle cx="16" cy="13" r="4.2" fill="#FFFFFF" />
        </svg>
      </div>

      {variant !== 'mark-only' && (
        <span
          className={`font-extrabold tracking-[-0.03em] ${textSizes[size]} ${
            isLightText
              ? 'text-white'
              : 'text-[#FF385C]'
          }`}
        >
          tripmind
        </span>
      )}
    </Link>
  );
};
