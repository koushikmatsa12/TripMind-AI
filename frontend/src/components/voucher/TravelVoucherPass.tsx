import React, { useEffect, useState } from 'react';
import {
  Printer,
  Copy,
  Check,
  PhoneCall,
  ShieldAlert,
  Calendar,
  Clock,
  MapPin,
  Users,
  Compass,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  ChevronDown,
  X,
  Share2,
} from 'lucide-react';
import { api } from '../../services/api';
import { TravelVoucherData } from '../../types';

interface TravelVoucherPassProps {
  tripId: string;
  onClose?: () => void;
}

export const TravelVoucherPass: React.FC<TravelVoucherPassProps> = ({ tripId, onClose }) => {
  const [voucher, setVoucher] = useState<TravelVoucherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchVoucher = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.getTravelVoucher(tripId);
        setVoucher(data);
      } catch (err: any) {
        setError(err.message || 'Failed to generate travel voucher');
      } finally {
        setIsLoading(false);
      }
    };
    fetchVoucher();
  }, [tripId]);

  const handleCopyWhatsApp = () => {
    if (!voucher) return;
    navigator.clipboard.writeText(voucher.plain_text_whatsapp_summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 space-y-3">
        <Compass className="w-8 h-8 text-tripmind-yellow animate-spin mx-auto" />
        <h4 className="font-black text-sm text-tripmind-charcoal-900 dark:text-white">
          Compiling Travel Voucher & Offline Pass...
        </h4>
        <p className="text-xs text-tripmind-charcoal-400">
          Gathering verified route coordinates, Indian emergency helplines, and offline timetable.
        </p>
      </div>
    );
  }

  if (error || !voucher) {
    return (
      <div className="p-8 text-center rounded-3xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 space-y-3">
        <AlertTriangle className="w-8 h-8 text-tripmind-coral mx-auto" />
        <h4 className="font-black text-sm text-red-900 dark:text-red-200">
          Unable to Load Travel Voucher
        </h4>
        <p className="text-xs text-red-700 dark:text-red-300">{error || 'Please generate an itinerary first.'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Action Bar (Hidden in Print) */}
      <div className="no-print flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-tripmind-charcoal-900 dark:text-white">
            Digital Boarding Pass & Travel Voucher
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow font-black">
            {voucher.voucher_code}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyWhatsApp}
            className="px-3.5 py-1.5 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 font-bold text-xs hover:bg-tripmind-ivory flex items-center gap-1.5 transition-all"
            title="Copy WhatsApp-formatted offline summary"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Share WhatsApp Text'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-1.5 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm hover:scale-105 active:scale-95 flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-tripmind-charcoal-400 hover:text-tripmind-charcoal-700 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* PRINTABLE TRAVEL VOUCHER CONTAINER */}
      <div className="rounded-3xl bg-white text-tripmind-charcoal-900 border-2 border-tripmind-charcoal-900 shadow-warm-lg overflow-hidden font-sans print:border-none print:shadow-none print:p-0">
        {/* Ticket Header Stub */}
        <div className="bg-tripmind-yellow p-6 sm:p-8 border-b-2 border-dashed border-tripmind-charcoal-900 relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-tripmind-charcoal-900 text-white font-black text-[10px] tracking-widest uppercase">
                  TripMind AI • Official Travel Pass
                </span>
                <span className="text-[11px] font-mono font-bold text-tripmind-charcoal-800">
                  REF: {voucher.voucher_code}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-tripmind-charcoal-950 tracking-tight mt-1.5">
                {voucher.title}
              </h2>
            </div>

            <div className="text-right sm:border-l-2 sm:border-tripmind-charcoal-900/20 sm:pl-6">
              <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-700">
                Route Origin ➔ Destination
              </span>
              <div className="text-base sm:text-lg font-black text-tripmind-charcoal-950">
                {voucher.origin} ➔ {voucher.destinations.join(', ')}
              </div>
              <div className="text-xs font-bold text-tripmind-charcoal-700 mt-0.5">
                {voucher.start_date} to {voucher.end_date} ({voucher.duration_days} Days)
              </div>
            </div>
          </div>

          {/* Ticket Metadata Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-4 border-t border-tripmind-charcoal-900/20 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-tripmind-charcoal-700">Travelers</span>
              <div className="font-black text-sm text-tripmind-charcoal-950 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>{voucher.travelers_count} Person(s)</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-tripmind-charcoal-700">Budget Cap</span>
              <div className="font-black text-sm text-tripmind-charcoal-950">
                ₹{voucher.total_budget_inr.toLocaleString()} INR
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-tripmind-charcoal-700">Planned Cost</span>
              <div className="font-black text-sm text-tripmind-forest">
                ₹{voucher.total_planned_cost_inr.toLocaleString()} INR
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-tripmind-charcoal-700">Audit Status</span>
              <div className="font-black text-xs text-tripmind-charcoal-900 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-tripmind-coral" />
                <span>Multi-Agent Verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ticket Body Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Statutory Emergency Helpline Box */}
          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-300/80 space-y-2.5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-tripmind-coral" />
              <h3 className="text-xs font-black uppercase tracking-wider text-tripmind-charcoal-900">
                Statutory Emergency & Tourist Helplines (India)
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              {voucher.emergency_helplines.map((h, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-white border border-amber-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-black text-tripmind-charcoal-900 text-[11px]">{h.service}</span>
                      <a
                        href={`tel:${h.number}`}
                        className="px-2 py-0.5 rounded-md bg-tripmind-coral text-white font-mono font-black text-xs hover:scale-105 transition-transform"
                      >
                        {h.number}
                      </a>
                    </div>
                    <p className="text-[10px] text-tripmind-charcoal-600 leading-tight">{h.description}</p>
                  </div>
                  <span className="text-[9px] font-bold text-amber-800 mt-1.5">{h.coverage}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Timetable Schedule Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-tripmind-charcoal-900 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-tripmind-charcoal-600" />
              <span>Day-by-Day Master Timetable</span>
            </h3>

            {voucher.stops.length > 0 ? (
              <div className="overflow-x-auto border border-tripmind-ivory-300 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-tripmind-ivory text-tripmind-charcoal-700 font-black text-[10px] uppercase tracking-wider border-b border-tripmind-ivory-300">
                    <tr>
                      <th className="py-2.5 px-3">Day</th>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Scheduled Stop</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Location / Address</th>
                      <th className="py-2.5 px-3 text-right">Fee (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-tripmind-ivory-200">
                    {voucher.stops.map((stop, idx) => (
                      <tr key={idx} className="hover:bg-tripmind-ivory/30">
                        <td className="py-2.5 px-3 font-black text-tripmind-charcoal-900">
                          Day {stop.day_number}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-tripmind-charcoal-700 whitespace-nowrap">
                          {stop.start_time} - {stop.end_time}
                        </td>
                        <td className="py-2.5 px-3 font-black text-tripmind-charcoal-900">
                          {stop.title}
                          {stop.notes && (
                            <span className="block text-[10px] font-normal text-tripmind-charcoal-500">
                              {stop.notes}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-tripmind-ivory text-tripmind-charcoal-700 border border-tripmind-ivory-300">
                            {stop.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-tripmind-charcoal-600 text-[11px] max-w-xs truncate">
                          {stop.location_name}
                        </td>
                        <td className="py-2.5 px-3 text-right font-black text-tripmind-charcoal-900">
                          {stop.cost_inr > 0 ? `₹${stop.cost_inr.toLocaleString()}` : 'Free'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-tripmind-charcoal-400 py-4 text-center">
                No stops scheduled yet. Click "Generate Itinerary" on the itinerary tab.
              </p>
            )}
          </div>

          {/* Cultural Etiquette & Local Protocol Card */}
          {voucher.cultural_etiquette_highlights.length > 0 && (
            <div className="p-4 rounded-2xl bg-tripmind-ivory border border-tripmind-ivory-300 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-forest flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Local Heritage Etiquette & Survival Tips</span>
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-tripmind-charcoal-700">
                {voucher.cultural_etiquette_highlights.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 font-medium">
                    <span className="text-tripmind-forest font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Ticket Footer Verification Stamp */}
          <div className="pt-4 border-t border-tripmind-ivory-300 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-tripmind-charcoal-500 font-medium">
            <div>
              <span>Generated by </span>
              <strong className="text-tripmind-charcoal-900">TripMind AI Orchestrator</strong>
              <span> • Powered by OpenStreetMap & OR-Tools</span>
            </div>
            <div className="font-mono text-tripmind-charcoal-400">
              VOUCHER ID: {voucher.voucher_code} • {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

