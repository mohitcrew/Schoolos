import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="py-16 text-center space-y-4">
      <div className="text-xs font-mono uppercase tracking-wider text-brand-accent">404 · Not Found</div>
      <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter text-brand-dark">
        Page not found.
      </h1>
      <p className="text-sm text-brand-dark/65 max-w-md mx-auto">
        The page you requested does not exist or has moved.
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-brand-accent px-6 py-2.5 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Homepage
        </Link>
      </div>
    </div>
  );
}
