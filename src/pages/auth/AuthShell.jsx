import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Logo from 'components/Logo';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from 'api/mock/seed';
import { USE_MOCK } from 'config';

export default function AuthShell({ title, subtitle, children, wide }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        py: 6,
        background: 'linear-gradient(160deg,#FFF7EF 0%,#F7F7F9 45%,#EFF3FF 100%)'
      }}
    >
      <Container maxWidth={wide ? 'sm' : 'xs'}>
        <Stack alignItems="center" spacing={3}>
          <Logo size={40} />
          <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, width: '100%' }}>
            <Stack spacing={0.5} sx={{ mb: 3 }}>
              <Typography variant="h3">{title}</Typography>
              {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
            </Stack>
            {children}
          </Paper>
          {USE_MOCK && (
            <Paper variant="outlined" sx={{ p: 2, width: '100%', bgcolor: 'grey.50' }}>
              <Typography variant="caption" sx={{ fontWeight: 700 }} color="text.secondary">
                DEMO ACCOUNTS &middot; password: {DEMO_PASSWORD}
              </Typography>
              <Grid container spacing={0.5} sx={{ mt: 0.5 }}>
                {DEMO_ACCOUNTS.map((a) => (
                  <Grid size={6} key={a.email}>
                    <Typography variant="caption" color="text.secondary">
                      <b>{a.role}:</b> {a.email}
                    </Typography>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          )}
        </Stack>
      </Container>
    </Box>
  );
}
