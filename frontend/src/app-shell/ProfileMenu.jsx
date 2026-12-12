import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Avatar, Popover } from '../design-system/components/index.js';
import { Icons } from '../design-system/icons.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function ProfileMenu() {
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[44px] items-center gap-2 rounded-md px-2 py-1 hover:bg-slate-100"
      >
        <Avatar name={user.fullName} photoUrl={user.photoUrl} size="sm" />
        <span className="hidden max-w-[140px] truncate text-sm font-medium text-slate-800 md:inline">
          {user.fullName}
        </span>
        <Icons.ChevronDown aria-hidden="true" className="hidden h-4 w-4 text-slate-500 md:inline" />
      </button>

      <Popover open={open} onClose={() => setOpen(false)} className="w-60 p-2">
        <div className="border-b border-border px-2 pb-2">
          <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
          <p className="truncate text-xs text-slate-600">{user.email}</p>
        </div>
        <nav className="mt-1 space-y-0.5 text-sm" role="menu">
          <Link
            to="/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex min-h-[40px] items-center gap-2 rounded px-2 text-slate-700 hover:bg-slate-100"
          >
            <Icons.User aria-hidden="true" className="h-4 w-4" />
            {t('shell.myProfile')}
          </Link>
          <Link
            to="/profile#notifications"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex min-h-[40px] items-center gap-2 rounded px-2 text-slate-700 hover:bg-slate-100"
          >
            <Icons.Bell aria-hidden="true" className="h-4 w-4" />
            {t('shell.notificationSettings')}
          </Link>
          <Link
            to="/help"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex min-h-[40px] items-center gap-2 rounded px-2 text-slate-700 hover:bg-slate-100"
          >
            <Icons.HelpCircle aria-hidden="true" className="h-4 w-4" />
            {t('shell.helpAndGuide')}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="flex min-h-[40px] w-full items-center gap-2 rounded px-2 text-left font-medium text-status-danger hover:bg-red-50"
          >
            <Icons.LogOut aria-hidden="true" className="h-4 w-4" />
            {t('shell.signOut')}
          </button>
        </nav>
      </Popover>
    </div>
  );
}
