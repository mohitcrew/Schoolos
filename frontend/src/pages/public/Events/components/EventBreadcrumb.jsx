import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function EventBreadcrumb({ title }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-brand-dark/60">
      <Link to="/" className="hover:text-brand-accent font-medium">
        Home
      </Link>
      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
      <Link to="/events" className="hover:text-brand-accent font-medium">
        Events &amp; News
      </Link>
      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
      <span className="font-semibold text-brand-dark truncate max-w-xs sm:max-w-md">{title}</span>
    </nav>
  );
}
