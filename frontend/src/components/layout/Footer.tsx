import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../brand/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print mt-auto bg-[#F7F7F7] dark:bg-zinc-950 border-t border-[#EBEBEB] dark:border-zinc-800 py-14 text-xs text-[#717171] dark:text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#DDDDDD] dark:border-zinc-800">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm text-[#717171] dark:text-zinc-400 max-w-sm leading-relaxed">
              Plan thoughtful Indian journeys with real map locations, Indian Railways &amp; stay links, weather comfort checks, and effortless UPI group splitting.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-semibold text-[#222222] dark:text-white text-xs mb-4">
              Destinations
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/#destinations" className="hover:underline">Jaipur &amp; Udaipur</Link></li>
              <li><Link to="/#destinations" className="hover:underline">Varanasi Ghats</Link></li>
              <li><Link to="/#destinations" className="hover:underline">Goa Coastline</Link></li>
              <li><Link to="/#destinations" className="hover:underline">Munnar &amp; Alleppey</Link></li>
              <li><Link to="/#destinations" className="hover:underline">Leh &amp; Ladakh</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold text-[#222222] dark:text-white text-xs mb-4">
              Planner
            </h4>
            <ul className="space-y-2.5">
              <li><Link to="/trips/new" className="hover:underline">New trip</Link></li>
              <li><Link to="/dashboard" className="hover:underline">My trips</Link></li>
              <li><Link to="/#studio" className="hover:underline">Sample plans</Link></li>
              <li><Link to="/#how-it-works" className="hover:underline">How it works</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold text-[#222222] dark:text-white text-xs mb-4">
              Data Sources
            </h4>
            <ul className="space-y-2.5">
              <li>OpenStreetMap (ODbL)</li>
              <li>OSRM Transit Routing</li>
              <li>Open-Meteo Forecasts</li>
              <li>IRCTC &amp; RedBus Links</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#717171] dark:text-zinc-500">
          <p>© {new Date().getFullYear()} TripMind. Built for travelers across India.</p>
          <p>INR (₹) · Estimated &amp; sourced pricing clearly separated</p>
        </div>
      </div>
    </footer>
  );
};
