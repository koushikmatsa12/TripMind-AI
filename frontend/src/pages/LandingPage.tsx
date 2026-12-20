import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  Compass,
  Heart,
  Train,
  CloudSun,
  ShieldCheck,
  Wallet,
  Palmtree,
  Mountain,
  Landmark,
  Utensils,
  FileDown,
  MapPin,
  Sparkles,
  Route,
  CheckCircle2,
  Clock,
  Cpu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { InteractiveTripStudio } from '../components/landing/InteractiveTripStudio';

interface DestinationCard {
  id: string;
  name: string;
  country: string;
  region: string;
  category: 'cultural' | 'romantic' | 'nature' | 'culinary';
  tag: string;
  recommendedDays: string;
  description: string;
  budgetPerDay: number;
  currency: string;
  coordinates: { lat: number; lng: number };
  imageUrl: string;
}

const CURATED_DESTINATIONS: DestinationCard[] = [
  {
    id: 'jaipur',
    name: 'Jaipur',
    country: 'India',
    region: 'Rajasthan',
    category: 'cultural',
    tag: 'Heritage & Forts',
    recommendedDays: '3–4 days',
    description: 'Amber Palace ramparts, Hawa Mahal & Johari Bazaar',
    budgetPerDay: 2800,
    currency: 'INR',
    coordinates: { lat: 26.9124, lng: 75.7873 },
    imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Spiritual Ghats',
    recommendedDays: '2–3 days',
    description: 'Dashashwamedh Ganga Aarti & sunrise river boats',
    budgetPerDay: 1800,
    currency: 'INR',
    coordinates: { lat: 25.3176, lng: 82.9739 },
    imageUrl: '/images/varanasi-ghats.jpg',
  },
  {
    id: 'goa',
    name: 'Goa',
    country: 'India',
    region: 'Konkan Coast',
    category: 'romantic',
    tag: 'Beaches & Coast',
    recommendedDays: '4–5 days',
    description: 'Fontainhas lanes, southern coves & coastal dining',
    budgetPerDay: 3200,
    currency: 'INR',
    coordinates: { lat: 15.2993, lng: 74.124 },
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'kerala',
    name: 'Munnar & Alleppey',
    country: 'India',
    region: 'Kerala',
    category: 'nature',
    tag: 'Backwaters & Tea',
    recommendedDays: '4–6 days',
    description: 'Misty tea estates & palm-lined Vembanad cruises',
    budgetPerDay: 3500,
    currency: 'INR',
    coordinates: { lat: 9.4981, lng: 76.3388 },
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'agra',
    name: 'Agra',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Mughal Heritage',
    recommendedDays: '2–3 days',
    description: 'Sunrise Taj Mahal, Agra Fort & Fatehpur Sikri',
    budgetPerDay: 2500,
    currency: 'INR',
    coordinates: { lat: 27.1751, lng: 78.0421 },
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'delhi',
    name: 'New & Old Delhi',
    country: 'India',
    region: 'NCR',
    category: 'culinary',
    tag: 'Food & Monuments',
    recommendedDays: '3 days',
    description: 'Humayun’s Tomb, Qutub Minar & Chandni Chowk eats',
    budgetPerDay: 2200,
    currency: 'INR',
    coordinates: { lat: 28.6139, lng: 77.209 },
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    country: 'India',
    region: 'Rajasthan',
    category: 'romantic',
    tag: 'City of Lakes',
    recommendedDays: '3–4 days',
    description: 'Lake Pichola sunset boats & City Palace courtyards',
    budgetPerDay: 3100,
    currency: 'INR',
    coordinates: { lat: 24.5854, lng: 73.7125 },
    imageUrl: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'ladakh',
    name: 'Leh & Ladakh',
    country: 'India',
    region: 'Himalayas',
    category: 'nature',
    tag: 'Mountains & Passes',
    recommendedDays: '6–7 days',
    description: 'Pangong Tso glacial lake, Nubra & high passes',
    budgetPerDay: 4200,
    currency: 'INR',
    coordinates: { lat: 34.1526, lng: 77.5771 },
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1000&q=80',
  },
];

const DESTINATION_DETAILS: Record<
  string,
  { season: string; railGateway: string; highlights: string[] }
> = {
  jaipur: {
    season: 'Oct – Mar (18°–28°C)',
    railGateway: 'Jaipur Jn (Vande Bharat / Shatabdi)',
    highlights: ['Amber Palace & Maota Lake', 'Hawa Mahal & Jantar Mantar', 'Johari Bazaar & LMB'],
  },
  varanasi: {
    season: 'Nov – Feb (14°–24°C)',
    railGateway: 'Varanasi Jn / Banaras (Vande Bharat)',
    highlights: ['Dashashwamedh Ganga Aarti', 'Sunrise boat past Assi Ghat', 'Sarnath Buddhist Stupa'],
  },
  goa: {
    season: 'Nov – Feb (24°–31°C)',
    railGateway: 'Madgaon / Thivim (Konkan Railway)',
    highlights: ['Fontainhas Latin Quarter', 'Aguada & Chapora Fort views', 'Palolem southern coves'],
  },
  kerala: {
    season: 'Sep – Mar (22°–29°C)',
    railGateway: 'Ernakulam Jn / Alappuzha',
    highlights: ['Vembanad houseboat cruise', 'Munnar misty tea estates', 'Fort Kochi Chinese nets'],
  },
  agra: {
    season: 'Oct – Mar (16°–27°C)',
    railGateway: 'Agra Cantt (Gatimaan / Vande Bharat)',
    highlights: ['Taj Mahal at sunrise', 'Agra Fort red sandstone halls', 'Mehtab Bagh river sunset'],
  },
  delhi: {
    season: 'Oct – Mar (15°–26°C)',
    railGateway: 'New Delhi (NDLS) Metro Hub',
    highlights: ['Humayun’s Tomb gardens', 'Qutub Minar complex', 'Chandni Chowk street trail'],
  },
  udaipur: {
    season: 'Oct – Mar (17°–28°C)',
    railGateway: 'Udaipur City (Chetak / Mewar Exp)',
    highlights: ['Lake Pichola twilight cruise', 'City Palace courtyard museum', 'Bagore Ki Haveli evening'],
  },
  ladakh: {
    season: 'Jun – Sep (10°–22°C)',
    railGateway: 'Leh Kushok Bakula Airport / Manali Pass',
    highlights: ['Pangong Tso glacial lake', 'Khardung La high pass', 'Nubra Valley dunes & gompas'],
  },
};

const WORKFLOW_STAGES = [
  {
    id: '01',
    name: 'Preference Agent',
    role: 'Structured Constraint Modeling',
    engine: 'Trip Schema & Budget Allocator',
    summary:
      'Normalizes origin, dates, traveler party size, dietary needs, accessibility flags, and hard INR spending ceilings.',
    output: 'Normalized travel profile + category budget split',
  },
  {
    id: '02',
    name: 'Discovery Agent',
    role: 'Real Coordinate Harvesting',
    engine: 'OpenStreetMap & Overpass API',
    summary:
      'Queries real cultural landmarks, museums, ghats, restaurants, and markets within radius bounds around each destination.',
    output: 'Verified POIs with lat/lng coordinates & categories',
  },
  {
    id: '03',
    name: 'OR-Tools Routing',
    role: 'Minimal-Backtracking Sequencer',
    engine: 'Google OR-Tools TSP Solver + OSRM',
    summary:
      'Orders daily activities using road travel matrices so each morning, afternoon, and evening cluster stays geographically tight.',
    output: 'Day-by-day route timetable with transit durations',
  },
  {
    id: '04',
    name: 'Climate & Transit',
    role: 'Heat Safety & Corridor Links',
    engine: 'Open-Meteo Forecasts + IRCTC / RedBus',
    summary:
      'Scores daily heat/UV exposure for outdoor sightseeing windows and pairs Vande Bharat rail, bus, and hotel tiers.',
    output: 'Thermal comfort score + partner booking deep links',
  },
  {
    id: '05',
    name: 'Critic & Settlement',
    role: 'Feasibility Audit & Export',
    engine: 'Deterministic Verifier + UPI Ledger',
    summary:
      'Verifies budget cap and schedule overlaps, generates bipartite UPI settlements, packing lists, and .ics calendar passes.',
    output: 'Audited itinerary + offline Travel Pass & .ics',
  },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Floating Pill Search State
  const [heroOrigin, setHeroOrigin] = useState('New Delhi');
  const [heroDestinationIndex, setHeroDestinationIndex] = useState(0);
  const [heroDays, setHeroDays] = useState(3);
  const [heroTravelers, setHeroTravelers] = useState(2);
  const [heroBudget, setHeroBudget] = useState(35000);

  // Filter, Interactive Architecture & Quick Peek State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [quickPeekDest, setQuickPeekDest] = useState<DestinationCard | null>(null);
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState<number>(2);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('tripmind_saved_dests');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [location.hash]);

  const toggleSaveDestination = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = savedIds.includes(id)
      ? savedIds.filter(x => x !== id)
      : [...savedIds, id];
    setSavedIds(updated);
    localStorage.setItem('tripmind_saved_dests', JSON.stringify(updated));
  };

  const selectedHeroDest = CURATED_DESTINATIONS[heroDestinationIndex] || CURATED_DESTINATIONS[0];

  const filteredDestinations = CURATED_DESTINATIONS.filter(dest => {
    if (selectedCategory === 'saved') {
      return savedIds.includes(dest.id);
    }
    const matchesCategory = selectedCategory === 'all' || dest.category === selectedCategory;
    const matchesSearch =
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handlePlanDestination = (dest: DestinationCard) => {
    navigate(
      `/trips/new?dest_name=${encodeURIComponent(dest.name)}&lat=${dest.coordinates.lat}&lng=${dest.coordinates.lng}&country=${encodeURIComponent(dest.country)}`
    );
  };

  const handleLaunchHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(
      `/trips/new?origin=${encodeURIComponent(heroOrigin)}&dest_name=${encodeURIComponent(selectedHeroDest.name)}&lat=${selectedHeroDest.coordinates.lat}&lng=${selectedHeroDest.coordinates.lng}&country=${encodeURIComponent(selectedHeroDest.country)}&days=${heroDays}&travelers=${heroTravelers}&budget=${heroBudget}&currency=INR`
    );
  };

  return (
    <div className="w-full bg-[#FBF8F3] dark:bg-[#0F0F10] text-[#222222] dark:text-[#F4F4F5] transition-colors duration-200">
      {/* =========================================================================
          HERO — ART-DIRECTED GALLERY WITH EDITORIAL ACCENTS
          ========================================================================= */}
      <section className="relative pt-10 sm:pt-14 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] -z-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_0%,_rgba(251,191,36,0.16),_rgba(255,56,92,0.08)_45%,_transparent_75%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(255,56,92,0.14),_transparent_60%)]"
        />

        {/* Delicate Light-Mode Cartographic Arc Accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 320"
          fill="none"
          className="pointer-events-none absolute inset-x-0 top-4 w-full h-[300px] opacity-60 dark:opacity-0 select-none"
        >
          <path
            d="M120 260 Q 420 40, 600 130 T 1080 90"
            stroke="#E5C8B0"
            strokeWidth="1.2"
            strokeDasharray="5 6"
          />
          <circle cx="120" cy="260" r="4" fill="#F59E0B" fillOpacity="0.45" />
          <circle cx="600" cy="130" r="5" fill="#FF385C" fillOpacity="0.35" />
          <circle cx="1080" cy="90" r="4" fill="#F59E0B" fillOpacity="0.45" />
        </svg>

        <div className="relative z-10 text-center max-w-3xl mx-auto space-y-4 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FFF7ED] via-[#FFFBF7] to-[#FFF1F2] dark:bg-none dark:bg-zinc-900 border border-[#F0D9C8] dark:border-zinc-700 text-[11px] font-semibold text-[#222222] dark:text-zinc-200 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#FF385C]" />
            <span>Multi-Agent Indian Travel Studio · OpenStreetMap &amp; OR-Tools</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] text-[#222222] dark:text-white leading-[1.05]">
            Where to next in{' '}
            <span className="font-serif italic font-semibold text-[#FF385C] text-[1.08em]">
              India?
            </span>
          </h1>
          <p className="text-base sm:text-lg text-[#6B655E] dark:text-zinc-400 max-w-2xl mx-auto">
            Personalized multi-day trips with real map routes, Indian Railways &amp; stay links, weather windows, and shared ₹ INR budgets.
          </p>
        </div>

        {/* Signature Floating Pill Search Bar */}
        <div className="relative z-10 mt-8 max-w-4xl mx-auto">
          <form
            onSubmit={handleLaunchHeroSearch}
            className="rounded-3xl sm:rounded-full bg-white dark:bg-zinc-900 border border-[#E5DEC9] dark:border-zinc-700 shadow-[0_14px_38px_rgba(34,34,34,0.08)] p-2 sm:pl-6 sm:pr-2 sm:py-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0"
          >
            {/* From */}
            <div className="flex-1 px-3 py-1.5 rounded-full hover:bg-[#FAF6EE] dark:hover:bg-zinc-800 transition-colors">
              <label className="block text-[11px] font-bold text-[#222222] dark:text-zinc-200">
                From
              </label>
              <select
                value={heroOrigin}
                onChange={e => setHeroOrigin(e.target.value)}
                className="w-full bg-transparent text-xs text-[#6B655E] dark:text-zinc-400 font-medium focus:outline-none cursor-pointer"
              >
                <option value="New Delhi" className="text-black">New Delhi</option>
                <option value="Mumbai" className="text-black">Mumbai</option>
                <option value="Bengaluru" className="text-black">Bengaluru</option>
                <option value="Kolkata" className="text-black">Kolkata</option>
                <option value="Chennai" className="text-black">Chennai</option>
                <option value="Hyderabad" className="text-black">Hyderabad</option>
              </select>
            </div>

            <div className="hidden sm:block w-[1px] h-8 bg-[#EAE3D5] dark:bg-zinc-700" />

            {/* Destination */}
            <div className="flex-1 px-3 py-1.5 rounded-full hover:bg-[#FAF6EE] dark:hover:bg-zinc-800 transition-colors">
              <label className="block text-[11px] font-bold text-[#222222] dark:text-zinc-200">
                Destination
              </label>
              <select
                value={heroDestinationIndex}
                onChange={e => setHeroDestinationIndex(Number(e.target.value))}
                className="w-full bg-transparent text-xs text-[#6B655E] dark:text-zinc-400 font-medium focus:outline-none cursor-pointer"
              >
                {CURATED_DESTINATIONS.map((dest, i) => (
                  <option key={dest.id} value={i} className="text-black">
                    {dest.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden sm:block w-[1px] h-8 bg-[#EAE3D5] dark:bg-zinc-700" />

            {/* Duration & Guests */}
            <div className="flex-1 px-3 py-1.5 rounded-full hover:bg-[#FAF6EE] dark:hover:bg-zinc-800 transition-colors">
              <label className="block text-[11px] font-bold text-[#222222] dark:text-zinc-200">
                Days &amp; Guests
              </label>
              <select
                value={`${heroDays}-${heroTravelers}`}
                onChange={e => {
                  const [d, t] = e.target.value.split('-').map(Number);
                  setHeroDays(d);
                  setHeroTravelers(t);
                }}
                className="w-full bg-transparent text-xs text-[#6B655E] dark:text-zinc-400 font-medium focus:outline-none cursor-pointer"
              >
                <option value="3-2" className="text-black">3 days · 2 guests</option>
                <option value="3-1" className="text-black">3 days · Solo</option>
                <option value="5-2" className="text-black">5 days · 2 guests</option>
                <option value="5-4" className="text-black">5 days · 4 guests</option>
                <option value="7-2" className="text-black">7 days · 2 guests</option>
              </select>
            </div>

            <div className="hidden sm:block w-[1px] h-8 bg-[#EAE3D5] dark:bg-zinc-700" />

            {/* Budget */}
            <div className="flex-1 px-3 py-1.5 rounded-full hover:bg-[#FAF6EE] dark:hover:bg-zinc-800 transition-colors">
              <label className="block text-[11px] font-bold text-[#222222] dark:text-zinc-200">
                Budget
              </label>
              <select
                value={heroBudget}
                onChange={e => setHeroBudget(Number(e.target.value))}
                className="w-full bg-transparent text-xs text-[#6B655E] dark:text-zinc-400 font-medium focus:outline-none cursor-pointer"
              >
                <option value={20000} className="text-black">₹20,000 INR</option>
                <option value={35000} className="text-black">₹35,000 INR</option>
                <option value={50000} className="text-black">₹50,000 INR</option>
                <option value={75000} className="text-black">₹75,000+ INR</option>
              </select>
            </div>

            {/* Coral Plan CTA Pill */}
            <button
              type="submit"
              className="px-6 py-3.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-sm shadow-[0_8px_20px_rgba(255,56,92,0.28)] transition-all flex items-center justify-center gap-2 shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Plan trip</span>
            </button>
          </form>

          {/* Subtle Quick-Plan Prompt Chips */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {[
              { label: '3 days in Jaipur under ₹35k', origin: 'New Delhi', destIndex: 0, days: 3, travelers: 2, budget: 35000 },
              { label: '5 days Kerala backwaters', origin: 'Bengaluru', destIndex: 3, days: 5, travelers: 2, budget: 50000 },
              { label: 'Weekend food & heritage in Delhi', origin: 'Mumbai', destIndex: 5, days: 3, travelers: 2, budget: 20000 },
              { label: '5 days Goa beach escape', origin: 'Mumbai', destIndex: 2, days: 5, travelers: 4, budget: 35000 },
            ].map(preset => {
              const isSelected =
                heroDestinationIndex === preset.destIndex &&
                heroDays === preset.days &&
                heroBudget === preset.budget &&
                heroOrigin === preset.origin;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setHeroOrigin(preset.origin);
                    setHeroDestinationIndex(preset.destIndex);
                    setHeroDays(preset.days);
                    setHeroTravelers(preset.travelers);
                    setHeroBudget(preset.budget);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    isSelected
                      ? 'bg-[#222222] text-white border-[#222222] shadow-sm dark:bg-white dark:text-[#222222] dark:border-white'
                      : 'bg-[#F3EDE2] dark:bg-zinc-900 border-[#E5DEC9] dark:border-zinc-800 text-[#5C564F] dark:text-zinc-300 hover:bg-[#EAE1D0] dark:hover:border-zinc-500 hover:text-[#222222] dark:hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          {/* Subtle Trust Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] font-medium text-[#6B655E] dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#008A05]" />
              <span>Real OpenStreetMap spots</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Train className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>Vande Bharat &amp; RedBus links</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#222222] dark:text-zinc-300" />
              <span>INR UPI expense splitter</span>
            </span>
          </div>
        </div>

        {/* Lush Asymmetric Photo Showcase Mosaic */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-3.5 md:h-[440px] overflow-hidden rounded-3xl">
          {/* Primary Wide Frame */}
          <div
            onClick={() => handlePlanDestination(CURATED_DESTINATIONS[0])}
            className="md:col-span-7 relative h-64 sm:h-80 md:h-[440px] min-h-0 rounded-2xl md:rounded-l-3xl md:rounded-r-2xl overflow-hidden bg-[#F7F7F7] dark:bg-zinc-900 cursor-pointer group shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
          >
            <img
              src="https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1400&q=85"
              alt="Amber Palace, Jaipur"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
            />
            {/* Top Restrained Architectural Telemetry Pills */}
            <div className="relative z-10 p-4 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1.5 rounded-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md text-[11px] font-semibold text-[#222222] dark:text-white shadow-sm flex items-center gap-1.5">
                <Route className="w-3.5 h-3.5 text-[#FF385C]" />
                <span>9 Stops · OR-Tools Route</span>
              </span>
              <span className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-[#222222]/85 backdrop-blur-md text-[11px] font-semibold text-white">
                ~₹21,483 · 78/100 Comfort
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent flex items-end justify-between p-6">
              <div className="text-white">
                <p className="text-xs font-medium text-white/85">Rajasthan · 3 days · ~₹2,800/day</p>
                <h2 className="text-2xl font-bold tracking-tight">Jaipur Royal Circuit</h2>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#222222] text-xs font-semibold opacity-95 group-hover:bg-[#FF385C] group-hover:text-white transition-colors">
                <span>Build route</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Right Stacked Photo Pair */}
          <div className="md:col-span-5 grid grid-cols-2 md:grid-cols-1 md:grid-rows-2 gap-3.5 h-44 sm:h-52 md:h-[440px] min-h-0">
            <div
              onClick={() => handlePlanDestination(CURATED_DESTINATIONS[3])}
              className="relative h-full min-h-0 rounded-2xl md:rounded-tr-3xl md:rounded-tl-2xl md:rounded-b-2xl overflow-hidden bg-[#F7F7F7] dark:bg-zinc-900 cursor-pointer group shadow-[0_8px_30px_rgba(0,0,0,0.05)]"
            >
              <img
                src="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85"
                alt="Kerala Backwaters"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <span className="hidden sm:inline-flex absolute z-10 top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-white/90 text-[#222222] text-[10px] font-semibold">
                Backwaters &amp; Tea
              </span>
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent flex items-end justify-between p-4 sm:p-5">
                <div className="text-white">
                  <p className="text-[11px] font-medium text-white/85">Kerala · 5 days</p>
                  <h3 className="text-base sm:text-lg font-bold">Munnar &amp; Alleppey</h3>
                </div>
                <ArrowRight className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

            <div
              onClick={() => handlePlanDestination(CURATED_DESTINATIONS[2])}
              className="relative h-full min-h-0 rounded-2xl md:rounded-br-3xl md:rounded-bl-2xl md:rounded-t-2xl overflow-hidden bg-[#F7F7F7] dark:bg-zinc-900 cursor-pointer group shadow-[0_8px_30px_rgba(0,0,0,0.05)]"
            >
              <img
                src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85"
                alt="Goa Coastline"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <span className="hidden sm:inline-flex absolute z-10 top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-white/90 text-[#222222] text-[10px] font-semibold">
                Coastal &amp; Heritage
              </span>
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent flex items-end justify-between p-4 sm:p-5">
                <div className="text-white">
                  <p className="text-[11px] font-medium text-white/85">Konkan Coast · 4 days</p>
                  <h3 className="text-base sm:text-lg font-bold">Goa Beaches &amp; Latin Quarter</h3>
                </div>
                <ArrowRight className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 1: AIRBNB-STYLE ICON CATEGORY STRIP + PHOTO-FIRST CARDS
          ========================================================================= */}
      <section id="destinations" className="relative z-10 bg-[#FBF8F3] dark:bg-[#0F0F10] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Category Icon Strip + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E6DEC8] dark:border-zinc-800 pb-3 mb-10">
          <div className="flex items-center gap-7 overflow-x-auto">
            {[
              { id: 'all', label: 'All trips', icon: Compass },
              { id: 'cultural', label: 'Heritage', icon: Landmark },
              { id: 'romantic', label: 'Beaches & lakes', icon: Palmtree },
              { id: 'nature', label: 'Mountains & tea', icon: Mountain },
              { id: 'culinary', label: 'Food trails', icon: Utensils },
              { id: 'saved', label: `Saved (${savedIds.length})`, icon: Heart },
            ].map(cat => {
              const Icon = cat.icon;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex flex-col items-center gap-1.5 pb-2 whitespace-nowrap transition-colors border-b-2 ${
                    active
                      ? 'text-[#222222] dark:text-white border-[#FF385C] dark:border-white'
                      : 'text-[#6B655E] dark:text-zinc-400 border-transparent hover:text-[#222222] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-semibold">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#6B655E] absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search destinations..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full md:w-60 pl-10 pr-4 py-2 rounded-full border border-[#E5DEC9] dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-sm text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:border-[#222222]"
            />
          </div>
        </div>

        {/* Clean Photo-First Destination Cards (Zero Box Clutter) */}
        {filteredDestinations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {filteredDestinations.map(dest => {
              const isSaved = savedIds.includes(dest.id);
              return (
                <div
                  key={dest.id}
                  onClick={() => setQuickPeekDest(dest)}
                  className="group cursor-pointer space-y-3 transition-transform duration-300 hover:-translate-y-0.5"
                >
                  {/* Full-Bleed Rounded Image */}
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#EFE8DA] dark:bg-zinc-800 border border-[#EAE3D5] dark:border-zinc-800 shadow-[0_8px_22px_rgba(28,25,23,0.06)] group-hover:shadow-[0_14px_30px_rgba(28,25,23,0.12)] transition-shadow duration-300">
                    <img
                      src={dest.imageUrl}
                      alt={`${dest.name}, ${dest.region}`}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#FFFDF9]/95 dark:bg-zinc-900/90 backdrop-blur-sm text-[10px] font-semibold text-[#222222] dark:text-zinc-100 shadow-sm">
                      {dest.tag}
                    </span>
                    <button
                      type="button"
                      onClick={e => toggleSaveDestination(e, dest.id)}
                      aria-label={`Save ${dest.name}`}
                      className="absolute top-3 right-3 p-2 rounded-full bg-black/25 hover:bg-black/45 backdrop-blur-sm transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isSaved ? 'fill-[#FF385C] text-[#FF385C]' : 'text-white'
                        }`}
                      />
                    </button>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      <span className="px-2.5 py-1 rounded-full bg-white/95 dark:bg-zinc-900/95 text-[#222222] dark:text-white text-[11px] font-semibold shadow-sm">
                        Quick peek
                      </span>
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          handlePlanDestination(dest);
                        }}
                        className="px-2.5 py-1 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-[11px] font-semibold flex items-center gap-1 shadow-sm"
                      >
                        <span>Plan</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Clean Editorial Typography Below Image */}
                  <div className="space-y-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-[15px] text-[#222222] dark:text-white group-hover:underline">
                        {dest.name}, {dest.region}
                      </h3>
                      <span className="text-xs text-[#717171] dark:text-zinc-400 shrink-0">
                        {dest.recommendedDays}
                      </span>
                    </div>
                    <p className="text-xs text-[#717171] dark:text-zinc-400 line-clamp-1">
                      {dest.description}
                    </p>
                    <p className="pt-1 text-sm text-[#222222] dark:text-zinc-100">
                      <span className="font-semibold">₹{dest.budgetPerDay.toLocaleString()}</span>{' '}
                      <span className="text-[#717171] dark:text-zinc-400 text-xs">day est.</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center space-y-3">
            <Compass className="w-8 h-8 text-[#717171] mx-auto" />
            <h3 className="text-base font-semibold text-[#222222] dark:text-white">No destinations found</h3>
            <p className="text-xs text-[#717171]">
              {selectedCategory === 'saved'
                ? 'Tap the heart icon on any destination to save it to your wishlist.'
                : 'Try another search keyword or reset filters.'}
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-full bg-[#222222] text-white text-xs font-semibold"
            >
              Show all destinations
            </button>
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 2: INTERACTIVE TRIP PREVIEW
          ========================================================================= */}
      <section id="studio" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <InteractiveTripStudio />
      </section>

      {/* =========================================================================
          SECTION 3: INTERACTIVE MULTI-AGENT ARCHITECTURE TIMELINE
          ========================================================================= */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-[#F3EDE2] dark:bg-zinc-950 border-y border-[#E6DEC8] dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-xl space-y-2">
              <span className="text-xs font-semibold text-[#FF385C]">Multi-agent workflow</span>
              <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#222222] dark:text-white">
                How our agents build your route
              </h2>
              <p className="text-sm text-[#717171] dark:text-zinc-400">
                Select any agent stage below to inspect its real inputs, deterministic optimizer, and output contract.
              </p>
            </div>
            <Link
              to="/trips/new"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#222222] dark:text-white hover:text-[#FF385C] transition-colors shrink-0"
            >
              <span>Run live pipeline</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Interactive Connected Pipeline Nodes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {WORKFLOW_STAGES.map((stage, idx) => {
              const isActive = activeWorkflowIdx === idx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveWorkflowIdx(idx)}
                  className={`text-left p-4 rounded-2xl border transition-all ${
                    isActive
                      ? 'bg-white dark:bg-zinc-900 border-[#FF385C] shadow-[0_8px_24px_rgba(255,56,92,0.12)] ring-1 ring-[#FF385C]'
                      : 'bg-white/75 dark:bg-zinc-900/60 border-[#EBEBEB] dark:border-zinc-800 hover:border-[#222222] dark:hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-[#FF385C] text-white'
                          : 'bg-[#F7F7F7] dark:bg-zinc-800 text-[#717171] dark:text-zinc-400'
                      }`}
                    >
                      {stage.id}
                    </span>
                    <Cpu className={`w-3.5 h-3.5 ${isActive ? 'text-[#FF385C]' : 'text-[#717171]'}`} />
                  </div>
                  <h3 className="text-sm font-bold text-[#222222] dark:text-white">{stage.name}</h3>
                  <p className="text-[11px] text-[#717171] dark:text-zinc-400 mt-0.5">{stage.role}</p>
                </button>
              );
            })}
          </div>

          {/* Active Agent Inspector Panel */}
          {WORKFLOW_STAGES[activeWorkflowIdx] && (
            <div className="mt-5 p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF385C]">
                  Stage {WORKFLOW_STAGES[activeWorkflowIdx].id} · {WORKFLOW_STAGES[activeWorkflowIdx].name}
                </span>
                <h3 className="text-lg font-bold text-[#222222] dark:text-white">
                  {WORKFLOW_STAGES[activeWorkflowIdx].role}
                </h3>
                <p className="text-xs text-[#717171] dark:text-zinc-400 leading-relaxed">
                  {WORKFLOW_STAGES[activeWorkflowIdx].summary}
                </p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/70 border border-[#EBEBEB] dark:border-zinc-700">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#717171] block">
                    Engine / Source
                  </span>
                  <span className="font-semibold text-[#222222] dark:text-white mt-1 block">
                    {WORKFLOW_STAGES[activeWorkflowIdx].engine}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/70 border border-[#EBEBEB] dark:border-zinc-700">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#717171] block">
                    Artifact Output
                  </span>
                  <span className="font-semibold text-[#008A05] dark:text-emerald-400 mt-1 block">
                    {WORKFLOW_STAGES[activeWorkflowIdx].output}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: TRAVELER FEATURES
          ========================================================================= */}
      <section id="agents" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-xl mb-12 space-y-2">
          <span className="text-xs font-semibold text-[#FF385C]">Included in every trip</span>
          <h2 className="text-3xl font-bold tracking-[-0.02em] text-[#222222] dark:text-white">
            Designed for the whole journey
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
          {[
            {
              title: 'Heat & monsoon pacing',
              desc: 'Daily temperature & UV alerts suggest morning/evening outdoor windows and indoor afternoon stops.',
              icon: CloudSun,
            },
            {
              title: 'Group UPI expense splitter',
              desc: 'Track shared hotels, meals, and cabs in ₹ INR and settle balances cleanly via UPI.',
              icon: Wallet,
            },
            {
              title: 'Indian Railways & RedBus links',
              desc: 'Compare Vande Bharat trains, AC coaches, and local metro passes without fake bookings.',
              icon: Train,
            },
            {
              title: 'Heritage & etiquette notes',
              desc: 'Temple dress guidelines, local customs, and authentic regional dishes per city.',
              icon: Landmark,
            },
            {
              title: 'Weather-aware packing list',
              desc: 'Interactive packing checklist tailored for desert heat, coastal rain, or mountain passes.',
              icon: ShieldCheck,
            },
            {
              title: 'Offline travel pass & calendar',
              desc: 'Download an .ics calendar file, printable PDF booklet, WhatsApp pass, and statutory helplines.',
              icon: FileDown,
            },
          ].map(feat => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#FFF3EE] dark:bg-zinc-800 border border-[#F5DCD0] dark:border-zinc-700 text-[#E00B41] dark:text-zinc-200 flex items-center justify-center shrink-0 shadow-sm">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#222222] dark:text-white">{feat.title}</h3>
                  <p className="text-xs text-[#6B655E] dark:text-zinc-400 mt-1 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: CLOSING CALL TO ACTION
          ========================================================================= */}
      <section className="pb-20 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2B211E] via-[#3B2322] to-[#1F1A1B] dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-900 text-white p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_18px_48px_rgba(34,26,22,0.16)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FF385C]/20 blur-3xl dark:opacity-40"
          />
          <div className="relative max-w-xl space-y-2.5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em]">
              Ready to plan your next trip?
            </h2>
            <p className="text-sm text-stone-300 dark:text-zinc-300 leading-relaxed">
              Choose your destinations, set your ₹ INR budget, and get a complete itinerary ready to customize.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/trips/new"
              className="px-7 py-3.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>Start a trip</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {!user && (
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-full border border-white/25 hover:bg-white/10 text-white font-semibold text-sm transition-colors text-center"
              >
                Sign up free
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================================
          INTERACTIVE DESTINATION QUICK-PEEK MODAL
          ========================================================================= */}
      {quickPeekDest && (
        <div
          onClick={() => setQuickPeekDest(null)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="max-w-xl w-full rounded-3xl overflow-hidden bg-white dark:bg-zinc-900 border border-[#EBEBEB] dark:border-zinc-800 shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
          >
            <div className="relative h-56 sm:h-64 bg-zinc-900">
              <img
                src={quickPeekDest.imageUrl}
                alt={`${quickPeekDest.name}, ${quickPeekDest.region}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <button
                type="button"
                onClick={() => setQuickPeekDest(null)}
                aria-label="Close destination preview"
                className="absolute top-4 right-4 p-2 rounded-full bg-black/40 hover:bg-black/65 text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-[10px] font-semibold mb-1.5">
                  {quickPeekDest.tag} · {quickPeekDest.region}
                </span>
                <h3 className="text-2xl font-bold tracking-tight">
                  {quickPeekDest.name}, {quickPeekDest.country}
                </h3>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-xs sm:text-sm text-[#717171] dark:text-zinc-300 leading-relaxed">
                {quickPeekDest.description}
              </p>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/70 border border-[#EBEBEB] dark:border-zinc-700">
                  <span className="text-[10px] text-[#717171] flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#FF385C]" />
                    <span>Ideal Stay</span>
                  </span>
                  <span className="font-bold text-[#222222] dark:text-white mt-0.5 block">
                    {quickPeekDest.recommendedDays}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/70 border border-[#EBEBEB] dark:border-zinc-700">
                  <span className="text-[10px] text-[#717171] flex items-center gap-1">
                    <Wallet className="w-3 h-3 text-[#008A05]" />
                    <span>Daily Est.</span>
                  </span>
                  <span className="font-bold text-[#222222] dark:text-white mt-0.5 block">
                    ₹{quickPeekDest.budgetPerDay.toLocaleString()}/day
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F7F7] dark:bg-zinc-800/70 border border-[#EBEBEB] dark:border-zinc-700">
                  <span className="text-[10px] text-[#717171] flex items-center gap-1">
                    <CloudSun className="w-3 h-3 text-[#FF385C]" />
                    <span>Best Window</span>
                  </span>
                  <span className="font-bold text-[#222222] dark:text-white mt-0.5 block truncate">
                    {DESTINATION_DETAILS[quickPeekDest.id]?.season || 'Oct – Mar'}
                  </span>
                </div>
              </div>

              {DESTINATION_DETAILS[quickPeekDest.id] && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#222222] dark:text-zinc-200">
                      Key Highlights
                    </span>
                    <span className="text-[#717171] dark:text-zinc-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#FF385C]" />
                      <span>{DESTINATION_DETAILS[quickPeekDest.id].railGateway}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {DESTINATION_DETAILS[quickPeekDest.id].highlights.map(item => (
                      <span
                        key={item}
                        className="px-3 py-1 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 text-xs font-medium text-[#222222] dark:text-zinc-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={e => toggleSaveDestination(e, quickPeekDest.id)}
                  className="px-4 py-2.5 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-xs font-semibold text-[#222222] dark:text-white hover:border-[#222222] flex items-center gap-1.5 transition-colors"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      savedIds.includes(quickPeekDest.id) ? 'fill-[#FF385C] text-[#FF385C]' : ''
                    }`}
                  />
                  <span>{savedIds.includes(quickPeekDest.id) ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePlanDestination(quickPeekDest)}
                  className="flex-1 py-2.5 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Build {quickPeekDest.name} Itinerary</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
