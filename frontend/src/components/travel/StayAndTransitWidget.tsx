import React, { useState } from 'react';
import {
  Building2,
  Train,
  Car,
  ExternalLink,
  MapPin,
  Users,
  Calendar,
  Sparkles,
  ShieldCheck,
  DollarSign,
  Bus,
  Compass,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { AccommodationOption, TransportOption, Trip } from '../../types';

interface StayAndTransitWidgetProps {
  trip: Trip;
  accommodationOptions?: AccommodationOption[];
  transportOptions?: TransportOption[];
}

export const StayAndTransitWidget: React.FC<StayAndTransitWidgetProps> = ({
  trip,
  accommodationOptions = [],
  transportOptions = [],
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'stay' | 'transit'>('stay');

  const nights = Math.max(1, trip.duration_days - 1);
  const travelers = trip.travelers_count;
  const roomsNeeded = Math.max(1, Math.ceil(travelers / 2));
  const curr = trip.currency === 'INR' ? '₹' : '$';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow border border-tripmind-yellow/40 text-[10px] font-black uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-tripmind-coral" />
            <span>Deterministic Sourced Benchmarks</span>
          </div>
          <h3 className="text-xl font-black text-tripmind-charcoal-900 dark:text-white">
            Stay & Travel Options Comparison
          </h3>
          <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-0.5">
            Real provider search links and sourced rate benchmarks. TripMind AI never fabricates live bookings or availability.
          </p>
        </div>

        {/* Sub-Tab Toggle Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-tripmind-ivory dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700">
          <button
            onClick={() => setActiveSubTab('stay')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              activeSubTab === 'stay'
                ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 shadow-sm'
                : 'text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400 hover:text-tripmind-charcoal-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Hotels & Lodging ({accommodationOptions.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('transit')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              activeSubTab === 'transit'
                ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 shadow-sm'
                : 'text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400 hover:text-tripmind-charcoal-900 dark:hover:text-white'
            }`}
          >
            <Train className="w-3.5 h-3.5" />
            <span>Transit & Mobility ({transportOptions.length})</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: LODGING & ACCOMMODATION */}
      {activeSubTab === 'stay' && (
        <div className="space-y-6">
          {/* Room Allocation HUD */}
          <div className="p-4 rounded-2xl bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800/80 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5 font-bold text-tripmind-charcoal-900 dark:text-white">
                <Users className="w-4 h-4 text-tripmind-coral" />
                <span>{travelers} Traveler(s)</span>
              </span>

              <span className="text-tripmind-charcoal-400">•</span>

              <span className="flex items-center gap-1.5 font-bold text-tripmind-charcoal-900 dark:text-white">
                <Building2 className="w-4 h-4 text-tripmind-forest dark:text-emerald-400" />
                <span>{roomsNeeded} Room(s) Required</span>
              </span>

              <span className="text-tripmind-charcoal-400">•</span>

              <span className="flex items-center gap-1.5 font-bold text-tripmind-charcoal-900 dark:text-white">
                <Calendar className="w-4 h-4 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
                <span>{nights} Night(s) Stay</span>
              </span>
            </div>

            <div className="text-[11px] font-semibold text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-tripmind-forest dark:text-emerald-400" />
              <span>Calculated deterministically via occupancy formula</span>
            </div>
          </div>

          {/* Lodging Options Grid */}
          {accommodationOptions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {accommodationOptions.map((opt, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow shadow-warm-sm hover:shadow-warm-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700">
                        Tier {idx + 1} • {opt.category}
                      </span>
                      {idx === 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-tripmind-coral/10 text-tripmind-coral border border-tripmind-coral/20">
                          Recommended
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-black text-tripmind-charcoal-900 dark:text-white leading-snug">
                      {opt.name}
                    </h4>

                    <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-tripmind-coral flex-shrink-0" />
                      <span>{opt.address}</span>
                    </p>

                    <div className="p-3 rounded-2xl bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800/60 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-tripmind-charcoal-500 font-medium">Nightly Rate ({roomsNeeded} room{roomsNeeded > 1 ? 's' : ''}):</span>
                        <span className="font-bold text-tripmind-charcoal-900 dark:text-white">
                          {curr}{opt.estimated_nightly_rate.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-1 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-700">
                        <span className="text-tripmind-charcoal-900 dark:text-white font-bold">Total ({nights} nights):</span>
                        <span className="font-black text-sm text-tripmind-forest dark:text-emerald-400">
                          {curr}{opt.total_estimated_cost.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 font-medium leading-relaxed">
                      {opt.provenance_note}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800">
                    <a
                      href={opt.booking_search_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-xs hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>Check Live Rates & Availability</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 text-xs text-tripmind-charcoal-400">
              Generate an itinerary to evaluate lodging benchmarks for this destination.
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: TRANSIT & MOBILITY */}
      {activeSubTab === 'transit' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs flex items-start gap-3">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-900 dark:text-amber-200 block font-bold">
                Route Connection: {trip.origin.name} ➔ {trip.destinations.map(d => d.name).join(', ')}
              </strong>
              <p className="text-amber-800 dark:text-amber-300 mt-0.5 leading-relaxed">
                Inter-city transit options cover the connection between your origin and destinations. Local options provide daily movement between attractions.
              </p>
            </div>
          </div>

          {transportOptions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {transportOptions.map((opt, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow shadow-warm-sm hover:shadow-warm-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-sm text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
                        {opt.mode.toLowerCase().includes('train') || opt.mode.toLowerCase().includes('rail') ? (
                          <Train className="w-4 h-4 text-tripmind-coral" />
                        ) : opt.mode.toLowerCase().includes('bus') || opt.mode.toLowerCase().includes('coach') ? (
                          <Bus className="w-4 h-4 text-amber-500" />
                        ) : opt.mode.toLowerCase().includes('metro') || opt.mode.toLowerCase().includes('public') ? (
                          <Compass className="w-4 h-4 text-tripmind-forest dark:text-emerald-400" />
                        ) : (
                          <Car className="w-4 h-4 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
                        )}
                        <span>{opt.mode}</span>
                      </span>

                      <span className="text-xs font-black text-tripmind-forest dark:text-emerald-400">
                        {curr}{opt.total_estimated_cost.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 leading-relaxed font-medium">
                      {opt.summary}
                    </p>

                    <div className="p-3 rounded-2xl bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800/60 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between text-xs">
                      <span className="text-tripmind-charcoal-400 font-semibold">Daily Allocation:</span>
                      <span className="font-bold text-tripmind-charcoal-900 dark:text-white">
                        ~{curr}{opt.estimated_daily_cost.toLocaleString()} / day
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800">
                    <a
                      href={opt.booking_or_info_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-full border border-tripmind-charcoal-900 dark:border-tripmind-yellow text-tripmind-charcoal-900 dark:text-white hover:bg-tripmind-charcoal-900 hover:text-white dark:hover:bg-tripmind-yellow dark:hover:text-tripmind-charcoal-950 font-black text-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>Check Timetable & Tickets</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 text-xs text-tripmind-charcoal-400">
              Generate an itinerary to evaluate transit options.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

