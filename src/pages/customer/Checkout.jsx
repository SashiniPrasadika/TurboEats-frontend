import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import useApi from 'hooks/useApi';
import { useCart } from 'contexts/CartContext';
import { useNotify } from 'contexts/NotifyContext';
import { addressService } from 'api/services/account';
import { orderService, promoService } from 'api/services/orders';
import { getErrorMessage } from 'api/client';
import PageLoader from 'components/PageLoader';
import { formatCurrency } from 'utils/format';
import { PAYMENT_METHODS } from 'utils/constants';

export default function Checkout() {
  const cart = useCart();
  const navigate = useNavigate();
  const notify = useNotify();

  const { data: addresses, loading: addrLoading } = useApi(() => addressService.list(), []);
  const [addressId, setAddressId] = useState('');
  const [newAddress, setNewAddress] = useState({ label: 'Home', line1: '', city: 'Colombo' });
  const [payment, setPayment] = useState('cash');
  const [notes, setNotes] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promo, setPromo] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  if (!cart.count) return <Navigate to="/cart" replace />;

  const list = addresses || [];
  const selected = list.find((a) => a.id === addressId) || (!addressId && list.find((a) => a.is_default));
  const total = cart.subtotal + cart.restaurant.delivery_fee - (promo?.discount || 0);

  const applyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    setPromoError('');
    try {
      const res = await promoService.validate(promoCode.trim(), cart.subtotal);
      setPromo(res);
      notify.success(`Promo applied: -${formatCurrency(res.discount)}`);
    } catch (e) {
      setPromo(null);
      setPromoError(getErrorMessage(e, 'Invalid promo code'));
    } finally {
      setPromoLoading(false);
    }
  };

  const placeOrder = async () => {
    setError('');
    let addr = selected;
    if (!addr) {
      if (!newAddress.line1.trim()) return setError('Please add a delivery address');
      try {
        addr = await addressService.create(newAddress);
      } catch (e) {
        return setError(getErrorMessage(e));
      }
    }
    setPlacing(true);
    try {
      const order = await orderService.create({
        restaurant_id: cart.restaurant.id,
        items: cart.items.map((i) => ({ menu_item_id: i.menu_item_id, quantity: i.quantity, notes: '' })),
        delivery_address: { label: addr.label, line1: addr.line1, city: addr.city, latitude: addr.latitude, longitude: addr.longitude },
        payment_method: payment,
        promo_code: promo?.code,
        notes
      });
      cart.clear();
      notify.success('Order placed! Track it below.');
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (e) {
      setError(getErrorMessage(e, 'Could not place your order'));
    } finally {
      setPlacing(false);
    }
  };

  if (addrLoading) return <PageLoader minHeight="60vh" />;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h2" sx={{ mb: 3 }}>
        Checkout
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Stack spacing={3}>
            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="h5" sx={{ mb: 1.5 }}>
                Delivery address
              </Typography>
              {list.length > 0 ? (
                <RadioGroup value={addressId || selected?.id || ''} onChange={(e) => setAddressId(e.target.value)}>
                  {list.map((a) => (
                    <FormControlLabel
                      key={a.id}
                      value={a.id}
                      control={<Radio />}
                      sx={{ alignItems: 'flex-start', border: '1px solid', borderColor: 'divider', borderRadius: 2, mx: 0, mb: 1, p: 1 }}
                      label={
                        <Box>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography sx={{ fontWeight: 600 }}>{a.label}</Typography>
                            {a.is_default && <Chip label="Default" size="small" />}
                          </Stack>
                          <Typography variant="body2" color="text.secondary">
                            {a.line1}, {a.city}
                          </Typography>
                        </Box>
                      }
                    />
                  ))}
                </RadioGroup>
              ) : (
                <Stack spacing={2}>
                  <Typography color="text.secondary" variant="body2">
                    Add a delivery address for this order.
                  </Typography>
                  <TextField
                    label="Label"
                    value={newAddress.label}
                    onChange={(e) => setNewAddress((s) => ({ ...s, label: e.target.value }))}
                    size="small"
                  />
                  <TextField
                    label="Address"
                    value={newAddress.line1}
                    onChange={(e) => setNewAddress((s) => ({ ...s, line1: e.target.value }))}
                    size="small"
                    required
                  />
                  <TextField
                    label="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress((s) => ({ ...s, city: e.target.value }))}
                    size="small"
                  />
                </Stack>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="h5" sx={{ mb: 1.5 }}>
                Payment method
              </Typography>
              <RadioGroup value={payment} onChange={(e) => setPayment(e.target.value)}>
                {PAYMENT_METHODS.map((p) => (
                  <FormControlLabel
                    key={p.value}
                    value={p.value}
                    control={<Radio />}
                    label={
                      <>
                        <Typography sx={{ fontWeight: 600 }} component="span">
                          {p.label}
                        </Typography>{' '}
                        <Typography variant="body2" color="text.secondary" component="span">
                          — {p.hint}
                        </Typography>
                      </>
                    }
                  />
                ))}
              </RadioGroup>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="h5" sx={{ mb: 1.5 }}>
                Delivery notes (optional)
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={2}
                placeholder="E.g. leave at the gate, call on arrival..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Paper>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Paper variant="outlined" sx={{ p: 2.5, position: 'sticky', top: 90 }}>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              Order summary
            </Typography>
            <Stack spacing={0.75}>
              {cart.items.map((i) => (
                <Stack key={i.menu_item_id} direction="row" justifyContent="space-between">
                  <Typography variant="body2">
                    {i.quantity}× {i.name}
                  </Typography>
                  <Typography variant="body2">{formatCurrency(i.price * i.quantity)}</Typography>
                </Stack>
              ))}
            </Stack>
            <Divider sx={{ my: 1.5 }} />
            <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
              <TextField
                size="small"
                placeholder="Promo code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                fullWidth
              />
              <Button variant="outlined" onClick={applyPromo} loading={promoLoading}>
                Apply
              </Button>
            </Stack>
            {promoError && (
              <Alert severity="error" sx={{ mb: 1.5 }}>
                {promoError}
              </Alert>
            )}
            <Stack spacing={0.75}>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">Subtotal</Typography>
                <Typography>{formatCurrency(cart.subtotal)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">Delivery fee</Typography>
                <Typography>{formatCurrency(cart.restaurant.delivery_fee)}</Typography>
              </Stack>
              {promo && (
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="success.main">Promo ({promo.code})</Typography>
                  <Typography color="success.main">-{formatCurrency(promo.discount)}</Typography>
                </Stack>
              )}
            </Stack>
            <Divider sx={{ my: 1.5 }} />
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6">{formatCurrency(total)}</Typography>
            </Stack>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Button fullWidth size="large" variant="contained" onClick={placeOrder} loading={placing}>
              Place order
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
