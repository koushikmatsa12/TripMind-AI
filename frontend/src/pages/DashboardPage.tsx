import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Plus,
  Calendar,
  Users,
  MapPin,
  Trash2,
  ArrowUpRight,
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
    <div className="max-w-7xl mx-auto py-12 px-5 sm:px-8 space-y-12">
      {/* Editorial Traveler Folio Header */}
      <div className="pb-10 border-b border-[#E5DEC9] dark:border-[#282B2E] flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B84233] dark:text-[#DEB868]">
            Personal Travel Folio
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#171715] dark:text-[#F3EFE6]">
            Welcome back, <span className="italic">{user?.full_name || user?.username || 'Traveler'}.</span>
          </h1>
          <p className="text-sm text-[#5C5953] dark:text-[#9D988E] max-w-xl font-light">
            Review upcoming departures, refine your daily schedules, and manage shared budgets across your saved journeys.
          </p>
        </div>

        <Link
          to="/trips/new"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#B84233] dark:hover:bg-[#E7C77E] transition-colors self-start lg:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Compose New Journey</span>
        </Link>
      </div>

      {/* Hairline Ledger Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#D8D0BE] dark:border-[#2C3034] bg-[#FFFDF9] dark:bg-[#15181B]">
        <div className="p-6 border-r border-b border-[#D8D0BE] dark:border-[#2C3034]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7D786E] dark:text-[#9D988E]">
            Saved Folios
          </span>
          <div className="font-serif text-4xl text-[#171715] dark:text-[#F3EFE6] mt-2">
            {trips.length}
          </div>
        </div>
        <div className="p-6 border-r border-b border-[#D8D0BE] dark:border-[#2C3034]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7D786E] dark:text-[#9D988E]">
            Upcoming &amp; Active
          </span>
          <div className="font-serif text-4xl text-[#171715] dark:text-[#F3EFE6] mt-2">
            {upcomingCount}
          </div>
        </div>
        <div className="p-6 border-r border-b border-[#D8D0BE] dark:border-[#2C3034]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7D786E] dark:text-[#9D988E]">
            Days Curated
          </span>
          <div className="font-serif text-4xl text-[#171715] dark:text-[#F3EFE6] mt-2">
            {totalDays}
          </div>
        </div>
        <div className="p-6 border-r border-b border-[#D8D0BE] dark:border-[#2C3034]">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7D786E] dark:text-[#9D988E]">
            Budget Allocated
          </span>
          <div className="font-serif text-3xl sm:text-4xl text-[#171715] dark:text-[#F3EFE6] mt-2">
            {trips.some(t => t.currency === 'INR') || trips.length === 0 ? '₹' : '$'}
            {totalBudgetManaged.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5DEC9] dark:border-[#282B2E] pb-4">
        <div className="flex items-center gap-6 overflow-x-auto text-xs">
          {['all', 'upcoming', 'active', 'draft', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`capitalize pb-1 whitespace-nowrap transition-colors ${
                statusFilter === status
                  ? 'text-[#171715] dark:text-[#F3EFE6] font-semibold border-b border-[#B84233] dark:border-[#DEB868]'
                  : 'text-[#7D786E] dark:text-[#9D988E] hover:text-[#171715] dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7D786E] absolute left-0 top-2" />
            <input
              type="text"
              placeholder="Filter by city or title..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-5 pr-2 py-1 bg-transparent border-b border-[#D8D0BE] dark:border-[#2C3034] focus:border-[#171715] dark:focus:border-[#DEB868] text-xs text-[#171715] dark:text-[#F3EFE6] focus:outline-none w-48 sm:w-56"
            />
          </div>
          <span className="font-mono text-[11px] text-[#7D786E] dark:text-[#9D988E]">
            {filteredTrips.length} / {trips.length}
          </span>
        </div>
      </div>

      {/* Trips Architectural Grid */}
      {isLoading ? (
        <div className="py-24 text-center text-xs text-[#7D786E] flex flex-col items-center gap-3">
          <Compass className="w-7 h-7 animate-spin text-[#B84233] dark:text-[#DEB868]" />
          <span className="font-mono uppercase tracking-widest">Retrieving saved folios...</span>
        </div>
      ) : filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTrips.map(trip => (
            <div
              key={trip.id}
              onClick={() => navigate(`/trips/${trip.id}`)}
              className="group p-7 bg-[#FFFDF9] dark:bg-[#15181B] border border-[#D8D0BE] dark:border-[#2C3034] hover:border-[#B84233] dark:hover:border-[#DEB868] shadow-warm-sm transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E5DEC9] dark:border-[#282B2E]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B84233] dark:text-[#DEB868]">
                    {trip.status}
                  </span>

                  <button
                    onClick={e => handleDeleteTrip(e, trip.id)}
                    className="p-1 text-[#9D988E] hover:text-[#B84233] transition-colors"
                    title="Delete trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="font-serif text-2xl text-[#171715] dark:text-[#F3EFE6] group-hover:text-[#B84233] dark:group-hover:text-[#DEB868] transition-colors mt-4 line-clamp-1">
                  {trip.title}
                </h3>

                <div className="space-y-2 mt-4 text-xs text-[#5C5953] dark:text-[#9D988E]">
                  <div className="flex items-center gap-2 font-medium text-[#171715] dark:text-[#CFCAC0]">
                    <MapPin className="w-3.5 h-3.5 text-[#B84233] dark:text-[#DEB868]" />
                    <span>
                      {trip.origin.name} → {trip.destinations.map(d => d.name).join(', ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-[#7D786E]" />
                    <span>
                      {trip.start_date} · {trip.duration_days} days
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <Users className="w-3.5 h-3.5 text-[#7D786E]" />
                    <span>{trip.travelers_count} guest(s)</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E5DEC9] dark:border-[#282B2E] flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7D786E] block">
                    Budget Cap
                  </span>
                  <div className="font-serif text-xl text-[#171715] dark:text-[#F3EFE6]">
                    {trip.currency === 'INR' ? '₹' : '$'}
                    {trip.total_budget?.toLocaleString()}{' '}
                    <span className="font-mono text-[10px] text-[#7D786E]">{trip.currency}</span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#171715] dark:text-[#DEB868] group-hover:translate-x-1 transition-transform">
                  <span>Open</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center bg-[#FFFDF9] dark:bg-[#15181B] border border-[#D8D0BE] dark:border-[#2C3034] p-10 space-y-4">
          <Compass className="w-7 h-7 text-[#B84233] dark:text-[#DEB868] mx-auto" />
          <h3 className="font-serif text-3xl text-[#171715] dark:text-[#F3EFE6]">
            Your travel folio is empty.
          </h3>
          <p className="text-sm text-[#5C5953] dark:text-[#9D988E] max-w-md mx-auto font-light">
            Start with an Indian destination and your budget ceiling to generate a realistic day-by-day itinerary.
          </p>
          <Link
            to="/trips/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#B84233] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Plan First Journey</span>
          </Link>
        </div>
      )}
    </div>
  );
};
