import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import palette from './palette';
import typographyFn from './typography';
import overridesFn from './overrides';

// ==============================|| DEFAULT THEME - MAIN  ||============================== //

export default function ThemeCustomization({ children }) {
  const paletteColor = palette();

  const themeOptions = useMemo(
    () => ({
      palette: paletteColor,
      typography: typographyFn(),
      shape: { borderRadius: 10 },
      shadows: Array(25).fill('none')
    }),
    [paletteColor]
  );

  let theme = createTheme(themeOptions);
  theme = createTheme(theme, { components: overridesFn(theme) });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

ThemeCustomization.propTypes = { children: PropTypes.node };
