import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowUpRight, LogOut, Globe, UserCircle2, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { roleHomePath } from '../pages/LoginPage';

export default function Navbar({ navItems }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  const MAX_VISIBLE = 5;
  const primaryItems = navItems.length > MAX_VISIBLE ? navItems.slice(0, MAX_VISIBLE) : navItems;
  const overflowItems = navItems.length > MAX_VISIBLE ? navItems.slice(MAX_VISIBLE) : [];
  const overflowActive = overflowItems.some((item) => location.pathname === item.path);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const profilePath = `${roleHomePath(user?.role)}/profile`;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 print:hidden ${
          scrolled
            ? 'bg-brand-cream/85 backdrop-blur-xl border-b border-brand-dark/10'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl h-16 flex items-center justify-between gap-4">
          <Link
            to={navItems[0]?.path || '/'}
            className="flex items-center gap-2.5 text-left focus:outline-none shrink-0"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
            <span className="text-lg font-bold tracking-tight text-brand-dark">
              SchoolOS<span className="text-brand-accent">.</span>
            </span>
          </Link>

          {/* Desktop Navigation — primary links + clean More dropdown (zero horizontal scroll) */}
          <nav className="hidden lg:flex items-center gap-1">
            {primaryItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-brand-accent text-white'
                      : 'text-brand-dark/70 hover:text-brand-dark hover:bg-surface-tint'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {overflowItems.length > 0 && (
              <div className="relative" ref={moreRef}>
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  aria-expanded={moreOpen}
                  aria-haspopup="menu"
                  className={`inline-flex items-center gap-1 shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    overflowActive || moreOpen
                      ? 'bg-brand-accent text-white'
                      : 'text-brand-dark/70 hover:text-brand-dark hover:bg-surface-tint'
                  }`}
                >
                  More ({overflowItems.length})
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      moreOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {moreOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.14 }}
                      role="menu"
                      className="absolute left-0 mt-2 w-56 rounded-2xl border border-brand-dark/10 bg-surface-card p-1.5 shadow-xl z-50"
                    >
                      {overflowItems.map((item) => {
                        const active = location.pathname === item.path;
                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            role="menuitem"
                            onClick={() => setMoreOpen(false)}
                            className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                              active
                                ? 'bg-brand-accent text-white'
                                : 'text-brand-dark/80 hover:bg-surface-tint hover:text-brand-dark'
                            }`}
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </nav>

          {/* Desktop User Pill + Public Site + Profile + Sign Out */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              title="View Public Website"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/10 bg-surface-card px-3 py-1.5 text-[11px] font-bold text-brand-dark/75 transition-colors hover:border-brand-accent hover:text-brand-accent"
            >
              <Globe className="h-3.5 w-3.5" />
              Public Site
            </Link>
            <Link
              to={profilePath}
              className="flex items-center gap-2 rounded-full border border-brand-dark/10 bg-surface-card pl-3 pr-2 py-1 text-right transition-colors hover:border-brand-accent"
            >
              <div>
                <div className="text-xs font-semibold text-brand-dark leading-tight">
                  {user?.name}
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                  {user?.role}
                </div>
              </div>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-accent text-[10px] font-bold text-white">
                {initials}
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-dark/10 bg-surface-card text-brand-dark/70 transition-colors hover:border-brand-accent hover:text-brand-accent"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full border border-brand-dark/10 bg-surface-card text-brand-dark"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-brand-cream p-5 lg:hidden overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-brand-dark/10">
                <span className="text-xl font-bold tracking-tight text-brand-dark">
                  SchoolOS<span className="text-brand-accent">.</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-dark/12 bg-surface-card text-brand-dark"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate(profilePath);
                }}
                className="w-full mt-5 flex items-center gap-3.5 rounded-[1.5rem] border border-brand-dark/10 bg-surface-card p-4 text-left"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-accent text-sm font-bold text-white">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-brand-accent">
                    {user?.role} · Tap for Profile
                  </div>
                  <div className="truncate text-sm font-bold text-brand-dark">{user?.name}</div>
                  <div className="break-all text-xs text-brand-dark/60">{user?.email}</div>
                </div>
                <UserCircle2 className="h-4 w-4 shrink-0 text-brand-dark/40" />
              </button>

              <nav className="mt-6 divide-y divide-brand-dark/10">
                {navItems.map((item, idx) => {
                  const active = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        navigate(item.path);
                      }}
                      className="w-full flex items-center justify-between py-3.5 text-left"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-xs font-mono text-brand-dark/40">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`text-base font-bold tracking-tight ${
                            active ? 'text-brand-accent' : 'text-brand-dark'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      {active ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-brand-dark/40" />
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6 space-y-2.5">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center gap-2 rounded-full border border-brand-dark/12 bg-surface-card px-5 py-3 text-xs font-bold text-brand-dark"
              >
                <Globe className="h-4 w-4 text-brand-accent" />
                View Public Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-surface-obsidian px-5 py-3.5 text-xs font-bold text-white"
              >
                <LogOut className="h-4 w-4 text-accent-dark-ui" />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
