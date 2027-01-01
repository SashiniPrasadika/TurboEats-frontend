import { Link as RouterLink } from 'react-router-dom';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import useApi from 'hooks/useApi';
import { favoriteService } from 'api/services/catalog';
import { useNotify } from 'contexts/NotifyContext';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import RestaurantCard from './RestaurantCard';

export default function Favorites() {
  const notify = useNotify();
  const { data: favorites, loading, mutate } = useApi(() => favoriteService.list(), []);

  const remove = async (r) => {
    mutate((list) => (list || []).filter((x) => x.id !== r.id));
    try {
      await favoriteService.remove(r.id);
    } catch (e) {
      notify.error(e);
    }
  };

  if (loading) return <PageLoader minHeight="60vh" />;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h2" sx={{ mb: 3 }}>
        Favorites
      </Typography>
      {!favorites?.length ? (
        <EmptyState
          icon="💛"
          title="No favorites yet"
          description="Tap the heart on a restaurant to save it here."
          action={
            <Button component={RouterLink} to="/" variant="contained">
              Browse restaurants
            </Button>
          }
        />
      ) : (
        <Grid container spacing={2.5}>
          {favorites.map((r) => (
            <Grid key={r.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <RestaurantCard r={r} favorited onToggleFavorite={remove} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
