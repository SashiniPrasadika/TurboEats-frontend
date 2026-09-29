import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import EmptyState from 'components/EmptyState';

export default function DeliveryPending() {
  const navigate = useNavigate();
  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <EmptyState
        icon="🕒"
        title="Application under review"
        description="Thanks for signing up as a delivery partner! Our team is reviewing your details and will approve your account shortly."
        action={
          <Stack direction="row" spacing={1.5} sx={{ mt: 1 }}>
            <Button variant="contained" onClick={() => navigate('/')}>
              Go to homepage
            </Button>
          </Stack>
        }
      />
    </Container>
  );
}
