// Date, time, and reference formatters (00_OVERVIEW.md section 3: Africa/Addis_Ababa, "8 Dec 2026, 14:20").

const ADDIS_TZ = 'Africa/Addis_Ababa';

export function formatDateTime(isoUtc) {
  if (!isoUtc) return '—';
  const date = isoUtc instanceof Date ? isoUtc : new Date(isoUtc);
  if (Number.isNaN(date.getTime())) return '—';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: ADDIS_TZ,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const byType = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${byType.day} ${byType.month} ${byType.year}, ${byType.hour}:${byType.minute}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = dateStr instanceof Date ? dateStr : new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: ADDIS_TZ,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).formatToParts(date);

  const byType = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${byType.day} ${byType.month} ${byType.year}`;
}

export function formatDurationHours(hours) {
  if (hours === null || hours === undefined || Number.isNaN(Number(hours))) return '—';
  const h = Number(hours);
  if (h < 24) return `${Math.round(h)} h`;
  const days = Math.floor(h / 24);
  const rem = Math.round(h % 24);
  return rem > 0 ? `${days} d ${rem} h` : `${days} d`;
}

export function formatFormNumber(officialFormNo, formNoStatus) {
  if (formNoStatus === 'CONFIRMED' && officialFormNo) return officialFormNo;
  if (formNoStatus === 'TO_CONFIRM' && officialFormNo) return `${officialFormNo} (to confirm)`;
  return 'No printed form number';
}
