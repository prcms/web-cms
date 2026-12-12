import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icons } from '../design-system/icons.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { LanguageSwitch } from './LanguageSwitch.jsx';
import { NotificationPanel } from './NotificationPanel.jsx';
import { ProfileMenu } from './ProfileMenu.jsx';

export function Header({ onToggleNav }) {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="flex h-14 items-center justify-between gap-2 px-3 lg:h-16 lg:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleNav}
            aria-label={t('shell.openMenu')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100"
          >
            <Icons.Menu aria-hidden="true" className="h-5 w-5" />
          </button>

          <Link to={user?.homePath || '/'} className="flex min-w-0 items-center gap-2.5">
            <img
              src="/aau-logo.jpg"
              alt={t('brand.university')}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-slate-200 lg:h-10 lg:w-10"
            />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-semibold text-navy lg:text-sm">
                {t('brand.university')}
              </p>
              <p className="truncate text-[11px] text-slate-600 lg:text-xs">
                {t('brand.system')}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {user?.headerChip && (
            <span className="hidden max-w-[280px] truncate rounded-full border border-blue-200 bg-status-info-bg px-3 py-1 text-xs font-medium text-status-info-text xl:inline-block">
              {user.headerChip}
            </span>
          )}
          <div className="hidden sm:block">
            <LanguageSwitch />
          </div>
          <NotificationPanel />
          <ProfileMenu />
        </div>
      </div>

      {user?.headerChip && (
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3 py-1.5 text-xs sm:hidden">
          <span className="truncate font-medium text-slate-700">{user.headerChip}</span>
          <LanguageSwitch compact />
        </div>
      )}
    </header>
  );
}
