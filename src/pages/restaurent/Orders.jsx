import { useMemo, useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import useApi from 'hooks/useApi';
import { orderService } from 'api/services/orders';
import { useNotify } from 'contexts/NotifyContext';
import { ORDERS_POLL_MS } from 'config';
import StatusChip from 'components/StatusChip';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import ErrorState from 'components/ErrorState';
import ConfirmDialog from 'components/ConfirmDialog';
import { formatCurrency, formatTime, timeAgo } from 'utils/format';
import { RESTAURANT_NEXT, ACTIVE_STATUSES } from 'utils/constants';

const TABS = [
  { value: 'active', label: 'Active' },
  { value: 'delivered', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
];

export default function RestaurantOrders() {
  const notify = useNotify();
  const { data: orders, loading, error, reload, mutate } = useApi(() => orderService.list(), [], { pollMs: ORDERS_POLL_MS });
  const [tab, setTab] = useState('active');
  const [rejecting, setRejecting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const filtered = useMemo(() => {
    const list = orders || [];
    if (tab === 'active') return list.filter((o) => ACTIVE_STATUSES.includes(o.status));
    return list.filter((o) => o.status === tab);
  }, [orders, tab]);

  const advance = async (order) => {
    setBusyId(order.id);
    try {
      const updated = await orderService.updateStatus(order.id, RESTAURANT_NEXT[order.status].to);
      mutate((list) => list.map((o) => (o.id === order.id ? updated : o)));
      notify.success('Order updated');
    } catch (e) {
      notify.error(e);
    } finally {
      setBusyId(null);
    }
  };

  const reject = async () => {
    setBusyId(rejecting.id);
    try {
      const updated = await orderService.updateStatus(rejecting.id, 'cancelled', 'Rejected by restaurant');
      mutate((list) => list.map((o) => (o.id === rejecting.id ? updated : o)));
      notify.success('Order rejected');
    } catch (e) {
      notify.error(e);
    } finally {
      setBusyId(null);
      setRejecting(null);
    }
  };

  if (loading && !orders) return <PageLoader minHeight="60vh" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Orders</Typography>
      <Tabs value={tab} onChange={(_, v) => setTab(v)}>
        {TABS.map((t) => (
          <Tab key={t.value} value={t.value} label={t.label} />
        ))}
      </Tabs>

      {!filtered.length ? (
        <EmptyState icon="🧾" title="No orders here" description="Orders matching this filter will show up here." />
      ) : (
        <Stack spacing={1.5}>
          {filtered.map((o) => {
            const next = RESTAURANT_NEXT[o.status];
            return (
              <Paper key={o.id} variant="outlined" sx={{ p: 2 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1.5}>
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography sx={{ fontWeight: 700 }}>{o.order_number}</Typography>
                      <StatusChip status={o.status} />
                      {o.status === 'pending' && <Chip size="small" color="warning" label={timeAgo(o.created_at)} />}
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {o.customer?.name} &middot; {formatTime(o.created_at)}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 700 }}>{formatCurrency(o.total)}</Typography>
                </Stack>
                <Divider sx={{ my: 1.5 }} />
                <Stack spacing={0.5} sx={{ mb: next || o.status === 'pending' ? 1.5 : 0 }}>
                  {o.items.map((i, idx) => (
                    <Typography key={idx} variant="body2" color="text.secondary">
                      {i.quantity}× {i.name}
                    </Typography>
                  ))}
                </Stack>
                {(next || o.status === 'pending') && (
                  <Stack direction="row" spacing={1.5}>
                    {next && (
                      <Button variant="contained" size="small" loading={busyId === o.id} onClick={() => advance(o)}>
                        {next.label}
                      </Button>
                    )}
                    {o.status === 'pending' && (
                      <Button variant="outlined" color="error" size="small" onClick={() => setRejecting(o)}>
                        Reject
                      </Button>
                    )}
                  </Stack>
                )}
              </Paper>
            );
          })}
        </Stack>
      )}

      <ConfirmDialog
        open={!!rejecting}
        title="Reject this order?"
        description="The customer will be notified their order was rejected."
        confirmText="Reject order"
        color="error"
        loading={busyId === rejecting?.id}
        onClose={() => setRejecting(null)}
        onConfirm={reject}
      />
    </Stack>
  );
}
