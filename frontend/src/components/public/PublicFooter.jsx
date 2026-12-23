import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowUp, Linkedin, Facebook, Instagram } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { roleHomePath } from '../../pages/LoginPage';

export default function PublicFooter() {
  const { user } = useAuth();
  const portalTarget = user ? roleHomePath(user.role) : '/book-demo';
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-brand-dark/10 bg-surface-card pt-12 pb-8">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-10">
        {/* Brand + 4 Exact Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
              <span className="text-xl font-bold tracking-tight text-brand-dark">
                SchoolOS<span className="text-blue-sky">.</span>
              </span>
            </Link>
            <p className="text-sm font-medium text-brand-dark/80">
              A smarter way to manage education.
            </p>
            <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
              Education platform
            </span>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Explore
            </div>
            <ul className="space-y-2 text-xs text-brand-dark/75">
              <li><Link to="/about" className="hover:text-brand-accent">About Us</Link></li>
              <li><Link to="/academics" className="hover:text-brand-accent">Academics</Link></li>
              <li><Link to="/faculty" className="hover:text-brand-accent">Faculty</Link></li>
              <li><Link to="/campus-life" className="hover:text-brand-accent">Campus Life</Link></li>
              <li><Link to="/gallery" className="hover:text-brand-accent">Gallery</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Admissions
            </div>
            <ul className="space-y-2 text-xs text-brand-dark/75">
              <li><Link to="/pricing" className="hover:text-brand-accent">Pricing</Link></li>
              <li><Link to="/book-demo" className="hover:text-brand-accent">Book Demo</Link></li>
              <li><Link to="/academics/programs" className="hover:text-brand-accent">Programs</Link></li>
              <li><Link to="/faq" className="hover:text-brand-accent">FAQs</Link></li>
              <li><Link to="/contact" className="hover:text-brand-accent">Contact Us</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Quick Links
            </div>
            <ul className="space-y-2 text-xs text-brand-dark/75">
              <li><Link to="/events" className="hover:text-brand-accent">Events &amp; News</Link></li>
              <li><Link to="/facilities" className="hover:text-brand-accent">Facilities</Link></li>
              <li><Link to="/login?portal=student" className="hover:text-brand-accent">Student Portal</Link></li>
              <li><Link to="/login?portal=parent" className="hover:text-brand-accent">Parent Portal</Link></li>
              <li><Link to="/login?portal=staff" className="hover:text-brand-accent">Staff Portal</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-brand-dark/50">
              Get in Touch
            </div>
            <ul className="space-y-2 text-xs text-brand-dark/75">
              <li><Link to="/contact" className="hover:text-brand-accent">Contact School</Link></li>
              <li><Link to="/help" className="hover:text-brand-accent">Help &amp; Support</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-brand-accent">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-brand-accent">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        {/* Education, connected. Banner */}
        <div className="rounded-[1.5rem] bg-surface-obsidian p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-white/15">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              Education, connected.
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-white/75 max-w-xl">
              Bringing students, parents, teachers, and school administrators together in one place.
            </p>
          </div>
          <Link
            to={portalTarget}
            className="inline-flex items-center gap-2 rounded-full bg-accent-dark-ui px-5 py-2.5 text-xs font-bold text-brand-dark transition-opacity hover:opacity-90 shrink-0"
          >
            {user ? `Explore ${user.role} Portal` : 'Explore SchoolOS'}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Bottom Copyright + Social Icons + Back to Top */}
        <div className="pt-6 border-t border-brand-dark/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-dark/60">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <span>© {year} SchoolOS. All rights reserved.</span>
            <Link to="/privacy-policy" className="hover:text-brand-accent">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-brand-accent">Terms &amp; Conditions</Link>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-dark/12 text-brand-dark/70 transition-colors hover:border-brand-accent hover:text-brand-accent"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-dark/12 text-brand-dark/70 transition-colors hover:border-brand-accent hover:text-brand-accent"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-dark/12 text-brand-dark/70 transition-colors hover:border-brand-accent hover:text-brand-accent"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-dark/12 text-brand-dark/70 transition-colors hover:border-brand-accent hover:text-brand-accent"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
