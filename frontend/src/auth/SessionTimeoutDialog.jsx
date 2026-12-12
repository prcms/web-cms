import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export function SessionTimeoutDialog() {
  const { sessionExpired, clearSessionExpired } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!sessionExpired) return null;

  function handleSignInAgain() {
    clearSessionExpired();
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    navigate(`/signin?next=${next}`, { replace: true });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-timeout-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-lg">
        <h2 id="session-timeout-title" className="text-lg font-semibold text-navy">
          You were signed out
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Your session ended after 30 minutes of inactivity. Any unconfirmed actions were not
          applied.
        </p>
        <div className="mt-5">
          <button
            type="button"
            onClick={handleSignInAgain}
            className="min-h-[44px] w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary"
          >
            Sign in again
          </button>
        </div>
      </div>
    </div>
  );
}
