import { Formik } from 'formik';
import * as Yup from 'yup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import useApi from 'hooks/useApi';
import { restaurantService } from 'api/services/catalog';
import { useNotify } from 'contexts/NotifyContext';
import PageLoader from 'components/PageLoader';

export default function RestaurantSettings() {
  const notify = useNotify();
  const { data: restaurant, loading, mutate } = useApi(() => restaurantService.mine(), []);

  if (loading) return <PageLoader minHeight="60vh" />;

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Restaurant profile</Typography>
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 640 }}>
        <Formik
          initialValues={{
            name: restaurant.name,
            description: restaurant.description || '',
            cuisine: restaurant.cuisine,
            phone: restaurant.phone || '',
            address: restaurant.address,
            city: restaurant.city,
            opening_hours: restaurant.opening_hours || '',
            delivery_fee: restaurant.delivery_fee,
            min_order: restaurant.min_order,
            delivery_time_min: restaurant.delivery_time_min,
            delivery_time_max: restaurant.delivery_time_max
          }}
          validationSchema={Yup.object({ name: Yup.string().required('Required'), address: Yup.string().required('Required') })}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const updated = await restaurantService.update(restaurant.id, {
                ...values,
                delivery_fee: Number(values.delivery_fee),
                min_order: Number(values.min_order),
                delivery_time_min: Number(values.delivery_time_min),
                delivery_time_max: Number(values.delivery_time_max)
              });
              mutate(updated);
              notify.success('Restaurant profile updated');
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
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="Restaurant name"
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.name && !!errors.name}
                    helperText={touched.name && errors.name}
                  />
                </Grid>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    label="Description"
                    name="description"
                    value={values.description}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="Cuisine" name="cuisine" value={values.cuisine} onChange={handleChange} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="Phone" name="phone" value={values.phone} onChange={handleChange} />
                </Grid>
                <Grid size={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    name="address"
                    value={values.address}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.address && !!errors.address}
                    helperText={touched.address && errors.address}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField fullWidth label="City" name="city" value={values.city} onChange={handleChange} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Opening hours"
                    name="opening_hours"
                    placeholder="10:00 - 22:00"
                    value={values.opening_hours}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Delivery fee (Rs.)"
                    name="delivery_fee"
                    value={values.delivery_fee}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Minimum order (Rs.)"
                    name="min_order"
                    value={values.min_order}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Min delivery time (min)"
                    name="delivery_time_min"
                    value={values.delivery_time_min}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Max delivery time (min)"
                    name="delivery_time_max"
                    value={values.delivery_time_max}
                    onChange={handleChange}
                  />
                </Grid>
              </Grid>
              <Button type="submit" variant="contained" sx={{ mt: 2 }} loading={isSubmitting}>
                Save changes
              </Button>
            </form>
          )}
        </Formik>
      </Paper>
    </Stack>
  );
}
