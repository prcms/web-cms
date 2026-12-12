import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';

export function NotFoundPage() {
  const { user } = useAuth();
  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-navy">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you requested does not exist in the AAU Clearance Management System.
        </p>
        <Link
          to={user?.homePath || '/signin'}
          className="mt-5 inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
