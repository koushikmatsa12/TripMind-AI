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
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8F6] dark:bg-[#FF385C]/10 text-[#FF385C] border border-[#FF385C]/20 text-[11px] font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sourced Benchmarks</span>
          </div>
          <h3 className="text-xl font-bold text-[#222222] dark:text-white">
            Stay &amp; Travel Options Comparison
          </h3>
          <p className="text-xs text-[#717171] dark:text-zinc-400 mt-0.5">
            Real provider search links and sourced rate benchmarks. TripMind never fabricates live bookings or availability.
          </p>
        </div>

        {/* Sub-Tab Toggle Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700">
          <button
            onClick={() => setActiveSubTab('stay')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'stay'
                ? 'bg-white dark:bg-zinc-900 text-[#222222] dark:text-white shadow-sm border border-[#EBEBEB] dark:border-zinc-700'
                : 'text-[#717171] dark:text-zinc-400 hover:text-[#222222] dark:hover:text-white'
            }`}
          >
            <Building2 className={`w-3.5 h-3.5 ${activeSubTab === 'stay' ? 'text-[#FF385C]' : ''}`} />
            <span>Hotels &amp; Lodging ({accommodationOptions.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('transit')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'transit'
                ? 'bg-white dark:bg-zinc-900 text-[#222222] dark:text-white shadow-sm border border-[#EBEBEB] dark:border-zinc-700'
                : 'text-[#717171] dark:text-zinc-400 hover:text-[#222222] dark:hover:text-white'
            }`}
          >
            <Train className={`w-3.5 h-3.5 ${activeSubTab === 'transit' ? 'text-[#FF385C]' : ''}`} />
            <span>Transit &amp; Mobility ({transportOptions.length})</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: LODGING & ACCOMMODATION */}
      {activeSubTab === 'stay' && (
        <div className="space-y-6">
          {/* Room Allocation HUD */}
          <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5 font-semibold text-[#222222] dark:text-white">
                <Users className="w-4 h-4 text-[#FF385C]" />
                <span>{travelers} Traveler(s)</span>
              </span>

              <span className="text-[#B0B0B0]">•</span>

              <span className="flex items-center gap-1.5 font-semibold text-[#222222] dark:text-white">
                <Building2 className="w-4 h-4 text-[#008A05] dark:text-emerald-400" />
                <span>{roomsNeeded} Room(s) Required</span>
              </span>

              <span className="text-[#B0B0B0]">•</span>

              <span className="flex items-center gap-1.5 font-semibold text-[#222222] dark:text-white">
                <Calendar className="w-4 h-4 text-[#222222] dark:text-zinc-300" />
                <span>{nights} Night(s) Stay</span>
              </span>
            </div>

            <div className="text-[11px] font-medium text-[#717171] dark:text-zinc-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#008A05] dark:text-emerald-400" />
              <span>Calculated deterministically via occupancy formula</span>
            </div>
          </div>

          {/* Lodging Options Grid */}
          {accommodationOptions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {accommodationOptions.map((opt, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 hover:border-[#222222] dark:hover:border-zinc-600 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-300 border border-[#EBEBEB] dark:border-zinc-700">
                        Tier {idx + 1} • {opt.category}
                      </span>
                      {idx === 0 && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#FFF8F6] dark:bg-[#FF385C]/10 text-[#FF385C] border border-[#FF385C]/20">
                          Recommended
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-bold text-[#222222] dark:text-white leading-snug">
                      {opt.name}
                    </h4>

                    <p className="text-xs text-[#717171] dark:text-zinc-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FF385C] flex-shrink-0" />
                      <span>{opt.address}</span>
                    </p>

                    <div className="p-3.5 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 text-xs space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[#717171] dark:text-zinc-400 font-medium">Nightly Rate ({roomsNeeded} room{roomsNeeded > 1 ? 's' : ''}):</span>
                        <span className="font-semibold text-[#222222] dark:text-white">
                          {curr}{opt.estimated_nightly_rate.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-1.5 border-t border-[#EBEBEB] dark:border-zinc-700">
                        <span className="text-[#222222] dark:text-white font-semibold">Total ({nights} nights):</span>
                        <span className="font-bold text-sm text-[#008A05] dark:text-emerald-400">
                          {curr}{opt.total_estimated_cost.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#717171] dark:text-zinc-400 leading-relaxed">
                      {opt.provenance_note}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#EBEBEB] dark:border-zinc-800">
                    <a
                      href={opt.booking_search_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-full bg-[#222222] hover:bg-black dark:bg-white dark:text-[#222222] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Check Live Rates &amp; Availability</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 text-xs text-[#717171]">
              Generate an itinerary to evaluate lodging benchmarks for this destination.
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: TRANSIT & MOBILITY */}
      {activeSubTab === 'transit' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 text-xs flex items-start gap-3">
            <Info className="w-4 h-4 text-[#FF385C] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#222222] dark:text-white block font-semibold">
                Route Connection: {trip.origin.name} → {trip.destinations.map(d => d.name).join(', ')}
              </strong>
              <p className="text-[#717171] dark:text-zinc-400 mt-0.5 leading-relaxed">
                Inter-city transit options cover the connection between your origin and destinations. Local options provide daily movement between attractions.
              </p>
            </div>
          </div>

          {transportOptions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {transportOptions.map((opt, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 hover:border-[#222222] dark:hover:border-zinc-600 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#222222] dark:text-white flex items-center gap-2">
                        {opt.mode.toLowerCase().includes('train') || opt.mode.toLowerCase().includes('rail') ? (
                          <Train className="w-4 h-4 text-[#FF385C]" />
                        ) : opt.mode.toLowerCase().includes('bus') || opt.mode.toLowerCase().includes('coach') ? (
                          <Bus className="w-4 h-4 text-[#FF385C]" />
                        ) : opt.mode.toLowerCase().includes('metro') || opt.mode.toLowerCase().includes('public') ? (
                          <Compass className="w-4 h-4 text-[#008A05] dark:text-emerald-400" />
                        ) : (
                          <Car className="w-4 h-4 text-[#222222] dark:text-zinc-300" />
                        )}
                        <span>{opt.mode}</span>
                      </span>

                      <span className="text-xs font-bold text-[#008A05] dark:text-emerald-400">
                        {curr}{opt.total_estimated_cost.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-[#717171] dark:text-zinc-300 leading-relaxed">
                      {opt.summary}
                    </p>

                    <div className="p-3 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-between text-xs">
                      <span className="text-[#717171] dark:text-zinc-400 font-medium">Daily Allocation:</span>
                      <span className="font-bold text-[#222222] dark:text-white">
                        ~{curr}{opt.estimated_daily_cost.toLocaleString()} / day
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#EBEBEB] dark:border-zinc-800">
                    <a
                      href={opt.booking_or_info_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-[#222222] dark:text-white hover:border-[#222222] hover:bg-[#222222] hover:text-white dark:hover:bg-white dark:hover:text-[#222222] font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Check Timetable &amp; Tickets</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 text-xs text-[#717171]">
              Generate an itinerary to evaluate transit options.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

