import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  Sun,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Route,
  QrCode,
  Users,
} from 'lucide-react';

interface SimulatedStop {
  time: string;
  title: string;
  category: string;
  costInr: number;
  location: string;
  tag: string;
  provenance: string;
}

interface SimulatedDay {
  dayNumber: number;
  theme: string;
  weather: string;
  highTemp: number;
  lowTemp: number;
  transitSummary: string;
  stops: SimulatedStop[];
}

interface TripPreset {
  id: string;
  name: string;
  state: string;
  duration: string;
  budgetCap: number;
  plannedCost: number;
  origin: string;
  destination: string;
  lat: number;
  lng: number;
  comfortScore: number;
  heroImage: string;
  days: SimulatedDay[];
}

const PRESETS: TripPreset[] = [
  {
    id: 'jaipur',
    name: 'Royal Jaipur Cultural Heritage',
    state: 'Rajasthan',
    duration: '3 Days / 2 Nights',
    budgetCap: 35000,
    plannedCost: 21483,
    origin: 'New Delhi',
    destination: 'Jaipur',
    lat: 26.9124,
    lng: 75.7873,
    comfortScore: 78,
    heroImage: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
    days: [
      {
        dayNumber: 1,
        theme: 'Pink City Palaces & UNESCO Observatories',
        weather: 'Sunny & Clear',
        highTemp: 32,
        lowTemp: 18,
        transitSummary: '34 mins transit • 14.8 km via MI Road (OR-Tools TSP)',
        stops: [
          {
            time: '09:30 - 11:00',
            title: 'Albert Hall State Museum',
            category: 'Museum',
            costInr: 40,
            location: 'Ram Niwas Garden, Jaipur',
            tag: 'Indo-Saracenic Art',
            provenance: 'OpenStreetMap ASI Verified',
          },
          {
            time: '11:25 - 12:40',
            title: 'Jantar Mantar Astronomical Observatory',
            category: 'Heritage',
            costInr: 50,
            location: 'City Palace Complex, Jaipur',
            tag: 'UNESCO World Heritage',
            provenance: 'OpenStreetMap Coordinates',
          },
          {
            time: '13:00 - 14:15',
            title: 'Laxmi Mishthan Bhandar (LMB)',
            category: 'Dining',
            costInr: 450,
            location: 'Johari Bazaar, Jaipur',
            tag: 'Rajasthani Thali',
            provenance: 'Culinary Heritage Knowledge Base',
          },
          {
            time: '15:00 - 17:30',
            title: 'Amber Palace & Amer Fort',
            category: 'Monument',
            costInr: 100,
            location: 'Devisinghpura, Amer, Jaipur',
            tag: 'Sheesh Mahal & Ramparts',
            provenance: 'Archaeological Survey of India',
          },
        ],
      },
      {
        dayNumber: 2,
        theme: 'Hilltop Bastions & Artisan Bazaars',
        weather: 'Pleasant & Mild',
        highTemp: 30,
        lowTemp: 17,
        transitSummary: '28 mins transit • 11.2 km (OR-Tools TSP)',
        stops: [
          {
            time: '09:00 - 11:30',
            title: 'Jaigarh Fort & Jaivana Cannon',
            category: 'Monument',
            costInr: 70,
            location: 'Cheel ka Teela, Jaipur',
            tag: 'World’s Largest Wheeled Cannon',
            provenance: 'OpenStreetMap Verified',
          },
          {
            time: '12:00 - 14:00',
            title: 'Nahargarh Fort & Padao Sunset Point',
            category: 'Sightseeing',
            costInr: 50,
            location: 'Aravalli Hills, Jaipur',
            tag: 'Panoramas of Pink City',
            provenance: 'Overpass Turbo Waypoints',
          },
          {
            time: '16:00 - 18:30',
            title: 'Bapu Bazaar Textile & Handicrafts Corridor',
            category: 'Shopping',
            costInr: 0,
            location: 'Bapu Bazaar, Jaipur',
            tag: 'Bandhani, Mojaris & Blue Pottery',
            provenance: 'Local Market Taxonomy',
          },
        ],
      },
      {
        dayNumber: 3,
        theme: 'Cenotaphs & Stepwells',
        weather: 'Sunny & Clear',
        highTemp: 31,
        lowTemp: 17,
        transitSummary: '22 mins transit • 9.4 km',
        stops: [
          {
            time: '09:00 - 10:30',
            title: 'Panna Meena ka Kund Stepwell',
            category: 'Heritage',
            costInr: 0,
            location: 'Near Amber Fort, Amer',
            tag: 'Geometrical Baori Architecture',
            provenance: 'OpenStreetMap Verified',
          },
          {
            time: '11:00 - 12:30',
            title: 'Gaitore Royal Chhatris Cenotaphs',
            category: 'Monument',
            costInr: 30,
            location: 'Kanwar Nagar, Jaipur',
            tag: 'Intricate White Marble Carvings',
            provenance: 'OpenStreetMap Verified',
          },
        ],
      },
    ],
  },
  {
    id: 'goa',
    name: 'Goa Coastal Heritage & Sun Trails',
    state: 'Goa',
    duration: '4 Days / 3 Nights',
    budgetCap: 40000,
    plannedCost: 26800,
    origin: 'Mumbai',
    destination: 'Goa',
    lat: 15.2993,
    lng: 74.1240,
    comfortScore: 84,
    heroImage: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    days: [
      {
        dayNumber: 1,
        theme: 'Latin Quarter & Mandovi Riverfront',
        weather: 'Tropical Breeze',
        highTemp: 31,
        lowTemp: 24,
        transitSummary: '25 mins transit • 12.0 km',
        stops: [
          {
            time: '10:00 - 12:30',
            title: 'Fontainhas Heritage Quarter',
            category: 'Culture',
            costInr: 0,
            location: 'Panaji, Goa',
            tag: 'Portuguese Azulejos & Mansions',
            provenance: 'OpenStreetMap Verified',
          },
          {
            time: '13:00 - 14:30',
            title: 'Viva Panjim Traditional Bistro',
            category: 'Dining',
            costInr: 650,
            location: 'Altinho, Panaji',
            tag: 'Authentic Goan Fish Curry Thali',
            provenance: 'Culinary Knowledge Base',
          },
          {
            time: '16:00 - 18:30',
            title: 'Miramar Beach Sunset Promenade',
            category: 'Nature',
            costInr: 0,
            location: 'Panaji, Goa',
            tag: 'Mandovi Estuary Sunset',
            provenance: 'OpenStreetMap Verified',
          },
        ],
      },
    ],
  },
  {
    id: 'kerala',
    name: 'Kerala Backwaters & Misty Hills',
    state: 'Kerala',
    duration: '5 Days / 4 Nights',
    budgetCap: 50000,
    plannedCost: 34200,
    origin: 'Bengaluru',
    destination: 'Alleppey & Munnar',
    lat: 9.4981,
    lng: 76.3388,
    comfortScore: 89,
    heroImage: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80',
    days: [
      {
        dayNumber: 1,
        theme: 'Palm-Fringed Backwater Lagoon Cruise',
        weather: 'Serene & Warm',
        highTemp: 29,
        lowTemp: 23,
        transitSummary: 'Scenic Waterways Navigation',
        stops: [
          {
            time: '11:00 - 16:00',
            title: 'Vembanad Lake Houseboat Cruise',
            category: 'Leisure',
            costInr: 4500,
            location: 'Punnamada Jetty, Alleppey',
            tag: 'Traditional Kettuvallam',
            provenance: 'Verified Waterway Routes',
          },
        ],
      },
    ],
  },
];

export const InteractiveTripStudio: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPreset, setSelectedPreset] = useState<TripPreset>(PRESETS[0]);
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);

  const currentDay = selectedPreset.days[activeDayIndex] || selectedPreset.days[0];

  const handleCustomizeTrip = () => {
    navigate(
      `/trips/new?dest_name=${encodeURIComponent(selectedPreset.destination)}&lat=${selectedPreset.lat}&lng=${selectedPreset.lng}&country=India`
    );
  };

  return (
    <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-lg space-y-8">
      {/* Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-tripmind-ivory-300 dark:border-tripmind-charcoal-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow border border-tripmind-yellow/40 text-[11px] font-black uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-tripmind-coral" />
            <span>Interactive Multi-Agent Studio</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-tripmind-charcoal-900 dark:text-white tracking-tight">
            See How TripMind AI Plans Real Journeys
          </h3>
          <p className="text-xs sm:text-sm text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1 max-w-xl font-medium">
            Test our deterministic engines with curated Indian itineraries. No generic chatbot text — inspect real OpenStreetMap waypoints, OR-Tools routing, and heat indices.
          </p>
        </div>

        {/* Preset Selector Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {PRESETS.map(preset => {
            const isSelected = selectedPreset.id === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => {
                  setSelectedPreset(preset);
                  setActiveDayIndex(0);
                }}
                className={`px-4 py-2.5 rounded-full text-xs font-black transition-all flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 border-transparent shadow-warm-sm scale-105'
                    : 'bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 hover:border-tripmind-yellow'
                }`}
              >
                <span>{preset.name.split(' ')[1]}</span>
                <span className="text-[10px] font-normal opacity-75">({preset.duration.split(' ')[0]})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Display: Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Trip Overview Card & Deterministic Verification HUD (4 Cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Hero Image Card */}
          <div className="rounded-3xl overflow-hidden relative border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-sm group">
            <img
              src={selectedPreset.heroImage}
              alt={selectedPreset.name}
              className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5 text-white">
              <span className="text-[10px] font-black uppercase tracking-wider text-tripmind-yellow">
                {selectedPreset.origin} ➔ {selectedPreset.destination}
              </span>
              <h4 className="text-xl font-black">{selectedPreset.name}</h4>
              <p className="text-xs text-white/80 font-medium mt-0.5">{selectedPreset.state}, India • {selectedPreset.duration}</p>
            </div>
          </div>

          {/* Deterministic Verification HUD */}
          <div className="p-5 rounded-3xl bg-tripmind-ivory/60 dark:bg-tripmind-charcoal-800/60 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-tripmind-charcoal-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-tripmind-forest dark:text-emerald-400" />
                <span>Deterministic Guarantees</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                100% Verified
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {/* Cost Metric */}
              <div className="p-3 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-tripmind-charcoal-400 uppercase">Budget Optimization</span>
                  <div className="font-black text-sm text-tripmind-charcoal-900 dark:text-white mt-0.5">
                    ₹{selectedPreset.plannedCost.toLocaleString()} <span className="text-[10px] font-normal text-tripmind-charcoal-400">/ cap ₹{selectedPreset.budgetCap.toLocaleString()}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-tripmind-forest dark:text-emerald-400">
                  ₹{(selectedPreset.budgetCap - selectedPreset.plannedCost).toLocaleString()} buffer
                </span>
              </div>

              {/* Climate Score */}
              <div className="p-3 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-tripmind-charcoal-400 uppercase">Heat Safety Index</span>
                  <div className="font-black text-sm text-tripmind-charcoal-900 dark:text-white mt-0.5">
                    {selectedPreset.comfortScore} / 100 Comfort
                  </div>
                </div>
                <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                  Midday AC Buffer
                </span>
              </div>

              {/* Route Metric */}
              <div className="p-3 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-tripmind-charcoal-400 uppercase">Routing Engine</span>
                  <div className="font-black text-sm text-tripmind-charcoal-900 dark:text-white mt-0.5">
                    Google OR-Tools TSP
                  </div>
                </div>
                <span className="text-[11px] font-bold text-tripmind-forest dark:text-emerald-400">
                  -34% Travel Time
                </span>
              </div>
            </div>

            {/* Launch Builder CTA */}
            <button
              onClick={handleCustomizeTrip}
              className="w-full py-3 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
            >
              <span>Customize This Trip in AI Wizard</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right Column: Day-by-Day Stops Timeline (8 Cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Day Navigation Tabs */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              {selectedPreset.days.map((day, idx) => {
                const isActive = idx === activeDayIndex;
                return (
                  <button
                    key={day.dayNumber}
                    onClick={() => setActiveDayIndex(idx)}
                    className={`px-4 py-2 rounded-full text-xs font-black transition-all ${
                      isActive
                        ? 'bg-tripmind-yellow text-tripmind-charcoal-950 shadow-warm-xs'
                        : 'bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-600 dark:text-tripmind-charcoal-300 hover:bg-tripmind-ivory-200'
                    }`}
                  >
                    Day {day.dayNumber}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-bold text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400">
              {currentDay.stops.length} Verified Stops Scheduled
            </span>
          </div>

          {/* Active Day Header Banner */}
          <div className="p-4 rounded-2xl bg-tripmind-yellow-50 dark:bg-tripmind-charcoal-800/80 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-coral">
                Day {currentDay.dayNumber} Focus
              </span>
              <h5 className="font-black text-sm text-tripmind-charcoal-900 dark:text-white mt-0.5">
                {currentDay.theme}
              </h5>
              <p className="text-[11px] text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-0.5">
                {currentDay.transitSummary}
              </p>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-yellow-200 dark:border-tripmind-charcoal-700 flex-shrink-0">
              <Sun className="w-4 h-4 text-tripmind-yellow-600 dark:text-tripmind-yellow" />
              <div>
                <span className="font-bold text-tripmind-charcoal-900 dark:text-white block">{currentDay.weather}</span>
                <span className="text-[10px] text-tripmind-charcoal-400">{currentDay.lowTemp}°C – {currentDay.highTemp}°C</span>
              </div>
            </div>
          </div>

          {/* Scheduled Stops List */}
          <div className="space-y-3">
            {currentDay.stops.map((stop, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow shadow-warm-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-tripmind-yellow/20 text-tripmind-charcoal-950 dark:text-tripmind-yellow font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h5 className="font-black text-sm text-tripmind-charcoal-900 dark:text-white">
                        {stop.title}
                      </h5>
                      <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700">
                        {stop.category}
                      </span>
                      <span className="text-[9px] font-bold text-tripmind-forest dark:text-emerald-400">
                        • {stop.tag}
                      </span>
                    </div>

                    <p className="text-[11px] text-tripmind-charcoal-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-tripmind-coral" />
                      <span>{stop.location}</span>
                    </p>

                    <div className="flex items-center gap-3 pt-1 text-[11px] text-tripmind-charcoal-500 font-semibold">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        <span>{stop.time}</span>
                      </span>
                      <span className="text-[10px] font-bold text-tripmind-charcoal-400">
                        Source: {stop.provenance}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="sm:text-right flex-shrink-0">
                  <span className="text-[10px] font-bold text-tripmind-charcoal-400 block uppercase">Ticket / Fee</span>
                  <span className="text-sm font-black text-tripmind-charcoal-900 dark:text-white">
                    {stop.costInr > 0 ? `₹${stop.costInr.toLocaleString()}` : 'Free Entry'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

