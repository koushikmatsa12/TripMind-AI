import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Plus,
  Calendar,
  Users,
  MapPin,
  Trash2,
  ChevronRight,
  Search,
  Wallet,
  PlaneTakeoff,
} from 'lucide-react';
import { api } from '../services/api';
import { Trip } from '../types';
import { useAuth } from '../context/AuthContext';

const DESTINATION_COVERS: Array<{ match: string; url: string }> = [
  { match: 'jaipur', url: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80' },
  { match: 'varanasi', url: '/images/varanasi-ghats.jpg' },
  { match: 'goa', url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80' },
  { match: 'kerala', url: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80' },
  { match: 'munnar', url: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80' },
  { match: 'agra', url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80' },
  { match: 'delhi', url: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80' },
  { match: 'udaipur', url: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=800&q=80' },
  { match: 'ladakh', url: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=800&q=80' },
];

const getCoverImage = (trip: Trip): string => {
  const destText = `${trip.title} ${trip.destinations.map(d => d.name).join(' ')}`.toLowerCase();
  const hit = DESTINATION_COVERS.find(c => destText.includes(c.match));
  return hit ? hit.url : DESTINATION_COVERS[0].url;
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTrips = async () => {
    setIsLoading(true);
    try {
      const data = await api.listTrips();
      setTrips(data);
    } catch {
      setTrips([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleDeleteTrip = async (e: React.MouseEvent, tripId: string) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this trip and its itinerary?')) return;
    try {
      await api.deleteTrip(tripId);
      setTrips(trips.filter(t => t.id !== tripId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete trip');
    }
  };

  const filteredTrips = trips.filter(t => {
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesQuery =
      !searchQuery ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.destinations.some(d => d.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      t.origin.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const totalBudgetManaged = trips.reduce((acc, t) => acc + (t.total_budget || 0), 0);
  const totalDays = trips.reduce((acc, t) => acc + (t.duration_days || 0), 0);
  const upcomingCount = trips.filter(t => t.status === 'upcoming' || t.status === 'active').length;

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Ocean Cobalt Traveler Command Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0A2540] to-[#0F4C81] text-white p-8 sm:p-10 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-amber-300 text-xs font-bold">
              <PlaneTakeoff className="w-3.5 h-3.5" />
              <span>My Travel Hub</span>
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-3 tracking-tight">
              Welcome back, {user?.full_name || user?.username || 'Traveler'}
            </h1>
            <p className="text-sm text-sky-100/85 mt-1.5 max-w-xl">
              Manage your saved Indian itineraries, inspect transport &amp; stay options, and coordinate group expenses.
            </p>
          </div>

          <Link
            to="/trips/new"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-extrabold text-sm shadow-md transition-all self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Plan New Trip</span>
          </Link>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/15">
          <div>
            <span className="text-xs text-sky-200 font-semibold">Saved Trips</span>
            <div className="text-2xl font-extrabold mt-0.5">{trips.length}</div>
          </div>
          <div>
            <span className="text-xs text-sky-200 font-semibold">Upcoming &amp; Active</span>
            <div className="text-2xl font-extrabold mt-0.5">{upcomingCount}</div>
          </div>
          <div>
            <span className="text-xs text-sky-200 font-semibold">Days Planned</span>
            <div className="text-2xl font-extrabold mt-0.5">{totalDays}</div>
          </div>
          <div>
            <span className="text-xs text-sky-200 font-semibold">Total Budgets</span>
            <div className="text-2xl font-extrabold mt-0.5 flex items-center gap-1.5">
              <Wallet className="w-5 h-5 text-amber-400" />
              <span>
                {trips.some(t => t.currency === 'INR') || trips.length === 0 ? '₹' : '$'}
                {totalBudgetManaged.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['all', 'upcoming', 'active', 'draft', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all border ${
                statusFilter === status
                  ? 'bg-[#0F4C81] text-white border-[#0F4C81] dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-[#0F4C81]/50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter trips or cities..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81] w-52 sm:w-60"
            />
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {filteredTrips.length} of {trips.length}
          </span>
        </div>
      </div>

      {/* Trips Photo Cards Grid */}
      {isLoading ? (
        <div className="py-24 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
          <Compass className="w-8 h-8 animate-spin text-[#0F4C81]" />
          <span className="font-bold">Loading your trips...</span>
        </div>
      ) : filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map(trip => (
            <div
              key={trip.id}
              onClick={() => navigate(`/trips/${trip.id}`)}
              className="group rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <img
                    src={getCoverImage(trip)}
                    alt={trip.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-slate-900/90 text-[#0F4C81] dark:text-sky-400 text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                      {trip.status}
                    </span>

                    <button
                      onClick={e => handleDeleteTrip(e, trip.id)}
                      className="p-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-500 hover:text-rose-600 transition-colors shadow-sm"
                      title="Delete trip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-extrabold text-lg leading-snug line-clamp-1">{trip.title}</h3>
                  </div>
                </div>

                <div className="p-5 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-200">
                    <MapPin className="w-3.5 h-3.5 text-orange-500" />
                    <span>
                      {trip.origin.name} → {trip.destinations.map(d => d.name).join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {trip.start_date} ({trip.duration_days} days)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{trip.travelers_count} traveler(s)</span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Budget Cap
                  </span>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {trip.currency === 'INR' ? '₹' : '$'}
                    {trip.total_budget?.toLocaleString()}{' '}
                    <span className="text-[10px] font-normal text-slate-400">{trip.currency}</span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F4C81] dark:text-sky-400 group-hover:translate-x-1 transition-transform">
                  <span>Open Itinerary</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-[#0F4C81] dark:text-sky-400 flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">No Trips Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Ready for your next Indian getaway? Pick a destination and let TripMind build your day-by-day plan.
          </p>
          <Link
            to="/trips/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F4C81] text-white font-bold text-xs shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Plan Your First Trip</span>
          </Link>
        </div>
      )}
    </div>
  );
};
