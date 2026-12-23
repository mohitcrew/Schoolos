import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Users,
  GraduationCap,
  Briefcase,
  Eye,
  EyeOff,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_WORKSPACES = [
  {
    key: 'admin',
    role: 'Principal / Admin',
    email: 'admin@schoolos.edu',
    icon: ShieldCheck,
    features: ['Campus governance', 'CMS & Audit Logs', 'Fees & Agent Approvals'],
  },
  {
    key: 'teacher',
    role: 'Senior Teacher',
    email: 'teacher@schoolos.edu',
    icon: BookOpen,
    features: ['Student 360', 'Daily Roll Call', 'Assignments & Drafts'],
  },
  {
    key: 'parent',
    role: 'Parent Portal',
    email: 'parent@schoolos.edu',
    icon: Users,
    features: ['Linked children', 'Grade 4 & 12 MPC demo', 'Fee info & payment'],
  },
  {
    key: 'student',
    role: 'Student Portal',
    email: 'student@schoolos.edu',
    icon: GraduationCap,
    features: ['Grade 12 MPC profile', 'Attendance', 'Homework'],
  },
  {
    key: 'staff',
    role: 'Ops Staff',
    email: 'staff@schoolos.edu',
    icon: Briefcase,
    features: ['Admissions Leads Desk', 'Fee Counter', 'Reconciliation'],
  },
];

export function roleHomePath(role) {
  switch (role) {
    case 'ADMIN':
      return '/portal/admin';
    case 'TEACHER':
      return '/portal/teacher';
    case 'PARENT':
      return '/portal/parent';
    case 'STUDENT':
      return '/portal/student';
    case 'STAFF':
      return '/portal/staff';
    default:
      return '/portal/teacher';
  }
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const [searchParams] = useSearchParams();
  const portalParam = (searchParams.get('portal') || '').toLowerCase();

  const [selectedDemo, setSelectedDemo] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign In | SchoolOS';
    if (portalParam) {
      const match = DEMO_WORKSPACES.find((w) => w.key === portalParam);
      if (match) {
        setSelectedDemo(match.key);
        setEmail(match.email);
      }
    }
  }, [portalParam]);

  const handleSelectDemo = (workspace) => {
    setError('');
    setSelectedDemo(workspace.key);
    setEmail(workspace.email);
    const devDemoPwd = import.meta.env.VITE_DEMO_PASSWORD || '';
    if (devDemoPwd) {
      setPassword(devDemoPwd);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your campus email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      navigate(roleHomePath(user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials or authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeDemoObj = DEMO_WORKSPACES.find((w) => w.key === selectedDemo);

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      {/* Minimal Top Navigation */}
      <header className="border-b border-brand-dark/10 bg-surface-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl h-14 sm:h-16 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 focus:outline-none shrink-0">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
            <span className="text-lg sm:text-xl font-bold tracking-tight text-brand-dark">
              SchoolOS<span className="text-blue-sky">.</span>
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-dark/12 bg-surface-card px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-brand-dark hover:border-brand-accent hover:text-brand-accent shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Site
          </Link>
        </div>
      </header>

      {/* Main Split-Screen Auth Layout */}
      <main className="flex-1 flex items-start lg:items-center py-5 sm:py-8 lg:py-10">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {/* Hero + Selectable Demo Workspaces (2nd on mobile/tablet, 1st on desktop) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="order-2 lg:order-1 lg:col-span-7 rounded-[1.5rem] lg:rounded-[1.75rem] bg-surface-obsidian p-5 sm:p-7 lg:p-8 text-white flex flex-col justify-between border border-white/15"
            >
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-accent-dark-ui">
                  <Sparkles className="h-3.5 w-3.5" />
                  5-ROLE CAMPUS PORTAL · MERN
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tighter leading-[1.06]">
                  One canonical graph for{' '}
                  <span className="text-accent-dark-ui">Classes 1 to 12.</span>
                </h1>
                <p className="text-xs sm:text-sm leading-relaxed text-white/75 max-w-xl">
                  Centralized JWT authentication with server-enforced RBAC across Admin, Teacher,
                  Parent, Student, and Staff portals.
                </p>
              </div>

              <div className="mt-7 space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Explore SchoolOS Demo Workspaces.
                  </h2>
                  <p className="text-xs text-white/65">
                    Experience the platform using dedicated role-based demonstration accounts.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {DEMO_WORKSPACES.map((ws, idx) => {
                    const active = selectedDemo === ws.key;
                    const Icon = ws.icon;
                    const isLast = idx === DEMO_WORKSPACES.length - 1;
                    return (
                      <button
                        key={ws.key}
                        type="button"
                        onClick={() => handleSelectDemo(ws)}
                        className={`rounded-2xl border p-3.5 text-left transition-colors ${
                          isLast ? 'sm:col-span-2 lg:col-span-1' : ''
                        } ${
                          active
                            ? 'border-accent-dark-ui bg-white/15'
                            : 'border-white/15 bg-white/5 hover:bg-white/10 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Icon className="h-4 w-4 text-accent-dark-ui shrink-0" />
                          {active && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-accent-dark-ui px-2 py-0.5 text-[9px] font-mono font-bold text-brand-dark">
                              <Check className="h-2.5 w-2.5" />
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="mt-2 text-xs font-bold text-white">{ws.role}</div>
                        <ul className="mt-1.5 space-y-0.5 text-[10px] text-white/70">
                          {ws.features.map((f) => (
                            <li key={f}>· {f}</li>
                          ))}
                        </ul>
                        <div className="mt-2 text-[10px] font-mono text-accent-dark-ui">
                          {active ? 'Ready to sign in →' : 'Select Demo Workspace'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            {/* Authentication Panel (1st on mobile/tablet, 2nd on desktop) */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="order-1 lg:order-2 lg:col-span-5 rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-5 sm:p-7 lg:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="text-lg font-bold tracking-tight text-brand-dark">
                  SchoolOS<span className="text-blue-sky">.</span>
                </div>

                <h2 className="mt-4 text-2xl font-bold tracking-tight text-brand-dark">
                  Sign in to your campus workspace.
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-brand-dark/60">
                  Sign in with your campus credentials or select a demonstration workspace.
                </p>

                {activeDemoObj && (
                  <div className="mt-4 rounded-2xl bg-accent-soft px-4 py-2.5 text-xs text-brand-dark flex items-center justify-between gap-2">
                    <span>
                      Demo selected: <strong>{activeDemoObj.role}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDemo(null);
                        setEmail('');
                        setPassword('');
                      }}
                      className="text-[11px] font-bold text-brand-accent hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                )}

                {error && (
                  <div className="mt-4 rounded-2xl border border-red-600/20 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55 mb-1.5">
                      Campus Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@schoolos.edu"
                      className="w-full rounded-xl sm:rounded-2xl border border-brand-dark/12 bg-surface-card px-4 py-3 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-brand-dark/55">
                        Password
                      </label>
                      <Link
                        to="/help"
                        className="text-[11px] font-semibold text-brand-accent hover:underline"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl sm:rounded-2xl border border-brand-dark/12 bg-surface-card pl-4 pr-11 py-3 text-sm text-brand-dark focus:outline-none focus:border-brand-accent"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-dark/50 hover:text-brand-dark"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-brand-accent px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-blue-rich disabled:opacity-60"
                  >
                    {submitting ? 'Authenticating...' : 'Sign In to Workspace'}
                  </button>
                </form>
              </div>

              {/* Security Footer */}
              <div className="mt-6 pt-4 border-t border-brand-dark/8 flex items-center gap-2 text-[11px] font-mono text-brand-dark/55">
                <ShieldCheck className="h-4 w-4 text-brand-accent shrink-0" />
                <span>JWT-secured · 5-Role RBAC · /api/v1</span>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
