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
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
      {/* Travel Planner Preview Header */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-[#0A2540] to-[#0F4C81] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-200 uppercase tracking-wider">
            <Route className="w-4 h-4 text-amber-400" />
            <span>Interactive Itinerary Preview</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Explore a Real Day-by-Day Plan
          </h3>
          <p className="text-xs sm:text-sm text-sky-100/85 max-w-xl">
            Switch destinations and days to inspect travel times, monument entry fees in ₹, and heat-safe afternoon breaks.
          </p>
        </div>

        {/* Circuit Selector */}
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
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <span>{preset.destination}</span>
                <span className="opacity-75 font-medium">({preset.duration.split(' ')[0]}D)</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Travel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Trip Overview Card (4 Cols) */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-6 space-y-6 bg-slate-50/70 dark:bg-slate-900/50">
          <div className="rounded-xl overflow-hidden relative shadow-sm">
            <img
              src={selectedPreset.heroImage}
              alt={selectedPreset.name}
              className="w-full h-48 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex flex-col justify-end p-4 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {selectedPreset.origin} → {selectedPreset.destination}
              </span>
              <h4 className="text-lg font-extrabold">{selectedPreset.name}</h4>
              <p className="text-xs text-slate-200">
                {selectedPreset.state}, India · {selectedPreset.duration}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Estimated Trip Cost</span>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  ₹{selectedPreset.plannedCost.toLocaleString()}{' '}
                  <span className="text-xs font-normal text-slate-400">/ ₹{selectedPreset.budgetCap.toLocaleString()}</span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                Under Budget
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Weather Comfort</span>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedPreset.comfortScore}/100 Comfort Score
                </div>
              </div>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                Midday Shade
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Transit Routing</span>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  Minimal Backtracking
                </div>
              </div>
              <span className="text-xs font-semibold text-[#0F4C81] dark:text-sky-400">
                OSRM Verified
              </span>
            </div>
          </div>

          <button
            onClick={handleCustomizeTrip}
            className="w-full py-3.5 px-5 rounded-xl bg-[#0F4C81] hover:bg-[#0B3A63] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 group"
          >
            <span>Customize This Trip</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Right Timeline Workspace (8 Cols) */}
        <div className="lg:col-span-8 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              {selectedPreset.days.map((day, idx) => {
                const isActive = idx === activeDayIndex;
                return (
                  <button
                    key={day.dayNumber}
                    onClick={() => setActiveDayIndex(idx)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#0F4C81] text-white dark:bg-sky-500 dark:text-slate-950 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    Day {day.dayNumber}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <Sun className="w-4 h-4 text-amber-500" />
              <span>{currentDay.weather} · {currentDay.lowTemp}°–{currentDay.highTemp}°C</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-slate-800/70 border border-sky-100 dark:border-slate-700">
            <h5 className="font-bold text-base text-slate-900 dark:text-white">
              {currentDay.theme}
            </h5>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 flex items-center gap-1.5">
              <Route className="w-3.5 h-3.5 text-[#0F4C81] dark:text-sky-400" />
              <span>{currentDay.transitSummary}</span>
            </p>
          </div>

          <div className="space-y-3">
            {currentDay.stops.map((stop, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-[#0F4C81]/40 dark:hover:border-sky-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-[#0F4C81]/10 dark:bg-sky-500/20 text-[#0F4C81] dark:text-sky-300 font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h6 className="font-bold text-sm text-slate-900 dark:text-white">
                        {stop.title}
                      </h6>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-bold uppercase">
                        {stop.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                      <span>{stop.location}</span>
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      <span>{stop.time}</span>
                      <span>·</span>
                      <span className="text-emerald-700 dark:text-emerald-400">{stop.tag}</span>
                    </p>
                  </div>
                </div>

                <div className="sm:text-right flex-shrink-0">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase block">Entry / Est.</span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">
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

