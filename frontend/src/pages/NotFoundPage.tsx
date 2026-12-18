import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-white dark:bg-[#0F0F10]">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#F7F7F7] dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 flex items-center justify-center mx-auto text-[#FF385C]">
          <Compass className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF385C]">404</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#222222] dark:text-white">
            Page not found
          </h1>
          <p className="text-sm text-[#717171] dark:text-zinc-400">
            The itinerary or route you’re looking for doesn’t exist or may have moved.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="px-6 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Explore</span>
          </Link>
          <Link
            to="/dashboard"
            className="px-5 py-2.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-[#222222] dark:text-white text-xs font-semibold hover:border-[#222222] transition-colors"
          >
            My trips
          </Link>
        </div>
      </div>
    </div>
  );
};
