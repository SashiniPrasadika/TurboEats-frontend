export default function overrides(theme) {
  return {
    MuiCssBaseline: { styleOverrides: { body: { backgroundColor: theme.palette.background.default } } },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, boxShadow: 'none' },
        contained: { '&:hover': { boxShadow: 'none' } },
        sizeLarge: { padding: '10px 22px' }
      }
    },
    MuiCard: { styleOverrides: { root: { borderRadius: 16, boxShadow: '0 1px 3px rgba(17,24,39,0.06)' } } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 16 } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 }, filled: { borderRadius: 8 } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10 }, notchedOutline: { borderColor: 'rgba(31,41,55,0.15)' } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 700, color: theme.palette.text.secondary, background: '#FAFAFA' } } },
    MuiAppBar: { styleOverrides: { root: { boxShadow: 'none', borderBottom: `1px solid ${theme.palette.divider}` } } },
    MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
    MuiDrawer: { styleOverrides: { paper: { borderRight: `1px solid ${theme.palette.divider}` } } }
  };
}
