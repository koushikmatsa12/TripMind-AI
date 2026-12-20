import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Moon, Sun, LogOut, User as UserIcon, Menu, X, Plus, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { BrandLogo } from '../brand/BrandLogo';
import { AccountSecurityModal } from '../auth/AccountSecurityModal';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);

  const isLandingPage = location.pathname === '/';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (!isLandingPage) {
      navigate(`/#${sectionId}`);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#FBF8F3]/90 dark:bg-[#0F0F10]/95 backdrop-blur-md border-b border-[#EAE3D5] dark:border-zinc-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Clean Brand Wordmark */}
        <BrandLogo size="md" variant="full" />

        {/* Centered Pill Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {[
            { id: 'destinations', label: 'Explore' },
            { id: 'studio', label: 'Itineraries' },
            { id: 'how-it-works', label: 'How it works' },
            { id: 'agents', label: 'Features' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="px-4 py-2 rounded-full text-sm font-medium text-[#222222] dark:text-zinc-200 hover:bg-[#EFE8DA] dark:hover:bg-zinc-800 transition-colors"
            >
              {item.label}
            </button>
          ))}

          {user && (
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-full text-sm font-semibold text-[#222222] dark:text-zinc-100 hover:bg-[#EFE8DA] dark:hover:bg-zinc-800 transition-colors"
            >
              My trips
            </Link>
          )}
        </nav>

        {/* Right Controls */}
        <div className="hidden sm:flex items-center gap-2.5">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to Sunlit Light theme' : 'Switch to Dark theme'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3EDE2] hover:bg-[#EAE1D0] dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-[#E5DEC9] dark:border-zinc-700 text-[#222222] dark:text-zinc-200 text-xs font-semibold transition-all"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#D97706]" />
                <span className="hidden md:inline">Dark</span>
              </>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSecurityModalOpen(true)}
                aria-label="Account and security settings"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-xs font-semibold text-[#222222] dark:text-zinc-100 hover:shadow-md transition-shadow"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#717171]" />
                <span>{user.username}</span>
                <ShieldCheck className="w-3.5 h-3.5 text-[#008A05]" />
              </button>
              <Link
                to="/trips/new"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Start a trip</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-full text-[#717171] hover:text-[#FF385C] hover:bg-[#F7F7F7] dark:hover:bg-zinc-800 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 rounded-full text-sm font-medium text-[#222222] dark:text-zinc-200 hover:bg-[#F7F7F7] dark:hover:bg-zinc-800 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/trips/new"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#222222] hover:bg-black dark:bg-[#FF385C] dark:hover:bg-[#E00B41] text-white text-xs font-semibold transition-colors"
              >
                <span>Start a trip</span>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-full hover:bg-[#F7F7F7] dark:hover:bg-zinc-800 text-[#222222] dark:text-zinc-200"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-full hover:bg-[#F7F7F7] dark:hover:bg-zinc-800 text-[#222222] dark:text-zinc-200"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-[#EBEBEB] dark:border-zinc-800 bg-white dark:bg-[#0F0F10] px-4 pt-3 pb-5 space-y-3">
          <div className="flex flex-col gap-1">
            {[
              { id: 'destinations', label: 'Explore' },
              { id: 'studio', label: 'Itineraries' },
              { id: 'how-it-works', label: 'How it works' },
              { id: 'agents', label: 'Features' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-left px-3 py-2.5 rounded-xl text-sm font-medium text-[#222222] dark:text-zinc-200 hover:bg-[#F7F7F7] dark:hover:bg-zinc-800"
              >
                {item.label}
              </button>
            ))}
            {user && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-[#FF385C]"
              >
                My trips
              </Link>
            )}
          </div>

          <div className="pt-2 border-t border-[#EBEBEB] dark:border-zinc-800 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/trips/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center rounded-full bg-[#FF385C] text-white font-semibold text-xs"
                >
                  Start a trip
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSecurityModalOpen(true);
                  }}
                  className="w-full py-2.5 text-center rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-xs font-semibold text-[#222222] dark:text-zinc-200 flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#008A05]" />
                  <span>Account &amp; Security (@{user.username})</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full py-2 text-center text-xs font-medium text-[#717171]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-full border border-[#DDDDDD] dark:border-zinc-700 text-xs font-semibold text-[#222222] dark:text-zinc-200"
                >
                  Sign in
                </Link>
                <Link
                  to="/trips/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center rounded-full bg-[#FF385C] text-white font-semibold text-xs"
                >
                  Start a trip
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
    {securityModalOpen && (
      <AccountSecurityModal onClose={() => setSecurityModalOpen(false)} />
    )}
    </>
  );
};
