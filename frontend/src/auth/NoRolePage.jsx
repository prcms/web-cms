import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export function NoRolePage() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const reason = params.get('reason') || 'FORBIDDEN';
  const isNoRole = reason === 'NO_ROLE';

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-status-danger">
          {isNoRole ? 'No role is assigned to this account' : 'Access denied'}
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          {isNoRole
            ? 'Your university account does not have an active role assignment in the Clearance Management System. Please contact your College Administrator.'
            : 'Your current role does not have permission to open this page.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {user?.homePath && !isNoRole && (
            <Link
              to={user.homePath}
              className="inline-flex min-h-[44px] items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
            >
              Go to my home page
            </Link>
          )}
          <Link
            to="/signin"
            className="inline-flex min-h-[44px] items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
