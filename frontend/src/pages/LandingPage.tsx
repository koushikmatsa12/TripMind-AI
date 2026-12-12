import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  MapPin,
  Compass,
  Calendar,
  Users,
  IndianRupee,
  Heart,
  Train,
  CloudSun,
  ShieldCheck,
  Wallet,
  Sparkles,
  Palmtree,
  Mountain,
  Landmark,
  Utensils,
  CheckCircle2,
  FileDown,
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
  transitBadge: string;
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
    recommendedDays: '3–4 Days',
    transitBadge: 'Vande Bharat · NH48',
    description: 'Amber Palace ramparts, Hawa Mahal, Jantar Mantar observatory, and authentic Johari Bazaar walks.',
    budgetPerDay: 2800,
    currency: 'INR',
    coordinates: { lat: 26.9124, lng: 75.7873 },
    imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'varanasi',
    name: 'Varanasi (Kashi)',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Spiritual & Ghats',
    recommendedDays: '2–3 Days',
    transitBadge: 'Vande Bharat · River Boats',
    description: 'Evening Ganga Aarti at Dashashwamedh Ghat, sunrise boat rides, Kashi Vishwanath corridor, and Sarnath.',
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
    recommendedDays: '4–5 Days',
    transitBadge: 'Konkan Rail · Coastal Drive',
    description: 'Fontainhas Latin Quarter, Old Goa basilicas, quiet south beaches, and waterfront Konkan dining.',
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
    tag: 'Backwaters & Tea Hills',
    recommendedDays: '4–6 Days',
    transitBadge: 'Houseboats · Hill Routes',
    description: 'Emerald tea plantations in misty Munnar followed by tranquil palm-lined Vembanad backwater cruises.',
    budgetPerDay: 3500,
    currency: 'INR',
    coordinates: { lat: 9.4981, lng: 76.3388 },
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 'agra',
    name: 'Agra & Taj Circuit',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Mughal Architecture',
    recommendedDays: '2–3 Days',
    transitBadge: 'Gatimaan Express · 100 min',
    description: 'Sunrise entry at the Taj Mahal, red sandstone Agra Fort, Mehtab Bagh gardens, and Fatehpur Sikri.',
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
    tag: 'Food & Heritage',
    recommendedDays: '3 Days',
    transitBadge: 'Delhi Metro · Smart Pass',
    description: 'Humayun’s Tomb, Qutub Minar, Lodhi Art District, and evening street food trails through Chandni Chowk.',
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
    recommendedDays: '3–4 Days',
    transitBadge: 'Mewar Express · Lake Boats',
    description: 'Lake Pichola sunset cruises, marble courtyards of City Palace, Jagdish Temple, and rooftop thalis.',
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
    recommendedDays: '6–7 Days',
    transitBadge: 'Acclimatization Paced',
    description: 'High-altitude turquoise waters of Pangong Tso, Nubra Valley dunes, and cliffside Buddhist monasteries.',
    budgetPerDay: 4200,
    currency: 'INR',
    coordinates: { lat: 34.1526, lng: 77.5771 },
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1000&q=80',
  },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Booking Bar State
  const [tripMode, setTripMode] = useState<'custom' | 'weekend' | 'grand'>('custom');
  const [heroOrigin, setHeroOrigin] = useState('New Delhi');
  const [heroDestinationIndex, setHeroDestinationIndex] = useState(0);
  const [heroDays, setHeroDays] = useState(3);
  const [heroTravelers, setHeroTravelers] = useState(2);
  const [heroBudget, setHeroBudget] = useState(35000);

  // Filter & Wishlist State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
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

  const handleModeSwitch = (mode: 'custom' | 'weekend' | 'grand') => {
    setTripMode(mode);
    if (mode === 'weekend') {
      setHeroDays(3);
      setHeroBudget(25000);
    } else if (mode === 'grand') {
      setHeroDays(7);
      setHeroBudget(60000);
    } else {
      setHeroDays(5);
      setHeroBudget(35000);
    }
  };

  return (
    <div className="w-full bg-[#F5F7FA] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* =========================================================================
          HERO SCENIC TRAVEL BANNER + ELEVATED SEARCH DOCK
          ========================================================================= */}
      <section className="relative">
        {/* Scenic Hero Backdrop */}
        <div className="relative h-[460px] sm:h-[520px] overflow-hidden bg-[#0A2540]">
          <img
            src="https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1800&q=85"
            alt="Explore Incredible India"
            className="w-full h-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A2540]/75 via-[#0A2540]/45 to-[#0A2540]/90" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center pb-14 sm:pb-16">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Smart Indian Trip Planner · INR (₹) Native</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
                Plan Your Next Indian Journey, End to End.
              </h1>

              <p className="text-sm sm:text-lg text-slate-100/90 max-w-2xl leading-relaxed">
                Build realistic day-by-day itineraries with verified monuments, Indian Railways &amp; hotel comparisons, live heat advisories, and instant group UPI expense splitting.
              </p>

              {/* Quick Trust Strip */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-sky-100">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Real OpenStreetMap Places
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Zero Backtracking Routes
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Offline Pass &amp; Calendar Sync
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Elevated White Travel Search Dock */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 -mt-20 sm:-mt-24">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
            {/* Booking Mode Tabs */}
            <div className="px-4 sm:px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto bg-slate-50/80 dark:bg-slate-900">
              {[
                { id: 'custom', label: 'Plan Full Trip' },
                { id: 'weekend', label: 'Weekend Getaway (3 Days)' },
                { id: 'grand', label: 'Grand India Tour (7 Days)' },
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeSwitch(tab.id as any)}
                  className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap border-b-2 transition-colors ${
                    tripMode === tab.id
                      ? 'border-[#0F4C81] text-[#0F4C81] dark:border-sky-400 dark:text-sky-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Inputs Form */}
            <form onSubmit={handleLaunchHeroSearch} className="p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-stretch">
                {/* Origin */}
                <div className="lg:col-span-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-[#0F4C81]/50 transition-colors">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Leaving From
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4 text-[#0F4C81] dark:text-sky-400 shrink-0" />
                    <select
                      value={heroOrigin}
                      onChange={e => setHeroOrigin(e.target.value)}
                      className="w-full bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="New Delhi" className="text-black">New Delhi (DEL)</option>
                      <option value="Mumbai" className="text-black">Mumbai (BOM)</option>
                      <option value="Bengaluru" className="text-black">Bengaluru (BLR)</option>
                      <option value="Kolkata" className="text-black">Kolkata (CCU)</option>
                      <option value="Chennai" className="text-black">Chennai (MAA)</option>
                      <option value="Hyderabad" className="text-black">Hyderabad (HYD)</option>
                    </select>
                  </div>
                </div>

                {/* Destination */}
                <div className="lg:col-span-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-[#0F4C81]/50 transition-colors">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Going To
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <Compass className="w-4 h-4 text-orange-500 shrink-0" />
                    <select
                      value={heroDestinationIndex}
                      onChange={e => setHeroDestinationIndex(Number(e.target.value))}
                      className="w-full bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      {CURATED_DESTINATIONS.map((dest, i) => (
                        <option key={dest.id} value={i} className="text-black">
                          {dest.name} ({dest.region})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Duration & Travelers */}
                <div className="lg:col-span-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-[#0F4C81]/50 transition-colors">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Trip &amp; Guests
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <select
                      value={`${heroDays}-${heroTravelers}`}
                      onChange={e => {
                        const [d, t] = e.target.value.split('-').map(Number);
                        setHeroDays(d);
                        setHeroTravelers(t);
                      }}
                      className="w-full bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="3-2" className="text-black">3D · 2 Guests</option>
                      <option value="3-1" className="text-black">3D · Solo</option>
                      <option value="5-2" className="text-black">5D · 2 Guests</option>
                      <option value="5-4" className="text-black">5D · 4 Family</option>
                      <option value="7-2" className="text-black">7D · 2 Guests</option>
                    </select>
                  </div>
                </div>

                {/* Budget */}
                <div className="lg:col-span-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-[#0F4C81]/50 transition-colors">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Budget (INR)
                  </label>
                  <div className="flex items-center gap-1.5 mt-1">
                    <IndianRupee className="w-4 h-4 text-amber-500 shrink-0" />
                    <select
                      value={heroBudget}
                      onChange={e => setHeroBudget(Number(e.target.value))}
                      className="w-full bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value={20000} className="text-black">₹20,000</option>
                      <option value={35000} className="text-black">₹35,000</option>
                      <option value={50000} className="text-black">₹50,000</option>
                      <option value={75000} className="text-black">₹75,000+</option>
                    </select>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="lg:col-span-2 flex">
                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group"
                  >
                    <span>Plan Trip</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Popular Quick Picks */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">Trending Routes:</span>
                  {[
                    { idx: 0, label: 'Jaipur', price: '₹2,800/day' },
                    { idx: 1, label: 'Varanasi', price: '₹1,800/day' },
                    { idx: 2, label: 'Goa', price: '₹3,200/day' },
                    { idx: 3, label: 'Kerala', price: '₹3,500/day' },
                    { idx: 7, label: 'Ladakh', price: '₹4,200/day' },
                  ].map(chip => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setHeroDestinationIndex(chip.idx)}
                      className={`px-3 py-1 rounded-full font-semibold transition-colors ${
                        heroDestinationIndex === chip.idx
                          ? 'bg-[#0F4C81] text-white dark:bg-sky-500 dark:text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {chip.label} · <span className="opacity-75 font-normal">{chip.price}</span>
                    </button>
                  ))}
                </div>

                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  Estimated: <strong className="text-slate-900 dark:text-white">~₹{selectedHeroDest.budgetPerDay.toLocaleString()}/day</strong> in {selectedHeroDest.name}
                </span>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 1: EXPLORE DESTINATIONS BY TRAVEL VIBE
          ========================================================================= */}
      <section id="destinations" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F4C81] dark:text-sky-400">
              Curated Indian Destinations
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1">
              Find Your Next Getaway
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 max-w-xl">
              Explore top circuits across India with realistic daily rupee budgets, transit connectivity, and heart-to-save wishlisting.
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search Jaipur, Goa, Kerala..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
            />
          </div>
        </div>

        {/* Vibe Category Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-4 mb-6">
          {[
            { id: 'all', label: 'All Trips', icon: Compass },
            { id: 'cultural', label: 'Heritage & Forts', icon: Landmark },
            { id: 'romantic', label: 'Beaches & Lakes', icon: Palmtree },
            { id: 'nature', label: 'Hills & Backwaters', icon: Mountain },
            { id: 'culinary', label: 'Food & Markets', icon: Utensils },
            { id: 'saved', label: `Saved (${savedIds.length})`, icon: Heart },
          ].map(cat => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-[#0F4C81] text-white border-[#0F4C81] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#0F4C81]/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Destinations Cards Grid */}
        {filteredDestinations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredDestinations.map(dest => {
              const isSaved = savedIds.includes(dest.id);
              return (
                <div
                  key={dest.id}
                  onClick={() => handlePlanDestination(dest)}
                  className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    {/* Photo */}
                    <div className="relative h-52 overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <img
                        src={dest.imageUrl}
                        alt={`${dest.name}, ${dest.region}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-black/20" />

                      {/* Duration & Heart Wishlist */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white text-[11px] font-bold shadow-sm">
                          {dest.recommendedDays}
                        </span>
                        <button
                          type="button"
                          onClick={e => toggleSaveDestination(e, dest.id)}
                          aria-label={`Save ${dest.name}`}
                          className="p-2 rounded-full bg-white/90 dark:bg-slate-900/80 hover:scale-110 transition-transform shadow-sm"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              isSaved
                                ? 'fill-rose-500 text-rose-500'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          />
                        </button>
                      </div>

                      {/* Destination Name Over Image */}
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <h3 className="text-lg font-extrabold leading-tight">{dest.name}</h3>
                        <p className="text-[11px] text-slate-200 font-medium">{dest.region} · {dest.tag}</p>
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="p-4 space-y-2.5">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0F4C81] dark:text-sky-400">
                        <Train className="w-3.5 h-3.5" />
                        <span>{dest.transitBadge}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                        {dest.description}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Price + CTA */}
                  <div className="px-4 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                        Est. Per Day
                      </span>
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                        ₹{dest.budgetPerDay.toLocaleString()}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F4C81] group-hover:bg-[#EA580C] text-white text-xs font-bold transition-colors">
                      <span>Plan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <Compass className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No matching destinations</h3>
            <p className="text-xs text-slate-500">
              {selectedCategory === 'saved'
                ? 'Click the heart icon on any destination card to save trips to your wishlist.'
                : 'Try clearing your search filter to see all Indian destinations.'}
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-lg bg-[#0F4C81] text-white text-xs font-bold"
            >
              Show All Destinations
            </button>
          </div>
        )}
      </section>

      {/* =========================================================================
          SECTION 2: INTERACTIVE TRIP PLANNER PREVIEW
          ========================================================================= */}
      <section id="studio" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <InteractiveTripStudio />
      </section>

      {/* =========================================================================
          SECTION 3: HOW PLANNING WORKS (PRACTICAL TRAVELER FLOW)
          ========================================================================= */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F4C81] dark:text-sky-400">
              Effortless Trip Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1.5">
              From Idea to Boarding Pass in 4 Steps
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Every schedule is built around realistic road times, Indian transit options, weather windows, and shared budgets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Set Route & Budget',
                desc: 'Pick departure city, Indian destinations, travel dates, group size, and your firm INR spending cap.',
                icon: Calendar,
                accent: 'bg-sky-50 text-[#0F4C81] dark:bg-sky-950/60 dark:text-sky-400',
              },
              {
                step: '02',
                title: 'Smart Route Sequencing',
                desc: 'Attractions are fetched from OpenStreetMap and ordered geographically so you spend time exploring, not in traffic.',
                icon: Compass,
                accent: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
              },
              {
                step: '03',
                title: 'Compare Stays & Trains',
                desc: 'View Vande Bharat & Shatabdi options, RedBus links, and 3 lodging tiers with direct provider checks.',
                icon: Train,
                accent: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
              },
              {
                step: '04',
                title: 'Travel Together & Offline',
                desc: 'Split group expenses with instant UPI links, sync to Google Calendar (.ics), and carry your emergency travel pass.',
                icon: Wallet,
                accent: 'bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400',
              },
            ].map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-extrabold text-slate-300 dark:text-slate-600">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: TRAVELER FEATURES SUITE
          ========================================================================= */}
      <section id="agents" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F4C81] dark:text-sky-400">
            Built for Indian Travel
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1.5">
            Everything You Need in One Trip Workspace
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Live Heat & Monsoon Radar',
              desc: 'Daily temperature & UV alerts suggest morning/evening outdoor windows and air-conditioned afternoon museums.',
              icon: CloudSun,
            },
            {
              title: 'Group Expense & UPI Splitter',
              desc: 'Log shared cab, hotel, and dining bills in ₹ INR and settle balances via one-tap UPI payment links.',
              icon: Wallet,
            },
            {
              title: 'Indian Railways & Bus Links',
              desc: 'Instant comparisons for Vande Bharat, Shatabdi trains, AC Volvo buses, and city metro passes without fake bookings.',
              icon: Train,
            },
            {
              title: 'Verified Heritage & Etiquette',
              desc: 'Temple dress codes, monument photography rules, and authentic regional dishes curated for every Indian city.',
              icon: Landmark,
            },
            {
              title: 'Climate-Smart Packing Checklist',
              desc: 'Interactive packing list tailored to desert sun, coastal humidity, or Himalayan mountain passes.',
              icon: ShieldCheck,
            },
            {
              title: 'Offline Travel Pass & Calendar Sync',
              desc: 'Export an RFC 5545 .ics calendar feed, printable PDF booklet, WhatsApp summary, and statutory helplines (112/139).',
              icon: FileDown,
            },
          ].map(feat => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0F4C81]/10 dark:bg-sky-500/15 text-[#0F4C81] dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{feat.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: FINAL SCENIC TRIP CTA
          ========================================================================= */}
      <section className="pb-20 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-[#0A2540] text-white p-8 sm:p-14 shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1600&q=80"
            alt="Udaipur Lake Palace"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                Start Your Journey
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Ready to Plan Your Next Great Indian Trip?
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                Pick your destinations, set your ₹ INR budget cap, and generate a complete, customizable travel workspace in seconds.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                to="/trips/new"
                className="px-7 py-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-extrabold text-sm shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>Start Planning Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {!user && (
                <Link
                  to="/register"
                  className="px-6 py-4 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-bold text-sm transition-all text-center"
                >
                  Create Free Account
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
