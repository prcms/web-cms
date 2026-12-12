import { Link } from 'react-router-dom';
import { Card } from '../../../design-system/components/index.js';

export function ReviewSummary({ request }) {
  const visibleFields = (request.fields || []).filter((f) => f.showInReview);

  return (
    <Card
      title="Summary of your information"
      action={
        <Link
          to={`/student/requests/${request.requestId}/edit/part-1`}
          className="text-xs font-medium text-primary hover:underline"
        >
          Edit Part I
        </Link>
      }
    >
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {visibleFields.map((f) => {
          const val = request.fieldData?.[f.fieldKey];
          const display =
            typeof val === 'boolean' ? (val ? 'Yes' : 'No') : val ?? '—';
          return (
            <div key={f.fieldKey}>
              <dt className="text-xs font-medium text-slate-500">{f.label}</dt>
              <dd className="text-slate-900">{String(display)}</dd>
            </div>
          );
        })}
      </dl>
    </Card>
  );
}
