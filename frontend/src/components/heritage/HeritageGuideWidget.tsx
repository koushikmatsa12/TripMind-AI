import React, { useState, useEffect } from 'react';
import {
  Compass,
  Utensils,
  Navigation,
  MessageSquare,
  PhoneCall,
  ShieldAlert,
  Info,
  CheckCircle2,
  Sparkles,
  MapPin
} from 'lucide-react';
import { HeritageGuideResponse } from '../../types';
import { api } from '../../services/api';

interface HeritageGuideWidgetProps {
  tripId: string;
}

export const HeritageGuideWidget: React.FC<HeritageGuideWidgetProps> = ({ tripId }) => {
  const [guide, setGuide] = useState<HeritageGuideResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<'etiquette' | 'food' | 'transit' | 'phrases' | 'emergency'>('etiquette');

  useEffect(() => {
    fetchGuide();
  }, [tripId]);

  const fetchGuide = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getHeritageGuide(tripId);
      setGuide(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load cultural & local guide');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3">
        <div className="w-8 h-8 border-2 border-[#FF385C] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-[#717171] dark:text-zinc-300">
          Gathering regional customs, culinary secrets, and transit guidance...
        </p>
      </div>
    );
  }

  if (error || !guide) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-900/40 space-y-3">
        <p className="text-xs font-semibold text-[#FF385C]">{error || 'Unable to load cultural guide'}</p>
        <button
          onClick={fetchGuide}
          className="px-4 py-2 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] text-xs font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Destination Heritage Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#F7F7F7] dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 text-[#222222] dark:text-zinc-200 text-[11px] font-semibold uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5 text-[#FF385C]" />
          <span>Cultural &amp; Local Wisdom</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-bold text-[#222222] dark:text-white tracking-tight">
          Navigating {guide.destination}
        </h3>
        <p className="text-sm text-[#717171] dark:text-zinc-300 max-w-3xl leading-relaxed">
          {guide.overview}
        </p>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#EBEBEB] dark:border-zinc-800 pb-3">
        {[
          { id: 'etiquette', label: 'Temple & Social Etiquette', icon: <Sparkles className="w-3.5 h-3.5" /> },
          { id: 'food', label: 'Culinary Specialties', icon: <Utensils className="w-3.5 h-3.5" /> },
          { id: 'transit', label: 'Transit & Local Transport', icon: <Navigation className="w-3.5 h-3.5" /> },
          { id: 'phrases', label: 'Useful Local Phrases', icon: <MessageSquare className="w-3.5 h-3.5" /> },
          { id: 'emergency', label: 'Helplines & Safety', icon: <PhoneCall className="w-3.5 h-3.5" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id as any)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
              activeSection === tab.id
                ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222] border-transparent'
                : 'bg-white dark:bg-zinc-900 text-[#717171] dark:text-zinc-300 border-[#DDDDDD] dark:border-zinc-800 hover:border-[#222222] dark:hover:border-zinc-600'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* SECTION 1: Temple & Social Etiquette */}
      {activeSection === 'etiquette' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guide.etiquette_rules.map((rule, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400">
                  {rule.category}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                    rule.is_strict
                      ? 'bg-red-50 dark:bg-red-950/40 text-[#FF385C] border border-red-200 dark:border-red-900/40'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 text-[#008A05] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40'
                  }`}
                >
                  {rule.is_strict ? 'Strict Protocol' : 'Customary Courtesy'}
                </span>
              </div>

              <h4 className="font-bold text-base text-[#222222] dark:text-white">
                {rule.title}
              </h4>

              <p className="text-xs text-[#717171] dark:text-zinc-300 leading-relaxed">
                {rule.description}
              </p>

              {rule.tip && (
                <div className="p-3 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 text-xs font-medium text-[#222222] dark:text-zinc-200 flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-[#FF385C] flex-shrink-0 mt-0.5" />
                  <span>Pro-tip: {rule.tip}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SECTION 2: Culinary Specialties */}
      {activeSection === 'food' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {guide.culinary_highlights.map((dish, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400">
                  {dish.type}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 text-[#222222] dark:text-zinc-200 border border-[#EBEBEB] dark:border-zinc-700">
                  {dish.dietary}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-lg text-[#222222] dark:text-white">
                  {dish.name}
                </h4>
                <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1 leading-relaxed">
                  {dish.description}
                </p>
              </div>

              {dish.recommended_locality && (
                <div className="pt-2.5 border-t border-[#EBEBEB] dark:border-zinc-800 flex items-center gap-2 text-xs font-semibold text-[#222222] dark:text-zinc-300">
                  <MapPin className="w-3.5 h-3.5 text-[#FF385C] flex-shrink-0" />
                  <span>Iconic Spot: {dish.recommended_locality}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SECTION 3: Transit & Transportation */}
      {activeSection === 'transit' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guide.transit_guidance.map((trans, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-base text-[#222222] dark:text-white flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-[#FF385C]" />
                  <span>{trans.mode}</span>
                </h4>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 text-[#717171] dark:text-zinc-300 border border-[#EBEBEB] dark:border-zinc-700">
                  {trans.payment_method}
                </span>
              </div>

              <p className="text-xs text-[#717171] dark:text-zinc-300 leading-relaxed">
                {trans.tip}
              </p>

              {trans.safety_note && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-medium text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Safety Note: {trans.safety_note}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SECTION 4: Useful Local Phrases */}
      {activeSection === 'phrases' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {guide.useful_phrases.map((phrase, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-2"
            >
              <span className="text-lg font-bold text-[#222222] dark:text-white block">
                "{phrase.phrase}"
              </span>
              <p className="text-xs font-semibold text-[#FF385C]">
                {phrase.meaning}
              </p>
              {phrase.pronunciation && (
                <span className="text-[11px] text-[#717171] dark:text-zinc-400 block">
                  Say: <span className="italic">{phrase.pronunciation}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SECTION 5: Emergency Helplines */}
      {activeSection === 'emergency' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 space-y-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-[#FF385C]" />
            <h4 className="font-bold text-base text-[#222222] dark:text-white">
              Official Tourism &amp; Emergency Numbers
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(guide.emergency_contacts).map(([service, number]) => (
              <div
                key={service}
                className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-between"
              >
                <div>
                  <span className="text-[11px] font-semibold text-[#717171] dark:text-zinc-400 uppercase tracking-wider block">
                    {service}
                  </span>
                  <span className="text-xl font-bold text-[#222222] dark:text-white">
                    {number}
                  </span>
                </div>
                <a
                  href={`tel:${number}`}
                  className="px-3.5 py-1.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold transition-colors"
                >
                  Call
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
