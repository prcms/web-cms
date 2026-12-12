function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function Avatar({ name = '', photoUrl = null, size = 'md' }) {
  const dims = size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-12 w-12 text-base' : 'h-9 w-9 text-xs';
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className={`${dims} rounded-full border border-border object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full bg-navy font-semibold text-white`}
    >
      {getInitials(name) || 'U'}
    </span>
  );
}
