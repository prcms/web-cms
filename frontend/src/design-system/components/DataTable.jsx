import { EmptyState } from './EmptyState.jsx';
import { ErrorState } from './ErrorState.jsx';
import { Skeleton } from './Skeleton.jsx';

/**
 * Responsive data table: desktop table (>= 768px) collapsing to cards on mobile (360px+).
 */
export function DataTable({
  columns = [],
  rows = [],
  rowKey = (r, i) => r.id ?? i,
  loading = false,
  error = null,
  onRetry = null,
  emptyTitle = 'No items found',
  emptyDescription = 'There are no records matching your current filters.',
}) {
  if (loading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-slate-50 text-xs font-semibold text-slate-600">
              {columns.map((col) => (
                <th key={col.key} scope="col" className="px-3 py-2.5">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-surface">
            {rows.map((row, idx) => (
              <tr key={rowKey(row, idx)} className="hover:bg-slate-50/70">
                {columns.map((col) => (
                  <td key={col.key} className="px-3 py-3 align-top text-slate-800">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card stack (360px safe) */}
      <div className="space-y-3 md:hidden">
        {rows.map((row, idx) => (
          <article
            key={rowKey(row, idx)}
            className="rounded-lg border border-border bg-surface p-3 text-sm"
          >
            <dl className="space-y-2">
              {columns.map((col) => (
                <div key={col.key} className="flex items-start justify-between gap-3">
                  <dt className="text-xs font-medium text-slate-500">{col.label}</dt>
                  <dd className="text-right text-slate-900">
                    {col.render ? col.render(row) : row[col.key]}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
