import { useMemo } from 'react';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import { LineChart } from '@mui/x-charts/LineChart';
import { BarChart } from '@mui/x-charts/BarChart';
import useApi from 'hooks/useApi';
import { orderService } from 'api/services/orders';
import { userService } from 'api/services/account';
import { restaurantService } from 'api/services/catalog';
import { ORDERS_POLL_MS } from 'config';
import StatCard from 'components/StatCard';
import PageLoader from 'components/PageLoader';
import { formatCurrency } from 'utils/format';
import { dailySeries, revenueOf, groupBy } from 'utils/stats';

export default function AdminDashboard() {
  const { data: orders, loading: oLoading } = useApi(() => orderService.list(), [], { pollMs: ORDERS_POLL_MS });
  const { data: users, loading: uLoading } = useApi(() => userService.list(), []);
  const { data: restaurants, loading: rLoading } = useApi(() => restaurantService.list({}), []);

  const series = useMemo(() => dailySeries(orders || [], 14), [orders]);
  const revenue = useMemo(() => revenueOf(orders || []), [orders]);
  const byCuisine = useMemo(() => {
    const g = groupBy(restaurants || [], (r) => r.cuisine);
    return Object.entries(g)
      .map(([label, list]) => ({ label, value: list.length }))
      .sort((a, b) => b.value - a.value);
  }, [restaurants]);

  if (oLoading || uLoading || rLoading) return <PageLoader minHeight="60vh" />;

  const pendingRestaurants = (restaurants || []).filter((r) => r.status === 'pending').length;
  const pendingDrivers = (users || []).filter((u) => u.user_type === 'delivery_person' && u.status === 'pending').length;

  return (
    <Stack spacing={3}>
      <Typography variant="h3">Platform overview</Typography>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="💰" color="success" label="Total revenue" value={formatCurrency(revenue)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="🧾" color="primary" label="Total orders" value={orders?.length || 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="👥" color="secondary" label="Registered users" value={users?.length || 0} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard icon="🏪" color="warning" label="Restaurants" value={restaurants?.length || 0} />
        </Grid>
      </Grid>

      {(pendingRestaurants > 0 || pendingDrivers > 0) && (
        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
          <Typography sx={{ fontWeight: 600 }}>Needs your attention</Typography>
          <Typography variant="body2" color="text.secondary">
            {pendingRestaurants > 0 && `${pendingRestaurants} restaurant${pendingRestaurants > 1 ? 's' : ''} awaiting approval`}
            {pendingRestaurants > 0 && pendingDrivers > 0 && ' · '}
            {pendingDrivers > 0 && `${pendingDrivers} delivery partner${pendingDrivers > 1 ? 's' : ''} awaiting approval`}
          </Typography>
        </Paper>
      )}

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Typography variant="h5" sx={{ mb: 1 }}>
              Orders - last 14 days
            </Typography>
            <LineChart
              height={280}
              series={[{ data: series.map((s) => s.orders), label: 'Orders', color: '#F47B20', area: true }]}
              xAxis={[{ scaleType: 'point', data: series.map((s) => s.label) }]}
              margin={{ left: 40, right: 20, top: 20, bottom: 30 }}
            />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="h5" sx={{ mb: 1 }}>
              Restaurants by cuisine
            </Typography>
            <BarChart
              height={280}
              series={[{ data: byCuisine.map((c) => c.value), color: '#1F2937' }]}
              xAxis={[{ scaleType: 'band', data: byCuisine.map((c) => c.label) }]}
              margin={{ left: 30, right: 10, top: 20, bottom: 60 }}
            />
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
}
