import { Link as RouterLink } from 'react-router-dom';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { ACTIVE_STATUSES } from 'utils/constants';
import useApi from 'hooks/useApi';
import { orderService } from 'api/services/orders';
import { ORDERS_POLL_MS } from 'config';
import StatusChip from 'components/StatusChip';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import ErrorState from 'components/ErrorState';
import { formatCurrency, formatDateTime } from 'utils/format';

export default function Orders() {
  const { data: orders, loading, error, reload } = useApi(() => orderService.list(), [], { pollMs: ORDERS_POLL_MS });

  if (loading && !orders) return <PageLoader minHeight="60vh" />;
  if (error)
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <ErrorState error={error} onRetry={reload} />
      </Container>
    );

  const active = (orders || []).filter((o) => ACTIVE_STATUSES.includes(o.status));
  const past = (orders || []).filter((o) => !ACTIVE_STATUSES.includes(o.status));

  const Row = ({ o }) => (
    <Paper
      variant="outlined"
      component={RouterLink}
      to={`/orders/${o.id}`}
      sx={{ p: 2, display: 'block', textDecoration: 'none', color: 'inherit', '&:hover': { borderColor: 'primary.main' } }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
        <Box>
          <Typography sx={{ fontWeight: 700 }}>{o.restaurant?.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {o.order_number} &middot; {o.items.reduce((s, i) => s + i.quantity, 0)} items &middot; {formatDateTime(o.created_at)}
          </Typography>
        </Box>
        <Stack alignItems="flex-end" spacing={0.5}>
          <StatusChip status={o.status} />
          <Typography sx={{ fontWeight: 700 }}>{formatCurrency(o.total)}</Typography>
        </Stack>
      </Stack>
    </Paper>
  );

  if (!orders?.length) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <EmptyState
          icon="🧾"
          title="No orders yet"
          description="Once you place an order it will show up here."
          action={
            <Button component={RouterLink} to="/" variant="contained">
              Order now
            </Button>
          }
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h2" sx={{ mb: 3 }}>
        My orders
      </Typography>
      {active.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Active
          </Typography>
          <Stack spacing={1.5}>
            {active.map((o) => (
              <Row key={o.id} o={o} />
            ))}
          </Stack>
        </Box>
      )}
      {past.length > 0 && (
        <Box>
          <Typography variant="h5" sx={{ mb: 1.5 }}>
            Past orders
          </Typography>
          <Stack spacing={1.5} divider={<Divider sx={{ display: 'none' }} />}>
            {past.map((o) => (
              <Row key={o.id} o={o} />
            ))}
          </Stack>
        </Box>
      )}
    </Container>
  );
}
