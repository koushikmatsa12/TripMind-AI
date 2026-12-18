import React, { useState, useEffect } from 'react';
import {
  Sun,
  ShieldAlert,
  Clock,
  Droplets,
  Building,
  Info,
  Thermometer,
  Sparkles,
  CloudSun
} from 'lucide-react';
import { TripWeatherAdvisoryResponse, DaySafetyAdvisory } from '../../types';
import { api } from '../../services/api';

interface WeatherAdvisoryWidgetProps {
  tripId: string;
}

export const WeatherAdvisoryWidget: React.FC<WeatherAdvisoryWidgetProps> = ({ tripId }) => {
  const [advisory, setAdvisory] = useState<TripWeatherAdvisoryResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(1);

  useEffect(() => {
    fetchAdvisory();
  }, [tripId]);

  const fetchAdvisory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getWeatherAdvisory(tripId);
      setAdvisory(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load weather safety advisory');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3">
        <div className="w-7 h-7 border-2 border-[#FF385C] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-medium text-[#717171] dark:text-zinc-400">
          Computing heat index, UV exposure windows, and indoor schedule recommendations...
        </p>
      </div>
    );
  }

  if (error || !advisory) {
    return null;
  }

  const activeDay = advisory.days_advisories.find(d => d.day_number === selectedDay) || advisory.days_advisories[0];

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_2px_16px_rgba(0,0,0,0.04)] space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8F6] dark:bg-[#FF385C]/10 border border-[#FF385C]/20 text-[#FF385C] text-[11px] font-semibold uppercase tracking-wider mb-2">
            <Sun className="w-3.5 h-3.5" />
            <span>Heat &amp; Climate Safety Advisory</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#222222] dark:text-white">
            {advisory.destination} Thermal &amp; UV Protection Intelligence
          </h3>
          <p className="text-xs text-[#717171] dark:text-zinc-400 mt-0.5">
            {advisory.season_summary}
          </p>
        </div>

        {/* Overall Comfort Score Gauge */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/70 border border-[#EBEBEB] dark:border-zinc-700">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#008A05] dark:text-emerald-400 font-bold text-base flex items-center justify-center border border-emerald-200 dark:border-emerald-900/50">
            {advisory.comfort_score}
          </div>
          <div>
            <span className="text-[10px] font-semibold text-[#717171] dark:text-zinc-400 uppercase tracking-wider block">
              Travel Comfort
            </span>
            <span className="text-xs font-bold text-[#222222] dark:text-white">
              {advisory.comfort_score >= 80 ? 'Optimal Sightseeing' : 'High Heat Caution'}
            </span>
          </div>
        </div>
      </div>

      {/* Day Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {advisory.days_advisories.map(d => (
          <button
            key={d.day_number}
            onClick={() => setSelectedDay(d.day_number)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 border ${
              selectedDay === d.day_number
                ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222] border-transparent shadow-sm'
                : 'bg-[#F7F7F7] dark:bg-zinc-800/60 text-[#222222] dark:text-zinc-300 border-[#EBEBEB] dark:border-zinc-700 hover:border-[#222222]'
            }`}
          >
            <span>Day {d.day_number}</span>
            <span className="text-[11px] opacity-75 font-normal">({d.heat_index_c}°C)</span>
          </button>
        ))}
      </div>

      {/* Active Day Advisory Card */}
      {activeDay && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Column 1: Sun & UV Profile */}
          <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/50 border border-[#EBEBEB] dark:border-zinc-700 space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400 flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>Thermal Profile</span>
            </span>
            <div className="text-xl font-bold text-[#222222] dark:text-white">
              {activeDay.heat_index_c}°C Heat Index
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-[#FF385C] border border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-900/50">
                UV: {activeDay.uv_level}
              </span>
              <span className="text-[11px] text-[#717171] dark:text-zinc-400">
                Peak: {activeDay.peak_uv_window}
              </span>
            </div>
          </div>

          {/* Column 2: Recommended Windows */}
          <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/50 border border-[#EBEBEB] dark:border-zinc-700 space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#008A05] dark:text-emerald-400" />
              <span>Best Outdoor Windows</span>
            </span>
            <div className="text-xs font-semibold text-[#222222] dark:text-white space-y-1">
              {activeDay.recommended_outdoor_windows.map((w, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#008A05]" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
            <span className="text-[11px] text-[#717171] dark:text-zinc-400 block">
              Optimal lighting &amp; lower ambient heat
            </span>
          </div>

          {/* Column 3: Hydration & Midday Swap */}
          <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/50 border border-[#EBEBEB] dark:border-zinc-700 space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Hydration Target</span>
            </span>
            <div className="text-xl font-bold text-sky-600 dark:text-sky-400">
              {activeDay.hydration_liters} Liters / day
            </div>
            <span className="text-[11px] text-[#717171] dark:text-zinc-400 block">
              Rain Risk: {activeDay.precipitation_risk}
            </span>
          </div>
        </div>
      )}

      {/* Indoor Alternative Tip */}
      {activeDay?.indoor_recommendation && (
        <div className="p-3.5 rounded-xl bg-[#FFF8F6] dark:bg-zinc-800/80 border border-[#FF385C]/20 dark:border-zinc-700 text-xs font-medium text-[#222222] dark:text-zinc-200 flex items-start gap-2.5">
          <Building className="w-4 h-4 text-[#FF385C] flex-shrink-0 mt-0.5" />
          <span><strong>Midday Air-Conditioned Alternative:</strong> {activeDay.indoor_recommendation}</span>
        </div>
      )}
    </div>
  );
};

