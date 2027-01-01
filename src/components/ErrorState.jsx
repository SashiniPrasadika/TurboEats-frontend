import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { getErrorMessage } from 'api/client';

export default function ErrorState({ error, onRetry, sx }) {
  return (
    <Alert
      severity="error"
      sx={{ my: 2, ...sx }}
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        )
      }
    >
      {getErrorMessage(error)}
    </Alert>
  );
}
