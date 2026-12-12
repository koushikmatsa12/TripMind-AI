import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Moon, Sun, LogOut, User as UserIcon, Menu, X, ArrowUpRight } from 'lucide-react';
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
    <header className="sticky top-0 z-50 bg-[#F8F4EC]/90 dark:bg-[#101214]/90 backdrop-blur-md border-b border-[#E5DEC9] dark:border-[#282B2E] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        {/* Editorial Brand Wordmark */}
        <BrandLogo size="md" variant="full" />

        {/* Centered Editorial Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {[
            { id: 'destinations', label: 'Destinations' },
            { id: 'studio', label: 'Field Journal' },
            { id: 'how-it-works', label: 'The Craft' },
            { id: 'agents', label: 'Specialists' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="relative py-1 text-[13px] font-medium tracking-wide text-[#3D3A34] dark:text-[#CFCAC0] hover:text-[#171715] dark:hover:text-white transition-colors after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#B84233] dark:after:bg-[#DEB868] hover:after:w-full after:transition-all after:duration-300"
            >
              {item.label}
            </button>
          ))}

          {user && (
            <Link
              to="/dashboard"
              className="relative py-1 text-[13px] font-medium tracking-wide text-[#3D3A34] dark:text-[#CFCAC0] hover:text-[#171715] dark:hover:text-white transition-colors after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#B84233] dark:after:bg-[#DEB868] hover:after:w-full after:transition-all after:duration-300"
            >
              My Trips
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center gap-4">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-full border border-[#D8D0BE] dark:border-[#2C3034] hover:border-[#171715] dark:hover:border-[#DEB868] text-[#3D3A34] dark:text-[#CFCAC0] transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#DEB868]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#D8D0BE] dark:border-[#2C3034] text-[#171715] dark:text-[#F3EFE6] text-xs font-medium hover:border-[#171715] dark:hover:border-white transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>{user.username}</span>
              </Link>
              <Link
                to="/trips/new"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] text-xs font-semibold tracking-wider uppercase hover:bg-[#B84233] dark:hover:bg-[#E7C77E] transition-colors"
              >
                <span>Plan a Journey</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 text-[#5C5953] dark:text-[#9D988E] hover:text-[#B84233] transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-[13px] font-medium text-[#3D3A34] dark:text-[#CFCAC0] hover:text-[#171715] dark:hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/trips/new"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] text-xs font-semibold tracking-wider uppercase hover:bg-[#B84233] dark:hover:bg-[#E7C77E] transition-colors"
              >
                <span>Plan a Journey</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-full border border-[#D8D0BE] dark:border-[#2C3034] text-[#171715] dark:text-[#F3EFE6]"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#DEB868]" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#171715] dark:text-[#F3EFE6]"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-[#E5DEC9] dark:border-[#282B2E] bg-[#F8F4EC] dark:bg-[#101214] px-5 pt-4 pb-6 space-y-4">
          <div className="flex flex-col gap-3">
            {[
              { id: 'destinations', label: 'Destinations' },
              { id: 'studio', label: 'Field Journal' },
              { id: 'how-it-works', label: 'The Craft' },
              { id: 'agents', label: 'Specialists' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-left py-1.5 font-serif text-xl text-[#171715] dark:text-[#F3EFE6] border-b border-[#E5DEC9]/60 dark:border-[#282B2E]"
              >
                {item.label}
              </button>
            ))}
            {user && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 font-serif text-xl text-[#171715] dark:text-[#F3EFE6] border-b border-[#E5DEC9]/60 dark:border-[#282B2E]"
              >
                My Trips
              </Link>
            )}
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            {user ? (
              <>
                <Link
                  to="/trips/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] font-semibold text-xs uppercase tracking-wider"
                >
                  Plan a Journey
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 text-center text-xs font-medium text-[#5C5953] dark:text-[#9D988E]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center border border-[#171715] dark:border-[#F3EFE6] text-xs font-medium text-[#171715] dark:text-[#F3EFE6]"
                >
                  Sign In
                </Link>
                <Link
                  to="/trips/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center bg-[#171715] text-[#F8F4EC] dark:bg-[#DEB868] dark:text-[#101214] font-semibold text-xs uppercase tracking-wider"
                >
                  Plan a Journey
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
