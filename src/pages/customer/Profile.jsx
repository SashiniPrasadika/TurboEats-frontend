import { useState } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useAuth } from 'contexts/AuthContext';
import { useNotify } from 'contexts/NotifyContext';
import useApi from 'hooks/useApi';
import { userService, addressService } from 'api/services/account';
import { authService } from 'api/services/auth';
import { getErrorMessage } from 'api/client';
import { initials } from 'utils/format';
import ConfirmDialog from 'components/ConfirmDialog';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const notify = useNotify();
  const { data: addresses, mutate: mutateAddr } = useApi(() => addressService.list(), []);
  const [addrDialog, setAddrDialog] = useState(false);
  const [removeId, setRemoveId] = useState(null);
  const [newAddr, setNewAddr] = useState({ label: 'Home', line1: '', city: 'Colombo' });

  const saveAddress = async () => {
    if (!newAddr.line1.trim()) return;
    try {
      const a = await addressService.create(newAddr);
      mutateAddr((list) => [...(list || []), a]);
      setAddrDialog(false);
      setNewAddr({ label: 'Home', line1: '', city: 'Colombo' });
      notify.success('Address added');
    } catch (e) {
      notify.error(e);
    }
  };

  const removeAddress = async () => {
    try {
      await addressService.remove(removeId);
      mutateAddr((list) => (list || []).filter((a) => a.id !== removeId));
    } catch (e) {
      notify.error(e);
    } finally {
      setRemoveId(null);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h2" sx={{ mb: 3 }}>
        My profile
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
            <Avatar sx={{ width: 84, height: 84, bgcolor: 'primary.main', fontSize: 28, mx: 'auto', mb: 1.5 }}>{initials(user)}</Avatar>
            <Typography variant="h5">
              {user.first_name} {user.last_name}
            </Typography>
            <Typography color="text.secondary">{user.email}</Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 3, mt: 3 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
              <Typography variant="h5">Saved addresses</Typography>
              <IconButton size="small" color="primary" onClick={() => setAddrDialog(true)}>
                <AddIcon />
              </IconButton>
            </Stack>
            <Stack spacing={1.5} divider={<Divider />}>
              {(addresses || []).map((a) => (
                <Stack key={a.id} direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography sx={{ fontWeight: 600 }}>{a.label}</Typography>
                      {a.is_default && <Chip size="small" label="Default" />}
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {a.line1}, {a.city}
                    </Typography>
                  </Box>
                  <IconButton size="small" color="error" onClick={() => setRemoveId(a.id)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Stack>
              ))}
              {!addresses?.length && (
                <Typography variant="body2" color="text.secondary">
                  No saved addresses yet.
                </Typography>
              )}
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" sx={{ mb: 2 }}>
              Personal information
            </Typography>
            <Formik
              initialValues={{ first_name: user.first_name, last_name: user.last_name, phone_number: user.phone_number || '' }}
              validationSchema={Yup.object({ first_name: Yup.string().required('Required'), last_name: Yup.string().required('Required') })}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  await userService.update(user.id, values);
                  updateUser(values);
                  notify.success('Profile updated');
                } catch (e) {
                  notify.error(e);
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting }) => (
                <form onSubmit={handleSubmit}>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="First name"
                        name="first_name"
                        value={values.first_name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.first_name && !!errors.first_name}
                        helperText={touched.first_name && errors.first_name}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Last name"
                        name="last_name"
                        value={values.last_name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.last_name && !!errors.last_name}
                        helperText={touched.last_name && errors.last_name}
                      />
                    </Grid>
                    <Grid size={12}>
                      <TextField fullWidth label="Email" value={user.email} disabled />
                    </Grid>
                    <Grid size={12}>
                      <TextField fullWidth label="Phone number" name="phone_number" value={values.phone_number} onChange={handleChange} />
                    </Grid>
                  </Grid>
                  <Button type="submit" variant="contained" sx={{ mt: 2 }} loading={isSubmitting}>
                    Save changes
                  </Button>
                </form>
              )}
            </Formik>
          </Paper>

          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h5" sx={{ mb: 2 }}>
              Change password
            </Typography>
            <Formik
              initialValues={{ current_password: '', new_password: '', confirm: '' }}
              validationSchema={Yup.object({
                current_password: Yup.string().required('Required'),
                new_password: Yup.string().min(8, 'At least 8 characters').required('Required'),
                confirm: Yup.string()
                  .oneOf([Yup.ref('new_password')], 'Passwords do not match')
                  .required('Required')
              })}
              onSubmit={async (values, { setSubmitting, resetForm, setStatus }) => {
                setStatus(null);
                try {
                  await authService.changePassword(values.current_password, values.new_password);
                  notify.success('Password updated');
                  resetForm();
                } catch (e) {
                  setStatus(getErrorMessage(e));
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting, status }) => (
                <form onSubmit={handleSubmit}>
                  {status && (
                    <Typography color="error" variant="body2" sx={{ mb: 1.5 }}>
                      {status}
                    </Typography>
                  )}
                  <Stack spacing={2}>
                    <TextField
                      fullWidth
                      type="password"
                      label="Current password"
                      name="current_password"
                      value={values.current_password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.current_password && !!errors.current_password}
                      helperText={touched.current_password && errors.current_password}
                    />
                    <TextField
                      fullWidth
                      type="password"
                      label="New password"
                      name="new_password"
                      value={values.new_password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.new_password && !!errors.new_password}
                      helperText={touched.new_password && errors.new_password}
                    />
                    <TextField
                      fullWidth
                      type="password"
                      label="Confirm new password"
                      name="confirm"
                      value={values.confirm}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.confirm && !!errors.confirm}
                      helperText={touched.confirm && errors.confirm}
                    />
                    <Button type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }} loading={isSubmitting}>
                      Update password
                    </Button>
                  </Stack>
                </form>
              )}
            </Formik>
          </Paper>
        </Grid>
      </Grid>

      <Dialog open={addrDialog} onClose={() => setAddrDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add address</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Label (e.g. Home, Work)"
              value={newAddr.label}
              onChange={(e) => setNewAddr((s) => ({ ...s, label: e.target.value }))}
            />
            <TextField
              label="Address"
              value={newAddr.line1}
              onChange={(e) => setNewAddr((s) => ({ ...s, line1: e.target.value }))}
              required
            />
            <TextField label="City" value={newAddr.city} onChange={(e) => setNewAddr((s) => ({ ...s, city: e.target.value }))} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setAddrDialog(false)} color="inherit">
            Cancel
          </Button>
          <Button onClick={saveAddress} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!removeId}
        title="Remove address?"
        description="This address will be removed from your account."
        confirmText="Remove"
        color="error"
        onClose={() => setRemoveId(null)}
        onConfirm={removeAddress}
      />
    </Container>
  );
}
