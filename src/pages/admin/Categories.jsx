import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import useApi from 'hooks/useApi';
import { categoryService } from 'api/services/catalog';
import { adminService } from 'api/services/account';
import { useNotify } from 'contexts/NotifyContext';
import EmptyState from 'components/EmptyState';
import PageLoader from 'components/PageLoader';
import ConfirmDialog from 'components/ConfirmDialog';

export default function AdminCategories() {
  const notify = useNotify();
  const { data: categories, loading, mutate } = useApi(() => categoryService.list(), []);
  const [dialog, setDialog] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  if (loading) return <PageLoader minHeight="60vh" />;

  const save = async () => {
    if (!dialog.name.trim()) return notify.error('Name is required');
    setSaving(true);
    try {
      const created = await adminService.categories.create(dialog);
      mutate((list) => [...(list || []), created]);
      setDialog(null);
      notify.success('Category added');
    } catch (e) {
      notify.error(e);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await adminService.categories.remove(deleteId);
      mutate((list) => list.filter((c) => c.id !== deleteId));
    } catch (e) {
      notify.error(e);
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h3">Categories</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ name: '', emoji: '🍽️' })}>
          New category
        </Button>
      </Stack>

      {!categories?.length ? (
        <EmptyState
          icon="🏷️"
          title="No categories yet"
          action={
            <Button variant="contained" onClick={() => setDialog({ name: '', emoji: '🍽️' })}>
              New category
            </Button>
          }
        />
      ) : (
        <Grid container spacing={2}>
          {categories.map((c) => (
            <Grid key={c.id} size={{ xs: 6, sm: 4, md: 3 }}>
              <Paper variant="outlined" sx={{ p: 2, textAlign: 'center', position: 'relative' }}>
                <IconButton size="small" color="error" onClick={() => setDeleteId(c.id)} sx={{ position: 'absolute', top: 4, right: 4 }}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
                <Typography sx={{ fontSize: 32 }}>{c.emoji}</Typography>
                <Typography sx={{ fontWeight: 600 }}>{c.name}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={!!dialog} onClose={() => setDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>New category</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Name" value={dialog?.name || ''} onChange={(e) => setDialog((d) => ({ ...d, name: e.target.value }))} />
            <TextField label="Emoji" value={dialog?.emoji || ''} onChange={(e) => setDialog((d) => ({ ...d, emoji: e.target.value }))} />
          </Stack>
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
        title="Delete this category?"
        description="Restaurants using this cuisine category will be unaffected."
        confirmText="Delete"
        color="error"
        onClose={() => setDeleteId(null)}
        onConfirm={remove}
      />
    </Stack>
  );
}
