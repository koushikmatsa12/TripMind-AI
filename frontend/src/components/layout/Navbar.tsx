import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Moon, Sun, Plus, LogOut, User as UserIcon, Menu, X, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { BrandLogo } from '../brand/BrandLogo';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        isLandingPage
          ? 'bg-tripmind-yellow/95 dark:bg-tripmind-charcoal-950/95 backdrop-blur-md border-b border-tripmind-yellow-600/20 dark:border-tripmind-charcoal-800'
          : 'bg-tripmind-ivory/90 dark:bg-tripmind-charcoal-900/90 backdrop-blur-md border-b border-tripmind-ivory-300 dark:border-tripmind-charcoal-800'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <BrandLogo
          size="md"
          variant={isLandingPage ? 'light-on-yellow' : 'full'}
        />

        {/* Desktop Centered Links */}
        <nav className="hidden lg:flex items-center gap-7">
          <button
            onClick={() => scrollToSection('destinations')}
            className="text-sm font-semibold tracking-wide text-tripmind-charcoal-800 dark:text-tripmind-charcoal-100 hover:text-tripmind-coral transition-colors"
          >
            Destinations
          </button>
          <button
            onClick={() => scrollToSection('studio')}
            className="text-sm font-semibold tracking-wide text-tripmind-charcoal-800 dark:text-tripmind-charcoal-100 hover:text-tripmind-coral transition-colors flex items-center gap-1"
          >
            <span>Live Studio</span>
            <span className="w-1.5 h-1.5 rounded-full bg-tripmind-coral animate-pulse" />
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="text-sm font-semibold tracking-wide text-tripmind-charcoal-800 dark:text-tripmind-charcoal-100 hover:text-tripmind-coral transition-colors"
          >
            How It Works
          </button>
          <button
            onClick={() => scrollToSection('agents')}
            className="text-sm font-semibold tracking-wide text-tripmind-charcoal-800 dark:text-tripmind-charcoal-100 hover:text-tripmind-coral transition-colors"
          >
            AI Agents
          </button>
          <button
            onClick={() => scrollToSection('architecture')}
            className="text-sm font-semibold tracking-wide text-tripmind-charcoal-800 dark:text-tripmind-charcoal-100 hover:text-tripmind-coral transition-colors"
          >
            About & Trust
          </button>

          {user && (
            <Link
              to="/dashboard"
              className="text-sm font-semibold tracking-wide text-tripmind-charcoal-800 dark:text-tripmind-charcoal-100 hover:text-tripmind-coral transition-colors"
            >
              Dashboard
            </Link>
          )}
        </nav>

        {/* Right Action Items */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-full border border-tripmind-charcoal-900/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 text-tripmind-charcoal-900 dark:text-tripmind-charcoal-100 transition-all"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-tripmind-yellow" />
            ) : (
              <Moon className="w-4 h-4 text-tripmind-charcoal-900" />
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-2 border-tripmind-charcoal-900 dark:border-tripmind-charcoal-200 text-tripmind-charcoal-900 dark:text-tripmind-charcoal-100 text-xs font-bold hover:bg-tripmind-charcoal-900 hover:text-white dark:hover:bg-white dark:hover:text-tripmind-charcoal-900 transition-all"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>{user.username}</span>
              </Link>
              <Link
                to="/trips/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-tripmind-charcoal-900 text-white dark:bg-tripmind-yellow dark:text-tripmind-charcoal-950 text-xs font-black tracking-wide shadow-warm-sm hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Plan Your Trip</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-full text-tripmind-charcoal-700 dark:text-tripmind-charcoal-400 hover:text-tripmind-coral transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-bold text-tripmind-charcoal-900 dark:text-tripmind-charcoal-100 hover:underline transition-all"
              >
                Sign In
              </Link>
              <Link
                to="/trips/new"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border-2 border-tripmind-charcoal-900 dark:border-tripmind-charcoal-100 text-tripmind-charcoal-900 dark:text-tripmind-charcoal-100 text-xs font-black tracking-wide hover:bg-tripmind-charcoal-900 hover:text-white dark:hover:bg-white dark:hover:text-tripmind-charcoal-900 transition-all"
              >
                <span>Plan Your Trip</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-full border border-tripmind-charcoal-900/10 dark:border-white/10 text-tripmind-charcoal-900 dark:text-tripmind-charcoal-100"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-tripmind-yellow" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-tripmind-charcoal-900 dark:text-tripmind-charcoal-100 hover:bg-black/5"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-tripmind-yellow-600/20 dark:border-tripmind-charcoal-800 bg-tripmind-yellow dark:bg-tripmind-charcoal-950 px-4 pt-4 pb-6 space-y-4">
          <div className="flex flex-col gap-2">
            <button
              onClick={() => scrollToSection('destinations')}
              className="text-left py-2 text-sm font-bold text-tripmind-charcoal-900 dark:text-white"
            >
              Destinations
            </button>
            <button
              onClick={() => scrollToSection('studio')}
              className="text-left py-2 text-sm font-bold text-tripmind-coral dark:text-tripmind-yellow flex items-center gap-1.5"
            >
              <span>Live Studio</span>
              <span className="w-1.5 h-1.5 rounded-full bg-tripmind-coral animate-pulse" />
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="text-left py-2 text-sm font-bold text-tripmind-charcoal-900 dark:text-white"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection('agents')}
              className="text-left py-2 text-sm font-bold text-tripmind-charcoal-900 dark:text-white"
            >
              AI Agents
            </button>
            <button
              onClick={() => scrollToSection('architecture')}
              className="text-left py-2 text-sm font-bold text-tripmind-charcoal-900 dark:text-white"
            >
              About & Trust
            </button>
            {user && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-bold text-tripmind-charcoal-900 dark:text-white"
              >
                Dashboard
              </Link>
            )}
          </div>

          <div className="pt-2 border-t border-black/10 dark:border-white/10 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/trips/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center rounded-full bg-tripmind-charcoal-900 text-white font-black text-xs"
                >
                  Plan Your Trip
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 text-center text-xs font-bold text-tripmind-charcoal-700 dark:text-tripmind-charcoal-300"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-full border border-tripmind-charcoal-900 dark:border-white text-xs font-bold text-tripmind-charcoal-900 dark:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/trips/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center rounded-full bg-tripmind-charcoal-900 text-white font-black text-xs"
                >
                  Plan Your Trip
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
