import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { getErrorMessage } from 'api/client';

const NotifyContext = createContext(null);

export function NotifyProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [open, setOpen] = useState(false);

  const show = useCallback((severity, message) => {
    setToast({ severity, message });
    setOpen(true);
  }, []);

  const api = useMemo(
    () => ({
      success: (m) => show('success', m),
      info: (m) => show('info', m),
      warning: (m) => show('warning', m),
      error: (e, fallback) => show('error', typeof e === 'string' ? e : getErrorMessage(e, fallback))
    }),
    [show]
  );

  return (
    <NotifyContext.Provider value={api}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={(_, reason) => reason !== 'clickaway' && setOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={toast?.severity || 'info'} variant="filled" onClose={() => setOpen(false)} sx={{ width: '100%', minWidth: 280 }}>
          {toast?.message}
        </Alert>
      </Snackbar>
    </NotifyContext.Provider>
  );
}

export const useNotify = () => {
  const ctx = useContext(NotifyContext);
  if (!ctx) throw new Error('useNotify must be used inside <NotifyProvider>');
  return ctx;
};
