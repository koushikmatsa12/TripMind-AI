import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print mt-auto border-t border-[#E5DEC9] dark:border-[#282B2E] bg-[#F8F4EC] dark:bg-[#101214] py-16 text-xs text-[#5C5953] dark:text-[#9D988E]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E5DEC9] dark:border-[#282B2E]">
          {/* Brand Colophon */}
          <div className="md:col-span-5 space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm leading-relaxed text-[#4A4741] dark:text-[#B4AFA5] max-w-sm font-light">
              Thoughtfully composed travel across India — pairing cultural heritage research, realistic transit timing, and transparent budgeting without invented bookings.
            </p>
            <p className="font-mono text-[11px] text-[#7D786E] dark:text-[#78746C] pt-1">
              Data sourced from OpenStreetMap (ODbL), OSRM &amp; Open-Meteo.
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-3 md:col-start-7">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#171715] dark:text-[#F3EFE6] mb-4">
              Index
            </h4>
            <ul className="space-y-2.5 text-[13px]">
              <li>
                <Link to="/trips/new" className="hover:text-[#B84233] dark:hover:text-[#DEB868] transition-colors">
                  Trip Composer
                </Link>
              </li>
              <li>
                <a href="#destinations" className="hover:text-[#B84233] dark:hover:text-[#DEB868] transition-colors">
                  Destinations
                </a>
              </li>
              <li>
                <a href="#studio" className="hover:text-[#B84233] dark:hover:text-[#DEB868] transition-colors">
                  Field Journal
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#B84233] dark:hover:text-[#DEB868] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#B84233] dark:hover:text-[#DEB868] transition-colors">
                  Saved Trips
                </Link>
              </li>
            </ul>
          </div>

          {/* Provenance & Ethics */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#171715] dark:text-[#F3EFE6] mb-4">
              Principles
            </h4>
            <ul className="space-y-2.5 text-[13px]">
              <li>Real geographic coordinates</li>
              <li>Honest cost estimates in INR</li>
              <li>No fabricated hotel inventory</li>
              <li>Climate-aware pacing</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#7D786E] dark:text-[#78746C]">
          <p>© {new Date().getFullYear()} TripMind Atelier. Built for travelers who value realistic pacing.</p>
          <p className="font-mono">26.9124° N, 75.7873° E — New Delhi &amp; Jaipur</p>
        </div>
      </div>
    </footer>
  );
};
