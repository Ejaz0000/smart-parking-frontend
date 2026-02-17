import dayjs from 'dayjs';

export function formatDate(date, format = 'YYYY-MM-DD') {
  return dayjs(date).format(format);
}

export function formatDateTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
  return dayjs(date).format(format);
}

export function getToday() {
  return dayjs().format('YYYY-MM-DD');
}

export function timeAgo(date) {
  const now = dayjs();
  const then = dayjs(date);
  const diffMin = now.diff(then, 'minute');

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHour = now.diff(then, 'hour');
  if (diffHour < 24) return `${diffHour}h ago`;

  const diffDay = now.diff(then, 'day');
  return `${diffDay}d ago`;
}

export function getSeverityColor(severity) {
  const colors = {
    OK: 'bg-green-100 text-green-800',
    INFO: 'bg-blue-100 text-blue-800',
    WARNING: 'bg-yellow-100 text-yellow-800',
    CRITICAL: 'bg-red-100 text-red-800',
  };
  return colors[severity?.toUpperCase()] || 'bg-gray-100 text-gray-800';
}

export function getStatusDotColor(status) {
  const colors = {
    OK: 'bg-green-500',
    WARNING: 'bg-yellow-500',
    CRITICAL: 'bg-red-500',
  };
  return colors[status?.toUpperCase()] || 'bg-gray-400';
}

export function getEfficiencyColor(efficiency) {
  if (efficiency >= 90) return 'text-green-600';
  if (efficiency >= 70) return 'text-yellow-600';
  return 'text-red-600';
}

export function getEfficiencyBgColor(efficiency) {
  if (efficiency >= 90) return 'bg-green-100 text-green-800';
  if (efficiency >= 70) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
}

export function toCSV(data, columns) {
  if (!data || data.length === 0) return '';

  const headers = columns.map((c) => c.label).join(',');
  const rows = data.map((row) =>
    columns
      .map((c) => {
        const val = typeof c.accessor === 'function' ? c.accessor(row) : row[c.accessor];
        const str = String(val ?? '');
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      })
      .join(',')
  );

  return [headers, ...rows].join('\n');
}

export function downloadCSV(csvString, filename = 'export.csv') {
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
