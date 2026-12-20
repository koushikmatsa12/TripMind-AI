import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  MapPin,
  Clock,
  Car,
  Utensils,
  Accessibility,
  Check,
} from 'lucide-react';
import { api } from '../../services/api';
import { LocationRef, MustVisitConstraint } from '../../types';

const ORIGIN_COORDS: Record<string, LocationRef> = {
  'New Delhi': { name: 'New Delhi', display_name: 'New Delhi, Delhi, India', lat: 28.6139, lng: 77.2090, country: 'India' },
  Mumbai: { name: 'Mumbai', display_name: 'Mumbai, Maharashtra, India', lat: 19.0760, lng: 72.8777, country: 'India' },
  Bengaluru: { name: 'Bengaluru', display_name: 'Bengaluru, Karnataka, India', lat: 12.9716, lng: 77.5946, country: 'India' },
  Kolkata: { name: 'Kolkata', display_name: 'Kolkata, West Bengal, India', lat: 22.5726, lng: 88.3639, country: 'India' },
  Chennai: { name: 'Chennai', display_name: 'Chennai, Tamil Nadu, India', lat: 13.0827, lng: 80.2707, country: 'India' },
  Hyderabad: { name: 'Hyderabad', display_name: 'Hyderabad, Telangana, India', lat: 17.3850, lng: 78.4867, country: 'India' },
};

const DESTINATION_DEFAULT_MUST_VISITS: Record<string, MustVisitConstraint[]> = {
  jaipur: [{ name: 'Amber Palace', priority: 5 }],
  varanasi: [{ name: 'Kashi Vishwanath', priority: 5 }],
  goa: [{ name: 'Basilica of Bom Jesus', priority: 5 }],
  agra: [{ name: 'Taj Mahal', priority: 5 }],
  delhi: [{ name: 'Qutub Minar', priority: 5 }],
  kerala: [{ name: 'Fort Kochi', priority: 5 }],
  udaipur: [{ name: 'City Palace Udaipur', priority: 5 }],
  ladakh: [{ name: 'Pangong Tso', priority: 5 }],
};

export const SmartTripBuilder: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  // Step 1: Basics
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [originName, setOriginName] = useState('New Delhi');
  const [origin, setOrigin] = useState<LocationRef>({
    name: 'New Delhi',
    display_name: 'New Delhi, Delhi, India',
    lat: 28.6139,
    lng: 77.2090,
    country: 'India',
  });
  const [destName, setDestName] = useState('Jaipur');
  const [destinations, setDestinations] = useState<LocationRef[]>([
    {
      name: 'Jaipur',
      display_name: 'Jaipur, Rajasthan, India',
      lat: 26.9124,
      lng: 75.7873,
      country: 'India',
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

  // Pre-fill from query params if clicked from Landing Page
  useEffect(() => {
    const qOrigin = searchParams.get('origin');
    const qDest = searchParams.get('dest_name');
    const qLat = searchParams.get('lat');
    const qLng = searchParams.get('lng');
    const qCountry = searchParams.get('country');
    const qDays = searchParams.get('days');
    const qTravelers = searchParams.get('travelers');
    const qBudget = searchParams.get('budget');
    const qCurrency = searchParams.get('currency');

    if (qOrigin) {
      const matchedOrigin = ORIGIN_COORDS[qOrigin];
      setOriginName(qOrigin);
      setOrigin(
        matchedOrigin || {
          name: qOrigin,
          display_name: `${qOrigin}, India`,
          lat: 28.6139,
          lng: 77.2090,
          country: 'India',
        }
      );
    }

    if (qDest && qLat && qLng) {
      setDestName(qDest);
      setDestinations([
        {
          name: qDest,
          display_name: `${qDest}, ${qCountry || ''}`,
          lat: parseFloat(qLat),
          lng: parseFloat(qLng),
          country: qCountry || '',
        },
      ]);
      setTitle(`${qDest} Exploration`);

      const lower = qDest.toLowerCase();
      const matchedKey = Object.keys(DESTINATION_DEFAULT_MUST_VISITS).find(k => lower.includes(k));
      setMustVisits(matchedKey ? DESTINATION_DEFAULT_MUST_VISITS[matchedKey] : []);
    }

    if (qDays) {
      const numDays = Math.max(1, parseInt(qDays, 10) || 3);
      const s = new Date();
      s.setDate(s.getDate() + 14);
      const e = new Date(s);
      e.setDate(s.getDate() + numDays - 1);
      setStartDate(s.toISOString().split('T')[0]);
      setEndDate(e.toISOString().split('T')[0]);
    }

    if (qTravelers) {
      const count = Math.max(1, parseInt(qTravelers, 10) || 2);
      setTravelersCount(count);
      setAdultsCount(count);
      setChildrenCount(0);
    }

    if (qBudget) {
      const parsedBudget = parseFloat(qBudget);
      if (!Number.isNaN(parsedBudget) && parsedBudget > 0) {
        setTotalBudget(parsedBudget);
      }
    }

    if (qCurrency) {
      setCurrency(qCurrency);
    }
  }, [searchParams]);

  // Step 2: Travelers & Budget
  const [travelersCount, setTravelersCount] = useState(2);
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [totalBudget, setTotalBudget] = useState(35000);
  const [currency, setCurrency] = useState('INR');
  const [accommodationType, setAccommodationType] = useState('hotel');

  // Step 3: Style & Pace
  const [pace, setPace] = useState('moderate');
  const [travelStyles, setTravelStyles] = useState<string[]>(['culture', 'sightseeing']);
  const [interests, setInterests] = useState<string[]>(['history', 'food', 'monuments']);

  // Step 4: Dietary, Accessibility, Transport
  const [dietary, setDietary] = useState<string[]>([]);
  const [accessibility, setAccessibility] = useState<string[]>([]);
  const [preferredTransport, setPreferredTransport] = useState<string[]>(['walking', 'transit']);

  // Step 5: Must-Visits & Exclusions
  const [mustVisitInput, setMustVisitInput] = useState('');
  const [mustVisits, setMustVisits] = useState<MustVisitConstraint[]>([
    { name: 'Amber Palace', priority: 5 },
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

  const durationDays = Math.max(
    1,
    Math.round(
      (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)
    ) + 1
  );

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

  const stepTitles = [
    'Where & When',
    'Party & Budget',
    'Style & Pace',
    'Travel Logistics',
    'Must-Visits & Review',
  ];

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      {/* Editorial Wizard Header */}
      <div className="mb-10 text-center">
        <span className="inline-block px-3 py-1 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 text-[#222222] dark:text-zinc-200 font-semibold text-[11px] uppercase tracking-wider">
          Trip Planner
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#222222] dark:text-white mt-3">
          Design Your Next Journey
        </h1>
        <p className="text-xs sm:text-sm text-[#717171] dark:text-zinc-400 mt-1.5 max-w-lg mx-auto">
          Configure your travel preferences. Our multi-agent planner will research places, optimize routes, and verify your schedule.
        </p>

        {/* Stepper Navigation Indicator */}
        <div className="mt-8 max-w-2xl mx-auto">
          <div className="flex items-center justify-between relative mb-2.5">
            <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-[#EBEBEB] dark:bg-zinc-800 -translate-y-1/2 z-0" />
            <div
              className="absolute top-1/2 left-0 h-[2px] bg-[#FF385C] -translate-y-1/2 z-0 transition-all duration-300"
              style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
            />
            {[1, 2, 3, 4, 5].map(step => {
              const isPassed = step < currentStep;
              const isCurrent = step === currentStep;
              return (
                <button
                  key={step}
                  onClick={() => step < currentStep && setCurrentStep(step)}
                  disabled={step > currentStep}
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    isPassed
                      ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222]'
                      : isCurrent
                      ? 'bg-[#FF385C] text-white ring-4 ring-[#FF385C]/15 scale-105'
                      : 'bg-white dark:bg-zinc-900 border border-[#DDDDDD] dark:border-zinc-700 text-[#717171] dark:text-zinc-400'
                  }`}
                >
                  {isPassed ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : step}
                </button>
              );
            })}
          </div>
          <div className="flex justify-between text-[11px] font-medium text-[#717171] dark:text-zinc-400">
            {stepTitles.map((st, i) => (
              <span
                key={i}
                className={i + 1 === currentStep ? 'text-[#222222] dark:text-white font-semibold' : ''}
              >
                {st}
              </span>
            ))}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-[#FF385C] text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* Main Form Card Container */}
      <div className="p-6 sm:p-10 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_6px_24px_rgba(0,0,0,0.06)] space-y-6">
        
        {/* =========================================================================
            STEP 1: WHERE & WHEN
            ========================================================================= */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#222222] dark:text-white">
                Destination &amp; Dates
              </h2>
              <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1">
                Where are you heading, and what is your travel schedule?
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                Trip Name
              </label>
              <input
                type="text"
                placeholder="e.g. Royal Forts & Food Trail in Jaipur"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800/80 text-sm font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                  Departure Origin
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#717171] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={origin.name}
                    onChange={e => {
                      const val = e.target.value;
                      const trimmed = val.trim().toLowerCase();
                      const matchedKey = Object.keys(ORIGIN_COORDS).find(
                        k => k.toLowerCase() === trimmed
                      );
                      if (matchedKey) {
                        setOrigin({ ...ORIGIN_COORDS[matchedKey], name: val });
                      } else {
                        setOrigin({
                          ...origin,
                          name: val,
                          display_name: val ? `${val}, India` : origin.display_name,
                        });
                      }
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="e.g. New Delhi, Mumbai, Bengaluru"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800/80 text-sm font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                  Primary Destination
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={destName}
                    onChange={e => {
                      setDestName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                      handleSearchDestination(e.target.value);
                    }}
                    placeholder="Search city, e.g. Jaipur, Kochi, Goa"
                    className="w-full px-4 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800/80 text-sm font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white transition-colors pr-10"
                  />
                  <Search className="w-4 h-4 text-[#717171] absolute right-3.5 top-3.5" />
                </div>

                {/* Autocomplete dropdown */}
                {searchResults.length > 0 && (
                  <div className="mt-1.5 border border-[#DDDDDD] dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.12)] overflow-hidden max-h-48 overflow-y-auto z-20">
                    {searchResults.map((r, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setDestinations([r]);
                          setDestName(r.name);
                          setSearchResults([]);
                          if (errorMsg) setErrorMsg('');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-medium hover:bg-[#F7F7F7] dark:hover:bg-zinc-800 flex items-center justify-between border-b border-[#EBEBEB] dark:border-zinc-800 last:border-b-0"
                      >
                        <span className="font-semibold text-[#222222] dark:text-white">{r.name}</span>
                        <span className="text-[#717171] dark:text-zinc-400 text-[11px]">{r.country}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Travel Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                  Departure Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#717171] absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={startDate}
                    onChange={e => {
                      const nextStart = e.target.value;
                      setStartDate(nextStart);
                      if (nextStart && endDate && endDate < nextStart) {
                        const bumped = new Date(nextStart);
                        bumped.setDate(bumped.getDate() + 3);
                        setEndDate(bumped.toISOString().split('T')[0]);
                      }
                      if (errorMsg) setErrorMsg('');
                    }}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800/80 text-sm font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                  Return Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#717171] absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    min={startDate || new Date().toISOString().split('T')[0]}
                    value={endDate}
                    onChange={e => {
                      setEndDate(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800/80 text-sm font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Travel Duration Pill */}
            <div className="p-3.5 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-between text-xs font-semibold text-[#222222] dark:text-white">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FF385C]" />
                <span>Calculated Trip Duration</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-[#DDDDDD] dark:border-zinc-700 text-[#222222] dark:text-white font-bold">
                {durationDays} {durationDays === 1 ? 'Day' : 'Days'}
              </span>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 2: PARTY & BUDGET
            ========================================================================= */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#222222] dark:text-white">
                Travelers &amp; Budget
              </h2>
              <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1">
                Define the size of your group and your overall spending allocation.
              </p>
            </div>

            {/* Travelers Counters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-sm text-[#222222] dark:text-white">Adults</span>
                  <p className="text-[11px] text-[#717171] dark:text-zinc-400">Ages 13+</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAdultsCount(Math.max(1, adultsCount - 1))}
                    className="w-8 h-8 rounded-full border border-[#B0B0B0] dark:border-zinc-600 bg-white dark:bg-zinc-900 text-[#222222] dark:text-white hover:border-[#222222] flex items-center justify-center font-semibold text-sm transition-colors"
                  >
                    -
                  </button>
                  <span className="font-bold text-sm w-4 text-center text-[#222222] dark:text-white">{adultsCount}</span>
                  <button
                    type="button"
                    onClick={() => setAdultsCount(adultsCount + 1)}
                    className="w-8 h-8 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] hover:bg-black flex items-center justify-center font-semibold text-sm transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-sm text-[#222222] dark:text-white">Children</span>
                  <p className="text-[11px] text-[#717171] dark:text-zinc-400">Ages 0-12</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                    className="w-8 h-8 rounded-full border border-[#B0B0B0] dark:border-zinc-600 bg-white dark:bg-zinc-900 text-[#222222] dark:text-white hover:border-[#222222] flex items-center justify-center font-semibold text-sm transition-colors"
                  >
                    -
                  </button>
                  <span className="font-bold text-sm w-4 text-center text-[#222222] dark:text-white">{childrenCount}</span>
                  <button
                    type="button"
                    onClick={() => setChildrenCount(childrenCount + 1)}
                    className="w-8 h-8 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] hover:bg-black flex items-center justify-center font-semibold text-sm transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Total Budget & Presets */}
            <div className="p-6 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400">
                    Total Estimated Budget
                  </span>
                  <div className="text-2xl font-bold text-[#222222] dark:text-white mt-0.5">
                    {currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$'}
                    {totalBudget.toLocaleString()} <span className="text-xs font-medium text-[#717171] dark:text-zinc-400">{currency}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {['INR', 'USD', 'EUR', 'GBP'].map(curr => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => {
                        setCurrency(curr);
                        if (curr === 'INR' && totalBudget < 5000) setTotalBudget(35000);
                        if (curr !== 'INR' && totalBudget > 20000) setTotalBudget(1500);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        currency === curr
                          ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222]'
                          : 'bg-white dark:bg-zinc-900 border border-[#DDDDDD] dark:border-zinc-700 text-[#222222] dark:text-zinc-300 hover:border-[#222222]'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="range"
                min={currency === 'INR' ? 5000 : 300}
                max={currency === 'INR' ? 200000 : 10000}
                step={currency === 'INR' ? 1000 : 100}
                value={totalBudget}
                onChange={e => setTotalBudget(Number(e.target.value))}
                className="w-full accent-[#FF385C] cursor-pointer"
              />

              <div className="flex items-center justify-between text-[11px] font-medium text-[#717171] dark:text-zinc-400">
                {currency === 'INR' ? (
                  <>
                    <span>₹5,000 (Budget Explorer)</span>
                    <span>₹35,000 (Comfortable)</span>
                    <span>₹2,00,000+ (Heritage Luxury)</span>
                  </>
                ) : (
                  <>
                    <span>$300 (Backpacker)</span>
                    <span>$2,500 (Comfortable)</span>
                    <span>$10,000+ (Luxury)</span>
                  </>
                )}
              </div>
            </div>

            {/* Accommodation Selection */}
            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-2">
                Lodging Preference
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'hotel', label: 'Hotel' },
                  { id: 'apartment', label: 'Apartment' },
                  { id: 'hostel', label: 'Hostel' },
                  { id: 'resort', label: 'Resort' },
                ].map(acc => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setAccommodationType(acc.id)}
                    className={`py-3 rounded-xl text-xs font-semibold transition-all border ${
                      accommodationType === acc.id
                        ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222] border-transparent shadow-sm'
                        : 'bg-white dark:bg-zinc-800/60 border-[#DDDDDD] dark:border-zinc-700 text-[#222222] dark:text-zinc-300 hover:border-[#222222]'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 3: STYLE & DAILY PACE
            ========================================================================= */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#222222] dark:text-white">
                Pace &amp; Travel Style
              </h2>
              <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1">
                How intensely do you prefer each day to be scheduled?
              </p>
            </div>

            {/* Pace Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  id: 'relaxed',
                  title: 'Relaxed',
                  stops: '2-3 stops/day',
                  desc: 'Plenty of free time, lingering lunches, and unhurried strolls.',
                },
                {
                  id: 'moderate',
                  title: 'Moderate',
                  stops: '3-4 stops/day',
                  desc: 'Balanced exploration with steady pace and travel buffers.',
                },
                {
                  id: 'fast',
                  title: 'Intense',
                  stops: '5-6 stops/day',
                  desc: 'Maximum sightseeing density for ambitious travelers.',
                },
              ].map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPace(p.id)}
                  className={`p-5 rounded-xl text-left border transition-all ${
                    pace === p.id
                      ? 'border-[#FF385C] bg-[#FFF8F6] dark:bg-zinc-800 ring-1 ring-[#FF385C]'
                      : 'border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-[#222222]'
                  }`}
                >
                  <span className="text-sm font-bold text-[#222222] dark:text-white block">
                    {p.title}
                  </span>
                  <span className="text-[11px] font-semibold text-[#FF385C] block mt-0.5">
                    {p.stops}
                  </span>
                  <p className="text-xs text-[#717171] dark:text-zinc-400 mt-2 leading-relaxed">
                    {p.desc}
                  </p>
                </button>
              ))}
            </div>

            {/* Travel Styles Chips */}
            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-2">
                Travel Styles (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  'culture',
                  'sightseeing',
                  'food',
                  'nature',
                  'adventure',
                  'relaxation',
                  'shopping',
                  'nightlife',
                ].map(style => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => toggleArrayItem(travelStyles, setTravelStyles, style)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-all border ${
                      travelStyles.includes(style)
                        ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222] border-transparent shadow-sm'
                        : 'bg-white dark:bg-zinc-800/60 text-[#222222] dark:text-zinc-300 border-[#DDDDDD] dark:border-zinc-700 hover:border-[#222222]'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Specific Interests */}
            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-2">
                Specific Interests
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  'history',
                  'museums',
                  'architecture',
                  'photography',
                  'culinary',
                  'parks',
                  'art',
                  'local markets',
                ].map(interest => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleArrayItem(interests, setInterests, interest)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-all border ${
                      interests.includes(interest)
                        ? 'bg-[#FF385C] text-white border-transparent shadow-sm'
                        : 'bg-white dark:bg-zinc-800/60 text-[#222222] dark:text-zinc-300 border-[#DDDDDD] dark:border-zinc-700 hover:border-[#222222]'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 4: TRAVEL LOGISTICS (Transport, Dietary, Accessibility)
            ========================================================================= */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#222222] dark:text-white">
                Logistics &amp; Accessibility
              </h2>
              <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1">
                Help our route and venue agents match physical requirements.
              </p>
            </div>

            {/* Preferred Transport */}
            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-2">
                Preferred In-City Transportation
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'walking', label: 'Walking' },
                  { id: 'transit', label: 'Public Metro/Bus' },
                  { id: 'rideshare', label: 'Taxi / Rideshare' },
                  { id: 'rental_car', label: 'Rental Car' },
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleArrayItem(preferredTransport, setPreferredTransport, t.id)}
                    className={`p-3 rounded-xl text-xs font-semibold transition-all border ${
                      preferredTransport.includes(t.id)
                        ? 'bg-[#008A05] text-white border-transparent'
                        : 'bg-white dark:bg-zinc-800/60 border-[#DDDDDD] dark:border-zinc-700 text-[#222222] dark:text-zinc-300 hover:border-[#222222]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dietary Requirements */}
            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-2">
                Dietary Requirements
              </label>
              <div className="flex flex-wrap gap-2">
                {['vegetarian', 'vegan', 'halal', 'kosher', 'gluten-free', 'nut-free'].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleArrayItem(dietary, setDietary, d)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-all border ${
                      dietary.includes(d)
                        ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222] border-transparent'
                        : 'bg-white dark:bg-zinc-800/60 text-[#222222] dark:text-zinc-300 border-[#DDDDDD] dark:border-zinc-700 hover:border-[#222222]'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Accessibility Needs */}
            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-2">
                Accessibility Needs
              </label>
              <div className="flex flex-wrap gap-2">
                {['wheelchair_accessible', 'step_free', 'elevator_required', 'low_walking_distance'].map(a => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleArrayItem(accessibility, setAccessibility, a)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-all border ${
                      accessibility.includes(a)
                        ? 'bg-[#222222] text-white dark:bg-white dark:text-[#222222] border-transparent'
                        : 'bg-white dark:bg-zinc-800/60 text-[#222222] dark:text-zinc-300 border-[#DDDDDD] dark:border-zinc-700 hover:border-[#222222]'
                    }`}
                  >
                    {a.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            STEP 5: MUST-VISITS & FINAL REVIEW
            ========================================================================= */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-[#222222] dark:text-white">
                Must-Visit Sights &amp; Review
              </h2>
              <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1">
                Mandatory attractions our Critic Agent will verify before finalizing your itinerary.
              </p>
            </div>

            {/* Must Visits Input */}
            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                Mandatory Must-Visit Landmarks
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Amber Palace, Taj Mahal, Qutub Minar, Kashi Vishwanath"
                  value={mustVisitInput}
                  onChange={e => setMustVisitInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addMustVisit())}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800/80 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white transition-colors"
                />
                <button
                  type="button"
                  onClick={addMustVisit}
                  className="px-4 py-2.5 rounded-xl bg-[#222222] text-white dark:bg-white dark:text-[#222222] font-semibold text-xs hover:bg-black transition-colors"
                >
                  Add
                </button>
              </div>

              {/* Quick suggestions */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-[11px] font-medium text-[#717171] dark:text-zinc-400">Popular:</span>
                {['Amber Palace', 'Hawa Mahal', 'Taj Mahal', 'Kashi Vishwanath', 'Basilica of Bom Jesus', 'Fort Kochi'].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      if (!mustVisits.some(m => m.name.toLowerCase() === s.toLowerCase())) {
                        setMustVisits([...mustVisits, { name: s, priority: 5 }]);
                      }
                    }}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 text-[#222222] dark:text-zinc-300 hover:border-[#222222] transition-colors"
                  >
                    + {s}
                  </button>
                ))}
              </div>

              {/* Tag Pills */}
              <div className="flex flex-wrap gap-2 mt-3">
                {mustVisits.map((mv, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8F6] dark:bg-[#FF385C]/10 text-[#FF385C] border border-[#FF385C]/25 text-xs font-semibold"
                  >
                    <span>{mv.name}</span>
                    <button
                      type="button"
                      onClick={() => removeMustVisit(i)}
                      className="hover:text-red-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Excluded Sights Input */}
            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-200 mb-1.5">
                Excluded Sights / Crowded Spots to Avoid
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Tourist traps, specific districts"
                  value={excludedInput}
                  onChange={e => setExcludedInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addExcluded())}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-800/80 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:border-[#222222] dark:focus:border-white transition-colors"
                />
                <button
                  type="button"
                  onClick={addExcluded}
                  className="px-4 py-2.5 rounded-xl bg-[#222222] text-white dark:bg-white dark:text-[#222222] font-semibold text-xs hover:bg-black transition-colors"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                {excludedPlaces.map((ep, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 text-[#717171] dark:text-zinc-400 text-xs font-medium"
                  >
                    <span>{ep}</span>
                    <button
                      type="button"
                      onClick={() => removeExcluded(i)}
                      className="hover:text-[#FF385C]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Pre-Flight Specification Summary Card */}
            <div className="p-5 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/60 border border-[#EBEBEB] dark:border-zinc-700 space-y-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#717171] dark:text-zinc-400">
                Specification Review
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[#717171] dark:text-zinc-400 block text-[11px]">Destination</span>
                  <span className="font-semibold text-[#222222] dark:text-white">{destinations[0]?.name}</span>
                </div>
                <div>
                  <span className="text-[#717171] dark:text-zinc-400 block text-[11px]">Window</span>
                  <span className="font-semibold text-[#222222] dark:text-white">{durationDays} Days</span>
                </div>
                <div>
                  <span className="text-[#717171] dark:text-zinc-400 block text-[11px]">Party</span>
                  <span className="font-semibold text-[#222222] dark:text-white">{adultsCount + childrenCount} Travelers</span>
                </div>
                <div>
                  <span className="text-[#717171] dark:text-zinc-400 block text-[11px]">Budget Ceiling</span>
                  <span className="font-semibold text-[#222222] dark:text-white">
                    {currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$'}
                    {totalBudget.toLocaleString()} {currency}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Footer Controls */}
        <div className="pt-6 border-t border-[#EBEBEB] dark:border-zinc-800 flex items-center justify-between">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(currentStep - 1)}
              className="px-5 py-2.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-[#222222] dark:text-zinc-200 text-xs font-semibold hover:border-[#222222] dark:hover:border-white flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < totalSteps ? (
            <button
              type="button"
              onClick={() => {
                if (currentStep === 1) {
                  if (!origin.name.trim()) {
                    setErrorMsg('Please enter a departure origin city.');
                    return;
                  }
                  if (!destName.trim() || destinations.length === 0) {
                    setErrorMsg('Please select a destination city before continuing.');
                    return;
                  }
                  if (!startDate || !endDate) {
                    setErrorMsg('Please select both departure and return dates.');
                    return;
                  }
                  if (endDate < startDate) {
                    setErrorMsg('Return date must be on or after your departure date.');
                    return;
                  }
                }
                setErrorMsg('');
                setCurrentStep(currentStep + 1);
              }}
              className="px-7 py-3 rounded-full bg-[#222222] text-white dark:bg-white dark:text-[#222222] text-xs font-semibold hover:bg-black dark:hover:bg-zinc-100 flex items-center gap-2 transition-colors"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-3 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSubmitting ? 'Launching Multi-Agent Pipeline...' : 'Generate itinerary'}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
