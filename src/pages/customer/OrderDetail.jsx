import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Rating from '@mui/material/Rating';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import ArrowBackIcon from '@mui/icons-material/ArrowBackOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import useApi from 'hooks/useApi';
import { orderService } from 'api/services/orders';
import { reviewService } from 'api/services/catalog';
import { useOrderTracking } from 'hooks/useOrderTracking';
import { useNotify } from 'contexts/NotifyContext';

import PageLoader from 'components/PageLoader';
import ErrorState from 'components/ErrorState';
import StatusChip from 'components/StatusChip';
import ConfirmDialog from 'components/ConfirmDialog';
import TrackingMap from 'components/TrackingMap';
import { formatCurrency, formatDateTime } from 'utils/format';
import { TRACKING_STEPS } from 'utils/constants';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const { data: order, loading, error, reload, mutate } = useApi(() => orderService.get(id), [id], { pollMs: 6000 });
  const { data: tracking } = useOrderTracking(order);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [reviewSent, setReviewSent] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  if (loading && !order) return <PageLoader minHeight="70vh" />;
  if (error)
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <ErrorState error={error} onRetry={reload} />
      </Container>
    );
  if (!order) return null;

  const cancelled = order.status === 'cancelled';
  const activeIdx = TRACKING_STEPS.findIndex((s) => s.status === order.status);
  const canCancel = order.status === 'pending';

  const doCancel = async () => {
    setCancelling(true);
    try {
      const updated = await orderService.cancel(order.id, 'Cancelled by customer');
      mutate(updated);
      notify.success('Order cancelled');
    } catch (e) {
      notify.error(e);
    } finally {
      setCancelling(false);
      setCancelOpen(false);
    }
  };

  const submitReview = async () => {
    setReviewSubmitting(true);
    try {
      await reviewService.create({ order_id: order.id, rating: review.rating, comment: review.comment });
      setReviewSent(true);
      notify.success('Thanks for your review!');
    } catch (e) {
      notify.error(e);
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/orders')} sx={{ mb: 2 }}>
        Back to orders
      </Button>

      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h2">{order.order_number}</Typography>
          <Typography color="text.secondary">
            {order.restaurant?.name} &middot; {formatDateTime(order.created_at)}
          </Typography>
        </Box>
        <StatusChip status={order.status} />
      </Stack>

      {cancelled ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          This order was cancelled{order.cancel_reason ? `: ${order.cancel_reason}` : '.'}
        </Alert>
      ) : (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
          <Stepper activeStep={activeIdx} alternativeLabel sx={{ mb: order.status === 'picked_up' || order.status === 'ready' ? 3 : 0 }}>
            {TRACKING_STEPS.map((s) => (
              <Step key={s.status}>
                <StepLabel>{s.label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          {tracking?.courier && (
            <Box sx={{ mt: 2 }}>
              <TrackingMap restaurant={tracking.restaurant} destination={tracking.destination} courier={tracking.courier} />
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.5 }}>
                <Box>
                  {tracking.driver && (
                    <Typography variant="body2" color="text.secondary">
                      {tracking.driver.name} &middot; {tracking.driver.vehicle_type} {tracking.driver.vehicle_number}
                    </Typography>
                  )}
                  {tracking.eta_minutes != null && <Typography sx={{ fontWeight: 700 }}>ETA: ~{tracking.eta_minutes} min</Typography>}
                </Box>
                {tracking.driver?.phone_number && (
                  <Button startIcon={<PhoneOutlinedIcon />} size="small" href={`tel:${tracking.driver.phone_number}`}>
                    Call rider
                  </Button>
                )}
              </Stack>
            </Box>
          )}
        </Paper>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              Items
            </Typography>
            <Stack spacing={1} divider={<Divider />}>
              {order.items.map((i, idx) => (
                <Stack key={idx} direction="row" justifyContent="space-between">
                  <Typography variant="body2">
                    {i.quantity}× {i.name}
                  </Typography>
                  <Typography variant="body2">{formatCurrency(i.price * i.quantity)}</Typography>
                </Stack>
              ))}
            </Stack>
            <Divider sx={{ my: 1.5 }} />
            <Stack spacing={0.5}>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">Subtotal</Typography>
                <Typography>{formatCurrency(order.subtotal)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">Delivery fee</Typography>
                <Typography>{formatCurrency(order.delivery_fee)}</Typography>
              </Stack>
              {order.discount > 0 && (
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="success.main">Discount {order.promo_code && `(${order.promo_code})`}</Typography>
                  <Typography color="success.main">-{formatCurrency(order.discount)}</Typography>
                </Stack>
              )}
              <Divider sx={{ my: 0.5 }} />
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="h6">Total</Typography>
                <Typography variant="h6">{formatCurrency(order.total)}</Typography>
              </Stack>
            </Stack>
          </Paper>

          {order.status === 'delivered' && !reviewSent && (
            <Paper variant="outlined" sx={{ p: 2.5, mt: 2 }}>
              <Typography variant="h5" sx={{ mb: 1 }}>
                Rate your order
              </Typography>
              <Rating value={review.rating} onChange={(_, v) => setReview((r) => ({ ...r, rating: v || 1 }))} size="large" />
              <TextField
                fullWidth
                multiline
                minRows={2}
                placeholder="How was everything?"
                sx={{ mt: 1.5, mb: 1.5 }}
                value={review.comment}
                onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))}
              />
              <Button variant="contained" onClick={submitReview} loading={reviewSubmitting}>
                Submit review
              </Button>
            </Paper>
          )}
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              Delivery details
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {order.delivery_address.label}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              {order.delivery_address.line1}, {order.delivery_address.city}
            </Typography>
            <Chip size="small" label={order.payment_method === 'cash' ? 'Cash on delivery' : 'Card on delivery'} sx={{ mb: 1 }} />
            {order.notes && (
              <Typography variant="body2" color="text.secondary">
                Note: {order.notes}
              </Typography>
            )}
            {canCancel && (
              <Button color="error" variant="outlined" fullWidth sx={{ mt: 2 }} onClick={() => setCancelOpen(true)}>
                Cancel order
              </Button>
            )}
          </Paper>
        </Grid>
      </Grid>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel this order?"
        description="This cannot be undone. The restaurant hasn't started preparing your order yet."
        confirmText="Cancel order"
        color="error"
        loading={cancelling}
        onClose={() => setCancelOpen(false)}
        onConfirm={doCancel}
      />
    </Container>
  );
}
