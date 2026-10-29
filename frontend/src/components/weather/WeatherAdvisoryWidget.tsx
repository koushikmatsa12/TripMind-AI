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
      <div className="p-8 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 space-y-3">
        <div className="w-8 h-8 border-3 border-tripmind-yellow border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300">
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
    <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 via-white to-tripmind-yellow/10 dark:from-tripmind-charcoal-900 dark:via-tripmind-charcoal-900 dark:to-tripmind-charcoal-950 border border-tripmind-yellow-300/40 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tripmind-yellow-100 dark:bg-tripmind-yellow-900/40 border border-tripmind-yellow-300 dark:border-tripmind-yellow-700/50 text-tripmind-charcoal-900 dark:text-tripmind-yellow-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Sun className="w-3.5 h-3.5 text-tripmind-coral" />
            <span>Heat & Climate Safety Advisory</span>
          </div>
          <h3 className="text-xl font-black text-tripmind-charcoal-900 dark:text-white">
            {advisory.destination} Thermal & UV Protection Intelligence
          </h3>
          <p className="text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 mt-0.5">
            {advisory.season_summary}
          </p>
        </div>

        {/* Overall Comfort Score Gauge */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 font-black text-lg flex items-center justify-center">
            {advisory.comfort_score}
          </div>
          <div>
            <span className="text-[10px] font-bold text-tripmind-charcoal-400 uppercase tracking-wider block">
              Travel Comfort
            </span>
            <span className="text-xs font-bold text-tripmind-charcoal-900 dark:text-white">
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
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 border ${
              selectedDay === d.day_number
                ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 border-transparent shadow-warm-sm'
                : 'bg-white dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border-tripmind-ivory-300 dark:border-tripmind-charcoal-700'
            }`}
          >
            <span>Day {d.day_number}</span>
            <span className="text-[10px] opacity-75 font-normal">({d.heat_index_c}°C)</span>
          </button>
        ))}
      </div>

      {/* Active Day Advisory Card */}
      {activeDay && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Column 1: Sun & UV Profile */}
          <div className="p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-800/80 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-400 flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-tripmind-coral" />
              <span>Thermal Profile</span>
            </span>
            <div className="text-xl font-black text-tripmind-charcoal-900 dark:text-white">
              {activeDay.heat_index_c}°C Heat Index
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-400">
                UV: {activeDay.uv_level}
              </span>
              <span className="text-[10px] text-tripmind-charcoal-500">
                Peak: {activeDay.peak_uv_window}
              </span>
            </div>
          </div>

          {/* Column 2: Recommended Windows */}
          <div className="p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-800/80 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-tripmind-forest dark:text-emerald-400" />
              <span>Best Outdoor Windows</span>
            </span>
            <div className="text-xs font-bold text-tripmind-charcoal-900 dark:text-white space-y-1">
              {activeDay.recommended_outdoor_windows.map((w, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
            <span className="text-[10px] text-tripmind-charcoal-400 block">
              Optimal lighting & lower ambient heat
            </span>
          </div>

          {/* Column 3: Hydration & Midday Swap */}
          <div className="p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-800/80 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-400 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-blue-500" />
              <span>Hydration Target</span>
            </span>
            <div className="text-xl font-black text-blue-600 dark:text-blue-400">
              {activeDay.hydration_liters} Liters / day
            </div>
            <span className="text-[10px] text-tripmind-charcoal-500 block">
              Rain Risk: {activeDay.precipitation_risk}
            </span>
          </div>
        </div>
      )}

      {/* Indoor Alternative Tip */}
      {activeDay?.indoor_recommendation && (
        <div className="p-3.5 rounded-2xl bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 text-xs font-semibold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 flex items-start gap-2.5">
          <Building className="w-4 h-4 text-tripmind-coral flex-shrink-0 mt-0.5" />
          <span><strong>Midday Air-Conditioned Alternative:</strong> {activeDay.indoor_recommendation}</span>
        </div>
      )}
    </div>
  );
};

