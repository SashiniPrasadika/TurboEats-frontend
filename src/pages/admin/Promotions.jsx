import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Switch from '@mui/material/Switch';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import useApi from 'hooks/useApi';
import { adminService } from 'api/services/account';
import { useNotify } from 'contexts/NotifyContext';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import ConfirmDialog from 'components/ConfirmDialog';
import { formatCurrency, formatDate } from 'utils/format';

const EMPTY = {
  code: '',
  description: '',
  discount_type: 'percent',
  discount_value: '',
  min_order: '',
  max_discount: '',
  expires_at: '',
  is_active: true
};

export default function AdminPromotions() {
  const notify = useNotify();
  const { data: promos, loading, mutate } = useApi(() => adminService.promotions.list(), []);
  const [dialog, setDialog] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  if (loading) return <PageLoader minHeight="60vh" />;

  const toggleActive = async (p, is_active) => {
    mutate((list) => list.map((x) => (x.id === p.id ? { ...x, is_active } : x)));
    try {
      await adminService.promotions.update(p.id, { is_active });
    } catch (e) {
      notify.error(e);
    }
  };

  const save = async () => {
    if (!dialog.code.trim() || !(Number(dialog.discount_value) > 0)) return notify.error('Code and discount value are required');
    setSaving(true);
    try {
      const created = await adminService.promotions.create({
        ...dialog,
        discount_value: Number(dialog.discount_value),
        min_order: Number(dialog.min_order) || 0,
        max_discount: dialog.max_discount ? Number(dialog.max_discount) : null,
        expires_at: dialog.expires_at ? new Date(dialog.expires_at).toISOString() : null
      });
      mutate((list) => [created, ...(list || [])]);
      setDialog(null);
      notify.success('Promotion created');
    } catch (e) {
      notify.error(e);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await adminService.promotions.remove(deleteId);
      mutate((list) => list.filter((p) => p.id !== deleteId));
    } catch (e) {
      notify.error(e);
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h3">Promotions</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ ...EMPTY })}>
          New promotion
        </Button>
      </Stack>

      {!promos?.length ? (
        <EmptyState
          icon="🏷️"
          title="No promotions yet"
          action={
            <Button variant="contained" onClick={() => setDialog({ ...EMPTY })}>
              New promotion
            </Button>
          }
        />
      ) : (
        <Grid container spacing={2}>
          {promos.map((p) => (
            <Grid key={p.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>{p.code}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {p.description}
                    </Typography>
                  </Box>
                  <IconButton size="small" color="error" onClick={() => setDeleteId(p.id)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Stack>
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  <Chip
                    size="small"
                    label={p.discount_type === 'percent' ? `${p.discount_value}% off` : `${formatCurrency(p.discount_value)} off`}
                    color="primary"
                    variant="outlined"
                  />
                  <Chip size="small" label={`Min ${formatCurrency(p.min_order)}`} variant="outlined" />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    {p.expires_at ? `Expires ${formatDate(p.expires_at)}` : 'No expiry'} &middot; used {p.usage_count || 0}×
                  </Typography>
                  <Switch checked={p.is_active} onChange={(e) => toggleActive(p, e.target.checked)} size="small" />
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={!!dialog} onClose={() => setDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>New promotion</DialogTitle>
        <DialogContent>
          {dialog && (
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Code"
                  value={dialog.code}
                  onChange={(e) => setDialog((d) => ({ ...d, code: e.target.value.toUpperCase() }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  label="Discount type"
                  value={dialog.discount_type}
                  onChange={(e) => setDialog((d) => ({ ...d, discount_type: e.target.value }))}
                >
                  <MenuItem value="percent">Percentage</MenuItem>
                  <MenuItem value="fixed">Fixed amount</MenuItem>
                </TextField>
              </Grid>
              <Grid size={12}>
                <TextField
                  fullWidth
                  label="Description"
                  value={dialog.description}
                  onChange={(e) => setDialog((d) => ({ ...d, description: e.target.value }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  type="number"
                  label={dialog.discount_type === 'percent' ? 'Discount (%)' : 'Discount (Rs.)'}
                  value={dialog.discount_value}
                  onChange={(e) => setDialog((d) => ({ ...d, discount_value: e.target.value }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Min order (Rs.)"
                  value={dialog.min_order}
                  onChange={(e) => setDialog((d) => ({ ...d, min_order: e.target.value }))}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Max discount (Rs.)"
                  value={dialog.max_discount}
                  onChange={(e) => setDialog((d) => ({ ...d, max_discount: e.target.value }))}
                />
              </Grid>
              <Grid size={12}>
                <TextField
                  fullWidth
                  type="date"
                  label="Expires on"
                  InputLabelProps={{ shrink: true }}
                  value={dialog.expires_at}
                  onChange={(e) => setDialog((d) => ({ ...d, expires_at: e.target.value }))}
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
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete this promotion?"
        description="Customers will no longer be able to use this code."
        confirmText="Delete"
        color="error"
        onClose={() => setDeleteId(null)}
        onConfirm={remove}
      />
    </Stack>
  );
}
