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
    if (statusFilter === 'all') return true;
    return t.status === statusFilter;
  });

  const totalBudgetManaged = trips.reduce((acc, t) => acc + (t.total_budget || 0), 0);
  const totalDays = trips.reduce((acc, t) => acc + (t.duration_days || 0), 0);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome & Stats Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-teal-900 to-slate-900 text-white shadow-xl shadow-teal-950/20 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Travel Command Center
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-3 tracking-tight">
              Welcome back, {user?.full_name || user?.username || 'Traveler'}
            </h1>
            <p className="text-xs sm:text-sm text-teal-100/70 mt-1 max-w-xl">
              Manage your verified multi-agent travel plans, review day-by-day schedules, and collaborate with your group.
            </p>
          </div>

          <Link
            to="/trips/new"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Plan New Trip</span>
          </Link>
        </div>

        {/* Quick Stats Grid */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-teal-800/40 text-xs">
          <div>
            <span className="text-teal-300/80 font-medium">Total Trips</span>
            <div className="text-xl sm:text-2xl font-black mt-0.5">{trips.length}</div>
          </div>
          <div>
            <span className="text-teal-300/80 font-medium">Verified Days</span>
            <div className="text-xl sm:text-2xl font-black mt-0.5">{totalDays}</div>
          </div>
          <div>
            <span className="text-teal-300/80 font-medium">Budget Managed</span>
            <div className="text-xl sm:text-2xl font-black mt-0.5">${totalBudgetManaged.toLocaleString()}</div>
          </div>
          <div>
            <span className="text-teal-300/80 font-medium">System Status</span>
            <div className="text-sm font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Agents Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold">
          {['all', 'upcoming', 'active', 'draft', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                statusFilter === status
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400 font-medium">
          Showing {filteredTrips.length} of {trips.length} trips
        </span>
      </div>

      {/* Trips Grid */}
      {isLoading ? (
        <div className="py-20 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
          <Compass className="w-6 h-6 animate-spin text-teal-600" />
          <span>Loading your journeys...</span>
        </div>
      ) : filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map(trip => (
            <div
              key={trip.id}
              onClick={() => navigate(`/trips/${trip.id}`)}
              className="group p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/50 dark:border-teal-800/40">
                    {trip.status}
                  </span>
                  <button
                    onClick={e => handleDeleteTrip(e, trip.id)}
                    className="p-1 rounded-lg text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                    title="Delete trip"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-teal-600 transition-colors line-clamp-1">
                  {trip.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-teal-500" />
                  <span>
                    {trip.origin.name} → {trip.destinations.map(d => d.name).join(', ')}
                  </span>
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{trip.duration_days} days</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{trip.travelers_count} travelers</span>
                  </div>
                  <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    <span>${trip.total_budget?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs text-teal-600 dark:text-teal-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                <span>View Itinerary</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center max-w-sm mx-auto p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center mx-auto mb-3">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No trips found</h3>
          <p className="text-xs text-slate-400 mt-1 mb-5">
            You haven't created any trips in this status category yet.
          </p>
          <Link
            to="/trips/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Trip</span>
          </Link>
        </div>
      )}
    </div>
  );
};
