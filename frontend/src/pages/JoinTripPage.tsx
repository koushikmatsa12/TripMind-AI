import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Compass, Users, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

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
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-6">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 flex items-center justify-center mx-auto shadow-sm">
          <Users className="w-6 h-6" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Join Shared Trip</h2>
          <p className="text-xs text-slate-400 mt-1">
            You have been invited to collaborate on a trip itinerary in TripMind AI.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 text-xs">
            {errorMsg}
          </div>
        )}

        {user ? (
          <button
            onClick={handleJoin}
            disabled={isJoining}
            className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <span>{isJoining ? 'Joining...' : 'Accept Invitation & Open Trip'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">Please sign in or create an account to join this trip.</p>
            <Link
              to={`/login?redirect=/join/${token}`}
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs shadow-sm block text-center"
            >
              Sign In to Continue
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
