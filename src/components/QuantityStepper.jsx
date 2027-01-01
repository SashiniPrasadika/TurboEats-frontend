import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

export default function QuantityStepper({ value, onChange, min = 0, size = 'small' }) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, px: 0.5 }}>
      <IconButton size={size} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}>
        <RemoveIcon fontSize="inherit" />
      </IconButton>
      <Typography sx={{ minWidth: 22, textAlign: 'center', fontWeight: 700 }}>{value}</Typography>
      <IconButton size={size} color="primary" onClick={() => onChange(value + 1)}>
        <AddIcon fontSize="inherit" />
      </IconButton>
    </Stack>
  );
}
