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
      <div className="p-12 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 space-y-3 shadow-warm-sm">
        <div className="w-8 h-8 border-3 border-tripmind-yellow border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300">
          Gathering regional customs, culinary secrets, and transit guidance...
        </p>
      </div>
    );
  }

  if (error || !guide) {
    return (
      <div className="p-8 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-coral/20 space-y-3">
        <p className="text-xs font-bold text-tripmind-coral">{error || 'Unable to load cultural guide'}</p>
        <button
          onClick={fetchGuide}
          className="px-4 py-2 rounded-full bg-tripmind-charcoal-900 text-white text-xs font-bold"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Destination Heritage Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-tripmind-yellow/20 via-white to-tripmind-ivory dark:from-tripmind-charcoal-900 dark:via-tripmind-charcoal-900 dark:to-tripmind-charcoal-950 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tripmind-yellow text-tripmind-charcoal-950 text-xs font-bold uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5 text-tripmind-coral" />
          <span>Cultural & Local Wisdom</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-black text-tripmind-charcoal-900 dark:text-white">
          Navigating {guide.destination}
        </h3>
        <p className="text-sm text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 max-w-3xl leading-relaxed">
          {guide.overview}
        </p>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 pb-3">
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
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 border ${
              activeSection === tab.id
                ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 border-transparent shadow-warm-sm'
                : 'bg-white dark:bg-tripmind-charcoal-900 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow'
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
              className="p-5 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-400">
                  {rule.category}
                </span>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    rule.is_strict
                      ? 'bg-tripmind-coral/10 text-tripmind-coral border border-tripmind-coral/20'
                      : 'bg-tripmind-forest/10 text-tripmind-forest dark:text-emerald-400 border border-tripmind-forest/20'
                  }`}
                >
                  {rule.is_strict ? 'Strict Protocol' : 'Customary Courtesy'}
                </span>
              </div>

              <h4 className="font-black text-base text-tripmind-charcoal-900 dark:text-white">
                {rule.title}
              </h4>

              <p className="text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 leading-relaxed">
                {rule.description}
              </p>

              {rule.tip && (
                <div className="p-3 rounded-2xl bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 text-xs font-semibold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-tripmind-coral flex-shrink-0 mt-0.5" />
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
              className="p-5 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-400">
                  {dish.type}
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-tripmind-yellow-100 text-tripmind-charcoal-950 dark:bg-tripmind-yellow-900/60 dark:text-tripmind-yellow">
                  {dish.dietary}
                </span>
              </div>

              <div>
                <h4 className="font-black text-lg text-tripmind-charcoal-900 dark:text-white">
                  {dish.name}
                </h4>
                <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1 leading-relaxed">
                  {dish.description}
                </p>
              </div>

              {dish.recommended_locality && (
                <div className="pt-2 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800 flex items-center gap-2 text-xs font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300">
                  <MapPin className="w-3.5 h-3.5 text-tripmind-coral flex-shrink-0" />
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
              className="p-5 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-black text-base text-tripmind-charcoal-900 dark:text-white flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-tripmind-coral" />
                  <span>{trans.mode}</span>
                </h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300">
                  {trans.payment_method}
                </span>
              </div>

              <p className="text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 leading-relaxed">
                {trans.tip}
              </p>

              {trans.safety_note && (
                <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2">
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
              className="p-5 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-2"
            >
              <span className="text-lg font-black text-tripmind-charcoal-900 dark:text-white block">
                "{phrase.phrase}"
              </span>
              <p className="text-xs font-bold text-tripmind-coral">
                {phrase.meaning}
              </p>
              {phrase.pronunciation && (
                <span className="text-[11px] text-tripmind-charcoal-400 block">
                  Say: <span className="italic">{phrase.pronunciation}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SECTION 5: Emergency Helplines */}
      {activeSection === 'emergency' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm space-y-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-tripmind-coral" />
            <h4 className="font-black text-base text-tripmind-charcoal-900 dark:text-white">
              Official Tourism & Emergency Numbers
            </h4>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(guide.emergency_contacts).map(([service, number]) => (
              <div
                key={service}
                className="p-4 rounded-2xl bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold text-tripmind-charcoal-400 uppercase tracking-wider block">
                    {service}
                  </span>
                  <span className="text-xl font-black text-tripmind-charcoal-900 dark:text-white">
                    {number}
                  </span>
                </div>
                <a
                  href={`tel:${number}`}
                  className="px-3 py-1.5 rounded-full bg-tripmind-coral text-white text-xs font-bold hover:scale-105 transition-transform"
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
