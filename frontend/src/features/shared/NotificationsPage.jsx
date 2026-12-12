import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../api/endpoints/notifications.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  Tabs,
} from '../../design-system/components/index.js';
import { formatDateTime } from './formatters.js';

const NOTIF_TABS = [
  { key: 'ALL', label: 'All' },
  { key: 'UNREAD', label: 'Unread' },
];

export function NotificationsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('ALL');
  const [page, setPage] = useState(1);
  const [markingAll, setMarkingAll] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['notifications', tab, page],
    queryFn: () =>
      listNotifications({
        unreadOnly: tab === 'UNREAD' ? 'true' : undefined,
        page,
        pageSize: 20,
      }),
  });

  async function handleReadAll() {
    setMarkingAll(true);
    try {
      await markAllNotificationsRead();
      await qc.invalidateQueries({ queryKey: ['notifications'] });
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleReadOne(id) {
    await markNotificationRead(id);
    await qc.invalidateQueries({ queryKey: ['notifications'] });
  }

  return (
    <div className="space-y-5">
      <PageTitle
        title="Notifications"
        subtitle="In-application alerts for your clearance requests and assigned tasks."
        actions={
          <Button variant="secondary" loading={markingAll} onClick={handleReadAll}>
            Mark all as read
          </Button>
        }
      />

      <Card>
        <div className="space-y-4">
          <Tabs
            items={NOTIF_TABS}
            activeKey={tab}
            onChange={(next) => {
              setTab(next);
              setPage(1);
            }}
            ariaLabel="Notification filter"
          />

          {isLoading ? (
            <Skeleton className="h-48" />
          ) : error ? (
            <ErrorState message={error.message} onRetry={refetch} />
          ) : (data?.items || []).length === 0 ? (
            <EmptyState
              title="No notifications"
              description="You are all caught up."
            />
          ) : (
            <ul className="divide-y divide-border">
              {data.items.map((n) => (
                <li
                  key={n.notificationId}
                  className={`flex flex-wrap items-start justify-between gap-3 py-3 ${
                    n.readAt ? 'opacity-75' : ''
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-slate-900">
                      {!n.readAt && (
                        <span
                          aria-label="Unread"
                          className="mr-2 inline-block h-2 w-2 rounded-full bg-primary"
                        />
                      )}
                      {n.title}
                    </p>
                    {n.body && <p className="text-sm text-slate-600">{n.body}</p>}
                    <p className="text-xs text-slate-500">{formatDateTime(n.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    {n.linkPath && (
                      <Link to={n.linkPath} className="font-medium text-primary hover:underline">
                        Open
                      </Link>
                    )}
                    {!n.readAt && (
                      <button
                        type="button"
                        onClick={() => handleReadOne(n.notificationId)}
                        className="font-medium text-slate-600 hover:text-slate-900"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {data && (
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={setPage}
            />
          )}
        </div>
      </Card>
    </div>
  );
}
