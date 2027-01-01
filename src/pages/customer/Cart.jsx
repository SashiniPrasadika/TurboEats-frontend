import { Link as RouterLink, useNavigate } from 'react-router-dom';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useCart } from 'contexts/CartContext';
import EmptyState from 'components/EmptyState';
import QuantityStepper from 'components/QuantityStepper';
import { formatCurrency } from 'utils/format';

export default function Cart() {
  const cart = useCart();
  const navigate = useNavigate();

  if (!cart.count) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Browse restaurants and add some delicious food to get started."
          action={
            <Button component={RouterLink} to="/" variant="contained">
              Browse restaurants
            </Button>
          }
        />
      </Container>
    );
  }

  const belowMin = cart.restaurant?.min_order && cart.subtotal < cart.restaurant.min_order;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h2" sx={{ mb: 0.5 }}>
        Your cart
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        from {cart.restaurant?.name}
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={2} divider={<Divider />}>
              {cart.items.map((i) => (
                <Stack key={i.menu_item_id} direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      bgcolor: 'grey.100',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 22
                    }}
                  >
                    {i.emoji || '🍽️'}
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography sx={{ fontWeight: 600 }}>{i.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatCurrency(i.price)} each
                    </Typography>
                  </Box>
                  <QuantityStepper value={i.quantity} onChange={(q) => cart.setQuantity(i.menu_item_id, q)} />
                  <Typography sx={{ fontWeight: 700, minWidth: 84, textAlign: 'right' }}>{formatCurrency(i.price * i.quantity)}</Typography>
                  <IconButton size="small" color="error" onClick={() => cart.setQuantity(i.menu_item_id, 0)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Stack>
              ))}
            </Stack>
          </Paper>
          <Button component={RouterLink} to={`/restaurants/${cart.restaurant.id}`} sx={{ mt: 1.5 }}>
            + Add more items
          </Button>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Paper variant="outlined" sx={{ p: 2.5, position: 'sticky', top: 90 }}>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              Order summary
            </Typography>
            <Stack spacing={1}>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">Subtotal</Typography>
                <Typography>{formatCurrency(cart.subtotal)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography color="text.secondary">Delivery fee</Typography>
                <Typography>{formatCurrency(cart.restaurant.delivery_fee)}</Typography>
              </Stack>
              <Divider sx={{ my: 1 }} />
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="h6">Estimated total</Typography>
                <Typography variant="h6">{formatCurrency(cart.subtotal + cart.restaurant.delivery_fee)}</Typography>
              </Stack>
            </Stack>
            {belowMin && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Add {formatCurrency(cart.restaurant.min_order - cart.subtotal)} more to meet the {formatCurrency(cart.restaurant.min_order)}{' '}
                minimum order.
              </Alert>
            )}
            <Button fullWidth size="large" variant="contained" sx={{ mt: 2 }} disabled={belowMin} onClick={() => navigate('/checkout')}>
              Proceed to checkout
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
