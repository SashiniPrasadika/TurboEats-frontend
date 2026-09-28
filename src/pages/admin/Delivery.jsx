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
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import useApi from 'hooks/useApi';
import { userService } from 'api/services/account';
import { useNotify } from 'contexts/NotifyContext';
import SearchField from 'components/SearchField';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import ConfirmDialog from 'components/ConfirmDialog';
import { initials, fullName } from 'utils/format';

export default function AdminDelivery() {
  const notify = useNotify();
  const { data: users, loading, mutate } = useApi(() => userService.list({ role: 'delivery_person' }), []);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState(null);

  const filtered = useMemo(() => {
    let list = users || [];
    if (search.trim()) list = list.filter((u) => fullName(u).toLowerCase().includes(search.toLowerCase()));
    return [...list].sort((a, b) => (a.status === 'pending' ? -1 : 1));
  }, [users, search]);

  const apply = async () => {
    const { user, status } = action;
    try {
      const updated = await userService.setStatus(user.id, status);
      mutate((list) => list.map((u) => (u.id === user.id ? updated : u)));
      notify.success(`${fullName(user)} ${status}`);
    } catch (e) {
      notify.error(e);
    } finally {
      setAction(null);
    }
  };

  if (loading) return <PageLoader minHeight="60vh" />;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" rowGap={1.5}>
        <Typography variant="h3">Delivery partners</Typography>
        <SearchField value={search} onChange={setSearch} placeholder="Search delivery partners..." />
      </Stack>

      {!filtered.length ? (
        <EmptyState icon="🛵" title="No delivery partners found" />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Partner</TableCell>
                <TableCell>Vehicle</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar sx={{ width: 34, height: 34, fontSize: 13, bgcolor: 'secondary.main' }}>{initials(u)}</Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {fullName(u)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {u.phone_number}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {u.vehicle_type} &middot; {u.vehicle_number}
                  </TableCell>
                  <TableCell>{u.rating ? `${Number(u.rating).toFixed(1)} ⭐` : '—'}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5}>
                      <Chip
                        size="small"
                        label={u.status}
                        color={u.status === 'active' ? 'success' : u.status === 'pending' ? 'warning' : 'error'}
                      />
                      {u.status === 'active' && (
                        <Chip
                          size="small"
                          variant="outlined"
                          label={u.is_online ? 'Online' : 'Offline'}
                          color={u.is_online ? 'success' : 'default'}
                        />
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      {u.status === 'pending' && (
                        <Button size="small" variant="contained" onClick={() => setAction({ user: u, status: 'active' })}>
                          Approve
                        </Button>
                      )}
                      {u.status !== 'suspended' && (
                        <Button size="small" color="error" variant="outlined" onClick={() => setAction({ user: u, status: 'suspended' })}>
                          Suspend
                        </Button>
                      )}
                      {u.status === 'suspended' && (
                        <Button size="small" variant="outlined" onClick={() => setAction({ user: u, status: 'active' })}>
                          Reinstate
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={!!action}
        title={action ? `${action.status === 'active' ? 'Approve' : 'Suspend'} ${fullName(action.user)}?` : ''}
        description={
          action?.status === 'active'
            ? 'This partner will be able to go online and accept deliveries.'
            : 'This partner will be signed out and unable to accept deliveries.'
        }
        confirmText={action?.status === 'active' ? 'Approve' : 'Suspend'}
        color={action?.status === 'active' ? 'primary' : 'error'}
        onClose={() => setAction(null)}
        onConfirm={apply}
      />
    </Stack>
  );
}
