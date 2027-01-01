import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Formik } from 'formik';
import * as Yup from 'yup';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import AuthShell from './AuthShell';
import { authService } from 'api/services/auth';
import { getErrorMessage } from 'api/client';

const schema = Yup.object({ email: Yup.string().email('Enter a valid email').required('Email is required') });

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);

  return (
    <AuthShell title="Reset your password" subtitle="We'll send a reset link to your email">
      {sent ? (
        <Stack spacing={2} alignItems="center" sx={{ py: 2 }}>
          <Typography align="center">If an account exists for that email, a reset link is on its way. Check your inbox.</Typography>
          <Button component={RouterLink} to="/login" variant="contained">
            Back to sign in
          </Button>
        </Stack>
      ) : (
        <Formik
          initialValues={{ email: '' }}
          validationSchema={schema}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            setStatus(null);
            try {
              await authService.forgotPassword(values.email.trim());
              setSent(true);
            } catch (err) {
              setStatus(getErrorMessage(err));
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
                  autoFocus
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && !!errors.email}
                  helperText={touched.email && errors.email}
                />
                <Button type="submit" size="large" variant="contained" fullWidth loading={isSubmitting}>
                  Send reset link
                </Button>
                <Typography variant="body2" align="center">
                  <Link component={RouterLink} to="/login">
                    Back to sign in
                  </Link>
                </Typography>
              </Stack>
            </form>
          )}
        </Formik>
      )}
    </AuthShell>
  );
}
