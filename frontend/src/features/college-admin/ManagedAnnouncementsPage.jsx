import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  createAnnouncement,
  deleteAnnouncementDraft,
  listManagedAnnouncements,
  publishAnnouncement,
  unpublishAnnouncement,
} from '../../api/endpoints/manageAnnouncements.js';
import { PageTitle } from '../../app-shell/PageTitle.jsx';
import {
  Banner,
  Button,
  Card,
  Checkbox,
  DataTable,
  Dialog,
  Field,
  Select,
  StatusPill,
  Textarea,
} from '../../design-system/components/index.js';
import { formatDateTime } from '../shared/formatters.js';

export function ManagedAnnouncementsPage({ scopeTitle = 'College Announcements' }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('NOTICE');
  const [isPinned, setIsPinned] = useState(false);
  const [publishNow, setPublishNow] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['managed-announcements', scopeTitle],
    queryFn: listManagedAnnouncements,
  });

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await createAnnouncement({
        title: title.trim(),
        body: body.trim(),
        category,
        isPinned,
        publishNow,
        audienceStudents: true,
        audienceStaff: true,
      });
      setOpen(false);
      setTitle('');
      setBody('');
      setFeedback('Announcement saved.');
      await refetch();
    } finally {
      setSaving(false);
    }
  }

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <StatusPill
          tone={r.status === 'PUBLISHED' ? 'success' : 'neutral'}
          label={r.status}
        />
      ),
    },
    { key: 'publishedAt', label: 'Published', render: (r) => formatDateTime(r.publishedAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-2">
          {r.status !== 'PUBLISHED' ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await publishAnnouncement(r.announcementId);
                await refetch();
              }}
            >
              Publish
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await unpublishAnnouncement(r.announcementId);
                await refetch();
              }}
            >
              Unpublish
            </Button>
          )}
          {r.status === 'DRAFT' && (
            <Button
              variant="danger-outline"
              size="sm"
              onClick={async () => {
                await deleteAnnouncementDraft(r.announcementId);
                await refetch();
              }}
            >
              Delete
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageTitle
        title={scopeTitle}
        subtitle="Publish clearance notices and deadlines (English only in pilot)."
        actions={
          <Button variant="primary" onClick={() => setOpen(true)}>
            Compose announcement
          </Button>
        }
      />
      {feedback && <Banner tone="success">{feedback}</Banner>}

      <Card>
        <DataTable
          columns={columns}
          rows={data || []}
          rowKey={(r) => r.announcementId}
          loading={isLoading}
          error={error?.message}
          onRetry={refetch}
          emptyTitle="No announcements yet"
          emptyDescription="Compose your first announcement above."
        />
      </Card>

      <Dialog
        open={open}
        title="Compose announcement"
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreate}>
              {publishNow ? 'Publish now' : 'Save draft'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-3">
          <Field
            id="ann-title"
            label="Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Select
            id="ann-category"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: 'NOTICE', label: 'General notice' },
              { value: 'DEADLINE', label: 'Clearance deadline' },
            ]}
          />
          <Textarea
            id="ann-body"
            label="Message body"
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
          />
          <Checkbox
            id="ann-pinned"
            label="Pin at top of announcements"
            checked={isPinned}
            onChange={setIsPinned}
          />
          <Checkbox
            id="ann-pub-now"
            label="Publish immediately"
            checked={publishNow}
            onChange={setPublishNow}
          />
        </form>
      </Dialog>
    </div>
  );
}
