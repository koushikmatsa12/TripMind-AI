import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Users, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/brand/BrandLogo';

export const JoinTripPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isJoining, setIsJoining] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleJoin = async () => {
    if (!token) return;
    setIsJoining(true);
    setErrorMsg('');
    try {
      const member = await api.joinTrip(token);
      navigate(`/trips/${member.trip_id}`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to join trip');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-[75vh] bg-[#FBF8F3] dark:bg-[#0F0F10] flex items-center justify-center py-16 px-4 sm:px-6 transition-colors">
      <div className="max-w-md w-full p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border border-[#EAE3D5] dark:border-zinc-800 shadow-[0_14px_40px_rgba(28,25,23,0.06)] text-center space-y-6">
        <div className="flex justify-center mb-2">
          <BrandLogo size="lg" />
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF7ED] dark:bg-zinc-800 border border-[#F0D9C8] dark:border-zinc-700 text-[11px] font-semibold text-[#222222] dark:text-zinc-200 mb-3">
            <Users className="w-3.5 h-3.5 text-[#FF385C]" />
            <span>Trip Invitation</span>
          </span>
          <h1 className="text-2xl font-bold text-[#222222] dark:text-white">
            Join Shared Trip
          </h1>
          <p className="text-xs text-[#6B655E] dark:text-zinc-400 mt-1.5 max-w-xs mx-auto leading-relaxed">
            You have been invited to collaborate on a trip itinerary in TripMind.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {user ? (
          <button
            onClick={handleJoin}
            disabled={isJoining}
            className="w-full py-3.5 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <span>{isJoining ? 'Joining...' : 'Accept Invitation & Open Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[#717171] dark:text-zinc-400">
              Please sign in or create an account to join this trip.
            </p>
            <Link
              to={`/login?redirect=${encodeURIComponent(`/join/${token}`)}`}
              className="w-full py-3 px-6 rounded-full bg-[#222222] hover:bg-black dark:bg-white dark:text-[#222222] text-white font-semibold text-xs block text-center transition-colors"
            >
              Sign In to Continue
            </Link>
          </div>
        )}

        <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-[#008A05] dark:text-emerald-400 font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Role-Based Collaboration Security</span>
        </div>
      </div>
    </div>
  );
};
