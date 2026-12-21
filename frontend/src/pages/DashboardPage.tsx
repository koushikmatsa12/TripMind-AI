import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Plus,
  Trash2,
  Search,
  Heart,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../services/api';
import { Trip } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  CURATED_DESTINATIONS,
  SAVED_DESTS_STORAGE_KEY,
} from '../data/destinations';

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
  const [pendingDeleteTrip, setPendingDeleteTrip] = useState<Trip | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_DESTS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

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

  const handleRequestDeleteTrip = (e: React.MouseEvent, trip: Trip) => {
    e.stopPropagation();
    setActionError(null);
    setPendingDeleteTrip(trip);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteTrip) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await api.deleteTrip(pendingDeleteTrip.id);
      setTrips(prev => prev.filter(t => t.id !== pendingDeleteTrip.id));
      setPendingDeleteTrip(null);
    } catch (err: any) {
      setActionError(err.message || 'Failed to delete trip. Please try again.');
      setPendingDeleteTrip(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRemoveSavedDestination = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = savedIds.filter(x => x !== id);
    setSavedIds(updated);
    localStorage.setItem(SAVED_DESTS_STORAGE_KEY, JSON.stringify(updated));
  };

  const savedDestinations = CURATED_DESTINATIONS.filter(d => savedIds.includes(d.id));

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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6DEC8] dark:border-zinc-800">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] text-[#222222] dark:text-white">
            Trips
          </h1>
          <p className="text-sm text-[#6B655E] dark:text-zinc-400 mt-1">
            Welcome back, {user?.full_name || user?.username || 'Traveler'} &middot; {trips.length} saved {trips.length === 1 ? 'trip' : 'trips'} &middot; {totalDays} days planned &middot; {upcomingCount} upcoming &middot;{' '}
            {trips.some(t => t.currency === 'INR') || trips.length === 0 ? '₹' : '$'}
            {totalBudgetManaged.toLocaleString()} total budgets
          </p>
        </div>

        <Link
          to="/trips/new"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-sm shadow-sm transition-colors self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New trip</span>
        </Link>
      </div>

      {/* Inline Error Banner */}
      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-[#FF385C]"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="px-2 py-0.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/40 font-bold text-sm leading-none"
          >
            &times;
          </button>
        </div>
      )}

      {/* Filter Underline Tabs + Pill Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6DEC8] dark:border-zinc-800 pb-3">
        <div className="flex items-center gap-6 overflow-x-auto text-sm">
          {['all', 'upcoming', 'active', 'draft', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`capitalize pb-2 whitespace-nowrap font-semibold transition-colors border-b-2 ${
                statusFilter === status
                  ? 'text-[#222222] dark:text-white border-[#FF385C] dark:border-white'
                  : 'text-[#6B655E] dark:text-zinc-400 border-transparent hover:text-[#222222] dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#6B655E] absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search your trips..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-full border border-[#E5DEC9] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] w-full sm:w-56 shadow-sm"
          />
        </div>
      </div>

      {/* Photo-First Saved Trip Cards (Airbnb Trips Grid Style) */}
      {isLoading ? (
        <div className="py-24 text-center text-xs text-[#6B655E] flex flex-col items-center gap-2">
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
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#EFE8DA] dark:bg-zinc-800 border border-[#EAE3D5] dark:border-zinc-800 shadow-[0_8px_22px_rgba(28,25,23,0.06)] group-hover:shadow-[0_14px_30px_rgba(28,25,23,0.12)] transition-shadow duration-300">
                <img
                  src={getCoverImage(trip)}
                  alt={trip.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-[#FFFDF9]/95 dark:bg-zinc-900/90 text-[#222222] dark:text-white text-[11px] font-semibold capitalize shadow-sm">
                    {trip.status}
                  </span>
                  <button
                    type="button"
                    onClick={e => handleRequestDeleteTrip(e, trip)}
                    aria-label={`Delete ${trip.title}`}
                    className="p-2 rounded-full bg-black/30 hover:bg-[#FF385C] backdrop-blur-sm text-white transition-colors"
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
                  <span className="text-xs font-medium text-[#6B655E] dark:text-zinc-400 shrink-0">
                    {trip.duration_days} days
                  </span>
                </div>
                <p className="text-xs text-[#6B655E] dark:text-zinc-400">
                  {trip.origin.name} &rarr; {trip.destinations.map(d => d.name).join(', ')} &middot; {trip.start_date}
                </p>
                <p className="pt-1 text-sm text-[#222222] dark:text-zinc-100">
                  <span className="font-semibold">
                    {trip.currency === 'INR' ? '₹' : '$'}
                    {trip.total_budget?.toLocaleString()}
                  </span>{' '}
                  <span className="text-xs text-[#6B655E] dark:text-zinc-400">
                    budget &middot; {trip.travelers_count} guest(s)
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center space-y-4 rounded-3xl bg-white dark:bg-zinc-900 border border-[#EAE3D5] dark:border-zinc-800">
          <Compass className="w-8 h-8 text-[#FF385C] mx-auto" />
          <h3 className="text-lg font-bold text-[#222222] dark:text-white">No trips booked yet</h3>
          <p className="text-sm text-[#6B655E] dark:text-zinc-400 max-w-sm mx-auto">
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

      {/* Saved Destinations Wishlist Sync */}
      {savedDestinations.length > 0 && (
        <div className="pt-6 border-t border-[#E6DEC8] dark:border-zinc-800 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#222222] dark:text-white flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#FF385C] fill-[#FF385C]" />
                <span>Saved Destinations</span>
              </h2>
              <p className="text-xs text-[#6B655E] dark:text-zinc-400 mt-0.5">
                Shortlisted from Explore — launch any destination directly into your itinerary builder.
              </p>
            </div>
            <Link
              to="/#destinations"
              className="text-xs font-semibold text-[#FF385C] hover:underline shrink-0"
            >
              Browse more &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {savedDestinations.map(dest => (
              <div
                key={dest.id}
                onClick={() =>
                  navigate(
                    `/trips/new?dest_name=${encodeURIComponent(dest.name)}&lat=${dest.coordinates.lat}&lng=${dest.coordinates.lng}&country=${encodeURIComponent(dest.country)}`
                  )
                }
                className="group cursor-pointer rounded-2xl bg-white dark:bg-zinc-900 border border-[#EAE3D5] dark:border-zinc-800 overflow-hidden shadow-[0_6px_20px_rgba(28,25,23,0.04)] hover:shadow-[0_12px_28px_rgba(28,25,23,0.09)] transition-all"
              >
                <div className="relative aspect-[16/10] bg-[#EFE8DA] dark:bg-zinc-800">
                  <img
                    src={dest.imageUrl}
                    alt={`${dest.name}, ${dest.region}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <button
                    type="button"
                    onClick={e => handleRemoveSavedDestination(e, dest.id)}
                    aria-label={`Remove ${dest.name} from wishlist`}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 dark:bg-zinc-900/90 text-[#FF385C] shadow-sm hover:scale-110 transition-transform"
                  >
                    <Heart className="w-3.5 h-3.5 fill-[#FF385C]" />
                  </button>
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#222222] dark:text-white leading-tight">
                      {dest.name}
                    </h3>
                    <span className="text-[11px] text-[#6B655E] dark:text-zinc-400">
                      ₹{dest.budgetPerDay.toLocaleString()}/day est. &middot; {dest.recommendedDays}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#FF385C] shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Trip Confirmation Modal */}
      {pendingDeleteTrip && (
        <div
          onClick={() => !isDeleting && setPendingDeleteTrip(null)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-trip-title"
            onClick={e => e.stopPropagation()}
            className="max-w-sm w-full rounded-3xl bg-white dark:bg-zinc-900 border border-[#EAE3D5] dark:border-zinc-800 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.25)] space-y-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-red-50 dark:bg-red-950/40 text-[#FF385C] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 id="delete-trip-title" className="text-lg font-bold text-[#222222] dark:text-white">
                Delete this trip?
              </h3>
              <p className="text-xs text-[#6B655E] dark:text-zinc-400 leading-relaxed">
                This will permanently remove <strong className="text-[#222222] dark:text-white">{pendingDeleteTrip.title}</strong> and its generated itinerary, expenses, and notes.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPendingDeleteTrip(null)}
                className="px-4 py-2 rounded-full border border-[#E5DEC9] dark:border-zinc-700 text-xs font-semibold text-[#222222] dark:text-zinc-200 hover:bg-[#FAF6EE] dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete trip'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
