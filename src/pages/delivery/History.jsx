import { useMemo } from 'react';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import useApi from 'hooks/useApi';
import { orderService } from 'api/services/orders';
import StatCard from 'components/StatCard';
import StatusChip from 'components/StatusChip';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import { formatCurrency, formatDateTime, isSameDay } from 'utils/format';

export default function DeliveryHistory() {
  const { data: orders, loading } = useApi(() => orderService.list({ status: 'delivered,cancelled' }), []);

  const stats = useMemo(() => {
    const delivered = (orders || []).filter((o) => o.status === 'delivered');
    const today = delivered.filter((o) => isSameDay(o.created_at, new Date()));
    return {
      totalEarnings: delivered.reduce((s, o) => s + Number(o.driver_earning || o.delivery_fee), 0),
      todayEarnings: today.reduce((s, o) => s + Number(o.driver_earning || o.delivery_fee), 0),
      deliveries: delivered.length,
      today: today.length
    };
  }, [orders]);

  if (loading) return <PageLoader minHeight="60vh" />;

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Earnings & history</Typography>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatCard icon="💰" color="success" label="Total earnings" value={formatCurrency(stats.totalEarnings)} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatCard icon="📅" color="primary" label="Today's earnings" value={formatCurrency(stats.todayEarnings)} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatCard icon="📦" color="secondary" label="Total deliveries" value={stats.deliveries} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatCard icon="✅" color="warning" label="Delivered today" value={stats.today} />
        </Grid>
      </Grid>

      {!orders?.length ? (
        <EmptyState icon="📜" title="No delivery history yet" description="Your completed deliveries will show up here." />
      ) : (
        <Stack spacing={1.5} divider={<Divider sx={{ display: 'none' }} />}>
          {orders.map((o) => (
            <Paper key={o.id} variant="outlined" sx={{ p: 2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>
                    {o.order_number} &middot; {o.restaurant?.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDateTime(o.created_at)}
                  </Typography>
                </Box>
                <Stack alignItems="flex-end" spacing={0.5}>
                  <StatusChip status={o.status} />
                  {o.status === 'delivered' && (
                    <Typography color="success.main" sx={{ fontWeight: 700 }}>
                      +{formatCurrency(o.driver_earning || o.delivery_fee)}
                    </Typography>
                  )}
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
