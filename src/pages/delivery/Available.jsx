import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useNavigate } from 'react-router-dom';
import useApi from 'hooks/useApi';
import { deliveryService, orderService } from 'api/services/orders';
import { useAuth } from 'contexts/AuthContext';
import { useNotify } from 'contexts/NotifyContext';
import { ORDERS_POLL_MS } from 'config';
import PageLoader from 'components/PageLoader';
import EmptyState from 'components/EmptyState';
import { formatCurrency } from 'utils/format';

export default function DeliveryAvailable() {
  const { user, updateUser } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState(null);
  const [togglingOnline, setTogglingOnline] = useState(false);

  const { data: activeOrders } = useApi(() => orderService.list({ status: 'confirmed,preparing,ready,picked_up' }), [], {
    pollMs: ORDERS_POLL_MS
  });
  const myActive = (activeOrders || []).find((o) => o.delivery_person_id === user.id);

  const {
    data: available,
    loading,
    reload
  } = useApi(() => deliveryService.available(), [user.is_online, myActive?.id], {
    pollMs: !myActive ? ORDERS_POLL_MS : 0,
    enabled: !myActive
  });

  const toggleOnline = async (e) => {
    const is_online = e.target.checked;
    setTogglingOnline(true);
    try {
      await deliveryService.setAvailability(is_online);
      updateUser({ is_online });
    } catch (err) {
      notify.error(err);
    } finally {
      setTogglingOnline(false);
    }
  };

  const accept = async (order) => {
    setBusyId(order.id);
    try {
      await deliveryService.accept(order.id);
      notify.success('Order accepted - head to the restaurant');
      navigate('/delivery/active');
    } catch (e) {
      notify.error(e);
      reload();
    } finally {
      setBusyId(null);
    }
  };

  if (myActive) {
    return (
      <Stack spacing={2}>
        <Typography variant="h3">Available orders</Typography>
        <Alert severity="info">You have an active delivery in progress. Finish it before accepting a new one.</Alert>
        <Button variant="contained" onClick={() => navigate('/delivery/active')} sx={{ alignSelf: 'flex-start' }}>
          Go to active delivery
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" rowGap={1}>
        <Typography variant="h3">Available orders</Typography>
        <FormControlLabel
          control={<Switch checked={!!user.is_online} onChange={toggleOnline} disabled={togglingOnline} />}
          label={user.is_online ? 'Online' : 'Offline'}
        />
      </Stack>

      {!user.is_online ? (
        <EmptyState icon="😴" title="You're offline" description="Go online to start seeing delivery requests near you." />
      ) : loading && !available ? (
        <PageLoader minHeight="40vh" />
      ) : !available?.length ? (
        <EmptyState icon="🛵" title="No orders right now" description="New delivery requests will appear here automatically." />
      ) : (
        <Stack spacing={1.5}>
          {available.map((o) => (
            <Paper key={o.id} variant="outlined" sx={{ p: 2 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1.5}>
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>{o.order_number}</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary" sx={{ mt: 0.5 }}>
                    <StorefrontOutlinedIcon sx={{ fontSize: 16 }} />
                    <Typography variant="body2">{o.restaurant?.name}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                    <LocationOnOutlinedIcon sx={{ fontSize: 16 }} />
                    <Typography variant="body2">
                      {o.delivery_address.line1}, {o.delivery_address.city}
                    </Typography>
                  </Stack>
                </Box>
                <Stack alignItems={{ xs: 'flex-start', sm: 'flex-end' }} spacing={1}>
                  <Chip size="small" label={`Earn ${formatCurrency(o.delivery_fee)}`} color="success" variant="outlined" />
                  <Button variant="contained" size="small" loading={busyId === o.id} onClick={() => accept(o)}>
                    Accept
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
