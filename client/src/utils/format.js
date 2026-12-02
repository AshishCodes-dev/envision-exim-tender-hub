export function formatINRCompact(value) {
  const num = Number(value) || 0;
  if (num >= 10000000) {
    return `INR ${(num / 10000000).toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    return `INR ${(num / 100000).toFixed(1)} L`;
  }
  return `INR ${num.toLocaleString('en-IN')}`;
}

export function formatINRExact(value) {
  const num = Number(value) || 0;
  return `INR ${num.toLocaleString('en-IN')}`;
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '-';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimeOnly(dateStr) {
  if (!dateStr) return 'Synced';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return 'Synced';
  return parsed.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
