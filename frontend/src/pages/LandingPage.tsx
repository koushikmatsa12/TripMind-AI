import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  MapPin,
  Cpu,
  ShieldCheck,
  TrendingUp,
  Users,
  CloudSun,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  Search,
  Calendar,
  DollarSign,
  Star,
  ExternalLink,
  ChevronRight,
  Route,
  Clock,
  Layers,
  ArrowUpRight,
  Briefcase,
  Zap,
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
  highlightPill: string;
}

const CURATED_DESTINATIONS: DestinationCard[] = [
  {
    id: 'jaipur',
    name: 'Jaipur',
    country: 'India',
    region: 'Rajasthan',
    category: 'cultural',
    tag: 'Historic & Royal',
    description: 'Explore the Pink City’s grand Amber Palace, Hawa Mahal, Jal Mahal, and bustling artisan handicraft bazaars.',
    budgetPerDay: 2800,
    currency: 'INR',
    coordinates: { lat: 26.9124, lng: 75.7873 },
    imageUrl: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80',
    highlightPill: 'Verified ASI & OSM',
  },
  {
    id: 'varanasi',
    name: 'Varanasi (Kashi)',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Spiritual Sacred Ghats',
    description: 'Mesmerizing evening Ganga Aarti at Dashashwamedh Ghat, serene sunrise boat rides, and ancient temple corridors.',
    budgetPerDay: 1800,
    currency: 'INR',
    coordinates: { lat: 25.3176, lng: 82.9739 },
    imageUrl: '/images/varanasi-ghats.jpg',
    highlightPill: 'River Ghat Routes',
  },
  {
    id: 'goa',
    name: 'Goa',
    country: 'India',
    region: 'Konkan Coast',
    category: 'romantic',
    tag: 'Sun, Sand & Heritage',
    description: 'Portuguese heritage villas in Fontainhas, UNESCO basilicas in Old Goa, coastal sun trails, and authentic Konkan feasts.',
    budgetPerDay: 3200,
    currency: 'INR',
    coordinates: { lat: 15.2993, lng: 74.1240 },
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
    highlightPill: 'Coastal Waypoints',
  },
  {
    id: 'kerala',
    name: 'Munnar & Alleppey',
    country: 'India',
    region: 'Kerala Backwaters',
    category: 'nature',
    tag: 'Backwaters & Tea Hills',
    description: 'Tranquil palm-lined backwater cruises, emerald tea plantations in misty Munnar, and authentic banana-leaf sadya.',
    budgetPerDay: 3500,
    currency: 'INR',
    coordinates: { lat: 9.4981, lng: 76.3388 },
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
    highlightPill: 'Meteo Forecast Verified',
  },
  {
    id: 'agra',
    name: 'Agra & Golden Triangle',
    country: 'India',
    region: 'Uttar Pradesh',
    category: 'cultural',
    tag: 'Mughal Architecture',
    description: 'Sunrise over the ivory-white Taj Mahal, imposing red sandstone Agra Fort, and the imperial complex of Fatehpur Sikri.',
    budgetPerDay: 2500,
    currency: 'INR',
    coordinates: { lat: 27.1751, lng: 78.0421 },
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80',
    highlightPill: 'Vande Bharat Transit',
  },
  {
    id: 'delhi',
    name: 'New Delhi & Old Delhi',
    country: 'India',
    region: 'National Capital Region',
    category: 'culinary',
    tag: 'Culinary Havens',
    description: 'Centuries of empire: Qutub Minar, Humayun’s Tomb, and legendary street food expeditions through Chandni Chowk.',
    budgetPerDay: 2200,
    currency: 'INR',
    coordinates: { lat: 28.6139, lng: 77.2090 },
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1000&q=80',
    highlightPill: 'Metro-Linked Routing',
  },
  {
    id: 'udaipur',
    name: 'Udaipur',
    country: 'India',
    region: 'Rajasthan',
    category: 'romantic',
    tag: 'City of Lakes',
    description: 'Shimmering waters of Lake Pichola, towering marble pavilions of City Palace, and romantic sunset boat cruises.',
    budgetPerDay: 3100,
    currency: 'INR',
    coordinates: { lat: 24.5854, lng: 73.7125 },
    imageUrl: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1000&q=80',
    highlightPill: 'Heritage Palace Pass',
  },
  {
    id: 'ladakh',
    name: 'Leh & Ladakh',
    country: 'India',
    region: 'Himalayan Ridge',
    category: 'nature',
    tag: 'High Passes & Lakes',
    description: 'Turquoise waters of Pangong Tso, high-altitude desert dunes in Nubra Valley, and ancient cliffside gompas.',
    budgetPerDay: 4200,
    currency: 'INR',
    coordinates: { lat: 34.1526, lng: 77.5771 },
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1000&q=80',
    highlightPill: 'Climate & UV Radar',
  },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [location.hash]);

  // Hero Quick Trip Search State
  const [heroOrigin, setHeroOrigin] = useState('New Delhi');
  const [heroDestinationIndex, setHeroDestinationIndex] = useState(0);
  const [heroDays, setHeroDays] = useState(3);
  const [heroTravelers, setHeroTravelers] = useState(2);
  const [heroBudget, setHeroBudget] = useState(35000);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const selectedHeroDest = CURATED_DESTINATIONS[heroDestinationIndex] || CURATED_DESTINATIONS[0];

  const filteredDestinations = CURATED_DESTINATIONS.filter(dest => {
    const matchesCategory = selectedCategory === 'all' || dest.category === selectedCategory;
    const matchesSearch =
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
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

  const handleSelectQuickTag = (index: number, budgetAmount: number) => {
    setHeroDestinationIndex(index);
    setHeroBudget(budgetAmount);
  };

  return (
    <div className="w-full">
      {/* =========================================================================
          HERO SECTION — MODERN LUXURY NOMAD CINEMATIC CANVAS
          ========================================================================= */}
      <section className="relative min-h-[700px] lg:min-h-[780px] flex items-center justify-center overflow-hidden bg-tripmind-obsidian-950 px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        {/* Cinematic Backdrop Image with Refined Multi-Stop Dark Vignette */}
        <div className="absolute inset-0 z-0 select-none pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1800&q=80"
            alt="Royal Heritage Landscape"
            className="w-full h-full object-cover object-center scale-105 opacity-75 transition-transform duration-1000 ease-out"
          />
          {/* Multi-layered luxury obsidian gradient scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-tripmind-obsidian-950/95 via-tripmind-obsidian-950/55 to-tripmind-obsidian-950/70" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at center, transparent 20%, rgba(7, 10, 14, 0.72) 95%)',
            }}
          />
          {/* Subtle gold ambient glow */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-tripmind-gold/15 rounded-full blur-[140px] pointer-events-none" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full text-center space-y-10">
          {/* Pre-Header Luxury Concierge Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-pill text-white/90 shadow-glass">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold tracking-widest uppercase text-tripmind-gold-300">
              Autonomous Multi-Agent Travel Intelligence
            </span>
            <span className="text-[10px] text-white/40 font-mono">•</span>
            <span className="text-[11px] font-medium text-white/80 hidden sm:inline">
              Real-World Data Grounded
            </span>
          </div>

          {/* Majestic Hero Headline */}
          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.05] select-none">
              Where Intelligence <br className="hidden sm:inline" />
              <span className="gold-gradient-text">Meets Wanderlust.</span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg font-medium text-white/75 max-w-2xl mx-auto leading-relaxed">
              Bespoke itineraries engineered by a collaborative team of AI agents. Real-time Indian Railways, verified heritage entry fees, and climate-safe scheduling — curated in seconds.
            </p>
          </div>

          {/* Interactive Floating "Plan with AI" Luxury Search Bar */}
          <div className="max-w-4xl mx-auto">
            <form
              onSubmit={handleLaunchHeroSearch}
              className="glass-nomad p-3 sm:p-4 rounded-3xl shadow-luxury border border-white/20 dark:border-white/10 text-left transition-all"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-2">
                {/* 1. Origin Input */}
                <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:border-tripmind-gold/40 transition-colors">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 dark:text-tripmind-charcoal-400">
                    Departure From
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-4 h-4 text-tripmind-coral shrink-0" />
                    <select
                      value={heroOrigin}
                      onChange={e => setHeroOrigin(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-tripmind-charcoal-900 dark:text-white focus:outline-none cursor-pointer"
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

                {/* 2. Destination Input */}
                <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:border-tripmind-gold/40 transition-colors">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 dark:text-tripmind-charcoal-400">
                    Where To?
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <Compass className="w-4 h-4 text-tripmind-gold shrink-0" />
                    <select
                      value={heroDestinationIndex}
                      onChange={e => setHeroDestinationIndex(Number(e.target.value))}
                      className="w-full bg-transparent text-xs font-bold text-tripmind-charcoal-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      {CURATED_DESTINATIONS.map((dest, i) => (
                        <option key={dest.id} value={i} className="text-black">
                          {dest.name}, {dest.region}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 3. Duration & Party */}
                <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:border-tripmind-gold/40 transition-colors">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 dark:text-tripmind-charcoal-400">
                    Duration & Party
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="w-4 h-4 text-tripmind-forest dark:text-emerald-400 shrink-0" />
                    <select
                      value={`${heroDays}-${heroTravelers}`}
                      onChange={e => {
                        const [d, t] = e.target.value.split('-').map(Number);
                        setHeroDays(d);
                        setHeroTravelers(t);
                      }}
                      className="w-full bg-transparent text-xs font-bold text-tripmind-charcoal-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="3-2" className="text-black">3 Days • 2 Travelers</option>
                      <option value="3-1" className="text-black">3 Days • Solo Traveler</option>
                      <option value="5-2" className="text-black">5 Days • 2 Travelers</option>
                      <option value="5-4" className="text-black">5 Days • 4 Group/Family</option>
                      <option value="7-2" className="text-black">7 Days • 2 Travelers</option>
                    </select>
                  </div>
                </div>

                {/* 4. Budget Cap (INR) */}
                <div className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:border-tripmind-gold/40 transition-colors">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400 dark:text-tripmind-charcoal-400">
                    Budget Cap (INR)
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <DollarSign className="w-4 h-4 text-tripmind-yellow-600 dark:text-tripmind-gold shrink-0" />
                    <select
                      value={heroBudget}
                      onChange={e => setHeroBudget(Number(e.target.value))}
                      className="w-full bg-transparent text-xs font-bold text-tripmind-charcoal-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value={20000} className="text-black">₹20,000 INR</option>
                      <option value={35000} className="text-black">₹35,000 INR (Standard)</option>
                      <option value={50000} className="text-black">₹50,000 INR</option>
                      <option value={75000} className="text-black">₹75,000 INR (Luxury)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Action Button Strip */}
              <div className="mt-3.5 pt-3 border-t border-black/5 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-tripmind-gold" />
                  <span>
                    Planning for: <strong className="text-tripmind-charcoal-900 dark:text-white">{selectedHeroDest.name}</strong> • Est. ~₹{selectedHeroDest.budgetPerDay}/day
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-tripmind-charcoal-950 dark:bg-tripmind-gold text-white dark:text-tripmind-obsidian-950 font-black text-xs tracking-wider uppercase shadow-gold-glow hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
                >
                  <Sparkles className="w-4 h-4 text-tripmind-gold dark:text-tripmind-obsidian-950 group-hover:rotate-12 transition-transform" />
                  <span>Curate Journey with AI</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </form>

            {/* Quick Trending Destinations Pills */}
            <div className="flex items-center justify-center gap-2 mt-4 flex-wrap text-xs">
              <span className="text-white/60 font-semibold text-[11px] uppercase tracking-wider">
                Trending in India:
              </span>
              {[
                { name: 'Jaipur', label: 'Royal Jaipur', icon: '🏰', idx: 0, budget: 35000 },
                { name: 'Varanasi', label: 'Varanasi Ghats', icon: '🪔', idx: 1, budget: 25000 },
                { name: 'Goa', label: 'Goa Coast', icon: '🌊', idx: 2, budget: 40000 },
                { name: 'Kerala', label: 'Kerala Backwaters', icon: '🌴', idx: 3, budget: 45000 },
                { name: 'Agra', label: 'Agra & Taj', icon: '🏛️', idx: 4, budget: 30000 },
                { name: 'Ladakh', label: 'Ladakh Passes', icon: '🏔️', idx: 7, budget: 60000 },
              ].map(tag => (
                <button
                  key={tag.name}
                  onClick={() => handleSelectQuickTag(tag.idx, tag.budget)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                    heroDestinationIndex === tag.idx
                      ? 'bg-tripmind-gold text-tripmind-obsidian-950 shadow-sm'
                      : 'glass-pill text-white/80 hover:text-white hover:bg-white/20'
                  }`}
                >
                  <span>{tag.icon}</span>
                  <span>{tag.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Trust Telemetry HUD */}
          <div className="pt-4 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
            <div className="p-3.5 rounded-2xl glass-pill">
              <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-gold block">12 Specialized Agents</span>
              <span className="text-xs font-semibold text-white/90">Autonomous Reasoning Graph</span>
            </div>
            <div className="p-3.5 rounded-2xl glass-pill">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">Deterministic Engine</span>
              <span className="text-xs font-semibold text-white/90">₹ INR Ceilings • Zero LLM Math</span>
            </div>
            <div className="p-3.5 rounded-2xl glass-pill">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 block">IRCTC & Transit Ready</span>
              <span className="text-xs font-semibold text-white/90">Vande Bharat, Shatabdi & RedBus</span>
            </div>
            <div className="p-3.5 rounded-2xl glass-pill">
              <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-coral block">Climate & UV Safety</span>
              <span className="text-xs font-semibold text-white/90">Live Open-Meteo Heat Index</span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION C: DESTINATION DISCOVERY — "Find Your Somewhere."
          ========================================================================= */}
      <section id="destinations" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tripmind-gold/15 dark:bg-tripmind-gold/20 border border-tripmind-gold/30 text-tripmind-charcoal-900 dark:text-tripmind-gold text-xs font-bold uppercase tracking-wider mb-3">
              <Compass className="w-3.5 h-3.5 text-tripmind-coral" />
              <span>Curated Inspiration</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-tripmind-charcoal-900 dark:text-white">
              Find Your Somewhere.
            </h2>
            <p className="text-sm sm:text-base text-tripmind-charcoal-500 dark:text-tripmind-charcoal-300 mt-2 max-w-xl">
              Photographic destinations with verified OpenStreetMap landmarks, realistic budget models, and deterministic route optimization.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-tripmind-charcoal-300 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search city, fort, or region..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-white dark:bg-tripmind-charcoal-900 text-xs font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-gold"
              />
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8">
          {[
            { id: 'all', label: 'All Destinations' },
            { id: 'cultural', label: 'Historic & Royal' },
            { id: 'romantic', label: 'Romantic Escapes' },
            { id: 'nature', label: 'Alpine & Nature' },
            { id: 'culinary', label: 'Culinary Havens' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-gold dark:text-tripmind-obsidian-950 shadow-sm'
                  : 'bg-white dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 hover:border-tripmind-gold'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Editorial Masonry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDestinations.map((dest, idx) => {
            const isFeatured = idx === 0 || idx === 3;
            return (
              <div
                key={dest.id}
                className={`group relative rounded-3xl overflow-hidden bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm hover:shadow-luxury hover:-translate-y-2 transition-all duration-500 ease-out flex flex-col ${
                  isFeatured ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                {/* Photographic Header */}
                <div className="relative h-64 sm:h-72 overflow-hidden bg-tripmind-charcoal-100">
                  <img
                    src={dest.imageUrl}
                    alt={`${dest.name}, ${dest.country}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                  {/* Subtle Gradient Scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-opacity duration-300" />

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/95 dark:bg-tripmind-charcoal-900/90 backdrop-blur-md text-tripmind-charcoal-900 dark:text-white text-[11px] font-black uppercase tracking-wider shadow-sm">
                      {dest.tag}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-tripmind-gold text-tripmind-obsidian-950 text-[10px] font-bold shadow-sm">
                      {dest.highlightPill}
                    </span>
                  </div>

                  {/* Bottom Text Over Photo */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-2xl font-black tracking-tight group-hover:translate-x-0.5 transition-transform duration-300">
                      {dest.name}
                    </h3>
                    <p className="text-xs text-white/80 font-medium">{dest.region}, {dest.country}</p>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 leading-relaxed">
                    {dest.description}
                  </p>

                  {/* Budget Benchmark & Action */}
                  <div className="pt-3 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400">
                        Estimated Budget
                      </span>
                      <div className="text-sm font-black text-tripmind-charcoal-900 dark:text-white">
                        ~{dest.currency === 'INR' ? '₹' : '$'}{dest.budgetPerDay.toLocaleString()}{' '}
                        <span className="text-[10px] font-medium text-tripmind-charcoal-400">/ traveler / day</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handlePlanDestination(dest)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-gold dark:text-tripmind-obsidian-950 text-xs font-black tracking-wide shadow-warm-xs hover:shadow-gold-glow hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                      <span>Plan Trip</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION D: HOW TRIPMIND AI WORKS — EDITORIAL 6-STEP WORKFLOW
          ========================================================================= */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-white dark:bg-tripmind-obsidian-900 border-y border-tripmind-ivory-300 dark:border-tripmind-charcoal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="px-3.5 py-1.5 rounded-full bg-tripmind-gold/15 text-tripmind-charcoal-900 dark:text-tripmind-gold font-bold text-xs uppercase tracking-wider border border-tripmind-gold/30">
              Deterministic Multi-Agent Graph Architecture
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-tripmind-charcoal-900 dark:text-white mt-4">
              How TripMind AI Works
            </h2>
            <p className="text-sm sm:text-base text-tripmind-charcoal-500 dark:text-tripmind-charcoal-300 mt-3 leading-relaxed">
              No synthetic chatbot text. A structured pipeline of 12 specialized agents coordinates real data sources, mathematical route solvers, and constraint verifications.
            </p>
          </div>

          {/* 6 Step Sequence Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Understand Preferences',
                description: 'Interprets origin, destination, traveler party, daily pace, budget ceiling, dietary needs, and mandatory must-visit sites.',
                agent: 'Preference Agent',
                source: 'User Trip Spec',
              },
              {
                step: '02',
                title: 'Research Destinations',
                description: 'Queries live OpenStreetMap and Overpass API for authentic attractions, museums, and historic coordinates within geographic bounds.',
                agent: 'Destination Research Agent',
                source: 'OpenStreetMap / Overpass',
              },
              {
                step: '03',
                title: 'Optimize Routes & Schedules',
                description: 'Calculates real road transit matrices using OSRM and sequences stops using Google OR-Tools Traveling Salesperson Problem solvers.',
                agent: 'Route Optimization Engine',
                source: 'OSRM & OR-Tools',
              },
              {
                step: '04',
                title: 'Estimate Costs & Context',
                description: 'Attaches Open-Meteo forecasts/historical normals, benchmarks verified lodging tiers, and computes deterministic expense allocations.',
                agent: 'Weather & Budget Agents',
                source: 'Open-Meteo & Booking APIs',
              },
              {
                step: '05',
                title: 'Critic & Constraint Audit',
                description: 'Audits time buffers, eliminates activity overlaps, checks budget limits, and ensures mandatory must-visits are successfully scheduled.',
                agent: 'Critic Verification Agent',
                source: 'Rule-Based Validation',
              },
              {
                step: '06',
                title: 'Deliver & Collaborate',
                description: 'Renders an interactive MapLibre GL map, day-by-day draggable timeline, group invite links, activity voting, and printable PDF export.',
                agent: 'Trip Orchestrator',
                source: 'Multi-Agent Synthesis',
              },
            ].map(item => (
              <div
                key={item.step}
                className="p-8 rounded-3xl bg-tripmind-ivory-50 dark:bg-tripmind-charcoal-800/80 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 shadow-warm-sm flex flex-col justify-between hover:border-tripmind-gold transition-all duration-300 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl font-black text-tripmind-gold-600 dark:text-tripmind-gold group-hover:scale-105 transition-transform">
                      {item.step}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white dark:bg-tripmind-charcoal-700 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-600">
                      {item.source}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-tripmind-charcoal-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-700 flex items-center justify-between text-[11px] font-bold text-tripmind-forest dark:text-emerald-400">
                  <span>{item.agent}</span>
                  <CheckCircle2 className="w-4 h-4 text-tripmind-forest dark:text-emerald-400" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION D.2: INTERACTIVE LIVE TRIP SIMULATION STUDIO
          ========================================================================= */}
      <section id="studio" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <InteractiveTripStudio />
      </section>

      {/* =========================================================================
          SECTION E: MULTI-AGENT INTELLIGENCE — REAL AGENT RESPONSIBILITIES
          ========================================================================= */}
      <section id="agents" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="px-3.5 py-1.5 rounded-full bg-tripmind-gold/15 text-tripmind-charcoal-900 dark:text-tripmind-gold font-bold text-xs uppercase tracking-wider border border-tripmind-gold/30">
            Real Multi-Agent Graph Architecture
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-tripmind-charcoal-900 dark:text-white mt-4">
            Meet the Agents Planning Your Journey
          </h2>
          <p className="text-sm sm:text-base text-tripmind-charcoal-500 dark:text-tripmind-charcoal-300 mt-3 leading-relaxed">
            Every agent operates as an independent module with typed Pydantic contracts, explicit inputs/outputs, and persisted run events.
          </p>
        </div>

        {/* Agent Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              name: 'Trip Orchestrator',
              role: 'Workflow Graph Coordinator',
              icon: Compass,
              responsibilities: [
                'Interprets requirements & builds execution state',
                'Executes sub-agents in sequential & concurrent stages',
                'Coordinates bounded replanning loops',
                'Persists state into agent_runs and agent_events collections',
              ],
              provenance: 'verified',
            },
            {
              name: 'Destination Research Agent',
              role: 'Geographic Search & POI Gathering',
              icon: MapPin,
              responsibilities: [
                'Constructs structured Overpass QL queries for tourism/historic tags',
                'Resolves geographic coordinates via Nominatim',
                'Extracts authentic opening hours and contact links',
                'Applies curated fallbacks for Indian & world heritage cities',
              ],
              provenance: 'retrieved',
            },
            {
              name: 'Route Optimization Engine',
              role: 'Deterministic Stop Sequencing',
              icon: Route,
              responsibilities: [
                'Constructs distance & transit time matrices via OSRM',
                'Formulates Traveling Salesperson Problem (TSP)',
                'Executes Google OR-Tools Guided Local Search solver',
                'Reduces daily transit time by up to 82.8% over random order',
              ],
              provenance: 'verified',
            },
            {
              name: 'Weather Intelligence Agent',
              role: 'Climate & Forecast Analysis',
              icon: CloudSun,
              responsibilities: [
                'Fetches 16-day live forecasts via Open-Meteo',
                'Calculates historical climate averages beyond 16 days',
                'Provides precipitation probabilities and temperature spans',
                'Attaches heat and monsoon alerts to outdoor activities',
              ],
              provenance: 'verified',
            },
            {
              name: 'Budget Intelligence Agent',
              role: 'Deterministic Arithmetic Calculations',
              icon: DollarSign,
              responsibilities: [
                'Calculates lodging, transport, food, and activity budgets',
                'Enforces hard arithmetic ceilings in INR (never leaves math to LLMs)',
                'Computes per-day spending breakdown and utilization %',
                'Tracks actual group expenses against planned estimates',
              ],
              provenance: 'estimated',
            },
            {
              name: 'Critic & Verification Agent',
              role: 'Constraint Enforcement & Audit',
              icon: ShieldCheck,
              responsibilities: [
                'Detects temporal activity collisions and overlaps',
                'Flags tight travel buffers under 15 minutes',
                'Verifies 100% inclusion of mandatory must-visit sights',
                'Triggers bounded ReplanningAgent repairs when needed',
              ],
              provenance: 'verified',
            },
          ].map(agent => (
            <div
              key={agent.name}
              className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm flex flex-col justify-between hover:border-tripmind-gold transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-tripmind-gold/15 text-tripmind-charcoal-900 dark:text-tripmind-gold flex items-center justify-center">
                    <agent.icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      agent.provenance === 'verified'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : agent.provenance === 'retrieved'
                        ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {agent.provenance}
                  </span>
                </div>

                <h3 className="font-bold text-base text-tripmind-charcoal-900 dark:text-white">
                  {agent.name}
                </h3>
                <p className="text-[11px] font-semibold text-tripmind-coral mt-0.5 mb-4">
                  {agent.role}
                </p>

                <ul className="space-y-2">
                  {agent.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-tripmind-gold mt-1.5 flex-shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION F: CALL TO ACTION — "Your Next Great Story Starts Here."
          ========================================================================= */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-tripmind-obsidian-950 border border-white/10 p-8 sm:p-16 text-center shadow-luxury">
          {/* Subtle Background Scenic Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-tripmind-gold/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-tripmind-coral/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <span className="px-3.5 py-1.5 rounded-full bg-tripmind-gold text-tripmind-obsidian-950 font-black text-xs uppercase tracking-wider">
              Ready to travel smarter?
            </span>

            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              Your Next Great Story Starts Here.
            </h2>

            <p className="text-sm sm:text-base text-white/70 font-medium">
              Create a personalized, day-by-day itinerary with verified coordinates, deterministic route optimization, and budget intelligence in minutes.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/trips/new"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-tripmind-gold text-tripmind-obsidian-950 font-black text-sm tracking-wide shadow-gold-glow hover:scale-105 active:scale-95 transition-all text-center flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-tripmind-obsidian-950" />
                <span>Start Planning Your Journey</span>
              </Link>
              {!user && (
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-6 py-4 rounded-full border border-white/20 text-white font-bold text-sm hover:bg-white/10 transition-colors text-center"
                >
                  Create Free Account
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION G: TRUST & ETHICAL PROVENANCE NOTICE
          ========================================================================= */}
      <section id="architecture" className="py-12 bg-white dark:bg-tripmind-obsidian-950 border-t border-tripmind-ivory-300 dark:border-tripmind-charcoal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400">
            <div>
              <div className="flex items-center gap-2 font-bold text-tripmind-charcoal-900 dark:text-white mb-2">
                <MapPin className="w-4 h-4 text-tripmind-coral" />
                <span>OpenStreetMap & Nominatim</span>
              </div>
              <p>Attractions, museums, and coordinates retrieved from OpenStreetMap data under ODbL with honest attribution.</p>
            </div>
            <div>
              <div className="flex items-center gap-2 font-bold text-tripmind-charcoal-900 dark:text-white mb-2">
                <Cpu className="w-4 h-4 text-tripmind-gold" />
                <span>Deterministic OR-Tools</span>
              </div>
              <p>Travel routes sequenced using Google OR-Tools Guided Local Search and OSRM transit matrices without LLM arithmetic.</p>
            </div>
            <div>
              <div className="flex items-center gap-2 font-bold text-tripmind-charcoal-900 dark:text-white mb-2">
                <CloudSun className="w-4 h-4 text-blue-400" />
                <span>Open-Meteo Weather</span>
              </div>
              <p>Forecasts up to 16 days and historical climate normals for distant dates. No synthetic weather hallucination.</p>
            </div>
            <div>
              <div className="flex items-center gap-2 font-bold text-tripmind-charcoal-900 dark:text-white mb-2">
                <ShieldCheck className="w-4 h-4 text-tripmind-forest dark:text-emerald-400" />
                <span>Critic Verification</span>
              </div>
              <p>Every schedule audits time buffers, prevents activity overlaps, and verifies 100% must-visit coverage.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
