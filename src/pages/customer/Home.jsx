import { useMemo, useState } from 'react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import useApi from 'hooks/useApi';
import { restaurantService, categoryService, favoriteService } from 'api/services/catalog';
import { useAuth } from 'contexts/AuthContext';
import { useNotify } from 'contexts/NotifyContext';
import SearchField from 'components/SearchField';
import EmptyState from 'components/EmptyState';
import ErrorState from 'components/ErrorState';
import PageLoader from 'components/PageLoader';
import RestaurantCard from './RestaurantCard';
import { CUISINE_EMOJI } from 'utils/constants';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const notify = useNotify();
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('All');
  const [sort, setSort] = useState('rating');

  const { data: restaurants, loading, error, reload } = useApi(() => restaurantService.list({ sort }), [sort]);
  const { data: categories } = useApi(() => categoryService.list(), []);
  const { data: favorites, mutate: mutateFav } = useApi(
    () => (isAuthenticated ? favoriteService.list() : Promise.resolve([])),
    [isAuthenticated]
  );

  const favIds = useMemo(() => new Set((favorites || []).map((f) => f.id)), [favorites]);

  const filtered = useMemo(() => {
    let list = restaurants || [];
    if (cuisine !== 'All') list = list.filter((r) => r.cuisine === cuisine);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((r) => r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q));
    }
    return list;
  }, [restaurants, cuisine, search]);

  const toggleFavorite = async (r) => {
    if (!isAuthenticated) return notify.info('Sign in to save favorites');
    const isFav = favIds.has(r.id);
    mutateFav((list) => (isFav ? (list || []).filter((x) => x.id !== r.id) : [...(list || []), r]));
    try {
      await (isFav ? favoriteService.remove(r.id) : favoriteService.add(r.id));
    } catch (e) {
      notify.error(e);
    }
  };

  return (
    <Box>
      <Box sx={{ background: 'linear-gradient(135deg,#FFF3E6,#FFE3C8)', py: { xs: 5, md: 7 } }}>
        <Container maxWidth="lg">
          <Stack spacing={0.5}>
            <Stack direction="row" spacing={1} alignItems="center" color="text.secondary">
              <LocationOnOutlinedIcon fontSize="small" />
              <Typography variant="body2">Delivering to Colombo, Sri Lanka</Typography>
            </Stack>
            <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' } }}>
              Craving something good?
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Order from the best local restaurants, delivered fast.
            </Typography>
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder="Search restaurants or cuisines..."
              size="medium"
              sx={{ maxWidth: 460, bgcolor: 'background.paper' }}
            />
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 2 }}>
          {['All', ...(categories || []).map((c) => c.name)].map((c) => (
            <Chip
              key={c}
              label={c === 'All' ? 'All' : `${CUISINE_EMOJI[c] || ''} ${c}`}
              onClick={() => setCuisine(c)}
              color={cuisine === c ? 'primary' : 'default'}
              variant={cuisine === c ? 'filled' : 'outlined'}
              sx={{ flexShrink: 0 }}
            />
          ))}
        </Stack>

        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h4">{loading ? 'Loading restaurants...' : `${filtered.length} restaurants`}</Typography>
          <Stack direction="row" spacing={1}>
            {[
              { v: 'rating', l: 'Top rated' },
              { v: 'delivery_time', l: 'Fastest' },
              { v: 'delivery_fee', l: 'Cheapest delivery' }
            ].map((o) => (
              <Chip
                key={o.v}
                label={o.l}
                size="small"
                color={sort === o.v ? 'primary' : 'default'}
                variant={sort === o.v ? 'filled' : 'outlined'}
                onClick={() => setSort(o.v)}
              />
            ))}
          </Stack>
        </Stack>

        {loading && !restaurants ? (
          <PageLoader />
        ) : error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          <EmptyState icon="🔎" title="No restaurants found" description="Try a different search or cuisine filter." />
        ) : (
          <Grid container spacing={2.5}>
            {filtered.map((r) => (
              <Grid key={r.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <RestaurantCard r={r} favorited={favIds.has(r.id)} onToggleFavorite={toggleFavorite} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
}
