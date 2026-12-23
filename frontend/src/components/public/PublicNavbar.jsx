import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ChevronDown, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { roleHomePath } from '../../pages/LoginPage';

const NAV_LINKS = [
  { path: '/academics', label: 'Academics' },
  { path: '/faculty', label: 'Faculty' },
  { path: '/campus-life', label: 'Campus Life' },
  { path: '/about', label: 'About Us' },
];

const PORTAL_ITEMS = [
  { label: 'Student Portal', to: '/login?portal=student', meta: 'Timetable & Homework' },
  { label: 'Parent Portal', to: '/login?portal=parent', meta: 'Children & Fee Pay' },
  { label: 'Teacher Portal', to: '/login?portal=teacher', meta: 'Roll Call & Grading' },
  { label: 'Staff Portal', to: '/login?portal=staff', meta: 'Admissions & Counter' },
  { label: 'Admin Portal', to: '/login?portal=admin', meta: 'Campus Governance' },
];

export default function PublicNavbar() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginDropdown, setLoginDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setLoginDropdown(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-brand-cream/90 backdrop-blur-xl border-b border-brand-dark/10'
            : 'bg-brand-cream/60 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0 focus:outline-none">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
            <span className="text-xl font-bold tracking-tight text-brand-dark">
              SchoolOS<span className="text-blue-sky">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5">
            {NAV_LINKS.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-accent-soft text-brand-accent'
                      : 'text-brand-dark/70 hover:text-brand-dark hover:bg-surface-tint'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden xl:flex items-center gap-2 shrink-0">
            <Link
              to="/book-demo"
              className="rounded-full border border-brand-dark/15 bg-surface-card px-4 py-2 text-xs font-bold text-brand-dark transition-colors hover:border-brand-accent hover:text-brand-accent whitespace-nowrap"
            >
              Book a Demo
            </Link>

            {user ? (
              <Link
                to={roleHomePath(user.role)}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold text-white hover:bg-blue-rich whitespace-nowrap"
              >
                My Portal ({user.role})
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setLoginDropdown((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-blue-rich"
                >
                  Login
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      loginDropdown ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {loginDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 mt-2 w-60 rounded-2xl border border-brand-dark/10 bg-surface-card/95 p-1.5 shadow-xl backdrop-blur-xl z-50"
                    >
                      {PORTAL_ITEMS.map((p) => (
                        <Link
                          key={p.to}
                          to={p.to}
                          onClick={() => setLoginDropdown(false)}
                          className="block rounded-xl px-3 py-2 hover:bg-surface-tint transition-colors"
                        >
                          <div className="text-xs font-bold text-brand-dark">{p.label}</div>
                          <div className="text-[10px] font-mono text-brand-dark/55">{p.meta}</div>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Tablet / Mobile Menu Button */}
          <div className="flex xl:hidden items-center gap-2">
            <Link
              to="/book-demo"
              className="hidden sm:inline-flex rounded-full bg-brand-accent px-4 py-2 text-xs font-bold text-white"
            >
              Book a Demo
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-dark/10 bg-surface-card text-brand-dark"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Full-Screen Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-brand-cream p-5 xl:hidden overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-brand-dark/10">
                <span className="text-xl font-bold tracking-tight text-brand-dark">
                  SchoolOS<span className="text-blue-sky">.</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-dark/12 bg-surface-card"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-4 divide-y divide-brand-dark/10">
                {[...NAV_LINKS, { path: '/book-demo', label: 'Book a Demo' }].map((item, idx) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(item.path);
                    }}
                    className="w-full flex items-center justify-between py-3 text-left"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="text-xs font-mono text-brand-dark/40">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`text-base font-bold ${
                          location.pathname === item.path ? 'text-brand-accent' : 'text-brand-dark'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-brand-dark/40" />
                  </button>
                ))}
              </nav>

              <div className="mt-5 pt-4 border-t border-brand-dark/10 space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
                  Portal Access
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PORTAL_ITEMS.slice(0, 4).map((p) => (
                    <Link
                      key={p.to}
                      to={p.to}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl border border-brand-dark/10 bg-surface-card px-3 py-2.5 text-xs font-bold text-brand-dark"
                    >
                      {p.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <Link
              to={user ? roleHomePath(user.role) : '/login'}
              onClick={() => setMobileOpen(false)}
              className="mt-6 w-full text-center rounded-full bg-brand-accent px-5 py-3.5 text-xs font-bold text-white"
            >
              {user ? `Open ${user.role} Portal` : 'Portal Sign In'}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
