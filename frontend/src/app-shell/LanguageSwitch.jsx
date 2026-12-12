import { useTranslation } from 'react-i18next';

// EN active in pilot; AM and OM shown disabled per 02_ROLES_AND_ROUTES.md §4.
export function LanguageSwitch({ compact = false }) {
  const { t } = useTranslation();
  const langs = [
    { code: 'en', label: 'EN', active: true },
    { code: 'am', label: 'AM', active: false },
    { code: 'om', label: 'OM', active: false },
  ];

  return (
    <div
      role="group"
      aria-label={t('shell.language')}
      title={t('shell.postPilotLanguageNote')}
      className="inline-flex items-center rounded-md border border-border bg-slate-50 p-0.5 text-xs"
    >
      {langs.map((l) => (
        <button
          key={l.code}
          type="button"
          disabled={!l.active}
          aria-pressed={l.active}
          className={`${compact ? 'px-1.5 py-1' : 'px-2 py-1'} rounded font-medium ${
            l.active
              ? 'bg-navy text-white'
              : 'cursor-not-allowed text-slate-400'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
