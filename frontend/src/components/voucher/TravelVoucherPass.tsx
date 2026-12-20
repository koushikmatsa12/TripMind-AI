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

  const handleCopyWhatsApp = async () => {
    if (!voucher) return;
    const summaryText = voucher.plain_text_whatsapp_summary;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = summaryText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Unable to copy summary to clipboard.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3">
        <Compass className="w-8 h-8 text-[#FF385C] animate-spin mx-auto" />
        <h4 className="font-bold text-sm text-[#222222] dark:text-white">
          Compiling Travel Voucher &amp; Offline Pass...
        </h4>
        <p className="text-xs text-[#717171] dark:text-zinc-400">
          Gathering verified route coordinates, Indian emergency helplines, and offline timetable.
        </p>
      </div>
    );
  }

  if (error || !voucher) {
    return (
      <div className="p-8 text-center rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 space-y-3">
        <AlertTriangle className="w-8 h-8 text-[#FF385C] mx-auto" />
        <h4 className="font-bold text-sm text-red-900 dark:text-red-200">
          Unable to Load Travel Voucher
        </h4>
        <p className="text-xs text-[#FF385C]">{error || 'Please generate an itinerary first.'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Action Bar (Hidden in Print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold text-[#222222] dark:text-white">
            Digital Boarding Pass &amp; Travel Voucher
          </span>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 text-[#222222] dark:text-zinc-200 font-semibold">
            {voucher.voucher_code}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyWhatsApp}
            className="px-4 py-2 rounded-full border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-[#222222] dark:text-zinc-200 font-semibold text-xs hover:border-[#222222] dark:hover:border-white flex items-center gap-1.5 transition-colors"
            title="Copy WhatsApp-formatted offline summary"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#008A05] dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Share WhatsApp Text'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] font-semibold text-xs hover:bg-black dark:hover:bg-zinc-200 flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-[#717171] hover:text-[#222222] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* PRINTABLE TRAVEL VOUCHER CONTAINER */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 text-[#222222] dark:text-zinc-100 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_8px_28px_rgba(0,0,0,0.06)] overflow-hidden font-sans print:border-none print:shadow-none print:p-0">
        {/* Ticket Header Stub */}
        <div className="bg-[#F7F7F7] dark:bg-zinc-800/80 p-6 sm:p-8 border-b border-dashed border-[#DDDDDD] dark:border-zinc-700 relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] font-semibold text-[10px] tracking-widest uppercase">
                  TripMind AI &bull; Official Travel Pass
                </span>
                <span className="text-[11px] font-mono font-semibold text-[#717171] dark:text-zinc-400">
                  REF: {voucher.voucher_code}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] dark:text-white tracking-tight mt-2">
                {voucher.title}
              </h2>
            </div>

            <div className="sm:text-right sm:border-l sm:border-[#DDDDDD] dark:sm:border-zinc-700 sm:pl-6">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400">
                Route Origin &rarr; Destination
              </span>
              <div className="text-base sm:text-lg font-bold text-[#222222] dark:text-white mt-0.5">
                {voucher.origin} &rarr; {voucher.destinations.join(', ')}
              </div>
              <div className="text-xs font-medium text-[#717171] dark:text-zinc-400 mt-0.5">
                {voucher.start_date} to {voucher.end_date} ({voucher.duration_days} Days)
              </div>
            </div>
          </div>

          {/* Ticket Metadata Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-[#EBEBEB] dark:border-zinc-700 text-xs">
            <div>
              <span className="text-[11px] uppercase font-semibold text-[#717171] dark:text-zinc-400">Travelers</span>
              <div className="font-bold text-sm text-[#222222] dark:text-white flex items-center gap-1.5 mt-0.5">
                <Users className="w-3.5 h-3.5 text-[#717171]" />
                <span>{voucher.travelers_count} Person(s)</span>
              </div>
            </div>

            <div>
              <span className="text-[11px] uppercase font-semibold text-[#717171] dark:text-zinc-400">Budget Cap</span>
              <div className="font-bold text-sm text-[#222222] dark:text-white mt-0.5">
                ₹{voucher.total_budget_inr.toLocaleString()} INR
              </div>
            </div>

            <div>
              <span className="text-[11px] uppercase font-semibold text-[#717171] dark:text-zinc-400">Planned Cost</span>
              <div className="font-bold text-sm text-[#008A05] dark:text-emerald-400 mt-0.5">
                ₹{voucher.total_planned_cost_inr.toLocaleString()} INR
              </div>
            </div>

            <div>
              <span className="text-[11px] uppercase font-semibold text-[#717171] dark:text-zinc-400">Audit Status</span>
              <div className="font-semibold text-xs text-[#222222] dark:text-white flex items-center gap-1.5 mt-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FF385C]" />
                <span>Multi-Agent Verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ticket Body Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Statutory Emergency Helpline Box */}
          <div className="p-4 rounded-2xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#FF385C]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white">
                Statutory Emergency &amp; Tourist Helplines (India)
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              {voucher.emergency_helplines.map((h, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-[#222222] dark:text-white text-xs">{h.service}</span>
                      <a
                        href={`tel:${h.number}`}
                        className="px-2.5 py-0.5 rounded-full bg-[#FF385C] text-white font-mono font-bold text-xs hover:bg-[#E00B41] transition-colors"
                      >
                        {h.number}
                      </a>
                    </div>
                    <p className="text-[11px] text-[#717171] dark:text-zinc-400 leading-tight">{h.description}</p>
                  </div>
                  <span className="text-[10px] font-semibold text-[#717171] dark:text-zinc-400 mt-1.5">{h.coverage}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Timetable Schedule Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] dark:text-white flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>Day-by-Day Master Timetable</span>
            </h3>

            {voucher.stops.length > 0 ? (
              <div className="overflow-x-auto border border-[#EBEBEB] dark:border-zinc-800 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F7] dark:bg-zinc-800 text-[#717171] dark:text-zinc-300 font-semibold text-[11px] uppercase tracking-wider border-b border-[#EBEBEB] dark:border-zinc-700">
                    <tr>
                      <th className="py-2.5 px-3">Day</th>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Scheduled Stop</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Location / Address</th>
                      <th className="py-2.5 px-3 text-right">Fee (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBEBEB] dark:divide-zinc-800">
                    {voucher.stops.map((stop, idx) => (
                      <tr key={idx} className="hover:bg-[#F7F7F7]/60 dark:hover:bg-zinc-800/40">
                        <td className="py-2.5 px-3 font-bold text-[#222222] dark:text-white whitespace-nowrap">
                          Day {stop.day_number}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-medium text-[#717171] dark:text-zinc-300 whitespace-nowrap">
                          {stop.start_time} - {stop.end_time}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#222222] dark:text-white">
                          {stop.title}
                          {stop.notes && (
                            <span className="block text-[11px] font-normal text-[#717171] dark:text-zinc-400">
                              {stop.notes}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-300 border border-[#EBEBEB] dark:border-zinc-700">
                            {stop.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#717171] dark:text-zinc-400 text-[11px] max-w-xs truncate">
                          {stop.location_name}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#222222] dark:text-white">
                          {stop.cost_inr > 0 ? `₹${stop.cost_inr.toLocaleString()}` : 'Free'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-[#717171] dark:text-zinc-400 py-4 text-center">
                No stops scheduled yet. Click "Generate Plan" on the itinerary tab.
              </p>
            )}
          </div>

          {/* Cultural Etiquette & Local Protocol Card */}
          {voucher.cultural_etiquette_highlights.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#008A05] dark:text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Local Heritage Etiquette &amp; Survival Tips</span>
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#222222] dark:text-zinc-300">
                {voucher.cultural_etiquette_highlights.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 font-medium">
                    <span className="text-[#008A05] dark:text-emerald-400 font-bold">&bull;</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Ticket Footer Verification Stamp */}
          <div className="pt-4 border-t border-[#EBEBEB] dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#717171] dark:text-zinc-400 font-medium">
            <div>
              <span>Generated by </span>
              <strong className="text-[#222222] dark:text-white">TripMind AI Orchestrator</strong>
              <span> &bull; Powered by OpenStreetMap &amp; OR-Tools</span>
            </div>
            <div className="font-mono text-[#717171] dark:text-zinc-400">
              VOUCHER ID: {voucher.voucher_code} &bull; {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

