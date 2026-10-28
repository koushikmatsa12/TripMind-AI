import React from 'react';
import { Database, MapPin, CloudRain, Cpu, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8 text-xs text-slate-500 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 dark:text-slate-100">TripMind AI</span>
            <span>— Multi-Agent Travel Planning & Verification Architecture</span>
          </div>

          {/* Sourced Evidence Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">
              <MapPin className="w-3.5 h-3.5 text-teal-500" />
              <span>OpenStreetMap & Nominatim</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">
              <Cpu className="w-3.5 h-3.5 text-blue-500" />
              <span>OSRM & Google OR-Tools</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">
              <CloudRain className="w-3.5 h-3.5 text-indigo-500" />
              <span>Open-Meteo Weather</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Deterministic Validation</span>
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400 text-[11px]">
          <p>© {new Date().getFullYear()} TripMind AI. Sourced data used with attribution. Estimates clearly distinguished from verified provider inventory.</p>
          <p>Production Ready Portfolio Build • CSE Capstone Engineering System</p>
        </div>
      </div>
    </footer>
  );
};
