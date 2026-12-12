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
        <span className="px-3.5 py-1.5 rounded-full bg-tripmind-yellow/30 text-tripmind-charcoal-900 dark:text-tripmind-yellow font-black text-xs uppercase tracking-wider">
          AI Trip Builder
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-tripmind-charcoal-900 dark:text-white mt-3">
          Design Your Next Journey
        </h1>
        <p className="text-xs sm:text-sm text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1 max-w-lg mx-auto">
          Configure realistic preferences. Our 12 AI agents will research, optimize, and verify your itinerary.
        </p>

        {/* Stepper Navigation Indicator */}
        <div className="mt-8 max-w-2xl mx-auto">
          <div className="flex items-center justify-between relative mb-2">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-tripmind-ivory-300 dark:bg-tripmind-charcoal-800 -translate-y-1/2 z-0" />
            <div
              className="absolute top-1/2 left-0 h-1 bg-tripmind-yellow -translate-y-1/2 z-0 transition-all duration-300"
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
                  className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                    isPassed
                      ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950'
                      : isCurrent
                      ? 'bg-tripmind-yellow text-tripmind-charcoal-950 ring-4 ring-tripmind-yellow/30 scale-110'
                      : 'bg-white dark:bg-tripmind-charcoal-800 border-2 border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-tripmind-charcoal-400'
                  }`}
                >
                  {isPassed ? <Check className="w-4 h-4 stroke-[3]" /> : step}
                </button>
              );
            })}
          </div>
          <div className="flex justify-between text-[11px] font-bold text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400">
            {stepTitles.map((st, i) => (
              <span
                key={i}
                className={i + 1 === currentStep ? 'text-tripmind-charcoal-900 dark:text-white font-black' : ''}
              >
                {st}
              </span>
            ))}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-tripmind-coral/10 border border-tripmind-coral/20 text-tripmind-coral text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Main Form Card Container */}
      <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-md space-y-6">
        
        {/* =========================================================================
            STEP 1: WHERE & WHEN
            ========================================================================= */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-tripmind-charcoal-900 dark:text-white">
                Destination & Dates
              </h2>
              <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1">
                Where are you heading, and what is your travel schedule?
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
                Trip Name
              </label>
              <input
                type="text"
                placeholder="e.g. Autumn in Paris & Historic Monuments"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-sm font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
                  Departure Origin
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-tripmind-charcoal-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={origin.name}
                    onChange={e => setOrigin({ ...origin, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-sm font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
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
                    placeholder="Search city, e.g. Paris, Tokyo, Rome"
                    className="w-full px-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-sm font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow pr-10"
                  />
                  <Search className="w-4 h-4 text-tripmind-charcoal-400 absolute right-3.5 top-3.5" />
                </div>

                {/* Autocomplete dropdown */}
                {searchResults.length > 0 && (
                  <div className="mt-1 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 rounded-2xl bg-white dark:bg-tripmind-charcoal-800 shadow-warm-lg overflow-hidden max-h-48 overflow-y-auto z-20">
                    {searchResults.map((r, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setDestinations([r]);
                          setDestName(r.name);
                          setSearchResults([]);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-tripmind-yellow/20 dark:hover:bg-tripmind-charcoal-700 flex items-center justify-between border-b border-tripmind-ivory-200 dark:border-tripmind-charcoal-700 last:border-b-0"
                      >
                        <span className="font-bold text-tripmind-charcoal-900 dark:text-white">{r.name}</span>
                        <span className="text-tripmind-charcoal-400 text-[11px]">{r.country}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Travel Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div>
                <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
                  Departure Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-tripmind-charcoal-400 absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-sm font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
                  Return Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-tripmind-charcoal-400 absolute left-3.5 top-3.5" />
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-sm font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
                  />
                </div>
              </div>
            </div>

            {/* Travel Duration Pill */}
            <div className="p-3.5 rounded-2xl bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 flex items-center justify-between text-xs font-bold text-tripmind-charcoal-900 dark:text-white">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-tripmind-coral" />
                <span>Calculated Trip Duration</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-tripmind-yellow text-tripmind-charcoal-950 font-black">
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
              <h2 className="text-xl font-bold text-tripmind-charcoal-900 dark:text-white">
                Travelers & Budget
              </h2>
              <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1">
                Define the size of your group and your overall spending allocation.
              </p>
            </div>

            {/* Travelers Counters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-4 rounded-2xl bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm text-tripmind-charcoal-900 dark:text-white">Adults</span>
                  <p className="text-[11px] text-tripmind-charcoal-400">Ages 13+</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAdultsCount(Math.max(1, adultsCount - 1))}
                    className="w-8 h-8 rounded-full border border-tripmind-charcoal-300 dark:border-tripmind-charcoal-600 flex items-center justify-center font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="font-black text-sm w-4 text-center">{adultsCount}</span>
                  <button
                    type="button"
                    onClick={() => setAdultsCount(adultsCount + 1)}
                    className="w-8 h-8 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 flex items-center justify-center font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm text-tripmind-charcoal-900 dark:text-white">Children</span>
                  <p className="text-[11px] text-tripmind-charcoal-400">Ages 0-12</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                    className="w-8 h-8 rounded-full border border-tripmind-charcoal-300 dark:border-tripmind-charcoal-600 flex items-center justify-center font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="font-black text-sm w-4 text-center">{childrenCount}</span>
                  <button
                    type="button"
                    onClick={() => setChildrenCount(childrenCount + 1)}
                    className="w-8 h-8 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 flex items-center justify-center font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Total Budget & Presets */}
            <div className="p-6 rounded-2xl bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800/80 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-tripmind-charcoal-400">
                    Total Estimated Budget
                  </span>
                  <div className="text-2xl font-black text-tripmind-charcoal-900 dark:text-white mt-0.5">
                    {currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$'}
                    {totalBudget.toLocaleString()} <span className="text-xs font-semibold text-tripmind-charcoal-400">{currency}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {['INR', 'USD', 'EUR', 'GBP'].map(curr => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => {
                        setCurrency(curr);
                        if (curr === 'INR' && totalBudget < 5000) setTotalBudget(35000);
                        if (curr !== 'INR' && totalBudget > 20000) setTotalBudget(1500);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        currency === curr
                          ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950'
                          : 'bg-white dark:bg-tripmind-charcoal-700 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300'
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
                className="w-full accent-tripmind-yellow cursor-pointer"
              />

              <div className="flex items-center justify-between text-[11px] font-bold text-tripmind-charcoal-500">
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
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-2">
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
                    className={`py-3 rounded-2xl text-xs font-black transition-all border ${
                      accommodationType === acc.id
                        ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 border-transparent shadow-sm'
                        : 'bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300'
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
              <h2 className="text-xl font-bold text-tripmind-charcoal-900 dark:text-white">
                Pace & Travel Style
              </h2>
              <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1">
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
                  className={`p-5 rounded-2xl text-left border transition-all ${
                    pace === p.id
                      ? 'border-tripmind-yellow bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800 shadow-warm-sm ring-2 ring-tripmind-yellow'
                      : 'border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-white dark:bg-tripmind-charcoal-900 hover:border-tripmind-yellow'
                  }`}
                >
                  <span className="text-sm font-black text-tripmind-charcoal-900 dark:text-white block">
                    {p.title}
                  </span>
                  <span className="text-[10px] font-bold text-tripmind-coral block mt-0.5">
                    {p.stops}
                  </span>
                  <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-2 leading-relaxed">
                    {p.desc}
                  </p>
                </button>
              ))}
            </div>

            {/* Travel Styles Chips */}
            <div>
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-2">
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
                    className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all ${
                      travelStyles.includes(style)
                        ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 shadow-sm'
                        : 'bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Specific Interests */}
            <div>
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-2">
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
                    className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all ${
                      interests.includes(interest)
                        ? 'bg-tripmind-coral text-white shadow-sm'
                        : 'bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700'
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
              <h2 className="text-xl font-bold text-tripmind-charcoal-900 dark:text-white">
                Logistics & Accessibility
              </h2>
              <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1">
                Help our route and venue agents match physical requirements.
              </p>
            </div>

            {/* Preferred Transport */}
            <div>
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-2">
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
                    className={`p-3 rounded-2xl text-xs font-black transition-all border ${
                      preferredTransport.includes(t.id)
                        ? 'bg-tripmind-forest text-white border-transparent'
                        : 'bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dietary Requirements */}
            <div>
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-2">
                Dietary Requirements
              </label>
              <div className="flex flex-wrap gap-2">
                {['vegetarian', 'vegan', 'halal', 'kosher', 'gluten-free', 'nut-free'].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleArrayItem(dietary, setDietary, d)}
                    className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all ${
                      dietary.includes(d)
                        ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950'
                        : 'bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Accessibility Needs */}
            <div>
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-2">
                Accessibility Needs
              </label>
              <div className="flex flex-wrap gap-2">
                {['wheelchair_accessible', 'step_free', 'elevator_required', 'low_walking_distance'].map(a => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleArrayItem(accessibility, setAccessibility, a)}
                    className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all ${
                      accessibility.includes(a)
                        ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950'
                        : 'bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700'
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
              <h2 className="text-xl font-bold text-tripmind-charcoal-900 dark:text-white">
                Must-Visit Sights & Review
              </h2>
              <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1">
                Mandatory attractions our Critic Agent will verify before finalizing your itinerary.
              </p>
            </div>

            {/* Must Visits Input */}
            <div>
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
                Mandatory Must-Visit Landmarks
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Amber Palace, Taj Mahal, Qutub Minar, Kashi Vishwanath"
                  value={mustVisitInput}
                  onChange={e => setMustVisitInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addMustVisit())}
                  className="flex-1 px-4 py-2.5 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
                />
                <button
                  type="button"
                  onClick={addMustVisit}
                  className="px-4 py-2.5 rounded-2xl bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-bold text-xs"
                >
                  Add
                </button>
              </div>

              {/* Quick suggestions */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[10px] font-bold text-tripmind-charcoal-400">Popular:</span>
                {['Amber Palace', 'Hawa Mahal', 'Taj Mahal', 'Kashi Vishwanath', 'Basilica of Bom Jesus', 'Fort Kochi'].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      if (!mustVisits.some(m => m.name.toLowerCase() === s.toLowerCase())) {
                        setMustVisits([...mustVisits, { name: s, priority: 5 }]);
                      }
                    }}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-tripmind-ivory-200 dark:bg-tripmind-charcoal-700 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 hover:bg-tripmind-yellow/30 transition-colors"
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
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tripmind-coral/10 text-tripmind-coral border border-tripmind-coral/20 text-xs font-bold"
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
              <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
                Excluded Sights / Crowded Spots to Avoid
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Tourist traps, specific districts"
                  value={excludedInput}
                  onChange={e => setExcludedInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addExcluded())}
                  className="flex-1 px-4 py-2.5 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
                />
                <button
                  type="button"
                  onClick={addExcluded}
                  className="px-4 py-2.5 rounded-2xl bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-bold text-xs"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                {excludedPlaces.map((ep, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tripmind-charcoal-100 dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400 text-xs font-semibold"
                  >
                    <span>{ep}</span>
                    <button
                      type="button"
                      onClick={() => removeExcluded(i)}
                      className="hover:text-tripmind-coral"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Pre-Flight Specification Summary Card */}
            <div className="p-5 rounded-2xl bg-tripmind-ivory/70 dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 space-y-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-charcoal-400">
                Specification Review
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-tripmind-charcoal-400 block text-[10px]">Destination</span>
                  <span className="font-bold text-tripmind-charcoal-900 dark:text-white">{destinations[0]?.name}</span>
                </div>
                <div>
                  <span className="text-tripmind-charcoal-400 block text-[10px]">Window</span>
                  <span className="font-bold text-tripmind-charcoal-900 dark:text-white">{durationDays} Days</span>
                </div>
                <div>
                  <span className="text-tripmind-charcoal-400 block text-[10px]">Party</span>
                  <span className="font-bold text-tripmind-charcoal-900 dark:text-white">{adultsCount + childrenCount} Travelers</span>
                </div>
                <div>
                  <span className="text-tripmind-charcoal-400 block text-[10px]">Budget Ceiling</span>
                  <span className="font-bold text-tripmind-charcoal-900 dark:text-white">
                    {currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$'}
                    {totalBudget.toLocaleString()} {currency}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Footer Controls */}
        <div className="pt-6 border-t border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 flex items-center justify-between">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(currentStep - 1)}
              className="px-5 py-3 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 text-xs font-bold hover:bg-tripmind-ivory dark:hover:bg-tripmind-charcoal-800 flex items-center gap-2 transition-all"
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
              onClick={() => setCurrentStep(currentStep + 1)}
              className="px-7 py-3 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 text-xs font-black tracking-wide shadow-warm-sm hover:scale-105 active:scale-95 flex items-center gap-2 transition-all"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-3.5 rounded-full bg-tripmind-yellow text-tripmind-charcoal-950 font-black text-xs tracking-wide shadow-gold-glow hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-2 transition-all"
            >
              <Sparkles className="w-4 h-4 text-tripmind-coral" />
              <span>{isSubmitting ? 'Launching Multi-Agent Pipeline...' : 'Generate Verified Itinerary'}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
