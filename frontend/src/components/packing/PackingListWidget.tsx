import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Briefcase,
  Sun,
  ShieldCheck,
  FileText,
  Sparkles,
  Info,
  Layers,
  Check
} from 'lucide-react';
import { PackingListResponse, PackingItem } from '../../types';
import { api } from '../../services/api';

interface PackingListWidgetProps {
  tripId: string;
  isReadOnly?: boolean;
}

export const PackingListWidget: React.FC<PackingListWidgetProps> = ({ tripId, isReadOnly = false }) => {
  const [packingData, setPackingData] = useState<PackingListResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    fetchPackingList();
  }, [tripId]);

  const fetchPackingList = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPackingList(tripId);
      setPackingData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load smart packing list');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleItem = async (itemId: string, currentStatus: boolean) => {
    if (isReadOnly || togglingId) return;

    // Optimistic UI update
    setTogglingId(itemId);
    if (packingData) {
      const newCategories = { ...packingData.categories };
      let updatedPackedCount = packingData.packed_items;

      for (const cat of Object.keys(newCategories)) {
        newCategories[cat] = newCategories[cat].map(item => {
          if (item.id === itemId) {
            const nextStatus = !currentStatus;
            updatedPackedCount += nextStatus ? 1 : -1;
            return { ...item, is_packed: nextStatus };
          }
          return item;
        });
      }

      setPackingData({
        ...packingData,
        packed_items: Math.max(0, updatedPackedCount),
        categories: newCategories,
      });
    }

    try {
      const updated = await api.togglePackingItem(tripId, itemId, !currentStatus);
      setPackingData(updated);
    } catch (err) {
      // Revert if API fails
      fetchPackingList();
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3">
        <div className="w-7 h-7 border-2 border-[#FF385C] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-medium text-[#717171] dark:text-zinc-400">
          Generating climate-aware packing checklist...
        </p>
      </div>
    );
  }

  if (error || !packingData) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-rose-200 dark:border-rose-900/50 space-y-3">
        <p className="text-xs font-semibold text-[#FF385C]">{error || 'Unable to load packing checklist'}</p>
        <button
          onClick={fetchPackingList}
          className="px-4 py-2 rounded-full bg-[#222222] text-white text-xs font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const allItems: PackingItem[] = Object.values(packingData.categories).flat();
  const filteredItems =
    activeCategory === 'all'
      ? allItems
      : packingData.categories[activeCategory] || [];

  const completionPct =
    packingData.total_items > 0
      ? Math.round((packingData.packed_items / packingData.total_items) * 100)
      : 0;

  const categoryLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    all: { label: 'All Items', icon: <Layers className="w-3.5 h-3.5" /> },
    clothing: { label: 'Attire & Footwear', icon: <Briefcase className="w-3.5 h-3.5" /> },
    weather_gear: { label: 'Weather & Climate', icon: <Sun className="w-3.5 h-3.5" /> },
    toiletries_health: { label: 'Health & Wellness', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    documents_tech: { label: 'Documents & Tech', icon: <FileText className="w-3.5 h-3.5" /> },
    specialty: { label: 'Cultural & Sacred Gear', icon: <Sparkles className="w-3.5 h-3.5" /> },
  };

  return (
    <div className="space-y-6">
      {/* Overview & Progress Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8F6] dark:bg-[#FF385C]/10 border border-[#FF385C]/20 text-[#FF385C] text-[11px] font-semibold uppercase tracking-wider mb-2">
              <Briefcase className="w-3.5 h-3.5" />
              <span>Smart Packing Assistant</span>
            </div>
            <h3 className="text-xl font-bold text-[#222222] dark:text-white">
              Prepared for {packingData.destination}
            </h3>
            <p className="text-xs text-[#717171] dark:text-zinc-400 mt-0.5">
              Calibrated for local climate ({packingData.season_or_weather}), temple modesty dress codes, and day-to-day transit.
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="sm:text-right">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#717171]">
              Checklist Progress
            </span>
            <div className="text-2xl font-bold text-[#222222] dark:text-white">
              {packingData.packed_items}{' '}
              <span className="text-sm font-normal text-[#717171]">
                / {packingData.total_items} items
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#008A05] dark:text-emerald-400">
              {completionPct}% Ready for Departure
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-[#EBEBEB] dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-[#008A05] dark:bg-emerald-400 h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        {/* Expert Regional Travel Tips */}
        {packingData.custom_tips && packingData.custom_tips.length > 0 && (
          <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#FF385C] flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#222222] dark:text-zinc-200 block">
                Destination Advisory
              </span>
              <ul className="text-xs text-[#717171] dark:text-zinc-300 space-y-1 list-disc list-inside">
                {packingData.custom_tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {Object.entries(categoryLabels).map(([catKey, config]) => {
          const count =
            catKey === 'all'
              ? allItems.length
              : (packingData.categories[catKey] || []).length;

          if (catKey !== 'all' && count === 0) return null;

          return (
            <button
              key={catKey}
              onClick={() => setActiveCategory(catKey)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 border ${
                activeCategory === catKey
                  ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222] border-transparent shadow-sm'
                  : 'bg-white dark:bg-zinc-900 text-[#222222] dark:text-zinc-300 border-[#DDDDDD] dark:border-zinc-800 hover:border-[#222222]'
              }`}
            >
              {config.icon}
              <span>{config.label}</span>
              <span className="text-[11px] opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Checklist Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map(item => (
          <div
            key={item.id}
            onClick={() => handleToggleItem(item.id, item.is_packed)}
            className={`p-4 rounded-2xl border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
              item.is_packed
                ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 opacity-80'
                : 'bg-white dark:bg-zinc-900 border-[#EBEBEB] dark:border-zinc-800 hover:border-[#222222]'
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                  item.is_packed
                    ? 'bg-[#008A05] text-white'
                    : 'border-2 border-[#B0B0B0] dark:border-zinc-600 hover:border-[#222222]'
                }`}
              >
                {item.is_packed ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : null}
              </button>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4
                    className={`font-bold text-sm text-[#222222] dark:text-white ${
                      item.is_packed ? 'line-through text-[#717171] dark:text-zinc-500' : ''
                    }`}
                  >
                    {item.name}
                  </h4>
                  {item.recommended_qty > 1 && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] text-[#222222] dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-200">
                      Qty: {item.recommended_qty}
                    </span>
                  )}
                  {item.is_essential && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFF8F6] dark:bg-[#FF385C]/10 text-[#FF385C] border border-[#FF385C]/25">
                      Essential
                    </span>
                  )}
                </div>

                {item.notes && (
                  <p className="text-xs text-[#717171] dark:text-zinc-400 leading-relaxed">
                    {item.notes}
                  </p>
                )}

                {item.reason && (
                  <span className="text-[11px] font-medium text-[#008A05] dark:text-emerald-400 block">
                    Purpose: {item.reason}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
