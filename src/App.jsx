import { RouterProvider } from 'react-router-dom';
import ThemeCustomization from 'themes';
import { AuthProvider } from 'contexts/AuthContext';
import { CartProvider } from 'contexts/CartContext';
//import { NotifyProvider } from 'contexts/NotifyContext';
import router from 'routes';

export default function App() {
  return (
    <ThemeCustomization>
      <NotifyProvider>
        <AuthProvider>
          <CartProvider>
            <RouterProvider router={router} />
          </CartProvider>
        </AuthProvider>
      </NotifyProvider>
    </ThemeCustomization>
  );
}
