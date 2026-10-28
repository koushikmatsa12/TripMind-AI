import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/brand/BrandLogo';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await register({
        email,
        username,
        full_name: fullName,
        password,
      });
      navigate('/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 p-8 sm:p-10 rounded-3xl bg-white dark:bg-tripmind-charcoal-900 border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800 shadow-warm-lg">
        <div className="text-center">
          <div className="flex justify-center mb-3">
            <BrandLogo size="lg" />
          </div>
          <h2 className="text-2xl font-black text-tripmind-charcoal-900 dark:text-white">
            Create Your Account
          </h2>
          <p className="mt-1.5 text-xs font-semibold text-tripmind-charcoal-500 dark:text-tripmind-charcoal-400">
            Join TripMind AI to build verified, collaborative travel plans
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-tripmind-coral/10 border border-tripmind-coral/20 text-tripmind-coral text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-tripmind-charcoal-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
              Username
            </label>
            <div className="relative">
              <span className="text-xs text-tripmind-charcoal-400 absolute left-3.5 top-3.5 font-bold">@</span>
              <input
                type="text"
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="alexmorgan"
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-tripmind-charcoal-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-tripmind-charcoal-800 dark:text-tripmind-charcoal-200 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-tripmind-charcoal-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-tripmind-ivory-300 dark:border-tripmind-charcoal-700 bg-tripmind-ivory/50 dark:bg-tripmind-charcoal-800 text-xs font-semibold text-tripmind-charcoal-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-tripmind-yellow"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3.5 rounded-full bg-tripmind-yellow text-tripmind-charcoal-950 font-black text-xs tracking-wide shadow-gold-glow hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-tripmind-ivory-200 dark:border-tripmind-charcoal-800 text-center text-xs text-tripmind-charcoal-500">
          <span>Already have an account? </span>
          <Link to="/login" className="font-bold text-tripmind-charcoal-900 dark:text-tripmind-yellow hover:underline">
            Sign in
          </Link>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-tripmind-forest dark:text-emerald-400 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Argon2id Salted Hashes • Private User Credentials</span>
        </div>
      </div>
    </div>
  );
};
