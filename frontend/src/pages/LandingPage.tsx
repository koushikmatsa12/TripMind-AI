import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { HotAirBalloon, AtmosphericCloud } from '../components/illustrations/HotAirBalloonHero';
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
    imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80',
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
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredDestinations = CURATED_DESTINATIONS.filter(dest => {
    const matchesCategory = selectedCategory === 'all' || dest.category === selectedCategory;
    const matchesSearch =
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handlePlanDestination = (dest: DestinationCard) => {
    // Navigate to trip builder with selected destination pre-filled
    navigate(`/trips/new?dest_name=${encodeURIComponent(dest.name)}&lat=${dest.coordinates.lat}&lng=${dest.coordinates.lng}&country=${encodeURIComponent(dest.country)}`);
  };

  return (
    <div className="w-full">
      {/* =========================================================================
          HERO SECTION — ART-DIRECTED GOLDEN CANVAS MATCHING THE REFERENCE COMPOSITION
          ========================================================================= */}
      <section className="relative overflow-hidden bg-tripmind-yellow dark:bg-tripmind-charcoal-950 pt-6 pb-20 sm:pb-32 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
        {/* Atmospheric Floating Clouds with Varied Drift Speeds */}
        <AtmosphericCloud className="absolute top-12 -left-16 w-80 sm:w-96 text-white animate-cloud-slow pointer-events-none" opacity={0.75} />
        <AtmosphericCloud className="absolute top-36 -right-20 w-80 sm:w-96 text-white animate-cloud-reverse pointer-events-none" opacity={0.7} />
        <AtmosphericCloud className="absolute bottom-16 left-1/4 w-72 text-white animate-cloud pointer-events-none" opacity={0.45} />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Main Hero Visual Stage */}
          <div className="relative min-h-[580px] sm:min-h-[660px] lg:min-h-[720px] flex flex-col items-center justify-between">
            
            {/* Top Center: Majestic Golden Hot Air Balloon (Floating & Interactive) */}
            <div className="w-full flex justify-center -mt-4 sm:-mt-8">
              <div className="relative w-64 sm:w-80 lg:w-96 animate-balloon group transition-transform duration-700 ease-out hover:scale-105 cursor-pointer">
                <HotAirBalloon variant="golden" className="w-full h-auto drop-shadow-2xl transition-transform duration-700 ease-out group-hover:rotate-1" />
                
                {/* Radiant Ambient Pulse Glow Behind Balloon */}
                <div className="absolute inset-0 bg-amber-200/40 dark:bg-amber-400/20 rounded-full blur-3xl -z-10 animate-glow-pulse" />
              </div>
            </div>

            {/* Floating Right Review & Feasibility Card */}
            <div className="hidden md:flex absolute top-20 lg:top-28 right-4 lg:right-16 flex-col items-center gap-3 animate-balloon-mini">
              {/* Mini Emerald Balloon */}
              <div className="w-20 lg:w-24 group transition-transform duration-500 hover:scale-110">
                <HotAirBalloon variant="emerald" className="w-full h-auto drop-shadow-lg" />
              </div>

              {/* Translucent Frosted Glass Rating Card */}
              <div className="px-5 py-3 rounded-2xl bg-white/80 dark:bg-tripmind-charcoal-900/85 backdrop-blur-xl border border-white/60 dark:border-white/10 shadow-warm-lg hover:shadow-warm-xl transition-all duration-300 flex flex-col items-center text-center group cursor-default hover:-translate-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300">
                  User review
                </span>
                <div className="flex items-center gap-1.5 mt-1 bg-white/95 dark:bg-tripmind-charcoal-800 px-3.5 py-1 rounded-full shadow-sm border border-tripmind-ivory-300/40 dark:border-tripmind-charcoal-700">
                  <Star className="w-3.5 h-3.5 fill-tripmind-coral text-tripmind-coral animate-pulse" />
                  <span className="text-xs font-black text-tripmind-charcoal-900 dark:text-white">4.9</span>
                </div>
                <div className="flex items-center gap-1 mt-1 text-[9px] font-bold text-tripmind-forest dark:text-emerald-400">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>100% Verified Routes</span>
                </div>
              </div>
            </div>

            {/* Center Massive Headline with Intentional Overlap */}
            <div className="relative text-center mt-2 sm:mt-4 z-20 max-w-4xl px-2">
              <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.12)] select-none leading-[0.95] sm:leading-[0.92]">
                Your Next
                <br />
                <span className="relative inline-block mt-1 sm:mt-2">
                  {/* Red Square "Plan" Tag with animated subtle tilt & bounce */}
                  <span className="absolute -top-6 sm:-top-8 -left-8 sm:-left-12 px-2.5 py-1.5 rounded-lg bg-tripmind-coral text-white font-black text-xs sm:text-sm tracking-wider uppercase shadow-lg animate-badge-tilt hover:scale-115 active:scale-95 transition-transform cursor-pointer">
                    Plan
                  </span>
                  Adventure
                </span>
              </h1>

              <p className="mt-4 sm:mt-6 text-sm sm:text-base font-semibold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 max-w-xl mx-auto leading-relaxed">
                Discover extraordinary destinations. Build realistic, day-by-day itineraries. Travel smarter with a collaborative team of AI agents grounded in real geographic data.
              </p>
            </div>

            {/* Bottom Row: Center CTA & Editorial Right Caption */}
            <div className="w-full mt-8 sm:mt-12 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-20 pt-4">
              {/* Left spacer for desktop symmetry */}
              <div className="hidden sm:block w-48 text-left">
                <span className="text-[11px] font-bold text-tripmind-charcoal-800/80 dark:text-tripmind-charcoal-300 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-tripmind-forest dark:bg-emerald-400 animate-ping inline-block" />
                  <span>12 AI Agents • Real Data</span>
                </span>
              </div>

              {/* Central White Pill CTA with animated luxury shimmer */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <Link
                  to="/trips/new"
                  className="shimmer-button px-8 sm:px-10 py-4 rounded-full text-tripmind-charcoal-900 font-black text-sm tracking-wide shadow-gold-glow hover:shadow-warm-xl hover:-translate-y-1 active:translate-y-0 transition-all duration-300 flex items-center gap-2 group border border-white/60"
                >
                  <Sparkles className="w-4 h-4 text-tripmind-yellow-600 transition-transform group-hover:rotate-12" />
                  <span>Start Exploring</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </Link>

                <button
                  onClick={() => {
                    const el = document.getElementById('destinations');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 rounded-full border border-tripmind-charcoal-900/30 text-tripmind-charcoal-900 dark:text-white font-bold text-xs hover:bg-black/5 dark:hover:bg-white/10 hover:-translate-y-0.5 active:translate-y-0 transition-all backdrop-blur-xs"
                >
                  Explore Destinations
                </button>
              </div>

              {/* Right Editorial Caption (Matches reference exactly) */}
              <div className="text-center sm:text-right">
                <p className="text-[11px] sm:text-xs font-black tracking-widest uppercase text-tripmind-charcoal-900 dark:text-tripmind-charcoal-100 leading-snug">
                  YOUR JOURNEY,
                  <br />
                  PERFECTLY PLANNED
                  <br />
                  IN MINUTES.
                </p>
              </div>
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
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tripmind-yellow-100 dark:bg-tripmind-yellow-900/40 border border-tripmind-yellow-300 dark:border-tripmind-yellow-700/50 text-tripmind-charcoal-900 dark:text-tripmind-yellow-300 text-xs font-bold uppercase tracking-wider mb-3">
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
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-tripmind-charcoal-300 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search city or country..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full sm:w-60 pl-10 pr-4 py-2.5 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-white dark:bg-tripmind-charcoal-900 text-xs font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
              />
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-10 pb-2 border-b border-tripmind-ivory-300 dark:border-tripmind-charcoal-800">
          {[
            { id: 'all', label: 'All Destinations' },
            { id: 'cultural', label: 'Historic & Cultural' },
            { id: 'romantic', label: 'Romantic Escapes' },
            { id: 'nature', label: 'Alpine & Nature' },
            { id: 'culinary', label: 'Culinary Havens' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 shadow-sm'
                  : 'bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 hover:bg-tripmind-ivory-200 dark:hover:bg-tripmind-charcoal-700'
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
                className={`group relative rounded-3xl overflow-hidden bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 ease-out flex flex-col ${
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent transition-opacity duration-300 group-hover:from-black/85" />

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/95 dark:bg-tripmind-charcoal-900/90 backdrop-blur-md text-tripmind-charcoal-900 dark:text-white text-[11px] font-black uppercase tracking-wider shadow-sm group-hover:scale-105 transition-transform">
                      {dest.tag}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-tripmind-yellow text-tripmind-charcoal-950 text-[10px] font-bold shadow-sm">
                      {dest.highlightPill}
                    </span>
                  </div>

                  {/* Bottom Text Over Photo */}
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="text-2xl font-black tracking-tight group-hover:translate-x-0.5 transition-transform duration-300">{dest.name}</h3>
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
                        ~{dest.currency === 'INR' ? '₹' : '$'}{dest.budgetPerDay.toLocaleString()} <span className="text-[10px] font-medium text-tripmind-charcoal-400">/ traveler / day</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handlePlanDestination(dest)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 text-xs font-black tracking-wide shadow-warm-xs hover:shadow-warm-sm hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                      <span>Plan Trip</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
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
      <section id="how-it-works" className="py-20 sm:py-28 bg-tripmind-ivory dark:bg-tripmind-charcoal-900/60 border-y border-tripmind-ivory-300 dark:border-tripmind-charcoal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="px-3.5 py-1.5 rounded-full bg-tripmind-coral/10 text-tripmind-coral font-bold text-xs uppercase tracking-wider border border-tripmind-coral/20">
              Deterministic & Multi-Agent Architecture
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-tripmind-charcoal-900 dark:text-white mt-4">
              How TripMind AI Works
            </h2>
            <p className="text-sm sm:text-base text-tripmind-charcoal-500 dark:text-tripmind-charcoal-300 mt-3 leading-relaxed">
              No generic chatbot outputs. A structured pipeline of 12 specialized agents coordinates real data sources, mathematical route solvers, and constraint verifications.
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
                source: 'User Specification',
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
                className="p-8 rounded-3xl bg-white dark:bg-tripmind-charcoal-800/80 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 shadow-warm-sm flex flex-col justify-between hover:border-tripmind-yellow transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl font-black text-tripmind-yellow-600 dark:text-tripmind-yellow">
                      {item.step}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-700 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300">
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
          <span className="px-3.5 py-1.5 rounded-full bg-tripmind-yellow-100 dark:bg-tripmind-yellow-950/60 text-tripmind-charcoal-900 dark:text-tripmind-yellow font-bold text-xs uppercase tracking-wider border border-tripmind-yellow-300 dark:border-tripmind-yellow-800">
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
                'Applies curated fallbacks for Paris, London, Tokyo, Rome',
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
                'Attaches weather caution alerts to outdoor activities',
              ],
              provenance: 'verified',
            },
            {
              name: 'Budget Intelligence Agent',
              role: 'Deterministic Arithmetic Calculations',
              icon: DollarSign,
              responsibilities: [
                'Calculates lodging, transport, food, and activity budgets',
                'Enforces hard arithmetic ceilings (never leaves math to LLMs)',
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
              className="p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow flex items-center justify-center">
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
                      <span className="w-1.5 h-1.5 rounded-full bg-tripmind-yellow-600 dark:bg-tripmind-yellow mt-1.5 flex-shrink-0" />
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
      <section id="studio" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-tripmind-yellow dark:bg-tripmind-charcoal-900 border border-tripmind-yellow-600/20 dark:border-tripmind-charcoal-700 p-8 sm:p-16 text-center shadow-warm-xl">
          {/* Subtle Background Balloon Accent */}
          <div className="absolute -right-16 -bottom-16 w-64 opacity-20 pointer-events-none">
            <HotAirBalloon variant="golden" className="w-full h-auto" />
          </div>

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <span className="px-3.5 py-1.5 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs uppercase tracking-wider">
              Ready to travel smarter?
            </span>

            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-tripmind-charcoal-900 dark:text-white leading-tight">
              Your Next Great Story Starts Here.
            </h2>

            <p className="text-sm sm:text-base text-tripmind-charcoal-800 dark:text-tripmind-charcoal-300 font-medium">
              Create a personalized, day-by-day itinerary with verified coordinates, deterministic route optimization, and budget intelligence in minutes.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/trips/new"
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-tripmind-charcoal-900 text-white font-black text-sm tracking-wide shadow-warm-lg hover:scale-105 active:scale-95 transition-all text-center"
              >
                Start Planning Your Journey
              </Link>
              {!user && (
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-6 py-4 rounded-full border border-tripmind-charcoal-900/30 text-tripmind-charcoal-900 dark:text-white font-bold text-sm hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-center"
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
      <section id="architecture" className="py-12 bg-white dark:bg-tripmind-charcoal-950 border-t border-tripmind-ivory-300 dark:border-tripmind-charcoal-800">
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
                <Cpu className="w-4 h-4 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
                <span>Deterministic OR-Tools</span>
              </div>
              <p>Travel routes sequenced using Google OR-Tools Guided Local Search and OSRM transit matrices without LLM arithmetic.</p>
            </div>
            <div>
              <div className="flex items-center gap-2 font-bold text-tripmind-charcoal-900 dark:text-white mb-2">
                <CloudSun className="w-4 h-4 text-blue-500" />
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
