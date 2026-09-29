import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import AuthShell from './AuthShell';
import { useAuth } from 'contexts/AuthContext';
import { getErrorMessage } from 'api/client';
import { ROLE_HOME } from 'utils/constants';

const schema = Yup.object({
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required')
});

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPw, setShowPw] = useState(false);

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to order, manage or deliver on TurboEats">
      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={schema}
        onSubmit={async (values, { setSubmitting, setStatus }) => {
          setStatus(null);
          try {
            const user = await login(values.email.trim(), values.password);
            navigate(location.state?.from?.pathname || ROLE_HOME[user.user_type] || '/', { replace: true });
          } catch (err) {
            setStatus(getErrorMessage(err, 'Unable to sign in'));
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting, status }) => (
          <form onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.5}>
              {status && <Alert severity="error">{status}</Alert>}
              <TextField
                label="Email address"
                name="email"
                type="email"
                fullWidth
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.email && !!errors.email}
                helperText={touched.email && errors.email}
                autoFocus
              />
              <TextField
                label="Password"
                name="password"
                type={showPw ? 'text' : 'password'}
                fullWidth
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.password && !!errors.password}
                helperText={touched.password && errors.password}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPw((s) => !s)} edge="end" size="small">
                          {showPw ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />
              <Stack direction="row" justifyContent="flex-end">
                <Link component={RouterLink} to="/forgot-password" variant="body2">
                  Forgot password?
                </Link>
              </Stack>
              <Button type="submit" size="large" variant="contained" fullWidth loading={isSubmitting}>
                Sign in
              </Button>
              <Typography variant="body2" align="center">
                New to TurboEats?{' '}
                <Link component={RouterLink} to="/register">
                  Create an account
                </Link>
              </Typography>
            </Stack>
          </form>
        )}
      </Formik>
    </AuthShell>
  );
}
