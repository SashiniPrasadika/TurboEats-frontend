import { useMemo, useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import EditIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import useApi from 'hooks/useApi';
import { restaurantService, menuService } from 'api/services/catalog';
import { useNotify } from 'contexts/NotifyContext';
import PageLoader from 'components/PageLoader';
import EmptyState from 'components/EmptyState';
import ConfirmDialog from 'components/ConfirmDialog';
import { formatCurrency } from 'utils/format';
import { groupBy } from 'utils/stats';

const EMPTY_ITEM = { name: '', description: '', price: '', category: 'Mains', emoji: '🍽️', is_available: true };

export default function RestaurantMenu() {
  const notify = useNotify();
  const { data: restaurant, loading: rLoading } = useApi(() => restaurantService.mine(), []);
  const { data: items, loading, mutate } = useApi(() => menuService.list(restaurant.id), [restaurant?.id], { enabled: !!restaurant });
  const [dialog, setDialog] = useState(null); // { mode: 'create'|'edit', item }
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const grouped = useMemo(() => groupBy(items || [], (i) => i.category), [items]);

  if (rLoading || loading) return <PageLoader minHeight="60vh" />;

  const openCreate = () => setDialog({ mode: 'create', item: { ...EMPTY_ITEM } });
  const openEdit = (item) => setDialog({ mode: 'edit', item: { ...item } });

  const save = async () => {
    const { item, mode } = dialog;
    if (!item.name.trim() || !(Number(item.price) > 0)) return notify.error('Name and a valid price are required');
    setSaving(true);
    try {
      if (mode === 'create') {
        const created = await menuService.create({ ...item, restaurant_id: restaurant.id, price: Number(item.price) });
        mutate((list) => [...(list || []), created]);
        notify.success('Item added');
      } else {
        const updated = await menuService.update(item.id, { ...item, price: Number(item.price) });
        mutate((list) => list.map((i) => (i.id === item.id ? updated : i)));
        notify.success('Item updated');
      }
      setDialog(null);
    } catch (e) {
      notify.error(e);
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailable = async (item, is_available) => {
    mutate((list) => list.map((i) => (i.id === item.id ? { ...i, is_available } : i)));
    try {
      await menuService.update(item.id, { is_available });
    } catch (e) {
      notify.error(e);
    }
  };

  const remove = async () => {
    try {
      await menuService.remove(deleteId);
      mutate((list) => list.filter((i) => i.id !== deleteId));
      notify.success('Item removed');
    } catch (e) {
      notify.error(e);
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h3">Menu</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          Add item
        </Button>
      </Stack>

      {!items?.length ? (
        <EmptyState
          icon="🍽️"
          title="No menu items yet"
          description="Add your first dish to start receiving orders."
          action={
            <Button variant="contained" onClick={openCreate}>
              Add item
            </Button>
          }
        />
      ) : (
        Object.entries(grouped).map(([cat, list]) => (
          <Box key={cat}>
            <Typography variant="h5" sx={{ mb: 1.5 }}>
              {cat}
            </Typography>
            <Stack spacing={1.5}>
              {list.map((item) => (
                <Paper key={item.id} variant="outlined" sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      bgcolor: 'grey.100',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 22,
                      flexShrink: 0
                    }}
                  >
                    {item.emoji}
                  </Box>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography sx={{ fontWeight: 600 }}>{item.name}</Typography>
                      {item.is_popular && <Chip size="small" label="Popular" color="primary" variant="outlined" />}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {item.description}
                    </Typography>
                  </Box>
                  <Typography sx={{ fontWeight: 700, flexShrink: 0 }}>{formatCurrency(item.price)}</Typography>
                  <Switch checked={item.is_available} onChange={(e) => toggleAvailable(item, e.target.checked)} />
                  <IconButton size="small" onClick={() => openEdit(item)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => setDeleteId(item.id)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Paper>
              ))}
            </Stack>
          </Box>
        ))
      )}

      <Dialog open={!!dialog} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{dialog?.mode === 'create' ? 'Add menu item' : 'Edit menu item'}</DialogTitle>
        <DialogContent>
          {dialog && (
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, sm: 8 }}>
                <TextField
                  fullWidth
                  label="Item name"
                  value={dialog.item.name}
                  onChange={(e) => setDialog((d) => ({ ...d, item: { ...d.item, name: e.target.value } }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  label="Emoji"
                  value={dialog.item.emoji}
                  onChange={(e) => setDialog((d) => ({ ...d, item: { ...d.item, emoji: e.target.value } }))}
                />
              </Grid>
              <Grid size={12}>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Description"
                  value={dialog.item.description}
                  onChange={(e) => setDialog((d) => ({ ...d, item: { ...d.item, description: e.target.value } }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Price (Rs.)"
                  value={dialog.item.price}
                  onChange={(e) => setDialog((d) => ({ ...d, item: { ...d.item, price: e.target.value } }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Category"
                  value={dialog.item.category}
                  onChange={(e) => setDialog((d) => ({ ...d, item: { ...d.item, category: e.target.value } }))}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialog(null)} color="inherit">
            Cancel
          </Button>
          <Button onClick={save} variant="contained" loading={saving}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        title="Remove this item?"
        description="This item will be removed from your menu."
        confirmText="Remove"
        color="error"
        onClose={() => setDeleteId(null)}
        onConfirm={remove}
      />
    </Stack>
  );
}
