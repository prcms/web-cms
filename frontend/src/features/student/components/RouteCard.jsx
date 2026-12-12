import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, StatusPill } from '../../../design-system/components/index.js';
import { statusTone } from '../../shared/statusMaps.js';
import { formatDateTime } from '../../shared/formatters.js';

/**
 * Displays the sequential clearance route. For long routes (e.g. 8-office Graduate route, M-15),
 * provides an expand/collapse toggle while keeping the active/returned stage visible.
 */
export function RouteCard({ route = [], title = 'Approval route', collapseAfter = 5 }) {
  const { t } = useTranslation();
  const isLong = route.length > collapseAfter;
  const [expanded, setExpanded] = useState(!isLong);

  const visibleSteps = expanded
    ? route
    : route.filter(
        (s, idx) =>
          idx < 3 ||
          idx === route.length - 1 ||
          s.state === 'PENDING' ||
          s.state === 'RETURNED'
      );

  return (
    <Card
      title={`${title} (${route.length} stages)`}
      actions={
        isLong ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="text-xs font-medium text-primary hover:underline"
          >
            {expanded ? 'Show summary' : `Show all ${route.length} offices`}
          </button>
        ) : null
      }
    >
      <ol className="divide-y divide-border text-sm">
        {visibleSteps.map((step) => (
          <li key={step.sequenceNo} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <div className="min-w-0">
              <p className="font-medium text-slate-900">
                {step.sequenceNo}. {step.officeTitle}
              </p>
              <p className="text-xs text-slate-600">
                {step.roleTitle}
                {step.isCrossCollege ? ' · Cross-college' : ''}
                {step.conditionLabel ? ` · ${step.conditionLabel}` : ''}
              </p>
              {step.decidedAt && (
                <p className="text-xs text-slate-500">Decided {formatDateTime(step.decidedAt)}</p>
              )}
            </div>
            <StatusPill
              tone={statusTone(step.state)}
              label={t(`status.${step.state}`, step.state)}
            />
          </li>
        ))}
      </ol>
      {isLong && !expanded && visibleSteps.length < route.length && (
        <p className="mt-2 text-xs text-slate-500">
          Showing {visibleSteps.length} of {route.length} offices. Select &ldquo;Show all{' '}
          {route.length} offices&rdquo; to inspect the full route.
        </p>
      )}
    </Card>
  );
}
