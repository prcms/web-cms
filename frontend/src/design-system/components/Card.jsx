export function Card({
  title,
  subtitle,
  description,
  action,
  actions,
  className = '',
  children,
}) {
  const headerSub = subtitle ?? description;
  const headerAction = action ?? actions;

  return (
    <section className={`rounded-lg border border-border bg-surface p-4 sm:p-5 ${className}`}>
      {(title || headerSub || headerAction) && (
        <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
            {headerSub && <p className="mt-0.5 text-xs text-slate-600">{headerSub}</p>}
          </div>
          {headerAction}
        </header>
      )}
      {children}
    </section>
  );
}
