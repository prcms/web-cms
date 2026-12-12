// UTC storage & relative seed date helpers (00_OVERVIEW.md section 3 & 08_SEED_DATA_AND_DEMO_SCRIPT.md).

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function nowUtc() {
  return new Date();
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

export function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

export function toMysqlDatetime(date) {
  return date.toISOString().replace('T', ' ').replace('Z', '');
}

export function relativeDate(offsetDays, base = nowUtc()) {
  return toIsoDate(addDays(base, offsetDays));
}

export function relativeDatetime(offsetDays, base = nowUtc()) {
  return toMysqlDatetime(addDays(base, offsetDays));
}
