import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Plus,
  Trash2,
  Search,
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
    <div className="max-w-7xl mx-auto py-10 sm:py-12 px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Clean Gallery Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#EBEBEB] dark:border-zinc-800">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] text-[#222222] dark:text-white">
            Trips
          </h1>
          <p className="text-sm text-[#717171] dark:text-zinc-400 mt-1">
            Welcome back, {user?.full_name || user?.username || 'Traveler'} · {trips.length} saved {trips.length === 1 ? 'trip' : 'trips'} · {totalDays} days planned · {upcomingCount} upcoming ·{' '}
            {trips.some(t => t.currency === 'INR') || trips.length === 0 ? '₹' : '$'}
            {totalBudgetManaged.toLocaleString()} total budgets
          </p>
        </div>

        <Link
          to="/trips/new"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-sm transition-colors self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New trip</span>
        </Link>
      </div>

      {/* Filter Underline Tabs + Pill Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBEB] dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-6 overflow-x-auto text-sm">
          {['all', 'upcoming', 'active', 'draft', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`capitalize pb-3 -mb-[13px] whitespace-nowrap font-semibold transition-colors ${
                statusFilter === status
                  ? 'text-[#222222] dark:text-white border-b-2 border-[#222222] dark:border-white'
                  : 'text-[#717171] dark:text-zinc-400 hover:text-[#222222] dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#717171] absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search your trips..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-full border border-[#DDDDDD] dark:border-zinc-700 bg-[#F7F7F7] dark:bg-zinc-900 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:bg-white focus:border-[#222222] w-full sm:w-56"
          />
        </div>
      </div>

      {/* Photo-First Saved Trip Cards (Airbnb Trips Grid Style) */}
      {isLoading ? (
        <div className="py-24 text-center text-xs text-[#717171] flex flex-col items-center gap-2">
          <Compass className="w-7 h-7 animate-spin text-[#FF385C]" />
          <span className="font-semibold">Loading your trips...</span>
        </div>
      ) : filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {filteredTrips.map(trip => (
            <div
              key={trip.id}
              onClick={() => navigate(`/trips/${trip.id}`)}
              className="group cursor-pointer space-y-3"
            >
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#F7F7F7] dark:bg-zinc-800">
                <img
                  src={getCoverImage(trip)}
                  alt={trip.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-white/95 dark:bg-zinc-900/90 text-[#222222] dark:text-white text-[11px] font-semibold capitalize shadow-sm">
                    {trip.status}
                  </span>
                  <button
                    onClick={e => handleDeleteTrip(e, trip.id)}
                    className="p-2 rounded-full bg-black/25 hover:bg-black/50 backdrop-blur-sm text-white transition-colors"
                    title="Delete trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-bold text-base text-[#222222] dark:text-white group-hover:underline line-clamp-1">
                    {trip.title}
                  </h3>
                  <span className="text-xs font-medium text-[#717171] dark:text-zinc-400 shrink-0">
                    {trip.duration_days} days
                  </span>
                </div>
                <p className="text-xs text-[#717171] dark:text-zinc-400">
                  {trip.origin.name} → {trip.destinations.map(d => d.name).join(', ')} · {trip.start_date}
                </p>
                <p className="pt-1 text-sm text-[#222222] dark:text-zinc-100">
                  <span className="font-semibold">
                    {trip.currency === 'INR' ? '₹' : '$'}
                    {trip.total_budget?.toLocaleString()}
                  </span>{' '}
                  <span className="text-xs text-[#717171] dark:text-zinc-400">
                    budget · {trip.travelers_count} guest(s)
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center space-y-4">
          <Compass className="w-8 h-8 text-[#717171] mx-auto" />
          <h3 className="text-lg font-bold text-[#222222] dark:text-white">No trips booked yet</h3>
          <p className="text-sm text-[#717171] dark:text-zinc-400 max-w-sm mx-auto">
            Time to dust off your bags and start planning your next Indian adventure.
          </p>
          <Link
            to="/trips/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Start a trip</span>
          </Link>
        </div>
      )}
    </div>
  );
};
