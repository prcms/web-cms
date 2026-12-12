import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { listAnnouncements, markAnnouncementRead } from '../../api/endpoints/notifications.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
  StatusPill,
  Tabs,
} from '../../design-system/components/index.js';
import { formatDateTime } from './formatters.js';

const ANNOUNCEMENT_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'DEADLINES', label: 'Deadlines' },
  { key: 'UNIVERSITY', label: 'University' },
  { key: 'COLLEGE', label: 'My college' },
];

export function AnnouncementsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('ALL');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['announcements', tab],
    queryFn: () => listAnnouncements({ tab: tab === 'ALL' ? undefined : tab }),
  });

  async function handleAcknowledge(id) {
    await markAnnouncementRead(id);
    await qc.invalidateQueries({ queryKey: ['announcements'] });
  }

  return (
    <div className="space-y-5">
      <PageTitle
        title="Announcements"
        subtitle="University-wide and college clearance deadlines and notices."
      />

      <Card>
        <div className="space-y-4">
          <Tabs
            items={ANNOUNCEMENT_TABS}
            activeKey={tab}
            onChange={setTab}
            ariaLabel="Announcement scope filter"
          />

          {isLoading ? (
            <Skeleton className="h-48" />
          ) : error ? (
            <ErrorState message={error.message} onRetry={refetch} />
          ) : (data || []).length === 0 ? (
            <EmptyState
              title="No announcements"
              description="There are no published announcements in this category."
            />
          ) : (
            <ul className="space-y-3">
              {data.map((a) => (
                <li
                  key={a.announcementId}
                  className="rounded-lg border border-border bg-slate-50/60 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {a.isPinned && <StatusPill tone="info" label="Pinned" />}
                        <StatusPill
                          tone={a.category === 'DEADLINE' ? 'warning' : 'neutral'}
                          label={a.scope === 'UNIVERSITY' ? 'University' : 'College'}
                        />
                        <h2 className="text-sm font-semibold text-slate-900">{a.title}</h2>
                      </div>
                      <p className="text-sm text-slate-700">{a.body}</p>
                      <p className="text-xs text-slate-500">
                        Published {formatDateTime(a.publishedAt)}
                      </p>
                    </div>
                    {!a.isRead && (
                      <button
                        type="button"
                        onClick={() => handleAcknowledge(a.announcementId)}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </div>
  );
}
