import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';

export default function StatCard({ icon, label, value, trend, color = 'primary' }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              {label}
            </Typography>
            <Typography variant="h3" sx={{ mt: 0.5 }}>
              {value}
            </Typography>
          </Box>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.5,
              display: 'grid',
              placeItems: 'center',
              bgcolor: `${color}.main`,
              color: '#fff',
              fontSize: 20
            }}
          >
            {icon}
          </Box>
        </Stack>
        {trend && (
          <Chip size="small" sx={{ mt: 1.5 }} color={trend.startsWith('-') ? 'error' : 'success'} label={trend} variant="outlined" />
        )}
      </CardContent>
    </Card>
  );
}
