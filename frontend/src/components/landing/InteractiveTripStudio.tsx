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
    <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-[#E6DEC8] dark:border-zinc-800 shadow-[0_14px_40px_rgba(28,25,23,0.06)] overflow-hidden">
      {/* Minimal Header Bar */}
      <div className="px-6 sm:px-10 py-8 bg-[#FAF6EE] dark:bg-zinc-900 border-b border-[#EAE3D5] dark:border-zinc-800 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-[#FF385C]">
            Sample itineraries
          </span>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#222222] dark:text-white">
            See a full day-by-day plan
          </h3>
          <p className="text-sm text-[#6B655E] dark:text-zinc-400 max-w-xl">
            Switch trips and days to explore curated Indian stops, driving times, and ₹ INR entry costs.
          </p>
        </div>

        {/* Clean Pill Switcher */}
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
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                  isSelected
                    ? 'bg-[#222222] text-white border-[#222222] dark:bg-white dark:text-zinc-900 dark:border-white'
                    : 'bg-white dark:bg-zinc-800 text-[#222222] dark:text-zinc-300 border-[#E5DEC9] dark:border-zinc-700 hover:border-[#222222]'
                }`}
              >
                {preset.destination} · {preset.duration.split(' ')[0]}d
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Column Itinerary Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Trip Card (4 Cols) */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#EAE3D5] dark:border-zinc-800 p-6 sm:p-8 space-y-6 bg-[#FFFDF9] dark:bg-zinc-900">
          <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#F7F7F7] dark:bg-zinc-800">
            <img
              src={selectedPreset.heroImage}
              alt={selectedPreset.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#717171] dark:text-zinc-400">
              {selectedPreset.origin} → {selectedPreset.destination} · {selectedPreset.duration}
            </p>
            <h4 className="text-xl font-bold text-[#222222] dark:text-white">
              {selectedPreset.name}
            </h4>
          </div>

          <div className="divide-y divide-[#EBEBEB] dark:divide-zinc-800 border-y border-[#EBEBEB] dark:border-zinc-800 text-xs">
            <div className="py-3 flex items-center justify-between">
              <span className="text-[#717171] dark:text-zinc-400">Estimated total</span>
              <span className="font-bold text-[#222222] dark:text-white">
                ₹{selectedPreset.plannedCost.toLocaleString()}{' '}
                <span className="font-normal text-[#717171]">/ ₹{selectedPreset.budgetCap.toLocaleString()}</span>
              </span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-[#717171] dark:text-zinc-400">Weather pacing</span>
              <span className="font-semibold text-[#008A05] dark:text-emerald-400">
                {selectedPreset.comfortScore}/100 comfort
              </span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-[#717171] dark:text-zinc-400">Routing</span>
              <span className="font-semibold text-[#222222] dark:text-zinc-200">
                Minimal backtracking
              </span>
            </div>
          </div>

          <button
            onClick={handleCustomizeTrip}
            className="w-full py-3.5 px-5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 group"
          >
            <span>Customize this trip</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Right Day-by-Day Timeline (8 Cols) */}
        <div className="lg:col-span-8 p-6 sm:p-10 space-y-6">
          <div className="flex items-center justify-between border-b border-[#EBEBEB] dark:border-zinc-800 pb-3 flex-wrap gap-3">
            <div className="flex items-center gap-6">
              {selectedPreset.days.map((day, idx) => {
                const isActive = idx === activeDayIndex;
                return (
                  <button
                    key={day.dayNumber}
                    onClick={() => setActiveDayIndex(idx)}
                    className={`pb-3 -mb-[13px] text-sm font-semibold transition-colors ${
                      isActive
                        ? 'text-[#222222] dark:text-white border-b-2 border-[#222222] dark:border-white'
                        : 'text-[#717171] dark:text-zinc-400 hover:text-[#222222] dark:hover:text-white'
                    }`}
                  >
                    Day {day.dayNumber}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-[#717171] dark:text-zinc-400">
              <Sun className="w-4 h-4 text-amber-500" />
              <span>{currentDay.weather} · {currentDay.lowTemp}°–{currentDay.highTemp}°C</span>
            </div>
          </div>

          <div>
            <h5 className="text-lg font-bold text-[#222222] dark:text-white">
              {currentDay.theme}
            </h5>
            <p className="text-xs text-[#717171] dark:text-zinc-400 mt-1">
              {currentDay.transitSummary}
            </p>
          </div>

          <div className="divide-y divide-[#EBEBEB] dark:divide-zinc-800 border-t border-[#EBEBEB] dark:border-zinc-800">
            {currentDay.stops.map((stop, idx) => (
              <div
                key={idx}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-4">
                  <div className="w-7 h-7 rounded-full bg-[#F7F7F7] dark:bg-zinc-800 border border-[#EBEBEB] dark:border-zinc-700 text-[#222222] dark:text-zinc-200 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h6 className="font-semibold text-sm text-[#222222] dark:text-white">
                        {stop.title}
                      </h6>
                      <span className="text-[11px] font-medium text-[#717171] dark:text-zinc-400">
                        · {stop.category}
                      </span>
                    </div>
                    <p className="text-xs text-[#717171] dark:text-zinc-400">
                      {stop.location}
                    </p>
                    <p className="text-[11px] text-[#717171] dark:text-zinc-500 flex items-center gap-2 pt-0.5">
                      <span className="font-mono">{stop.time}</span>
                      <span>·</span>
                      <span>{stop.tag}</span>
                    </p>
                  </div>
                </div>

                <div className="sm:text-right flex-shrink-0 pl-11 sm:pl-0">
                  <span className="text-sm font-semibold text-[#222222] dark:text-white">
                    {stop.costInr > 0 ? `₹${stop.costInr.toLocaleString()}` : 'Free'}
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

