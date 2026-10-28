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
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 sm:px-6">
      <div className="max-w-md w-full p-8 sm:p-10 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-lg text-center space-y-6">
        <div className="flex justify-center mb-2">
          <BrandLogo size="lg" />
        </div>

        <div>
          <h2 className="text-2xl font-black text-tripmind-charcoal-900 dark:text-white">
            Join Shared Trip
          </h2>
          <p className="text-xs font-semibold text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400 mt-1 max-w-xs mx-auto">
            You have been invited to collaborate on a trip itinerary in TripMind AI.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-tripmind-coral/10 border border-tripmind-coral/20 text-tripmind-coral text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {user ? (
          <button
            onClick={handleJoin}
            disabled={isJoining}
            className="w-full py-3.5 rounded-full bg-tripmind-yellow text-tripmind-charcoal-950 font-black text-xs tracking-wide shadow-gold-glow hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <span>{isJoining ? 'Joining...' : 'Accept Invitation & Open Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-tripmind-charcoal-500">
              Please sign in or create an account to join this trip.
            </p>
            <Link
              to={`/login?redirect=/join/${token}`}
              className="w-full py-3 rounded-full bg-tripmind-charcoal-900 text-white font-black text-xs block text-center hover:scale-[1.02] transition-all"
            >
              Sign In to Continue
            </Link>
          </div>
        )}

        <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-tripmind-forest dark:text-emerald-400 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Role-Based Collaboration Security</span>
        </div>
      </div>
    </div>
  );
};
