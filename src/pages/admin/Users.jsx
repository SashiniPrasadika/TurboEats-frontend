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
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import useApi from 'hooks/useApi';
import { userService } from 'api/services/account';
import { useNotify } from 'contexts/NotifyContext';
import SearchField from 'components/SearchField';
import StatusChip from 'components/StatusChip';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import ConfirmDialog from 'components/ConfirmDialog';
import { initials, fullName } from 'utils/format';
import { ROLE_LABELS } from 'utils/constants';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'customer', label: 'Customers' },
  { value: 'restaurant_owner', label: 'Restaurant owners' },
  { value: 'delivery_person', label: 'Delivery partners' }
];

export default function AdminUsers() {
  const notify = useNotify();
  const { data: users, loading, mutate } = useApi(() => userService.list(), []);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [menuUser, setMenuUser] = useState(null);
  const [anchor, setAnchor] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { user, status }

  const filtered = useMemo(() => {
    let list = users || [];
    if (tab !== 'all') list = list.filter((u) => u.user_type === tab);
    if (search.trim()) list = list.filter((u) => `${fullName(u)} ${u.email}`.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [users, tab, search]);

  const openMenu = (e, u) => {
    setAnchor(e.currentTarget);
    setMenuUser(u);
  };
  const closeMenu = () => {
    setAnchor(null);
    setMenuUser(null);
  };

  const applyStatus = async () => {
    const { user, status } = confirmAction;
    try {
      const updated = await userService.setStatus(user.id, status);
      mutate((list) => list.map((u) => (u.id === user.id ? updated : u)));
      notify.success(`${fullName(user)} is now ${status}`);
    } catch (e) {
      notify.error(e);
    } finally {
      setConfirmAction(null);
    }
  };

  if (loading) return <PageLoader minHeight="60vh" />;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" rowGap={1.5}>
        <Typography variant="h3">Users</Typography>
        <SearchField value={search} onChange={setSearch} placeholder="Search by name or email..." />
      </Stack>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable">
        {TABS.map((t) => (
          <Tab key={t.value} value={t.value} label={t.label} />
        ))}
      </Tabs>

      {!filtered.length ? (
        <EmptyState icon="👥" title="No users found" description="Try a different search or filter." />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar sx={{ width: 34, height: 34, fontSize: 13, bgcolor: 'primary.main' }}>{initials(u)}</Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {fullName(u)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {u.email}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>{ROLE_LABELS[u.user_type]}</TableCell>
                  <TableCell>{u.phone_number || '—'}</TableCell>
                  <TableCell>
                    <StatusChip status={u.status} />
                  </TableCell>
                  <TableCell align="right">
                    {u.user_type !== 'admin' && (
                      <IconButton size="small" onClick={(e) => openMenu(e, u)}>
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Menu anchorEl={anchor} open={!!anchor} onClose={closeMenu}>
        {menuUser?.status === 'pending' && (
          <MenuItem
            onClick={() => {
              setConfirmAction({ user: menuUser, status: 'active' });
              closeMenu();
            }}
          >
            Approve
          </MenuItem>
        )}
        {menuUser?.status !== 'suspended' && (
          <MenuItem
            onClick={() => {
              setConfirmAction({ user: menuUser, status: 'suspended' });
              closeMenu();
            }}
          >
            Suspend
          </MenuItem>
        )}
        {menuUser?.status === 'suspended' && (
          <MenuItem
            onClick={() => {
              setConfirmAction({ user: menuUser, status: 'active' });
              closeMenu();
            }}
          >
            Reactivate
          </MenuItem>
        )}
      </Menu>

      <ConfirmDialog
        open={!!confirmAction}
        title={
          confirmAction
            ? `${confirmAction.status === 'suspended' ? 'Suspend' : confirmAction.status === 'active' ? 'Approve / reactivate' : ''} ${fullName(confirmAction.user)}?`
            : ''
        }
        description={
          confirmAction?.status === 'suspended'
            ? 'This user will no longer be able to sign in.'
            : 'This user will regain full access to their account.'
        }
        confirmText={confirmAction?.status === 'suspended' ? 'Suspend' : 'Confirm'}
        color={confirmAction?.status === 'suspended' ? 'error' : 'primary'}
        onClose={() => setConfirmAction(null)}
        onConfirm={applyStatus}
      />
    </Stack>
  );
}
