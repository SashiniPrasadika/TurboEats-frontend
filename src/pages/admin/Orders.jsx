import { useMemo, useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import useApi from 'hooks/useApi';
import { orderService } from 'api/services/orders';
import { ORDERS_POLL_MS } from 'config';
import SearchField from 'components/SearchField';
import StatusChip from 'components/StatusChip';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import { formatCurrency, formatDateTime } from 'utils/format';

export default function AdminOrders() {
  const { data: orders, loading } = useApi(() => orderService.list(), [], { pollMs: ORDERS_POLL_MS });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const filtered = useMemo(() => {
    let list = orders || [];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.restaurant?.name.toLowerCase().includes(q) ||
          o.customer?.name.toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, search]);

  if (loading) return <PageLoader minHeight="60vh" />;

  const page_ = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" rowGap={1.5}>
        <Typography variant="h3">All orders</Typography>
        <SearchField
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(0);
          }}
          placeholder="Search order #, restaurant, customer..."
        />
      </Stack>

      {!filtered.length ? (
        <EmptyState icon="🧾" title="No orders found" />
      ) : (
        <>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell>Restaurant</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Placed</TableCell>
                  <TableCell align="right">Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {page_.map((o) => (
                  <TableRow key={o.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{o.order_number}</TableCell>
                    <TableCell>{o.restaurant?.name}</TableCell>
                    <TableCell>{o.customer?.name}</TableCell>
                    <TableCell>
                      <StatusChip status={o.status} />
                    </TableCell>
                    <TableCell>{formatDateTime(o.created_at)}</TableCell>
                    <TableCell align="right">{formatCurrency(o.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[10]}
          />
        </>
      )}
    </Stack>
  );
}
