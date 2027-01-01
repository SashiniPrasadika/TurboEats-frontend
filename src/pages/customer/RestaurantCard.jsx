import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RatingStars from 'components/RatingStars';
import { formatCurrency } from 'utils/format';
import { CUISINE_EMOJI } from 'utils/constants';

export default function RestaurantCard({ r, favorited, onToggleFavorite }) {
  return (
    <Card variant="outlined" sx={{ height: '100%', position: 'relative' }}>
      <CardActionArea component={RouterLink} to={`/restaurants/${r.id}`} sx={{ height: '100%', alignItems: 'stretch' }}>
        <Box
          sx={{
            height: 132,
            background: 'linear-gradient(135deg,#FFE7D1,#FFD4A8)',
            display: 'grid',
            placeItems: 'center',
            fontSize: 46,
            position: 'relative'
          }}
        >
          {CUISINE_EMOJI[r.cuisine] || '🍽️'}
          {!r.is_open && (
            <Chip label="Closed" size="small" sx={{ position: 'absolute', top: 10, left: 10, bgcolor: 'rgba(0,0,0,0.6)', color: '#fff' }} />
          )}
        </Box>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 0.3 }}>
            {r.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {r.cuisine}
          </Typography>
          <RatingStars value={r.rating} count={r.review_count} />
          <Stack direction="row" spacing={1.5} sx={{ mt: 1.2 }} color="text.secondary">
            <Stack direction="row" spacing={0.5} alignItems="center">
              <AccessTimeOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption">
                {r.delivery_time_min}-{r.delivery_time_max} min
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.5} alignItems="center">
              <LocalShippingOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption">{formatCurrency(r.delivery_fee)}</Typography>
            </Stack>
          </Stack>
        </CardContent>
      </CardActionArea>
      {onToggleFavorite && (
        <IconButton
          size="small"
          onClick={(e) => {
            e.preventDefault();
            onToggleFavorite(r);
          }}
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            bgcolor: 'background.paper',
            boxShadow: 1,
            '&:hover': { bgcolor: 'background.paper' }
          }}
        >
          {favorited ? <FavoriteIcon color="primary" fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
        </IconButton>
      )}
    </Card>
  );
}
