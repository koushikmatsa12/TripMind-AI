import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Plus,
  Calendar,
  Users,
  DollarSign,
  MapPin,
  Trash2,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Search,
} from 'lucide-react';
import { api } from '../services/api';
import { Trip } from '../types';
import { useAuth } from '../context/AuthContext';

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
    const matchesQuery = !searchQuery || 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.destinations.some(d => d.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      t.origin.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const totalBudgetManaged = trips.reduce((acc, t) => acc + (t.total_budget || 0), 0);
  const totalDays = trips.reduce((acc, t) => acc + (t.duration_days || 0), 0);

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome & Stats Banner */}
      <div className="p-8 sm:p-10 rounded-3xl bg-tripmind-yellow dark:bg-tripmind-charcoal-900 border border-tripmind-yellow-600/30 dark:border-tripmind-charcoal-700 text-tripmind-charcoal-900 dark:text-white shadow-warm-lg relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 dark:bg-tripmind-yellow/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950">
              Travel Command Center
            </span>
            <h1 className="text-3xl sm:text-4xl font-black mt-3 tracking-tight">
              Welcome back, {user?.full_name || user?.username || 'Traveler'}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-300 mt-1 max-w-xl leading-relaxed">
              Manage your verified multi-agent travel plans, review day-by-day schedules, and collaborate with your group.
            </p>
          </div>

          <Link
            to="/trips/new"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-white dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm hover:scale-105 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Plan New Journey</span>
          </Link>
        </div>

        {/* Quick Stats Grid */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-black/10 dark:border-white/10 text-xs">
          <div>
            <span className="text-tripmind-charcoal-700 dark:text-tripmind-charcoal-400 font-bold">Total Trips</span>
            <div className="text-2xl font-black mt-0.5">{trips.length}</div>
          </div>
          <div>
            <span className="text-tripmind-charcoal-700 dark:text-tripmind-charcoal-400 font-bold">Planned Days</span>
            <div className="text-2xl font-black mt-0.5">{totalDays}</div>
          </div>
          <div>
            <span className="text-tripmind-charcoal-700 dark:text-tripmind-charcoal-400 font-bold">Budget Tracked</span>
            <div className="text-2xl font-black mt-0.5">
              {trips.some(t => t.currency === 'INR') ? '₹' : '$'}{totalBudgetManaged.toLocaleString()}
            </div>
          </div>
          <div>
            <span className="text-tripmind-charcoal-700 dark:text-tripmind-charcoal-400 font-bold">Engine Status</span>
            <div className="text-sm font-black text-tripmind-forest dark:text-emerald-400 mt-1.5 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>12 Agents Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 p-1 rounded-full bg-tripmind-ivory dark:bg-tripmind-charcoal-800 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 text-xs font-bold">
            {['all', 'upcoming', 'active', 'draft', 'completed'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-1.5 rounded-full capitalize transition-all ${
                  statusFilter === status
                    ? 'bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 shadow-sm'
                    : 'text-tripmind-charcoal-600 dark:text-tripmind-charcoal-400 hover:text-tripmind-charcoal-900 dark:hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Quick Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-tripmind-charcoal-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Filter by city or trip..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-full border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-white dark:bg-tripmind-charcoal-900 text-xs font-medium text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-tripmind-yellow w-48 sm:w-56"
            />
          </div>
        </div>

        <span className="text-xs text-tripmind-charcoal-400 font-semibold">
          Showing {filteredTrips.length} of {trips.length} trips
        </span>
      </div>

      {/* Trips Grid */}
      {isLoading ? (
        <div className="py-24 text-center text-xs text-tripmind-charcoal-400 flex flex-col items-center gap-2">
          <Compass className="w-8 h-8 animate-spin text-tripmind-yellow" />
          <span className="font-bold">Loading your journeys...</span>
        </div>
      ) : filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map(trip => (
            <div
              key={trip.id}
              onClick={() => navigate(`/trips/${trip.id}`)}
              className="group p-6 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 hover:border-tripmind-yellow shadow-warm-sm hover:shadow-warm-lg transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow border border-tripmind-yellow/40">
                    {trip.status}
                  </span>

                  <button
                    onClick={e => handleDeleteTrip(e, trip.id)}
                    className="p-1.5 rounded-full text-tripmind-charcoal-300 hover:text-tripmind-coral hover:bg-tripmind-coral/10 transition-colors"
                    title="Delete trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="font-black text-lg text-tripmind-charcoal-900 dark:text-white group-hover:text-tripmind-coral transition-colors line-clamp-1">
                  {trip.title}
                </h3>

                <div className="space-y-1.5 mt-3 text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400">
                  <div className="flex items-center gap-1.5 font-semibold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200">
                    <MapPin className="w-3.5 h-3.5 text-tripmind-coral" />
                    <span>{trip.destinations.map(d => d.name).join(', ')}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-tripmind-charcoal-400" />
                    <span>{trip.start_date} ({trip.duration_days} days)</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-tripmind-charcoal-400" />
                    <span>{trip.travelers_count} traveler(s)</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tripmind-charcoal-400">Budget Cap</span>
                  <div className="text-sm font-black text-tripmind-charcoal-900 dark:text-white">
                    {trip.currency === 'INR' ? '₹' : '$'}{trip.total_budget?.toLocaleString()} <span className="text-[10px] font-normal text-tripmind-charcoal-400">{trip.currency}</span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-black text-tripmind-charcoal-900 dark:text-tripmind-yellow group-hover:translate-x-1 transition-transform">
                  <span>Explore</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-tripmind-yellow/20 text-tripmind-charcoal-900 dark:text-tripmind-yellow flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-black text-tripmind-charcoal-900 dark:text-white">
            No Trips Found
          </h3>
          <p className="text-xs text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 max-w-sm mx-auto">
            Ready to plan your next adventure? Configure your destination and let our AI agents do the research.
          </p>
          <Link
            to="/trips/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 font-black text-xs shadow-warm-sm hover:scale-105 active:scale-95 transition-transform"
          >
            <Plus className="w-4 h-4" />
            <span>Plan Your First Trip</span>
          </Link>
        </div>
      )}
    </div>
  );
};
