import { createTheme } from '@mui/material/styles';

// TurboEats brand: warm orange (from the logo) + deep charcoal, on a clean light surface.
const brand = {
  main: '#F47B20',
  light: '#FF9D4D',
  dark: '#C75E0E',
  contrastText: '#fff'
};

export default function palette() {
  return createTheme({
    palette: {
      mode: 'light',
      primary: brand,
      secondary: { main: '#1F2937', light: '#4B5563', dark: '#111827', contrastText: '#fff' },
      success: { main: '#1DA57A' },
      warning: { main: '#F0A500' },
      error: { main: '#E5484D' },
      info: { main: '#2F80ED' },
      background: { default: '#F7F7F9', paper: '#ffffff' },
      text: { primary: '#1F2937', secondary: '#6B7280' },
      divider: 'rgba(31, 41, 55, 0.08)'
    }
  }).palette;
}
