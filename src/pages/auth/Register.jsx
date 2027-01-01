import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import TwoWheelerOutlinedIcon from '@mui/icons-material/TwoWheelerOutlined';
import AuthShell from './AuthShell';
import { useAuth } from 'contexts/AuthContext';
import { getErrorMessage } from 'api/client';
import { ROLES } from 'utils/constants';

const ROLE_OPTIONS = [
  { value: ROLES.CUSTOMER, label: 'Customer', icon: <PersonOutlineIcon fontSize="small" /> },
  { value: ROLES.RESTAURANT, label: 'Restaurant', icon: <StorefrontOutlinedIcon fontSize="small" /> },
  { value: ROLES.DELIVERY, label: 'Delivery', icon: <TwoWheelerOutlinedIcon fontSize="small" /> }
];

const schema = Yup.object({
  first_name: Yup.string().required('First name is required'),
  last_name: Yup.string().required('Last name is required'),
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  phone_number: Yup.string().required('Phone number is required'),
  password: Yup.string().min(8, 'At least 8 characters').required('Password is required'),
  confirm_password: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords do not match')
    .required('Confirm your password'),
  restaurant_name: Yup.string().when('user_type', { is: ROLES.RESTAURANT, then: (s) => s.required('Restaurant name is required') }),
  vehicle_type: Yup.string().when('user_type', { is: ROLES.DELIVERY, then: (s) => s.required('Vehicle type is required') }),
  vehicle_number: Yup.string().when('user_type', { is: ROLES.DELIVERY, then: (s) => s.required('Vehicle number is required') })
});

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);

  return (
    <AuthShell title="Create your account" subtitle="Order food, run a restaurant, or deliver with TurboEats" wide>
      <Formik
        initialValues={{
          user_type: ROLES.CUSTOMER,
          first_name: '',
          last_name: '',
          email: '',
          phone_number: '',
          password: '',
          confirm_password: '',
          restaurant_name: '',
          cuisine: 'Sri Lankan',
          address: '',
          vehicle_type: 'Motorbike',
          vehicle_number: ''
        }}
        validationSchema={schema}
        onSubmit={async (values, { setSubmitting, setStatus }) => {
          setStatus(null);
          try {
            // eslint-disable-next-line no-unused-vars
            const { confirm_password, ...payload } = values;
            const user = await register(payload);
            if (user.user_type === ROLES.RESTAURANT) navigate('/restaurant', { replace: true });
            else if (user.user_type === ROLES.DELIVERY) navigate('/delivery/pending', { replace: true });
            else navigate('/', { replace: true });
          } catch (err) {
            setStatus(getErrorMessage(err, 'Unable to create your account'));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit, setFieldValue, isSubmitting, status }) => (
          <form onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.5}>
              {status && <Alert severity="error">{status}</Alert>}

              <ToggleButtonGroup
                value={values.user_type}
                exclusive
                fullWidth
                onChange={(_, v) => v && setFieldValue('user_type', v)}
                color="primary"
              >
                {ROLE_OPTIONS.map((r) => (
                  <ToggleButton key={r.value} value={r.value} sx={{ gap: 1, py: 1.2 }}>
                    {r.icon} {r.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>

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
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="email"
                    label="Email address"
                    name="email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.email && !!errors.email}
                    helperText={touched.email && errors.email}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Phone number"
                    name="phone_number"
                    placeholder="+94 77 123 4567"
                    value={values.phone_number}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.phone_number && !!errors.phone_number}
                    helperText={touched.phone_number && errors.phone_number}
                  />
                </Grid>

                {values.user_type === ROLES.RESTAURANT && (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Restaurant name"
                        name="restaurant_name"
                        value={values.restaurant_name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.restaurant_name && !!errors.restaurant_name}
                        helperText={touched.restaurant_name && errors.restaurant_name}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField fullWidth label="Cuisine" name="cuisine" value={values.cuisine} onChange={handleChange} />
                    </Grid>
                    <Grid size={12}>
                      <TextField fullWidth label="Restaurant address" name="address" value={values.address} onChange={handleChange} />
                    </Grid>
                  </>
                )}

                {values.user_type === ROLES.DELIVERY && (
                  <>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Vehicle type"
                        name="vehicle_type"
                        value={values.vehicle_type}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.vehicle_type && !!errors.vehicle_type}
                        helperText={touched.vehicle_type && errors.vehicle_type}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Vehicle number"
                        name="vehicle_number"
                        value={values.vehicle_number}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.vehicle_number && !!errors.vehicle_number}
                        helperText={touched.vehicle_number && errors.vehicle_number}
                      />
                    </Grid>
                  </>
                )}

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type={showPw ? 'text' : 'password'}
                    label="Password"
                    name="password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password && !!errors.password}
                    helperText={touched.password && errors.password}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton size="small" onClick={() => setShowPw((s) => !s)}>
                              {showPw ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                            </IconButton>
                          </InputAdornment>
                        )
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type={showPw ? 'text' : 'password'}
                    label="Confirm password"
                    name="confirm_password"
                    value={values.confirm_password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.confirm_password && !!errors.confirm_password}
                    helperText={touched.confirm_password && errors.confirm_password}
                  />
                </Grid>
              </Grid>

              {values.user_type === ROLES.DELIVERY && (
                <Alert severity="info" variant="outlined">
                  Delivery accounts are reviewed by our team before you can go online. You'll be notified once approved.
                </Alert>
              )}

              <Button type="submit" size="large" variant="contained" fullWidth loading={isSubmitting}>
                Create account
              </Button>
              <Typography variant="body2" align="center">
                Already have an account?{' '}
                <Link component={RouterLink} to="/login">
                  Sign in
                </Link>
              </Typography>
            </Stack>
          </form>
        )}
      </Formik>
    </AuthShell>
  );
}
