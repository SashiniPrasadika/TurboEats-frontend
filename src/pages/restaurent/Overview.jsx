import { useMemo } from 'react';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import { LineChart } from '@mui/x-charts/LineChart';
import useApi from 'hooks/useApi';
import { restaurantService } from 'api/services/catalog';
import { orderService } from 'api/services/orders';
import { useNotify } from 'contexts/NotifyContext';
import { ORDERS_POLL_MS } from 'config';
import StatCard from 'components/StatCard';
import PageLoader from 'components/PageLoader';
import ErrorState from 'components/ErrorState';
import { formatCurrency } from 'utils/format';
import { dailySeries, revenueOf, topItems } from 'utils/stats';

export default function RestaurantOverview() {
  const notify = useNotify();
  const { data: restaurant, loading: rLoading, error: rError, mutate } = useApi(() => restaurantService.mine(), []);
  const { data: orders, loading: oLoading } = useApi(() => orderService.list(), [], { pollMs: ORDERS_POLL_MS });

  const series = useMemo(() => dailySeries(orders || []), [orders]);
  const revenue = useMemo(() => revenueOf(orders || []), [orders]);
  const top = useMemo(() => topItems(orders || []), [orders]);
  const pendingCount = (orders || []).filter((o) => o.status === 'pending').length;

  if (rLoading || oLoading) return <PageLoader minHeight="60vh" />;
  if (rError) return <ErrorState error={rError} />;

  const toggleOpen = async (e) => {
    const is_open = e.target.checked;
    mutate((r) => ({ ...r, is_open }));
    try {
      await restaurantService.update(restaurant.id, { is_open });
      notify.success(is_open ? "You're now accepting orders" : 'You stopped accepting orders');
    } catch (err) {
      mutate((r) => ({ ...r, is_open: !is_open }));
      notify.error(err);
    }
  };

  return (
    <Stack spacing={3}>
      {restaurant.status === 'pending' && (
        <Alert severity="warning">Your restaurant is awaiting admin approval. It won't be visible to customers until approved.</Alert>
      )}
      {restaurant.status === 'suspended' && (
        <Alert severity="error">Your restaurant has been suspended. Contact support for details.</Alert>
      )}

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" rowGap={1.5}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Typography variant="h3">{restaurant.name}</Typography>
            <Chip
              size="small"
              label={restaurant.status}
              color={restaurant.status === 'approved' ? 'success' : restaurant.status === 'pending' ? 'warning' : 'error'}
            />
          </Stack>
          <FormControlLabel
            control={<Switch checked={restaurant.is_open} onChange={toggleOpen} disabled={restaurant.status !== 'approved'} />}
            label={restaurant.is_open ? 'Accepting orders' : 'Not accepting orders'}
          />
        </Stack>
      </Paper>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="💰" color="success" label="Revenue (delivered)" value={formatCurrency(revenue)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="🧾" color="primary" label="Total orders" value={orders?.length || 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="⏳" color="warning" label="Pending orders" value={pendingCount} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="⭐" color="secondary" label="Rating" value={restaurant.rating?.toFixed(1) || '—'} />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Typography variant="h5" sx={{ mb: 1 }}>
              Orders - last 7 days
            </Typography>
            <LineChart
              height={260}
              series={[{ data: series.map((s) => s.orders), label: 'Orders', color: '#F47B20', area: true }]}
              xAxis={[{ scaleType: 'point', data: series.map((s) => s.label) }]}
              margin={{ left: 40, right: 20, top: 20, bottom: 30 }}
            />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              Top-selling items
            </Typography>
            <Stack spacing={1.5}>
              {top.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No sales yet.
                </Typography>
              )}
              {top.map((t) => (
                <Stack key={t.name} direction="row" justifyContent="space-between">
                  <Typography variant="body2">{t.name}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {t.quantity} sold
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
