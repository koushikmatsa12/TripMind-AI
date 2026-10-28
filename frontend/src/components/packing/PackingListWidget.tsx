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
      <div className="p-12 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 space-y-3 shadow-warm-sm">
        <div className="w-8 h-8 border-3 border-tripmind-yellow border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300">
          Generating climate-aware packing checklist...
        </p>
      </div>
    );
  }

  if (error || !packingData) {
    return (
      <div className="p-8 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-coral/20 space-y-3">
        <p className="text-xs font-bold text-tripmind-coral">{error || 'Unable to load packing checklist'}</p>
        <button
          onClick={fetchPackingList}
          className="px-4 py-2 rounded-full bg-tripmind-charcoal-900 text-white text-xs font-bold"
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
      <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tripmind-yellow-100 dark:bg-tripmind-yellow-900/40 border border-tripmind-yellow-300 dark:border-tripmind-yellow-700/50 text-tripmind-charcoal-900 dark:text-tripmind-yellow-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Briefcase className="w-3.5 h-3.5 text-tripmind-coral" />
              <span>Smart Packing Assistant</span>
            </div>
            <h3 className="text-xl font-black text-tripmind-charcoal-900 dark:text-white">
              Prepared for {packingData.destination}
            </h3>
            <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-0.5">
              Calibrated for local climate ({packingData.season_or_weather}), temple modesty dress codes, and day-to-day transit.
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="sm:text-right">
            <span className="text-xs font-bold uppercase tracking-wider text-tripmind-charcoal-400">
              Checklist Progress
            </span>
            <div className="text-2xl font-black text-tripmind-charcoal-900 dark:text-white">
              {packingData.packed_items}{' '}
              <span className="text-sm font-normal text-tripmind-charcoal-400">
                / {packingData.total_items} items
              </span>
            </div>
            <span className="text-[11px] font-bold text-tripmind-forest dark:text-emerald-400">
              {completionPct}% Ready for Departure
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-tripmind-ivory-200 dark:bg-tripmind-charcoal-800 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-tripmind-yellow h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        {/* Expert Regional Travel Tips */}
        {packingData.custom_tips && packingData.custom_tips.length > 0 && (
          <div className="p-4 rounded-2xl bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800/80 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 flex items-start gap-3">
            <Info className="w-4 h-4 text-tripmind-coral flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 block">
                Destination Advisory
              </span>
              <ul className="text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 space-y-1 list-disc list-inside">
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
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 border ${
                activeCategory === catKey
                  ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 border-transparent shadow-warm-sm'
                  : 'bg-white dark:bg-tripmind-charcoal-900 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow'
              }`}
            >
              {config.icon}
              <span>{config.label}</span>
              <span className="text-[10px] opacity-75 font-black">({count})</span>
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
            className={`p-4 rounded-3xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
              item.is_packed
                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 opacity-75'
                : 'bg-white dark:bg-tripmind-charcoal-900 border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow shadow-warm-sm'
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                  item.is_packed
                    ? 'bg-emerald-600 text-white'
                    : 'border-2 border-tripmind-charcoal-300 dark:border-tripmind-charcoal-600 hover:border-tripmind-yellow'
                }`}
              >
                {item.is_packed ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : null}
              </button>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4
                    className={`font-black text-sm text-tripmind-charcoal-900 dark:text-white ${
                      item.is_packed ? 'line-through text-tripmind-charcoal-400 dark:text-tripmind-charcoal-500' : ''
                    }`}
                  >
                    {item.name}
                  </h4>
                  {item.recommended_qty > 1 && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-tripmind-yellow-100 text-tripmind-charcoal-900 dark:bg-tripmind-yellow-900/60 dark:text-tripmind-yellow">
                      Qty: {item.recommended_qty}
                    </span>
                  )}
                  {item.is_essential && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-tripmind-coral/10 text-tripmind-coral border border-tripmind-coral/20">
                      Essential
                    </span>
                  )}
                </div>

                {item.notes && (
                  <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 leading-relaxed">
                    {item.notes}
                  </p>
                )}

                {item.reason && (
                  <span className="text-[10px] font-semibold text-tripmind-forest dark:text-emerald-400 block">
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
