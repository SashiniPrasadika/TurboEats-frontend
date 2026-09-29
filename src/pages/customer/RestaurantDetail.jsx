import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Rating from '@mui/material/Rating';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import useApi from 'hooks/useApi';
import { restaurantService, menuService, reviewService } from 'api/services/catalog';
import { useCart } from 'contexts/CartContext';
import { useNotify } from 'contexts/NotifyContext';
import PageLoader from 'components/PageLoader';
import ErrorState from 'components/ErrorState';
import EmptyState from 'components/EmptyState';
import RatingStars from 'components/RatingStars';
import QuantityStepper from 'components/QuantityStepper';
import ConfirmDialog from 'components/ConfirmDialog';
import { formatCurrency, timeAgo } from 'utils/format';
import { groupBy } from 'utils/stats';
import { CUISINE_EMOJI } from 'utils/constants';

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const cart = useCart();
  const [tab, setTab] = useState('menu');
  const [pendingItem, setPendingItem] = useState(null);

  const { data: restaurant, loading, error, reload } = useApi(() => restaurantService.get(id), [id]);
  const { data: menuItems, loading: menuLoading } = useApi(() => menuService.list(id), [id]);
  const { data: reviews } = useApi(() => reviewService.list(id), [id]);

  const grouped = useMemo(() => groupBy(menuItems || [], (m) => m.category), [menuItems]);
  const categories = Object.keys(grouped);

  if (loading) return <PageLoader minHeight="70vh" />;
  if (error)
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <ErrorState error={error} onRetry={reload} />
      </Container>
    );
  if (!restaurant) return null;

  const handleAdd = (item) => {
    if (!cart.canAdd(restaurant.id)) {
      setPendingItem(item);
      return;
    }
    cart.add(restaurant, item, 1);
  };

  const confirmReplace = () => {
    cart.clear();
    cart.add(restaurant, pendingItem, 1);
    setPendingItem(null);
    notify.info(`Cart cleared - started a new order from ${restaurant.name}`);
  };

  return (
    <Box>
      <Box sx={{ height: 200, background: 'linear-gradient(135deg,#FFE7D1,#FFD4A8)', display: 'grid', placeItems: 'center', fontSize: 72 }}>
        {CUISINE_EMOJI[restaurant.cuisine] || '🍽️'}
      </Box>
      <Container maxWidth="lg" sx={{ mt: -4 }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="h2">{restaurant.name}</Typography>
                <Chip size="small" label={restaurant.is_open ? 'Open now' : 'Closed'} color={restaurant.is_open ? 'success' : 'default'} />
              </Stack>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {restaurant.cuisine} &middot; {restaurant.description}
              </Typography>
              <Stack direction="row" spacing={2.5} sx={{ mt: 1.5, flexWrap: 'wrap' }} rowGap={1}>
                <RatingStars value={restaurant.rating} count={restaurant.review_count} />
                <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                  <AccessTimeOutlinedIcon fontSize="small" />
                  <Typography variant="body2">
                    {restaurant.delivery_time_min}-{restaurant.delivery_time_max} min
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                  <LocalShippingOutlinedIcon fontSize="small" />
                  <Typography variant="body2">{formatCurrency(restaurant.delivery_fee)} delivery</Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} alignItems="center" color="text.secondary">
                  <LocationOnOutlinedIcon fontSize="small" />
                  <Typography variant="body2">{restaurant.address}</Typography>
                </Stack>
              </Stack>
            </Box>
            {cart.count > 0 && cart.restaurant?.id === restaurant.id && (
              <Button variant="contained" size="large" onClick={() => navigate('/cart')}>
                View cart &middot; {formatCurrency(cart.subtotal)}
              </Button>
            )}
          </Stack>
        </Paper>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mt: 2 }}>
          <Tab value="menu" label="Menu" />
          <Tab value="reviews" label={`Reviews (${reviews?.length || 0})`} />
          <Tab value="info" label="Info" />
        </Tabs>
        <Divider sx={{ mb: 3 }} />

        {tab === 'menu' &&
          (menuLoading ? (
            <PageLoader />
          ) : !categories.length ? (
            <EmptyState icon="🍽️" title="Menu coming soon" description="This restaurant hasn't added any items yet." />
          ) : (
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, md: 8 }}>
                {categories.map((cat) => (
                  <Box key={cat} sx={{ mb: 4 }}>
                    <Typography variant="h4" sx={{ mb: 1.5 }}>
                      {cat}
                    </Typography>
                    <Stack spacing={1.5}>
                      {grouped[cat].map((item) => (
                        <Card key={item.id} variant="outlined">
                          <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box
                              sx={{
                                width: 56,
                                height: 56,
                                borderRadius: 2,
                                bgcolor: 'grey.100',
                                display: 'grid',
                                placeItems: 'center',
                                fontSize: 26,
                                flexShrink: 0
                              }}
                            >
                              {item.emoji || '🍽️'}
                            </Box>
                            <Box sx={{ flexGrow: 1 }}>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Typography variant="h6">{item.name}</Typography>
                                {item.is_popular && <Chip size="small" label="Popular" color="primary" variant="outlined" />}
                                {!item.is_available && <Chip size="small" label="Sold out" />}
                              </Stack>
                              <Typography variant="body2" color="text.secondary" sx={{ my: 0.3 }}>
                                {item.description}
                              </Typography>
                              <Typography variant="subtitle1" color="primary.dark" sx={{ fontWeight: 700 }}>
                                {formatCurrency(item.price)}
                              </Typography>
                            </Box>
                            {item.is_available &&
                              restaurant.is_open &&
                              (cart.quantityOf(item.id) > 0 ? (
                                <QuantityStepper value={cart.quantityOf(item.id)} onChange={(q) => cart.setQuantity(item.id, q)} />
                              ) : (
                                <Button variant="outlined" onClick={() => handleAdd(item)}>
                                  Add
                                </Button>
                              ))}
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  </Box>
                ))}
              </Grid>
              <Grid size={{ xs: 12, md: 4 }} sx={{ display: { xs: 'none', md: 'block' } }}>
                <Paper variant="outlined" sx={{ p: 2.5, position: 'sticky', top: 90 }}>
                  <Typography variant="h5" sx={{ mb: 1 }}>
                    Your order
                  </Typography>
                  {cart.count && cart.restaurant?.id === restaurant.id ? (
                    <>
                      <Stack spacing={1} divider={<Divider />}>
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
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
                        <Typography sx={{ fontWeight: 700 }}>Subtotal</Typography>
                        <Typography sx={{ fontWeight: 700 }}>{formatCurrency(cart.subtotal)}</Typography>
                      </Stack>
                      <Button fullWidth variant="contained" size="large" onClick={() => navigate('/cart')}>
                        Go to cart
                      </Button>
                    </>
                  ) : (
                    <Typography color="text.secondary" variant="body2">
                      Add items from the menu to start your order.
                    </Typography>
                  )}
                </Paper>
              </Grid>
            </Grid>
          ))}

        {tab === 'reviews' && (
          <Box sx={{ maxWidth: 720, pb: 4 }}>
            {!reviews?.length ? (
              <EmptyState icon="⭐" title="No reviews yet" description="Be the first to order and leave a review." />
            ) : (
              <Stack spacing={2}>
                {reviews.map((r) => (
                  <Paper key={r.id} variant="outlined" sx={{ p: 2 }}>
                    <Stack direction="row" spacing={1.5}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>{r.user_name?.[0] || '?'}</Avatar>
                      <Box sx={{ flexGrow: 1 }}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography sx={{ fontWeight: 700 }}>{r.user_name}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {timeAgo(r.created_at)}
                          </Typography>
                        </Stack>
                        <Rating value={r.rating} size="small" readOnly />
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {r.comment}
                        </Typography>
                        {r.reply && (
                          <Paper variant="outlined" sx={{ p: 1.5, mt: 1, bgcolor: 'grey.50' }}>
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>
                              Response from {restaurant.name}
                            </Typography>
                            <Typography variant="body2">{r.reply}</Typography>
                          </Paper>
                        )}
                      </Box>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Box>
        )}

        {tab === 'info' && (
          <Stack spacing={1.5} sx={{ maxWidth: 480, pb: 4 }}>
            <Stack direction="row" spacing={1.5}>
              <LocationOnOutlinedIcon color="action" />
              <Typography>
                {restaurant.address}, {restaurant.city}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <PhoneOutlinedIcon color="action" />
              <Typography>{restaurant.phone}</Typography>
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <AccessTimeOutlinedIcon color="action" />
              <Typography>Open {restaurant.opening_hours}</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Minimum order: {formatCurrency(restaurant.min_order)}
            </Typography>
          </Stack>
        )}
      </Container>

      <ConfirmDialog
        open={!!pendingItem}
        title="Start a new order?"
        description="Your cart has items from another restaurant. Adding this item will clear your current cart."
        confirmText="Clear & add item"
        onClose={() => setPendingItem(null)}
        onConfirm={confirmReplace}
      />
    </Box>
  );
}
