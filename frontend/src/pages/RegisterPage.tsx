import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleSignInButton } from '../components/auth/GoogleSignInButton';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || '';
  const redirectTarget = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/dashboard';

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasMinLen = password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasDigit = /\d/.test(password);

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
      navigate(redirectTarget, { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#FBF8F3] dark:bg-[#0F0F10] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center transition-colors">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#EAE3D5] dark:border-zinc-800 shadow-[0_14px_42px_rgba(28,25,23,0.08)] bg-white dark:bg-zinc-900">
        {/* Left Travel Photo Frame */}
        <div className="hidden lg:block lg:col-span-5 relative bg-zinc-900">
          <img
            src="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85"
            alt="Kerala Backwaters"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-8 text-white">
            <p className="text-xs font-medium text-white/80">Alleppey, Kerala</p>
            <h2 className="text-xl font-bold mt-1 leading-snug">
              Build collaborative journeys with friends and keep every rupee organized.
            </h2>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#222222] dark:text-white">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-[#6B655E] dark:text-zinc-400">
              Continue instantly with Google or register with email.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* Direct Google Sign-Up */}
          <GoogleSignInButton
            mode="signup"
            onSuccess={() => navigate(redirectTarget, { replace: true })}
            onError={msg => setErrorMsg(msg)}
          />

          <div className="relative flex items-center py-0.5">
            <div className="flex-grow border-t border-[#EAE3D5] dark:border-zinc-800" />
            <span className="shrink mx-3 text-[11px] font-medium uppercase tracking-wider text-[#6B655E] dark:text-zinc-400">
              or with email
            </span>
            <div className="flex-grow border-t border-[#EAE3D5] dark:border-zinc-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-300 mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Raj Sharma"
                  className="w-full px-4 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-300 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="rajsharma"
                  className="w-full px-4 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-300 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="raj@example.in"
                className="w-full px-4 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#222222] dark:text-zinc-300 mb-1.5">
                Password (8+ characters)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-[#DDDDDD] dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm text-[#222222] dark:text-white focus:outline-none focus:border-[#222222] dark:focus:border-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#717171] hover:text-[#222222] dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px]">
                  {[
                    { ok: hasMinLen, label: '8+ characters' },
                    { ok: hasLetter, label: 'At least 1 letter' },
                    { ok: hasDigit, label: 'At least 1 number' },
                  ].map(rule => (
                    <span
                      key={rule.label}
                      className={`inline-flex items-center gap-1 font-medium ${
                        rule.ok ? 'text-[#008A05] dark:text-emerald-400' : 'text-[#717171] dark:text-zinc-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{rule.label}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Creating account...' : 'Create account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-[#EBEBEB] dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#717171] dark:text-zinc-400">
            <div>
              Already have an account?{' '}
              <Link
                to={rawRedirect ? `/login?redirect=${encodeURIComponent(rawRedirect)}` : '/login'}
                className="font-semibold text-[#222222] dark:text-white underline"
              >
                Sign in
              </Link>
            </div>
            <div className="flex items-center gap-1.5 text-[#008A05] dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Argon2id protected</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
