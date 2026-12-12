import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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
    <div className="min-h-[85vh] bg-[#F8F4EC] dark:bg-[#101214] py-12 sm:py-20 px-5 sm:px-8 flex items-center">
      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 border border-[#D8D0BE] dark:border-[#2C3034] bg-[#FFFDF9] dark:bg-[#15181B]">
        {/* Left Photographic Folio (5 Cols) */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-8 bg-[#171715] text-[#F8F4EC] overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85"
            alt="Kerala Backwaters"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101214] via-[#101214]/40 to-[#101214]/60" />

          <div className="relative z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-[#DEB868]">
            9.4981° N · Alleppey Backwaters, Kerala
          </div>

          <div className="relative z-10 space-y-3">
            <p className="font-serif italic text-3xl leading-snug">
              “Collect realistic days, unhurried transit, and places worth remembering.”
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#CFCAC0]">
              TripMind Atelier · New Membership
            </p>
          </div>
        </div>

        {/* Right Registration Form (7 Cols) */}
        <div className="lg:col-span-7 p-8 sm:p-14 flex flex-col justify-center space-y-7">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B84233] dark:text-[#DEB868]">
              Begin Your Folio
            </p>
            <h1 className="font-serif text-4xl font-normal text-[#171715] dark:text-[#F3EFE6]">
              Create an <span className="italic">account.</span>
            </h1>
            <p className="text-sm text-[#5C5953] dark:text-[#9D988E] font-light">
              Save multi-day itineraries, invite travel companions, and export offline passes.
            </p>
          </div>

          {errorMsg && (
            <div className="p-4 border border-[#B84233]/40 bg-[#B84233]/5 text-[#B84233] dark:text-[#E77C6C] text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#5C5953] dark:text-[#9D988E] mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full px-0 py-2.5 bg-transparent border-b border-[#D8D0BE] dark:border-[#2C3034] focus:border-[#171715] dark:focus:border-[#DEB868] text-sm text-[#171715] dark:text-[#F3EFE6] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#5C5953] dark:text-[#9D988E] mb-2">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="aaravmehta"
                  className="w-full px-0 py-2.5 bg-transparent border-b border-[#D8D0BE] dark:border-[#2C3034] focus:border-[#171715] dark:focus:border-[#DEB868] text-sm text-[#171715] dark:text-[#F3EFE6] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#5C5953] dark:text-[#9D988E] mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="aarav@example.in"
                className="w-full px-0 py-2.5 bg-transparent border-b border-[#D8D0BE] dark:border-[#2C3034] focus:border-[#171715] dark:focus:border-[#DEB868] text-sm text-[#171715] dark:text-[#F3EFE6] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#5C5953] dark:text-[#9D988E] mb-2">
                Password (min. 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-0 py-2.5 bg-transparent border-b border-[#D8D0BE] dark:border-[#2C3034] focus:border-[#171715] dark:focus:border-[#DEB868] text-sm text-[#171715] dark:text-[#F3EFE6] focus:outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B84233] dark:hover:bg-[#E7C77E] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Creating Folio...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-5 border-t border-[#E5DEC9] dark:border-[#282B2E] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5C5953] dark:text-[#9D988E]">
            <div>
              Already a member?{' '}
              <Link
                to="/login"
                className="font-medium text-[#171715] dark:text-[#DEB868] border-b border-[#171715] dark:border-[#DEB868] pb-0.5"
              >
                Sign in
              </Link>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#34523D] dark:text-[#86B392]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Argon2id Protected</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
