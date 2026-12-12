import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Train, CloudSun, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print mt-auto bg-[#0A2540] text-slate-300 py-14 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-4">
            <BrandLogo size="md" variant="light" />
            <p className="text-sm text-slate-300 max-w-sm leading-relaxed">
              Smart Indian travel planning built around realistic day-by-day pacing, transparent rupee budgets, live weather checks, and shareable group itineraries.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10">
                <MapPin className="w-3 h-3 text-amber-400" />
                <span>OpenStreetMap &amp; OSRM</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10">
                <Train className="w-3 h-3 text-sky-400" />
                <span>IRCTC &amp; RedBus Links</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10">
                <CloudSun className="w-3 h-3 text-emerald-400" />
                <span>Open-Meteo Weather</span>
              </span>
            </div>
          </div>

          {/* Destinations */}
          <div className="md:col-span-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-4">
              Popular Circuits
            </h4>
            <ul className="space-y-2.5 text-slate-300">
              <li>
                <a href="#destinations" className="hover:text-white transition-colors">
                  Golden Triangle (Delhi · Agra · Jaipur)
                </a>
              </li>
              <li>
                <a href="#destinations" className="hover:text-white transition-colors">
                  Varanasi Spiritual Ghats
                </a>
              </li>
              <li>
                <a href="#destinations" className="hover:text-white transition-colors">
                  Goa Coastal Escapes
                </a>
              </li>
              <li>
                <a href="#destinations" className="hover:text-white transition-colors">
                  Kerala Tea Hills &amp; Backwaters
                </a>
              </li>
              <li>
                <a href="#destinations" className="hover:text-white transition-colors">
                  Leh &amp; Ladakh High Passes
                </a>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div className="md:col-span-2">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-4">
              Planner Tools
            </h4>
            <ul className="space-y-2.5 text-slate-300">
              <li>
                <Link to="/trips/new" className="hover:text-white transition-colors">
                  Create a Trip
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  My Saved Trips
                </Link>
              </li>
              <li>
                <a href="#studio" className="hover:text-white transition-colors">
                  Sample Itineraries
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
            </ul>
          </div>

          {/* Trust */}
          <div className="md:col-span-2">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-4">
              Standards
            </h4>
            <ul className="space-y-2.5 text-slate-300">
              <li className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Real Map Coordinates</span>
              </li>
              <li>Honest INR Estimates</li>
              <li>No Invented Bookings</li>
              <li>Offline Pass &amp; .ics Sync</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} TripMind. Geographic data © OpenStreetMap contributors.</p>
          <p>Built for Indian travelers · INR (₹) Native</p>
        </div>
      </div>
    </footer>
  );
};
