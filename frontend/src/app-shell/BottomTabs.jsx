import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icons } from '../design-system/icons.js';
import { useAuth } from '../auth/AuthContext.jsx';

const TABS = [
  { to: '/student', labelKey: 'nav.home', icon: 'Home', end: true },
  { to: '/student/request', labelKey: 'nav.request', icon: 'PlusCircle' },
  { to: '/student/requests', labelKey: 'nav.status', icon: 'ListChecks' },
  { to: '/announcements', labelKey: 'nav.notices', icon: 'Megaphone' },
  { to: '/profile', labelKey: 'nav.me', icon: 'User' },
];

/**
 * Student mobile bottom tab bar (< 768px). Hidden inside form steps (M-08 to M-12).
 */
export function BottomTabs() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { pathname } = useLocation();

  if (user?.primaryRoleCode !== 'ROLE_STUDENT') return null;
  if (pathname.includes('/edit/')) return null;

  return (
    <nav
      aria-label="Student bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface md:hidden"
    >
      <ul className="grid grid-cols-5">
        {TABS.map((tab) => {
          const Icon = Icons[tab.icon];
          return (
            <li key={tab.to}>
              <NavLink
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                    isActive ? 'text-primary' : 'text-slate-600'
                  }`
                }
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
                <span>{t(tab.labelKey)}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
