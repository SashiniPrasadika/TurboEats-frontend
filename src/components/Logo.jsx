import { Link as RouterLink } from 'react-router-dom';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';

export default function Logo({ to = '/', size = 34, hideText = false }) {
  return (
    <Stack
      component={RouterLink}
      to={to}
      direction="row"
      spacing={1.1}
      alignItems="center"
      sx={{ textDecoration: 'none', color: 'inherit' }}
    >
      <Box
        sx={{
          width: size,
          height: size,
          borderRadius: '30%',
          display: 'grid',
          placeItems: 'center',
          background: (t) => `linear-gradient(135deg, ${t.palette.primary.main}, ${t.palette.primary.dark})`,
          color: '#fff',
          fontSize: size * 0.52,
          boxShadow: (t) => `0 4px 10px ${alpha(t.palette.primary.main, 0.35)}`,
          flexShrink: 0
        }}
      >
        🛵
      </Box>
      {!hideText && (
        <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: -0.5, fontSize: size * 0.5 }}>
          Turbo
          <Box component="span" sx={{ color: 'primary.main' }}>
            Eats
          </Box>
        </Typography>
      )}
    </Stack>
  );
}
