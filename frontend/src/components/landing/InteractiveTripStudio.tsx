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
    <div className="bg-[#FFFDF9] dark:bg-[#15181B] border border-[#E5DEC9] dark:border-[#282B2E]">
      {/* Studio Editorial Header */}
      <div className="p-6 sm:p-10 border-b border-[#E5DEC9] dark:border-[#282B2E] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B84233] dark:text-[#DEB868]">
            03 — Sample Field Itinerary
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171715] dark:text-[#F3EFE6] tracking-tight">
            Inside a finished journey
          </h3>
          <p className="text-sm text-[#5C5953] dark:text-[#9D988E] max-w-xl font-light">
            Inspect how routes, monument opening hours, midday shade buffers, and rupee budgets fit together before you even pack.
          </p>
        </div>

        {/* Minimal Tab Selector */}
        <div className="flex items-center border border-[#D8D0BE] dark:border-[#2C3034] divide-x divide-[#D8D0BE] dark:divide-[#2C3034] self-start lg:self-auto">
          {PRESETS.map(preset => {
            const isSelected = selectedPreset.id === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => {
                  setSelectedPreset(preset);
                  setActiveDayIndex(0);
                }}
                className={`px-4 py-2.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214]'
                    : 'bg-transparent text-[#5C5953] dark:text-[#9D988E] hover:text-[#171715] dark:hover:text-white'
                }`}
              >
                {preset.destination}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editorial Spread: Left Summary Folio + Right Day Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Folio Column (4 Cols) */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5DEC9] dark:border-[#282B2E] flex flex-col justify-between">
          <div>
            <div className="aspect-[4/3] overflow-hidden bg-[#ECE5D5] dark:bg-[#1D2024]">
              <img
                src={selectedPreset.heroImage}
                alt={selectedPreset.name}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7D786E] dark:text-[#9D988E]">
                  {selectedPreset.origin} → {selectedPreset.destination}
                </p>
                <h4 className="font-serif text-2xl font-semibold text-[#171715] dark:text-[#F3EFE6] mt-1">
                  {selectedPreset.name}
                </h4>
                <p className="text-xs text-[#5C5953] dark:text-[#9D988E] mt-1">
                  {selectedPreset.state}, India · {selectedPreset.duration}
                </p>
              </div>

              {/* Clean Ledger Key-Value Rows */}
              <dl className="divide-y divide-[#E5DEC9] dark:divide-[#282B2E] border-y border-[#E5DEC9] dark:border-[#282B2E] text-xs">
                <div className="py-3 flex items-baseline justify-between">
                  <dt className="text-[#5C5953] dark:text-[#9D988E]">Estimated spend</dt>
                  <dd className="font-mono font-medium text-[#171715] dark:text-[#F3EFE6]">
                    ₹{selectedPreset.plannedCost.toLocaleString()} / ₹{selectedPreset.budgetCap.toLocaleString()}
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between">
                  <dt className="text-[#5C5953] dark:text-[#9D988E]">Climate pacing</dt>
                  <dd className="font-mono text-[#34523D] dark:text-[#86B392]">
                    {selectedPreset.comfortScore}/100 · Midday shade
                  </dd>
                </div>
                <div className="py-3 flex items-baseline justify-between">
                  <dt className="text-[#5C5953] dark:text-[#9D988E]">Route solver</dt>
                  <dd className="font-mono text-[#171715] dark:text-[#F3EFE6]">
                    OSRM + OR-Tools
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="px-6 sm:px-8 pb-6 sm:pb-8">
            <button
              onClick={handleCustomizeTrip}
              className="w-full py-3.5 px-5 bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#B84233] dark:hover:bg-[#E7C77E] transition-colors flex items-center justify-between group"
            >
              <span>Adapt this route</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right Timetable Ledger (8 Cols) */}
        <div className="lg:col-span-8 p-6 sm:p-10 space-y-6">
          {/* Underline Day Tabs */}
          <div className="flex items-center justify-between border-b border-[#E5DEC9] dark:border-[#282B2E] pb-3 flex-wrap gap-3">
            <div className="flex items-center gap-6">
              {selectedPreset.days.map((day, idx) => {
                const isActive = idx === activeDayIndex;
                return (
                  <button
                    key={day.dayNumber}
                    onClick={() => setActiveDayIndex(idx)}
                    className={`relative pb-3 -mb-[13px] font-serif text-lg transition-colors ${
                      isActive
                        ? 'text-[#171715] dark:text-[#F3EFE6] font-semibold border-b-2 border-[#B84233] dark:border-[#DEB868]'
                        : 'text-[#7D786E] dark:text-[#78746C] hover:text-[#171715] dark:hover:text-white'
                    }`}
                  >
                    Day 0{day.dayNumber}
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[11px] text-[#7D786E] dark:text-[#9D988E]">
              {currentDay.weather} · {currentDay.lowTemp}°–{currentDay.highTemp}°C
            </span>
          </div>

          {/* Day Theme Note */}
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h5 className="font-serif text-2xl italic text-[#171715] dark:text-[#F3EFE6]">
              {currentDay.theme}
            </h5>
            <span className="font-mono text-[11px] text-[#7D786E] dark:text-[#9D988E]">
              {currentDay.transitSummary}
            </span>
          </div>

          {/* Clean Timetable Rows */}
          <div className="divide-y divide-[#E5DEC9] dark:divide-[#282B2E] border-t border-[#E5DEC9] dark:border-[#282B2E]">
            {currentDay.stops.map((stop, idx) => (
              <div
                key={idx}
                className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-baseline hover:bg-[#F8F4EC]/60 dark:hover:bg-[#1B1E22] transition-colors px-2 -mx-2"
              >
                <div className="sm:col-span-3 font-mono text-xs text-[#7D786E] dark:text-[#9D988E]">
                  {stop.time}
                </div>

                <div className="sm:col-span-7 space-y-1">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <h6 className="font-semibold text-sm text-[#171715] dark:text-[#F3EFE6]">
                      {stop.title}
                    </h6>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#B84233] dark:text-[#DEB868]">
                      {stop.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C5953] dark:text-[#9D988E]">
                    {stop.location} · <span className="italic">{stop.tag}</span>
                  </p>
                </div>

                <div className="sm:col-span-2 sm:text-right font-mono text-xs font-medium text-[#171715] dark:text-[#F3EFE6]">
                  {stop.costInr > 0 ? `₹${stop.costInr.toLocaleString()}` : 'Free'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

