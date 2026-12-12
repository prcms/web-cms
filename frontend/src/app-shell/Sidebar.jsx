import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Icons } from '../design-system/icons.js';
import { Avatar } from '../design-system/components/index.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { getNavGroupsForUser } from './navConfig.js';

function NavContent({ collapsed, onNavigate }) {
  const { user, signOut } = useAuth();
  const { t } = useTranslation();
  const groups = getNavGroupsForUser(user);
  const [expandedKey, setExpandedKey] = useState('nav.request');

  return (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex-1 overflow-y-auto px-2 py-3">
        {groups.map((group) => (
          <div key={group.id} className="mb-4 last:mb-0">
            {group.labelKey && !collapsed && (
              <p className="mb-1 px-2.5 text-[11px] font-semibold tracking-wider text-blue-200">
                {t(group.labelKey)}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = Icons[item.icon] || Icons.FileText;
                const hasChildren = Array.isArray(item.children) && item.children.length > 0;
                const isOpen = expandedKey === item.labelKey;

                return (
                  <li key={item.to}>
                    {hasChildren && !collapsed ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setExpandedKey(isOpen ? null : item.labelKey)}
                          className="flex min-h-[44px] w-full items-center justify-between rounded-md px-2.5 text-sm font-medium text-blue-50 hover:bg-navy-dark"
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                            <span className="truncate">{t(item.labelKey)}</span>
                          </span>
                          <Icons.ChevronDown
                            aria-hidden="true"
                            className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {isOpen && (
                          <ul className="mt-0.5 space-y-0.5 pl-8">
                            {item.children.map((sub) => (
                              <li key={sub.to}>
                                <NavLink
                                  to={sub.to}
                                  onClick={onNavigate}
                                  className={({ isActive }) =>
                                    `flex min-h-[40px] items-center rounded-md px-2.5 text-xs font-medium ${
                                      isActive
                                        ? 'bg-navy-dark text-white'
                                        : 'text-blue-100 hover:bg-navy-dark/70 hover:text-white'
                                    }`
                                  }
                                >
                                  {t(sub.labelKey)}
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={onNavigate}
                        title={collapsed ? t(item.labelKey) : undefined}
                        className={({ isActive }) =>
                          `flex min-h-[44px] items-center gap-2.5 rounded-md px-2.5 text-sm font-medium ${
                            isActive
                              ? 'bg-navy-dark text-white'
                              : 'text-blue-50 hover:bg-navy-dark/70 hover:text-white'
                          } ${collapsed ? 'justify-center' : ''}`
                        }
                      >
                        <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
                      </NavLink>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="space-y-1 border-t border-white/15 p-2">
        <Link
          to="/help"
          onClick={onNavigate}
          title={collapsed ? t('shell.helpAndGuide') : undefined}
          className={`flex min-h-[44px] items-center gap-2.5 rounded-md px-2.5 text-sm text-blue-100 hover:bg-navy-dark ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <Icons.HelpCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
          {!collapsed && <span>{t('shell.helpAndGuide')}</span>}
        </Link>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            signOut();
          }}
          title={collapsed ? t('shell.signOut') : undefined}
          className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-md px-2.5 text-sm font-medium text-red-200 hover:bg-red-900/40 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <Icons.LogOut aria-hidden="true" className="h-4 w-4 shrink-0" />
          {!collapsed && <span>{t('shell.signOut')}</span>}
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ collapsed, onToggleCollapse, drawerOpen, onCloseDrawer }) {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <>
      {/* Desktop collapsible sidebar (>= 1024px) */}
      <aside
        aria-label="Primary navigation"
        className={`hidden shrink-0 flex-col bg-navy transition-[width] lg:flex ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="flex-1 overflow-hidden">
          <NavContent collapsed={collapsed} />
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? t('shell.expandSidebar') : t('shell.collapseSidebar')}
          className="flex min-h-[44px] items-center justify-center border-t border-white/15 text-blue-100 hover:bg-navy-dark"
        >
          {collapsed ? (
            <Icons.ChevronsRight aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Icons.ChevronsLeft aria-hidden="true" className="h-4 w-4" />
          )}
        </button>
      </aside>

      {/* Mobile/tablet slide-in drawer (< 1024px) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slate-900/50" onClick={onCloseDrawer} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-navy shadow-xl">
            <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 text-white">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar name={user?.fullName} photoUrl={user?.photoUrl} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user?.fullName}</p>
                  <p className="truncate text-xs text-blue-200">{user?.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label={t('shell.closeMenu')}
                className="flex h-11 w-11 items-center justify-center rounded-md text-blue-100 hover:bg-navy-dark"
              >
                <Icons.X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <NavContent collapsed={false} onNavigate={onCloseDrawer} />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
