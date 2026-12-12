import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { DevLoginPicker } from './DevLoginPicker.jsx';
import { signInWithGoogle } from '../api/endpoints/auth.js';

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.51 5.51 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3a7.21 7.21 0 0 1-10.72-3.79H1.34v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.34 14.31A7.2 7.2 0 0 1 4.96 12c0-.8.14-1.58.38-2.31V6.6H1.34A12 12 0 0 0 0 12c0 1.94.46 3.77 1.34 5.4l4-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.34 6.6l4 3.09A7.16 7.16 0 0 1 12 4.75z"
      />
    </svg>
  );
}

export function SignInPage() {
  const { signInSuccess } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function finishSignIn(sessionUser) {
    signInSuccess(sessionUser);
    const next = params.get('next');
    navigate(next && next.startsWith('/') ? next : sessionUser.homePath, { replace: true });
  }

  async function handleGoogleCredential(idToken) {
    setBusy(true);
    setError(null);
    try {
      const sessionUser = await signInWithGoogle(idToken);
      finishSignIn(sessionUser);
    } catch (err) {
      if (err.code === 'NO_ROLE') {
        navigate('/access-denied?reason=NO_ROLE', { replace: true });
        return;
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <div className="flex h-1 shrink-0">
        <div className="w-1/3 bg-stripe-red" />
        <div className="w-1/3 bg-stripe-gold" />
        <div className="w-1/3 bg-stripe-blue" />
      </div>

      <div className="grid flex-1 lg:grid-cols-12">
        {/* Left AAU Navy panel (matching OFF-00 reference) */}
        <section className="flex flex-col justify-between bg-navy px-6 py-10 text-white lg:col-span-5 lg:px-10 lg:py-14">
          <div className="space-y-8">
            <div className="flex items-center gap-3.5">
              <img
                src="/aau-logo.jpg"
                alt="Addis Ababa University seal"
                className="h-14 w-14 rounded-full bg-white object-cover p-0.5 shadow"
              />
              <div>
                <p className="text-lg font-semibold leading-tight">Addis Ababa University</p>
                <p className="text-xs text-blue-200">Clearance Management System</p>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold leading-tight tracking-tight">
                One digital clearance, every office in sync.
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-blue-100">
                Submit once, track every office live, and receive a QR-verified Completion Record
                PDF. No more carrying paper forms between campuses.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-white/25 px-3 py-1 text-blue-100">
                Undergraduate · FORM CWR/01/2015
              </span>
              <span className="rounded-full border border-white/25 px-3 py-1 text-blue-100">
                Evening
              </span>
              <span className="rounded-full border border-white/25 px-3 py-1 text-blue-100">
                Graduate
              </span>
              <span className="rounded-full border border-white/25 px-3 py-1 text-blue-100">
                Lost Student ID
              </span>
            </div>
          </div>

          <p className="mt-8 text-xs text-blue-200/80">
            Office of the Registrar · Addis Ababa University
          </p>
        </section>

        {/* Right Sign-in panel */}
        <main className="flex flex-col justify-center px-6 py-10 lg:col-span-7 lg:px-16">
          <div className="mx-auto w-full max-w-md space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-navy">Sign in</h2>
              <p className="mt-1 text-sm text-slate-600">
                Students and university staff use the same entrance.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-status-danger"
              >
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                handleGoogleCredential(window.__AAU_GOOGLE_ID_TOKEN__ || '')
              }
              className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60"
            >
              <GoogleMark />
              <span>{busy ? 'Signing in…' : 'Continue with Google (@aau.edu.et)'}</span>
            </button>

            <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-slate-700">
              <p className="font-semibold text-navy">University accounts only</p>
              <p className="mt-0.5 leading-relaxed">
                Use your <strong>@aau.edu.et</strong> Google account. This system never stores
                passwords. Sessions end after 30 minutes of inactivity.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-white p-4 text-xs">
              <p className="font-semibold uppercase tracking-wide text-slate-500">
                After sign-in you land on your role home
              </p>
              <dl className="mt-2.5 space-y-1.5 text-slate-700">
                <div className="flex justify-between">
                  <dt>Student</dt>
                  <dd className="text-slate-500">Student Dashboard</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Office officer / Registrar</dt>
                  <dd className="text-slate-500">Office Dashboard & Queue</dd>
                </div>
                <div className="flex justify-between">
                  <dt>College Administrator</dt>
                  <dd className="text-slate-500">College Console</dd>
                </div>
                <div className="flex justify-between">
                  <dt>System Administrator</dt>
                  <dd className="text-slate-500">Platform Console</dd>
                </div>
              </dl>
            </div>

            <DevLoginPicker onSignedIn={finishSignIn} />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
              <Link to="/verify" className="font-medium text-primary hover:underline">
                Verify a completion document &rsaquo;
              </Link>
              <Link to="/help" className="font-medium text-primary hover:underline">
                Help &amp; contact ICT
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
