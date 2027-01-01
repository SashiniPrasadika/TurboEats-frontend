import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import useApi from 'hooks/useApi';
import { orderService } from 'api/services/orders';
import { useAuth } from 'contexts/AuthContext';
import { useNotify } from 'contexts/NotifyContext';
import { useCourierBroadcast, useOrderTracking } from 'hooks/useOrderTracking';
import { ORDERS_POLL_MS } from 'config';
import PageLoader from 'components/PageLoader';
import EmptyState from 'components/EmptyState';
import TrackingMap from 'components/TrackingMap';
import { formatCurrency } from 'utils/format';

const NEXT = { ready: 'picked_up', picked_up: 'delivered' };
const LABEL = { ready: 'Confirm pickup from restaurant', picked_up: 'Mark as delivered' };

export default function DeliveryActive() {
  const { user } = useAuth();
  const notify = useNotify();
  const {
    data: orders,
    loading,
    mutate,
    reload
  } = useApi(() => orderService.list({ status: 'confirmed,preparing,ready,picked_up' }), [], { pollMs: ORDERS_POLL_MS });
  const order = (orders || []).find((o) => o.delivery_person_id === user.id);
  const { data: tracking } = useOrderTracking(order);
  useCourierBroadcast(order?.status === 'picked_up');

  if (loading && !orders) return <PageLoader minHeight="60vh" />;
  if (!order) {
    return <EmptyState icon="🛵" title="No active delivery" description="Accept an order from the Available orders tab to get started." />;
  }

  const waitingForRestaurant = order.status !== 'ready' && order.status !== 'picked_up';

  const advance = async () => {
    try {
      const updated = await orderService.updateStatus(order.id, NEXT[order.status]);
      mutate((list) => list.map((o) => (o.id === order.id ? updated : o)));
      if (updated.status === 'delivered') {
        notify.success(`Delivered! You earned ${formatCurrency(updated.driver_earning)}`);
        setTimeout(reload, 800);
      } else {
        notify.success('Status updated');
      }
    } catch (e) {
      notify.error(e);
    }
  };

  return (
    <Container maxWidth="sm" disableGutters>
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h3">Active delivery</Typography>
          <Chip label={order.order_number} />
        </Stack>

        {waitingForRestaurant && (
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography sx={{ fontWeight: 600 }}>Waiting for the restaurant</Typography>
            <Typography variant="body2" color="text.secondary">
              You'll be able to confirm pickup once the order is marked ready.
            </Typography>
          </Paper>
        )}

        {tracking?.courier && !waitingForRestaurant && (
          <TrackingMap restaurant={tracking.restaurant} destination={tracking.destination} courier={tracking.courier} height={260} />
        )}

        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Pickup
          </Typography>
          <Stack direction="row" spacing={1.5}>
            <LocationOnOutlinedIcon color="action" />
            <Box>
              <Typography sx={{ fontWeight: 600 }}>{order.restaurant?.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {order.restaurant?.address}
              </Typography>
            </Box>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Drop-off
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="space-between">
            <Stack direction="row" spacing={1.5}>
              <LocationOnOutlinedIcon color="action" />
              <Box>
                <Typography sx={{ fontWeight: 600 }}>{order.delivery_address.label}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {order.delivery_address.line1}, {order.delivery_address.city}
                </Typography>
              </Box>
            </Stack>
            {order.customer?.phone_number && (
              <Button size="small" startIcon={<PhoneOutlinedIcon />} href={`tel:${order.customer.phone_number}`}>
                Call
              </Button>
            )}
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Order items ({order.items.reduce((s, i) => s + i.quantity, 0)})
          </Typography>
          <Stack spacing={0.5}>
            {order.items.map((i, idx) => (
              <Typography key={idx} variant="body2" color="text.secondary">
                {i.quantity}× {i.name}
              </Typography>
            ))}
          </Stack>
          <Divider sx={{ my: 1.5 }} />
          <Stack direction="row" justifyContent="space-between">
            <Typography sx={{ fontWeight: 700 }}>Order total</Typography>
            <Typography sx={{ fontWeight: 700 }}>{formatCurrency(order.total)}</Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between">
            <Typography color="success.main">Your earning</Typography>
            <Typography color="success.main" sx={{ fontWeight: 700 }}>
              {formatCurrency(order.delivery_fee)}
            </Typography>
          </Stack>
          <Chip
            size="small"
            sx={{ mt: 1 }}
            label={order.payment_method === 'cash' ? 'Collect cash on delivery' : 'Paid by card'}
            color={order.payment_method === 'cash' ? 'warning' : 'success'}
            variant="outlined"
          />
        </Paper>

        {!waitingForRestaurant && (
          <Button variant="contained" size="large" onClick={advance}>
            {LABEL[order.status]}
          </Button>
        )}
      </Stack>
    </Container>
  );
}
