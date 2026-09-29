import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function EmptyState({ icon = '🍽️', title, description, action }) {
  return (
    <Stack alignItems="center" spacing={1.5} sx={{ py: 8, px: 2, textAlign: 'center' }}>
      <Box sx={{ fontSize: 56, lineHeight: 1 }}>{icon}</Box>
      <Typography variant="h5">{title}</Typography>
      {description && (
        <Typography color="text.secondary" sx={{ maxWidth: 380 }}>
          {description}
        </Typography>
      )}
      {action}
    </Stack>
  );
}
