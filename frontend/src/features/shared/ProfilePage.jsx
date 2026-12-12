import { useEffect, useState } from 'react';
import { getMyProfile, updateMyProfile, uploadMyPhoto } from '../../api/endpoints/me.js';
import { useAuth } from '../../auth/AuthContext.jsx';

export function ProfilePage() {
  const { signOut } = useAuth();
  const [profile, setProfile] = useState(null);
  const [phone, setPhone] = useState('');
  const [notifyInApp, setNotifyInApp] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getMyProfile()
      .then((data) => {
        setProfile(data);
        setPhone(data.settings.phone || '');
        setNotifyInApp(Boolean(data.settings.notifyInApp));
        setNotifyEmail(Boolean(data.settings.notifyEmail));
      })
      .catch((err) => setError(err.message));
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const updated = await updateMyProfile({
        phone: phone.trim() || null,
        notifyInApp,
        notifyEmail,
      });
      setProfile(updated);
      setMessage('Settings saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setMessage(null);
    setError(null);
    try {
      const res = await uploadMyPhoto(file);
      setProfile((prev) => ({ ...prev, photoUrl: res.photoUrl }));
      setMessage('Staff profile photo updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  }

  if (error && !profile) {
    return <main className="mx-auto max-w-2xl p-6 text-sm text-status-danger">{error}</main>;
  }
  if (!profile) {
    return <main className="mx-auto max-w-2xl p-6 text-sm text-slate-600">Loading profile…</main>;
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-navy">My Profile</h1>
          <p className="text-sm text-slate-600">{profile.email}</p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="min-h-[44px] rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-status-danger hover:bg-red-50"
        >
          Sign out
        </button>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900">University record (read-only)</h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {profile.lockedFields.map((f) => (
            <div key={f.key}>
              <dt className="text-xs font-medium text-slate-500">{f.label}</dt>
              <dd className="text-sm text-slate-900">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {profile.canUploadPhoto && (
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">Staff profile photo</h2>
          <p className="mt-1 text-xs text-slate-600">
            JPEG or PNG up to 2 MB (DC-33). Student photos are read-only from the university record.
          </p>
          <div className="mt-3 flex items-center gap-4">
            {profile.photoUrl && (
              <img
                src={profile.photoUrl}
                alt="Your staff profile"
                className="h-14 w-14 rounded-full border border-slate-200 object-cover"
              />
            )}
            <label className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              {uploadingPhoto ? 'Uploading…' : 'Upload new photo'}
              <input
                type="file"
                accept="image/jpeg,image/png"
                disabled={uploadingPhoto}
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>
          </div>
        </section>
      )}

      <form
        id="notifications"
        onSubmit={handleSave}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
      >
        <h2 className="text-base font-semibold text-slate-900">Your settings</h2>
        {message && <p className="text-sm text-status-success">{message}</p>}
        {error && <p className="text-sm text-status-danger">{error}</p>}

        <div>
          <label htmlFor="profile-phone" className="block text-sm font-medium text-slate-700">
            Phone number
          </label>
          <input
            id="profile-phone"
            type="tel"
            maxLength={30}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={notifyInApp}
            onChange={(e) => setNotifyInApp(e.target.checked)}
          />
          In-application notifications
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={notifyEmail}
            onChange={(e) => setNotifyEmail(e.target.checked)}
          />
          University email notifications
        </label>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </form>
    </main>
  );
}
