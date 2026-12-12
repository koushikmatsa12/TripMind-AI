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
    lg: 'w-10 h-10',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const isLightText = variant === 'light';

  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 group select-none ${className}`}>
      {/* Modern Travel Route & Compass Pin Emblem */}
      <div
        className={`relative ${iconSizes[size]} rounded-xl bg-gradient-to-br from-[#0F4C81] to-[#1D6FA5] text-white shadow-sm flex-shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
        >
          <path
            d="M12 21C15.5 17.4 19 14.1764 19 10.2C19 6.22355 15.866 3 12 3C8.13401 3 5 6.22355 5 10.2C5 14.1764 8.5 17.4 12 21Z"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="10" r="2.5" fill="#F59E0B" />
        </svg>
      </div>

      {variant !== 'mark-only' && (
        <div className="flex items-center gap-1">
          <span
            className={`font-extrabold tracking-tight ${textSizes[size]} ${
              isLightText
                ? 'text-white'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            Trip
            <span className={isLightText ? 'text-sky-300' : 'text-[#0F4C81] dark:text-sky-400'}>
              Mind
            </span>
          </span>
        </div>
      )}
    </Link>
  );
};
