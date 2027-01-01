import Chip from '@mui/material/Chip';
import { STATUS_META, ENTITY_STATUS_META } from 'utils/constants';

export default function StatusChip({ status, size = 'small' }) {
  const meta = STATUS_META[status] || ENTITY_STATUS_META[status] || { label: status, color: 'default' };
  return <Chip label={meta.label} color={meta.color} size={size} variant={meta.color === 'default' ? 'outlined' : 'filled'} />;
}
