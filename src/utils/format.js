import { CURRENCY } from 'config';

export const formatCurrency = (value) =>
  `${CURRENCY} ${Number(value || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

export const formatTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true }) : '-';

export const formatDateTime = (iso) => (iso ? `${formatDate(iso)}, ${formatTime(iso)}` : '-');

export function timeAgo(iso) {
  if (!iso) return '';
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.floor(h / 24)} d ago`;
}

export const fullName = (u) => (u ? [u.first_name, u.last_name].filter(Boolean).join(' ') || u.email || 'User' : '');

export const initials = (u) => {
  const name = typeof u === 'string' ? u : fullName(u);
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
};

export const isSameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
