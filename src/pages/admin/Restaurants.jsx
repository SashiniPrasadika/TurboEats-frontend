import { useMemo, useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import useApi from 'hooks/useApi';
import { restaurantService } from 'api/services/catalog';
import { useNotify } from 'contexts/NotifyContext';
import SearchField from 'components/SearchField';
import RatingStars from 'components/RatingStars';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import ConfirmDialog from 'components/ConfirmDialog';
import { formatCurrency } from 'utils/format';
import { CUISINE_EMOJI } from 'utils/constants';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'suspended', label: 'Suspended' }
];

export default function AdminRestaurants() {
  const notify = useNotify();
  const { data: restaurants, loading, mutate } = useApi(() => restaurantService.list({}), []);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [action, setAction] = useState(null);

  const filtered = useMemo(() => {
    let list = restaurants || [];
    if (tab !== 'all') list = list.filter((r) => r.status === tab);
    if (search.trim()) list = list.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [restaurants, tab, search]);

  const apply = async () => {
    const { restaurant, status } = action;
    try {
      const updated = await restaurantService.setStatus(restaurant.id, status);
      mutate((list) => list.map((r) => (r.id === restaurant.id ? updated : r)));
      notify.success(`${restaurant.name} ${status}`);
    } catch (e) {
      notify.error(e);
    } finally {
      setAction(null);
    }
  };

  if (loading) return <PageLoader minHeight="60vh" />;

  const pendingCount = (restaurants || []).filter((r) => r.status === 'pending').length;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" rowGap={1.5}>
        <Typography variant="h3">Restaurants</Typography>
        <SearchField value={search} onChange={setSearch} placeholder="Search restaurants..." />
      </Stack>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable">
        {TABS.map((t) => (
          <Tab key={t.value} value={t.value} label={t.value === 'pending' && pendingCount ? `${t.label} (${pendingCount})` : t.label} />
        ))}
      </Tabs>

      {!filtered.length ? (
        <EmptyState icon="🏪" title="No restaurants found" description="Try a different search or filter." />
      ) : (
        <Grid container spacing={2}>
          {filtered.map((r) => (
            <Grid key={r.id} size={{ xs: 12, sm: 6, lg: 4 }}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Stack direction="row" spacing={1.5}>
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: 2,
                      bgcolor: 'grey.100',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 24,
                      flexShrink: 0
                    }}
                  >
                    {CUISINE_EMOJI[r.cuisine] || '🍽️'}
                  </Box>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 700 }} noWrap>
                      {r.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {r.cuisine}
                    </Typography>
                    <RatingStars value={r.rating} count={r.review_count} size="small" />
                  </Box>
                </Stack>
                <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                  <Chip
                    size="small"
                    label={r.status}
                    color={r.status === 'approved' ? 'success' : r.status === 'pending' ? 'warning' : 'error'}
                  />
                  <Chip size="small" variant="outlined" label={r.is_open ? 'Open' : 'Closed'} />
                </Stack>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                  {r.address}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Min order {formatCurrency(r.min_order)} &middot; Delivery {formatCurrency(r.delivery_fee)}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                  {r.status === 'pending' && (
                    <Button size="small" variant="contained" onClick={() => setAction({ restaurant: r, status: 'approved' })}>
                      Approve
                    </Button>
                  )}
                  {r.status !== 'suspended' && (
                    <Button size="small" color="error" variant="outlined" onClick={() => setAction({ restaurant: r, status: 'suspended' })}>
                      Suspend
                    </Button>
                  )}
                  {r.status === 'suspended' && (
                    <Button size="small" variant="outlined" onClick={() => setAction({ restaurant: r, status: 'approved' })}>
                      Reinstate
                    </Button>
                  )}
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <ConfirmDialog
        open={!!action}
        title={action ? `${action.status === 'approved' ? 'Approve' : 'Suspend'} ${action.restaurant.name}?` : ''}
        description={
          action?.status === 'approved'
            ? 'This restaurant will become visible to customers.'
            : 'This restaurant will be hidden from customers and stop receiving orders.'
        }
        confirmText={action?.status === 'approved' ? 'Approve' : 'Suspend'}
        color={action?.status === 'approved' ? 'primary' : 'error'}
        onClose={() => setAction(null)}
        onConfirm={apply}
      />
    </Stack>
  );
}
