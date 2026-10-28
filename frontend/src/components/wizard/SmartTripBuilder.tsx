import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Calendar,
  Users,
  DollarSign,
  Heart,
  Shield,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { api } from '../../services/api';
import { LocationRef, MustVisitConstraint } from '../../types';

export const SmartTripBuilder: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  // Step 1: Basics
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [originName, setOriginName] = useState('London');
  const [origin, setOrigin] = useState<LocationRef>({
    name: 'London',
    display_name: 'London, Greater London, England, United Kingdom',
    lat: 51.5074,
    lng: -0.1278,
    country: 'United Kingdom',
  });
  const [destName, setDestName] = useState('Paris');
  const [destinations, setDestinations] = useState<LocationRef[]>([
    {
      name: 'Paris',
      display_name: 'Paris, Île-de-France, France',
      lat: 48.8566,
      lng: 2.3522,
      country: 'France',
    },
  ]);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 17);
    return d.toISOString().split('T')[0];
  });

  // Step 2: Travelers & Budget
  const [travelersCount, setTravelersCount] = useState(2);
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [totalBudget, setTotalBudget] = useState(1500);
  const [currency, setCurrency] = useState('USD');
  const [accommodationType, setAccommodationType] = useState('hotel');

  // Step 3: Style & Pace
  const [pace, setPace] = useState('moderate');
  const [travelStyles, setTravelStyles] = useState<string[]>(['culture', 'sightseeing']);
  const [interests, setInterests] = useState<string[]>(['history', 'food', 'museums']);

  // Step 4: Dietary, Accessibility, Transport
  const [dietary, setDietary] = useState<string[]>([]);
  const [accessibility, setAccessibility] = useState<string[]>([]);
  const [preferredTransport, setPreferredTransport] = useState<string[]>(['walking', 'transit']);

  // Step 5: Must-Visits & Exclusions
  const [mustVisitInput, setMustVisitInput] = useState('');
  const [mustVisits, setMustVisits] = useState<MustVisitConstraint[]>([
    { name: 'Louvre Museum', priority: 5 },
  ]);
  const [excludedInput, setExcludedInput] = useState('');
  const [excludedPlaces, setExcludedPlaces] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // Submitting
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Search places helpers
  const [searchResults, setSearchResults] = useState<LocationRef[]>([]);
  const [isSearchingDest, setIsSearchingDest] = useState(false);

  const handleSearchDestination = async (query: string) => {
    if (!query || query.length < 2) return;
    setIsSearchingDest(true);
    try {
      const results = await api.searchPlaces(query);
      setSearchResults(results);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearchingDest(false);
    }
  };

  const toggleArrayItem = (list: string[], setList: (val: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const addMustVisit = () => {
    if (!mustVisitInput.trim()) return;
    setMustVisits([...mustVisits, { name: mustVisitInput.trim(), priority: 5 }]);
    setMustVisitInput('');
  };

  const removeMustVisit = (idx: number) => {
    setMustVisits(mustVisits.filter((_, i) => i !== idx));
  };

  const addExcluded = () => {
    if (!excludedInput.trim()) return;
    setExcludedPlaces([...excludedPlaces, excludedInput.trim()]);
    setExcludedInput('');
  };

  const removeExcluded = (idx: number) => {
    setExcludedPlaces(excludedPlaces.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const payload = {
        title: title || `${destinations[0]?.name || 'City'} Vacation`,
        description,
        origin,
        destinations,
        start_date: startDate,
        end_date: endDate,
        travelers_count: adultsCount + childrenCount,
        adults_count: adultsCount,
        children_count: childrenCount,
        total_budget: totalBudget,
        currency,
        accommodation_type: accommodationType,
        travel_style: travelStyles,
        interests,
        preferred_transport: preferredTransport,
        pace,
        dietary_requirements: dietary,
        accessibility_needs: accessibility,
        must_visit_places: mustVisits,
        excluded_places: excludedPlaces,
        additional_notes: notes,
      };

      const createdTrip = await api.createTrip(payload);
      // Auto-trigger multi-agent generation
      navigate(`/trips/${createdTrip.id}?generate=true`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create trip');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
          <span>STEP {currentStep} OF {totalSteps}</span>
          <span>{Math.round((currentStep / totalSteps) * 100)}% COMPLETED</span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-teal-600 h-full transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Step 1: Destination & Dates */}
      {currentStep === 1 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Where & When are you traveling?</h2>
            <p className="text-xs text-slate-400 mt-1">Configure your origin, destination, and travel window.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Trip Title
            </label>
            <input
              type="text"
              placeholder="e.g. Paris Summer Cultural Tour"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Departure City (Origin)
              </label>
              <input
                type="text"
                value={origin.name}
                onChange={e => setOrigin({ ...origin, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Primary Destination
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={destName}
                  onChange={e => {
                    setDestName(e.target.value);
                    handleSearchDestination(e.target.value);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm pr-9"
                />
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              </div>

              {searchResults.length > 0 && (
                <div className="mt-1 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 shadow-lg overflow-hidden max-h-40 overflow-y-auto">
                  {searchResults.map((r, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setDestinations([r]);
                        setDestName(r.name);
                        setSearchResults([]);
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-700 border-b border-slate-100 dark:border-slate-700/50"
                    >
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{r.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{r.display_name}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Travelers & Budget */}
      {currentStep === 2 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Travelers & Financial Plan</h2>
            <p className="text-xs text-slate-400 mt-1">Specify your party size and maximum budget ceiling.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Adults
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={adultsCount}
                onChange={e => setAdultsCount(parseInt(e.target.value) || 1)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Children
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={childrenCount}
                onChange={e => setChildrenCount(parseInt(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Total Budget Ceiling
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold text-sm">$</span>
                <input
                  type="number"
                  min="100"
                  step="50"
                  value={totalBudget}
                  onChange={e => setTotalBudget(parseFloat(e.target.value) || 500)}
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Currency
              </label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Preferred Accommodation
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['hotel', 'apartment', 'boutique', 'hostel'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setAccommodationType(type)}
                  className={`p-3 rounded-xl border text-xs font-semibold capitalize transition-all ${
                    accommodationType === type
                      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-700 dark:text-teal-300 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Pace & Styles */}
      {currentStep === 3 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Travel Pace & Interests</h2>
            <p className="text-xs text-slate-400 mt-1">Configure your daily activity frequency and thematic interests.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Daily Activity Pace
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'relaxed', title: 'Relaxed', desc: '2-3 activities/day, late starts' },
                { id: 'moderate', title: 'Moderate', desc: '3-4 activities/day, balanced' },
                { id: 'fast', title: 'Fast-Paced', desc: '4-5 activities/day, max sights' },
              ].map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPace(p.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    pace === p.id
                      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-900 dark:text-teal-200 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                >
                  <div className="font-bold text-xs">{p.title}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Travel Styles & Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {['culture', 'sightseeing', 'history', 'food', 'nature', 'museums', 'architecture', 'shopping', 'relaxation'].map(item => (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleArrayItem(interests, setInterests, item)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                    interests.includes(item)
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Accessibility & Transport */}
      {currentStep === 4 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Accessibility & Transport Modes</h2>
            <p className="text-xs text-slate-400 mt-1">Ensure the itinerary respects physical and transport requirements.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Preferred Urban Transport
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['walking', 'transit', 'driving'].map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => toggleArrayItem(preferredTransport, setPreferredTransport, mode)}
                  className={`p-3 rounded-xl border text-xs font-semibold capitalize transition-all ${
                    preferredTransport.includes(mode)
                      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-700 dark:text-teal-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Accessibility Needs
            </label>
            <div className="flex flex-wrap gap-2">
              {['wheelchair_accessible', 'step_free_access', 'elevator_required', 'low_walking_distance'].map(need => (
                <button
                  key={need}
                  type="button"
                  onClick={() => toggleArrayItem(accessibility, setAccessibility, need)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                    accessibility.includes(need)
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {need.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 5: Must-Visits & Exclusions */}
      {currentStep === 5 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Must-Visit Places & Exclusions</h2>
            <p className="text-xs text-slate-400 mt-1">Specify non-negotiable stops and attractions to avoid.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Must-Visit Places (Guaranteed Inclusion)
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                placeholder="e.g. Louvre Museum, Eiffel Tower"
                value={mustVisitInput}
                onChange={e => setMustVisitInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="button"
                onClick={addMustVisit}
                className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold"
              >
                Add Stop
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {mustVisits.map((mv, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 text-xs flex items-center gap-1.5"
                >
                  <span>{mv.name}</span>
                  <button type="button" onClick={() => removeMustVisit(i)}>
                    <Trash2 className="w-3 h-3 text-teal-600 hover:text-rose-600" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Excluded Places
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                placeholder="e.g. Crowded Tourist Alley"
                value={excludedInput}
                onChange={e => setExcludedInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="button"
                onClick={addExcluded}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
              >
                Exclude
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {excludedPlaces.map((exc, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-1.5"
                >
                  <span>{exc}</span>
                  <button type="button" onClick={() => removeExcluded(i)}>
                    <Trash2 className="w-3 h-3 text-rose-600" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Footer Controls */}
      <div className="mt-6 flex items-center justify-between">
        {currentStep > 1 ? (
          <button
            type="button"
            onClick={() => setCurrentStep(currentStep - 1)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
        ) : (
          <div />
        )}

        {currentStep < totalSteps ? (
          <button
            type="button"
            onClick={() => setCurrentStep(currentStep + 1)}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold shadow-lg shadow-teal-600/30 flex items-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isSubmitting ? 'Launching Multi-Agent Pipeline...' : 'Generate Verified Itinerary'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
