import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Cpu, CloudRain, ShieldCheck, Heart, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print mt-auto border-t border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 bg-white dark:bg-tripmind-charcoal-900 py-12 text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <BrandLogo size="md" />
            <p className="text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 max-w-sm leading-relaxed">
              TripMind AI is an intelligent, multi-agent travel planning platform engineered with deterministic route optimization, verified geographic data, and automated itinerary constraint verification.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-[10px] font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300">
                <MapPin className="w-3 h-3 text-tripmind-coral" />
                <span>OpenStreetMap & OSRM</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-[10px] font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300">
                <Cpu className="w-3 h-3 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
                <span>Google OR-Tools TSP</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-[10px] font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300">
                <CloudRain className="w-3 h-3 text-blue-500" />
                <span>Open-Meteo Weather</span>
              </span>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-tripmind-charcoal-900 dark:text-white mb-3">
              Explore & Plan
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/trips/new" className="hover:text-tripmind-coral transition-colors">
                  Smart Trip Builder
                </Link>
              </li>
              <li>
                <a href="#destinations" className="hover:text-tripmind-coral transition-colors">
                  Find Destinations
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-tripmind-coral transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#agents" className="hover:text-tripmind-coral transition-colors">
                  AI Multi-Agent Graph
                </a>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-tripmind-coral transition-colors">
                  User Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Engineering */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-tripmind-charcoal-900 dark:text-white mb-3">
              Trust & Transparency
            </h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-1.5 text-tripmind-forest dark:text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% Sourced Provenance</span>
              </li>
              <li>Zero Fabricated Bookings</li>
              <li>Zero Synthetic Reviews</li>
              <li>Deterministic Budget Math</li>
              <li>Argon2id Encrypted Auth</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-tripmind-charcoal-400 text-[11px]">
          <p>© {new Date().getFullYear()} TripMind AI. Sourced data used with attribution. Estimates clearly distinguished from verified provider inventory.</p>
          <p className="font-semibold text-tripmind-charcoal-500 dark:text-tripmind-charcoal-300">
            Production-Ready Final Year CSE Capstone System
          </p>
        </div>
      </div>
    </footer>
  );
};
