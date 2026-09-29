import Rating from '@mui/material/Rating';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function RatingStars({ value, count, size = 'small', showCount = true }) {
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <Rating value={Number(value) || 0} precision={0.1} size={size} readOnly />
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {Number(value || 0).toFixed(1)}
      </Typography>
      {showCount && count !== undefined && (
        <Typography variant="body2" color="text.secondary">
          ({count})
        </Typography>
      )}
    </Stack>
  );
}
