import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  MapPin,
  Compass,
  Calendar,
  IndianRupee,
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
  description: string;
  budgetPerDay: number;
  currency: string;
  coordinates: { lat: number; lng: number };
  imageUrl: string;
  highlightNote: string;
}

const CURATED_DESTINATIONS: DestinationCard[] = [
  {
    id: 'jaipur',
    name: 'Jaipur',
    country: 'India',
    region: 'Rajasthan',
    category: 'cultural',
    tag: 'Royal & Historic',
    description:
      'Morning light across Amber’s sandstone ramparts, Jantar Mantar’s stone sundials, and late-afternoon walks through Johari Bazaar.',
    budgetPerDay: 2800,
    currency: 'INR',
    coordinates: { lat: 26.9124, lng: 75.7873 },
    imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=85',
    highlightNote: 'Amber Palace · Hawa Mahal',
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'River Ghats',
    description:
      'Wooden boats drifting past Dashashwamedh Ghat at dusk, temple bells echoing down narrow galis, and dawn mist over the Ganga.',
    budgetPerDay: 1800,
    currency: 'INR',
    coordinates: { lat: 25.3176, lng: 82.9739 },
    imageUrl: '/images/varanasi-ghats.jpg',
    highlightNote: 'Dashashwamedh · Kashi',
  },
  {
    id: 'goa',
    name: 'Goa',
    country: 'India',
    region: 'Konkan Coast',
    category: 'romantic',
    tag: 'Coastal Villas',
    description:
      'Ochre-washed Portuguese lanes in Fontainhas, quiet southern coves, whitewashed basilicas, and long Konkan seafood lunches.',
    budgetPerDay: 3200,
    currency: 'INR',
    coordinates: { lat: 15.2993, lng: 74.124 },
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
    highlightNote: 'Fontainhas · Old Goa',
  },
  {
    id: 'kerala',
    name: 'Munnar & Alleppey',
    country: 'India',
    region: 'Kerala',
    category: 'nature',
    tag: 'Hills & Backwaters',
    description:
      'Slow timber houseboats gliding under coconut palms, mist-wrapped tea estates in the Western Ghats, and banana-leaf sadya.',
    budgetPerDay: 3500,
    currency: 'INR',
    coordinates: { lat: 9.4981, lng: 76.3388 },
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
    highlightNote: 'Vembanad · Tea Estates',
  },
  {
    id: 'agra',
    name: 'Agra',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Mughal Heritage',
    description:
      'First light on white Makrana marble across the Yamuna, red-sandstone courtyards at Agra Fort, and quiet hours in Fatehpur Sikri.',
    budgetPerDay: 2500,
    currency: 'INR',
    coordinates: { lat: 27.1751, lng: 78.0421 },
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80',
    highlightNote: 'Taj Mahal · Vande Bharat',
  },
  {
    id: 'delhi',
    name: 'Old & New Delhi',
    country: 'India',
    region: 'NCR',
    category: 'culinary',
    tag: 'Culinary & Empire',
    description:
      'Red-sandstone tombs from Humayun’s garden to Lutyens’ avenues, paired with an evening spice and chaat trail in Chandni Chowk.',
    budgetPerDay: 2200,
    currency: 'INR',
    coordinates: { lat: 28.6139, lng: 77.209 },
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1000&q=80',
    highlightNote: 'Humayun Tomb · Chandni Chowk',
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    country: 'India',
    region: 'Rajasthan',
    category: 'romantic',
    tag: 'Lake Palaces',
    description:
      'Reflections of marble balconies across Lake Pichola, Aravalli ridges turning violet at dusk, and rooftop thali overlooking the ghats.',
    budgetPerDay: 3100,
    currency: 'INR',
    coordinates: { lat: 24.5854, lng: 73.7125 },
    imageUrl: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1000&q=80',
    highlightNote: 'Lake Pichola · City Palace',
  },
  {
    id: 'ladakh',
    name: 'Leh & Ladakh',
    country: 'India',
    region: 'Himalayas',
    category: 'nature',
    tag: 'High Passes',
    description:
      'Cobalt glacial lakes at 4,300 meters, prayer flags fluttering over mountain passes, and quiet whitewashed monasteries in the Indus valley.',
    budgetPerDay: 4200,
    currency: 'INR',
    coordinates: { lat: 34.1526, lng: 77.5771 },
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1000&q=80',
    highlightNote: 'Pangong Tso · Khardung La',
  },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Quick Composer State
  const [heroOrigin, setHeroOrigin] = useState('New Delhi');
  const [heroDestinationIndex, setHeroDestinationIndex] = useState(0);
  const [heroDays, setHeroDays] = useState(3);
  const [heroTravelers, setHeroTravelers] = useState(2);
  const [heroBudget, setHeroBudget] = useState(35000);

  // Destination Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [location.hash]);

  const selectedHeroDest = CURATED_DESTINATIONS[heroDestinationIndex] || CURATED_DESTINATIONS[0];

  const filteredDestinations = CURATED_DESTINATIONS.filter(dest => {
    const matchesCategory = selectedCategory === 'all' || dest.category === selectedCategory;
    const matchesSearch =
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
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

  const featuredDestination = filteredDestinations[0];
  const gridDestinations = filteredDestinations.slice(1);

  return (
    <div className="w-full bg-[#F8F4EC] dark:bg-[#101214] text-[#171715] dark:text-[#F3EFE6] transition-colors duration-200">
      {/* =========================================================================
          HERO — EDITORIAL ASYMMETRIC MAGAZINE SPREAD
          ========================================================================= */}
      <section className="paper-grain border-b border-[#E5DEC9] dark:border-[#282B2E]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Column (7 cols) */}
            <div className="lg:col-span-7 space-y-8 animate-fade-up">
              <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#7D786E] dark:text-[#9D988E]">
                <span>India Edition · Vol. IV</span>
                <span className="h-[1px] w-10 bg-[#D8D0BE] dark:bg-[#2C3034]" />
                <span>Real Routes · Honest Budgets</span>
              </div>

              <h1 className="font-serif text-5xl sm:text-6xl xl:text-[78px] font-normal tracking-[-0.02em] leading-[0.96] text-[#171715] dark:text-[#F3EFE6]">
                Travel India with <br />
                <span className="italic text-[#B84233] dark:text-[#DEB868]">quiet precision.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#4A4741] dark:text-[#B4AFA5] max-w-xl leading-relaxed font-light">
                Not another generic checklist. TripMind brings together destination researchers, route planners, and weather specialists to compose realistic day-by-day journeys grounded in real places and clear rupee estimates.
              </p>

              {/* Architectural Hairline Trip Composer Strip */}
              <form
                onSubmit={handleLaunchHeroSearch}
                className="bg-[#FFFDF9] dark:bg-[#15181B] border border-[#D8D0BE] dark:border-[#2C3034] shadow-warm-md"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5DEC9] dark:divide-[#282B2E]">
                  {/* Departure */}
                  <div className="p-4">
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D786E] dark:text-[#9D988E]">
                      From
                    </label>
                    <div className="flex items-center gap-2 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#B84233] dark:text-[#DEB868] shrink-0" />
                      <select
                        value={heroOrigin}
                        onChange={e => setHeroOrigin(e.target.value)}
                        className="w-full bg-transparent text-sm font-medium text-[#171715] dark:text-[#F3EFE6] focus:outline-none cursor-pointer"
                      >
                        <option value="New Delhi" className="text-black">New Delhi</option>
                        <option value="Mumbai" className="text-black">Mumbai</option>
                        <option value="Bengaluru" className="text-black">Bengaluru</option>
                        <option value="Kolkata" className="text-black">Kolkata</option>
                        <option value="Chennai" className="text-black">Chennai</option>
                        <option value="Hyderabad" className="text-black">Hyderabad</option>
                      </select>
                    </div>
                  </div>

                  {/* Destination */}
                  <div className="p-4">
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D786E] dark:text-[#9D988E]">
                      Destination
                    </label>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Compass className="w-3.5 h-3.5 text-[#34523D] dark:text-[#86B392] shrink-0" />
                      <select
                        value={heroDestinationIndex}
                        onChange={e => setHeroDestinationIndex(Number(e.target.value))}
                        className="w-full bg-transparent text-sm font-medium text-[#171715] dark:text-[#F3EFE6] focus:outline-none cursor-pointer"
                      >
                        {CURATED_DESTINATIONS.map((dest, i) => (
                          <option key={dest.id} value={i} className="text-black">
                            {dest.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Duration & Party */}
                  <div className="p-4">
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D786E] dark:text-[#9D988E]">
                      Stay &amp; Group
                    </label>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#7D786E] dark:text-[#9D988E] shrink-0" />
                      <select
                        value={`${heroDays}-${heroTravelers}`}
                        onChange={e => {
                          const [d, t] = e.target.value.split('-').map(Number);
                          setHeroDays(d);
                          setHeroTravelers(t);
                        }}
                        className="w-full bg-transparent text-sm font-medium text-[#171715] dark:text-[#F3EFE6] focus:outline-none cursor-pointer"
                      >
                        <option value="3-2" className="text-black">3d · 2 Guests</option>
                        <option value="3-1" className="text-black">3d · Solo</option>
                        <option value="5-2" className="text-black">5d · 2 Guests</option>
                        <option value="5-4" className="text-black">5d · 4 Guests</option>
                        <option value="7-2" className="text-black">7d · 2 Guests</option>
                      </select>
                    </div>
                  </div>

                  {/* Budget Cap */}
                  <div className="p-4">
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D786E] dark:text-[#9D988E]">
                      Budget Cap
                    </label>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <IndianRupee className="w-3.5 h-3.5 text-[#7D786E] dark:text-[#9D988E] shrink-0" />
                      <select
                        value={heroBudget}
                        onChange={e => setHeroBudget(Number(e.target.value))}
                        className="w-full bg-transparent text-sm font-medium text-[#171715] dark:text-[#F3EFE6] focus:outline-none cursor-pointer"
                      >
                        <option value={20000} className="text-black">20,000 INR</option>
                        <option value={35000} className="text-black">35,000 INR</option>
                        <option value={50000} className="text-black">50,000 INR</option>
                        <option value={75000} className="text-black">75,000 INR</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Composer Submit Bar */}
                <div className="px-4 py-3 border-t border-[#E5DEC9] dark:border-[#282B2E] bg-[#F8F4EC]/50 dark:bg-[#101214]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-[#5C5953] dark:text-[#9D988E]">
                    Selected: <strong className="text-[#171715] dark:text-[#F3EFE6]">{selectedHeroDest.name}</strong> · ~₹{selectedHeroDest.budgetPerDay.toLocaleString()}/day benchmark
                  </span>

                  <button
                    type="submit"
                    className="px-6 py-3 bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#B84233] dark:hover:bg-[#E7C77E] transition-colors inline-flex items-center justify-center gap-2 group"
                  >
                    <span>Compose Itinerary</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </form>

              {/* Understated Quick Destination Links */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5C5953] dark:text-[#9D988E]">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em]">Live Preview:</span>
                {[
                  { idx: 0, label: 'Jaipur', budget: 35000 },
                  { idx: 1, label: 'Varanasi', budget: 25000 },
                  { idx: 2, label: 'Goa', budget: 40000 },
                  { idx: 3, label: 'Munnar & Alleppey', budget: 45000 },
                  { idx: 6, label: 'Udaipur', budget: 42000 },
                  { idx: 7, label: 'Leh & Ladakh', budget: 60000 },
                ].map(item => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setHeroDestinationIndex(item.idx);
                      setHeroBudget(item.budget);
                    }}
                    className={`pb-0.5 border-b transition-colors ${
                      heroDestinationIndex === item.idx
                        ? 'border-[#B84233] dark:border-[#DEB868] text-[#171715] dark:text-[#F3EFE6] font-medium'
                        : 'border-transparent hover:border-[#7D786E]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Living Editorial Lookbook Frame (5 cols) */}
            <div className="lg:col-span-5 relative animate-fade-up">
              <div className="relative bg-[#ECE5D5] dark:bg-[#171A1D] p-3 border border-[#D8D0BE] dark:border-[#2C3034] shadow-warm-md">
                <div
                  onClick={() => handlePlanDestination(selectedHeroDest)}
                  className="aspect-[4/5] overflow-hidden cursor-pointer relative group"
                >
                  <img
                    key={selectedHeroDest.id}
                    src={selectedHeroDest.imageUrl}
                    alt={`${selectedHeroDest.name}, ${selectedHeroDest.region}`}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white">
                      Open {selectedHeroDest.name} Composer →
                    </span>
                  </div>
                </div>
                <div className="pt-3 flex items-baseline justify-between font-mono text-[10px] text-[#5C5953] dark:text-[#9D988E]">
                  <span className="uppercase">
                    FIG. 0{heroDestinationIndex + 1} — {selectedHeroDest.name}, {selectedHeroDest.region}
                  </span>
                  <span>{selectedHeroDest.coordinates.lat.toFixed(2)}° N</span>
                </div>
              </div>

              {/* Layered Archival Field Note */}
              <button
                type="button"
                onClick={() => handlePlanDestination(selectedHeroDest)}
                className="hidden sm:block text-left absolute -bottom-6 -left-8 w-72 bg-[#FFFDF9] dark:bg-[#171A1D] border border-[#D8D0BE] dark:border-[#2C3034] p-5 shadow-warm-lg hover:border-[#B84233] dark:hover:border-[#DEB868] transition-colors group"
              >
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#B84233] dark:text-[#DEB868]">
                  <span>Field Note · 0{heroDays} Days</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <p className="font-serif text-xl text-[#171715] dark:text-[#F3EFE6] mt-1.5 leading-snug">
                  {selectedHeroDest.highlightNote}
                </p>
                <p className="font-mono text-[10px] text-[#7D786E] dark:text-[#9D988E] mt-2">
                  From ₹{selectedHeroDest.budgetPerDay.toLocaleString()}/day · {selectedHeroDest.tag}
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          QUIET EDITORIAL ROUTE TICKER
          ========================================================================= */}
      <div className="border-b border-[#E5DEC9] dark:border-[#282B2E] bg-[#FFFDF9] dark:bg-[#131619] py-3.5 overflow-hidden select-none">
        <div className="animate-marquee items-center gap-10 text-sm">
          {[0, 1].map(loop => (
            <div key={loop} className="flex items-center gap-10 pr-10">
              {[
                { route: 'New Delhi → Jaipur', meta: '280 km · Vande Bharat' },
                { route: 'Mumbai → Goa', meta: '590 km · Konkan Coast' },
                { route: 'Agra → Varanasi', meta: '595 km · Ganga Ghats' },
                { route: 'Kochi → Munnar', meta: '130 km · Tea Highlands' },
                { route: 'Udaipur → Jodhpur', meta: '250 km · Aravalli Ridge' },
                { route: 'Leh → Pangong Tso', meta: '220 km · Changla Pass' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-10 whitespace-nowrap">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-serif italic text-base text-[#171715] dark:text-[#F3EFE6]">
                      {item.route}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#7D786E] dark:text-[#9D988E]">
                      {item.meta}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#B84233] dark:text-[#DEB868]">◆</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* =========================================================================
          01 — DESTINATIONS EDITORIAL SPREAD
          ========================================================================= */}
      <section id="destinations" className="py-20 sm:py-28 px-5 sm:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#E5DEC9] dark:border-[#282B2E]">
          <div className="space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B84233] dark:text-[#DEB868]">
              01 — Destinations
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#171715] dark:text-[#F3EFE6]">
              Find your <span className="italic">somewhere.</span>
            </h2>
            <p className="text-sm text-[#5C5953] dark:text-[#9D988E] max-w-lg font-light">
              Regional folios grounded in OpenStreetMap coordinates, realistic daily rupee costs, and season-aware pacing.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7D786E] absolute left-0 top-2.5" />
              <input
                type="text"
                placeholder="Search city or region..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full sm:w-56 pl-6 pr-2 py-2 bg-transparent border-b border-[#D8D0BE] dark:border-[#2C3034] focus:border-[#171715] dark:focus:border-[#DEB868] text-sm text-[#171715] dark:text-[#F3EFE6] focus:outline-none placeholder:text-[#8E897E]"
              />
            </div>
          </div>
        </div>

        {/* Underline Category Filter Tabs */}
        <div className="flex items-center gap-7 overflow-x-auto py-5 border-b border-[#E5DEC9] dark:border-[#282B2E] mb-12 text-xs">
          {[
            { id: 'all', label: 'All Folios' },
            { id: 'cultural', label: 'Royal & Historic' },
            { id: 'romantic', label: 'Coast & Lakes' },
            { id: 'nature', label: 'Hills & Passes' },
            { id: 'culinary', label: 'Culinary Capitals' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`whitespace-nowrap pb-1 transition-colors ${
                selectedCategory === cat.id
                  ? 'text-[#171715] dark:text-[#F3EFE6] font-semibold border-b border-[#B84233] dark:border-[#DEB868]'
                  : 'text-[#7D786E] dark:text-[#9D988E] hover:text-[#171715] dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Featured Lead Spread */}
        {featuredDestination && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-14 mb-14 border-b border-[#E5DEC9] dark:border-[#282B2E]">
            <div className="lg:col-span-7 aspect-[16/10] overflow-hidden bg-[#ECE5D5] dark:bg-[#171A1D]">
              <img
                src={featuredDestination.imageUrl}
                alt={`${featuredDestination.name}, ${featuredDestination.region}`}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>

            <div className="lg:col-span-5 lg:pl-6 space-y-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7D786E] dark:text-[#9D988E]">
                {featuredDestination.region} · {featuredDestination.tag}
              </div>
              <h3 className="font-serif text-4xl sm:text-5xl font-normal text-[#171715] dark:text-[#F3EFE6]">
                {featuredDestination.name}
              </h3>
              <p className="text-sm sm:text-base text-[#4A4741] dark:text-[#B4AFA5] leading-relaxed font-light">
                {featuredDestination.description}
              </p>

              <div className="pt-4 border-t border-[#E5DEC9] dark:border-[#282B2E] flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D786E] block">
                    Typical Daily Spend
                  </span>
                  <span className="font-serif text-2xl text-[#171715] dark:text-[#F3EFE6]">
                    ₹{featuredDestination.budgetPerDay.toLocaleString()}
                    <span className="text-xs font-sans text-[#7D786E]"> / traveler</span>
                  </span>
                </div>

                <button
                  onClick={() => handlePlanDestination(featuredDestination)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#B84233] dark:hover:bg-[#E7C77E] transition-colors group"
                >
                  <span>Plan {featuredDestination.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Editorial Asymmetric Destination Grid (Clean Photo + Editorial Caption Below) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {gridDestinations.map((dest, idx) => (
            <article key={dest.id} className="group flex flex-col justify-between">
              <div>
                <div
                  onClick={() => handlePlanDestination(dest)}
                  className={`overflow-hidden bg-[#ECE5D5] dark:bg-[#171A1D] cursor-pointer ${
                    idx % 3 === 1 ? 'aspect-[4/5]' : 'aspect-[4/3]'
                  }`}
                >
                  <img
                    src={dest.imageUrl}
                    alt={`${dest.name}, ${dest.country}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                </div>

                <div className="pt-5 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D786E] dark:text-[#9D988E]">
                    <span>{dest.region}</span>
                    <span>{dest.highlightNote}</span>
                  </div>
                  <h3 className="font-serif text-3xl text-[#171715] dark:text-[#F3EFE6] group-hover:text-[#B84233] dark:group-hover:text-[#DEB868] transition-colors">
                    {dest.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C5953] dark:text-[#9D988E] leading-relaxed font-light">
                    {dest.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E5DEC9] dark:border-[#282B2E] flex items-center justify-between">
                <span className="font-mono text-xs text-[#4A4741] dark:text-[#CFCAC0]">
                  ~₹{dest.budgetPerDay.toLocaleString()}/day
                </span>
                <button
                  onClick={() => handlePlanDestination(dest)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#171715] dark:text-[#DEB868] hover:text-[#B84233] transition-colors group/btn"
                >
                  <span>Explore Route</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =========================================================================
          02 — THE CRAFT: HOW A JOURNEY TAKES SHAPE (EDITORIAL LEDGER)
          ========================================================================= */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-[#FFFDF9] dark:bg-[#14171A] border-y border-[#E5DEC9] dark:border-[#282B2E]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Sticky Editorial Intro */}
            <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-28 lg:self-start">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B84233] dark:text-[#DEB868]">
                02 — How It Takes Shape
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#171715] dark:text-[#F3EFE6] leading-[1.05]">
                Six measured steps from sketch to <span className="italic">departure.</span>
              </h2>
              <p className="text-sm text-[#5C5953] dark:text-[#9D988E] leading-relaxed font-light">
                Every itinerary passes through geographic discovery, road-time optimization, climate checking, and arithmetic budget auditing.
              </p>
            </div>

            {/* Clean Hairline Ledger Rows */}
            <div className="lg:col-span-8 divide-y divide-[#E5DEC9] dark:divide-[#282B2E] border-y border-[#E5DEC9] dark:border-[#282B2E]">
              {[
                {
                  step: '01',
                  title: 'Capture travel intent',
                  description: 'Origins, companions, preferred pace, dietary notes, must-visit landmarks, and firm rupee spending limits.',
                  source: 'Preference Agent',
                },
                {
                  step: '02',
                  title: 'Verify real-world landmarks',
                  description: 'Queries OpenStreetMap and Overpass coordinates for authentic heritage sites, museums, parks, and dining districts.',
                  source: 'Destination Research',
                },
                {
                  step: '03',
                  title: 'Sequence practical routes',
                  description: 'Computes road driving matrices via OSRM and solves stop order with OR-Tools to eliminate needless zig-zagging.',
                  source: 'OSRM · OR-Tools TSP',
                },
                {
                  step: '04',
                  title: 'Layer weather & realistic rates',
                  description: 'Attaches Open-Meteo temperatures, afternoon UV warnings, Indian Rail/bus options, and transparent stay tiers.',
                  source: 'Open-Meteo · Rail Links',
                },
                {
                  step: '05',
                  title: 'Audit time buffers & overlaps',
                  description: 'Catches impossibly tight transfers, verifies every mandatory place is included, and automatically repairs clashes.',
                  source: 'Critic Verification',
                },
                {
                  step: '06',
                  title: 'Refine, split & carry offline',
                  description: 'Drag stops between slots, vote with companions, split expenses via UPI, sync to calendar, or print your travel pass.',
                  source: 'Live Workspace & .ics',
                },
              ].map(item => (
                <div key={item.step} className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
                  <div className="sm:col-span-2 font-serif italic text-3xl text-[#B84233] dark:text-[#DEB868]">
                    {item.step}
                  </div>
                  <div className="sm:col-span-7 space-y-1.5">
                    <h3 className="font-serif text-2xl text-[#171715] dark:text-[#F3EFE6]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#5C5953] dark:text-[#9D988E] leading-relaxed font-light">
                      {item.description}
                    </p>
                  </div>
                  <div className="sm:col-span-3 sm:text-right font-mono text-[11px] uppercase tracking-wider text-[#7D786E] dark:text-[#78746C]">
                    {item.source}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          03 — SAMPLE FIELD JOURNAL (INTERACTIVE TRIP STUDIO)
          ========================================================================= */}
      <section id="studio" className="py-20 sm:py-28 px-5 sm:px-8 max-w-7xl mx-auto">
        <InteractiveTripStudio />
      </section>

      {/* =========================================================================
          04 — SPECIALIST DISCIPLINES (SWISS ARCHITECTURAL GRID)
          ========================================================================= */}
      <section id="agents" className="py-20 sm:py-28 px-5 sm:px-8 max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B84233] dark:text-[#DEB868]">
            04 — Behind the Craft
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#171715] dark:text-[#F3EFE6]">
            Specialists working in <span className="italic">concert.</span>
          </h2>
          <p className="text-sm text-[#5C5953] dark:text-[#9D988E] font-light leading-relaxed">
            Each discipline owns one clear responsibility — separating geographic research, deterministic arithmetic, climate safety, and constraint verification.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#D8D0BE] dark:border-[#2C3034]">
          {[
            {
              index: 'I',
              name: 'Trip Orchestrator',
              role: 'Workflow Coordination',
              summary: 'Sequences discovery, parallel research, and repair passes while persisting every planning step cleanly.',
            },
            {
              index: 'II',
              name: 'Destination Researcher',
              role: 'OpenStreetMap & Heritage',
              summary: 'Queries live tourism points and historic landmarks with curated coverage across Jaipur, Goa, Kerala, Varanasi, and Delhi.',
            },
            {
              index: 'III',
              name: 'Route Solver',
              role: 'OSRM & OR-Tools',
              summary: 'Builds real transit time matrices and computes logical stop ordering so days flow geographically rather than jumping across town.',
            },
            {
              index: 'IV',
              name: 'Weather & UV Advisor',
              role: 'Open-Meteo Climate',
              summary: 'Reads live forecasts and historical normals to recommend cooler morning/evening windows and indoor afternoon breaks.',
            },
            {
              index: 'V',
              name: 'Budget Accountant',
              role: 'Deterministic INR Math',
              summary: 'Calculates stays, dining, entry tickets, and group splits using strict arithmetic ceilings rather than guesswork.',
            },
            {
              index: 'VI',
              name: 'Critic & Repair Auditor',
              role: 'Constraint Verification',
              summary: 'Inspects time gaps between activities, prevents double-booked windows, and guarantees mandatory stops remain intact.',
            },
          ].map(spec => (
            <div
              key={spec.name}
              className="p-8 border-r border-b border-[#D8D0BE] dark:border-[#2C3034] bg-[#FFFDF9]/70 dark:bg-[#14171A] hover:bg-[#FFFDF9] dark:hover:bg-[#191D21] transition-colors flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="flex items-baseline justify-between font-mono text-[11px] text-[#7D786E] dark:text-[#9D988E]">
                  <span>{spec.index}</span>
                  <span className="uppercase tracking-wider">{spec.role}</span>
                </div>
                <h3 className="font-serif text-2xl text-[#171715] dark:text-[#F3EFE6]">
                  {spec.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C5953] dark:text-[#9D988E] leading-relaxed font-light">
                  {spec.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          05 — EDITORIAL CLOSING INVITATION
          ========================================================================= */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 max-w-7xl mx-auto">
        <div className="bg-[#171715] dark:bg-[#171A1D] text-[#F8F4EC] border border-[#2C3034] p-10 sm:p-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#DEB868]">
              Begin Your Folio
            </p>
            <h2 className="font-serif text-4xl sm:text-6xl font-normal leading-[1.02]">
              Your next great story begins with a <span className="italic text-[#DEB868]">thoughtful map.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#CFCAC0] max-w-xl font-light leading-relaxed">
              Set your departure city, pick your dates and budget ceiling, and let the planner assemble an itinerary ready for the road.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              to="/trips/new"
              className="px-8 py-4 bg-[#DEB868] text-[#101214] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#E7C77E] transition-colors text-center inline-flex items-center justify-center gap-2"
            >
              <span>Start Planning</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {!user && (
              <Link
                to="/register"
                className="px-8 py-4 border border-white/25 text-[#F8F4EC] text-xs font-medium uppercase tracking-[0.14em] hover:bg-white/10 transition-colors text-center"
              >
                Create Account
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
