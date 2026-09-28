import { createBrowserRouter } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import PageLoader from 'components/PageLoader';
import ProtectedRoute from './ProtectedRoute';
import GuestRoute from './GuestRoute';

// -- layouts
import CustomerLayout from 'layouts/CustomerLayout';
import RestaurantLayout from 'layouts/RestaurantLayout';
import DeliveryLayout from 'layouts/DeliveryLayout';
import AdminLayout from 'layouts/AdminLayout';

// -- auth pages (small, loaded eagerly)
import Login from 'pages/auth/Login';
import Register from 'pages/auth/Register';
import ForgotPassword from 'pages/auth/ForgotPassword';
import NotFound from 'pages/shared/NotFound';
import AccountSettings from 'pages/shared/AccountSettings';

const load = (importer) => {
  const Cmp = lazy(importer);
  return (
    <Suspense fallback={<PageLoader minHeight="60vh" />}>
      <Cmp />
    </Suspense>
  );
};

// -- customer
const Home = () => load(() => import('pages/customer/Home'));
const RestaurantDetail = () => load(() => import('pages/customer/RestaurantDetail'));
const Cart = () => load(() => import('pages/customer/Cart'));
const Checkout = () => load(() => import('pages/customer/Checkout'));
const Orders = () => load(() => import('pages/customer/Orders'));
const OrderDetail = () => load(() => import('pages/customer/OrderDetail'));
const Favorites = () => load(() => import('pages/customer/Favorites'));
const Profile = () => load(() => import('pages/customer/Profile'));

// -- restaurant
const RestaurantOverview = () => load(() => import('pages/restaurant/Overview'));
const RestaurantOrders = () => load(() => import('pages/restaurant/Orders'));
const RestaurantMenu = () => load(() => import('pages/restaurant/Menu'));
const RestaurantReviews = () => load(() => import('pages/restaurant/Reviews'));
const RestaurantSettings = () => load(() => import('pages/restaurant/Settings'));

// -- delivery
const DeliveryAvailable = () => load(() => import('pages/delivery/Available'));
const DeliveryActive = () => load(() => import('pages/delivery/Active'));
const DeliveryHistory = () => load(() => import('pages/delivery/History'));
const DeliveryPending = () => load(() => import('pages/delivery/Pending'));

// -- admin
const AdminDashboard = () => load(() => import('pages/admin/Dashboard'));
const AdminUsers = () => load(() => import('pages/admin/Users'));
const AdminRestaurants = () => load(() => import('pages/admin/Restaurants'));
const AdminDelivery = () => load(() => import('pages/admin/Delivery'));
const AdminOrders = () => load(() => import('pages/admin/Orders'));
const AdminPromotions = () => load(() => import('pages/admin/Promotions'));
const AdminCategories = () => load(() => import('pages/admin/Categories'));

const router = createBrowserRouter(
  [
    // ---- public / customer storefront (browsing works signed-out too) ----
    {
      element: <CustomerLayout />,
      children: [
        { index: true, path: '/', element: Home() },
        { path: '/restaurants/:id', element: RestaurantDetail() },
        { path: '/cart', element: Cart() },
        {
          element: <ProtectedRoute roles={['customer']} />,
          children: [
            { path: '/checkout', element: Checkout() },
            { path: '/orders', element: Orders() },
            { path: '/orders/:id', element: OrderDetail() },
            { path: '/favorites', element: Favorites() },
            { path: '/profile', element: Profile() }
          ]
        }
      ]
    },

    // ---- auth ----
    {
      element: <GuestRoute />,
      children: [
        { path: '/login', element: <Login /> },
        { path: '/register', element: <Register /> },
        { path: '/forgot-password', element: <ForgotPassword /> }
      ]
    },
    {
      path: '/delivery/pending',
      element: <ProtectedRoute roles={['delivery_person']} />,
      children: [{ index: true, element: DeliveryPending() }]
    },

    // ---- restaurant portal ----
    {
      element: <ProtectedRoute roles={['restaurant_owner']} />,
      children: [
        {
          element: <RestaurantLayout />,
          children: [
            { path: '/restaurant', element: RestaurantOverview() },
            { path: '/restaurant/orders', element: RestaurantOrders() },
            { path: '/restaurant/menu', element: RestaurantMenu() },
            { path: '/restaurant/reviews', element: RestaurantReviews() },
            { path: '/restaurant/settings', element: RestaurantSettings() },
            { path: '/restaurant/profile', element: <AccountSettings /> }
          ]
        }
      ]
    },

    // ---- delivery portal ----
    {
      element: <ProtectedRoute roles={['delivery_person']} />,
      children: [
        {
          element: <DeliveryLayout />,
          children: [
            { path: '/delivery', element: DeliveryAvailable() },
            { path: '/delivery/active', element: DeliveryActive() },
            { path: '/delivery/history', element: DeliveryHistory() },
            { path: '/delivery/profile', element: <AccountSettings /> }
          ]
        }
      ]
    },

    // ---- admin portal ----
    {
      element: <ProtectedRoute roles={['admin']} />,
      children: [
        {
          element: <AdminLayout />,
          children: [
            { path: '/admin', element: AdminDashboard() },
            { path: '/admin/users', element: AdminUsers() },
            { path: '/admin/restaurants', element: AdminRestaurants() },
            { path: '/admin/delivery', element: AdminDelivery() },
            { path: '/admin/orders', element: AdminOrders() },
            { path: '/admin/promotions', element: AdminPromotions() },
            { path: '/admin/categories', element: AdminCategories() },
            { path: '/admin/profile', element: <AccountSettings /> }
          ]
        }
      ]
    },

    { path: '*', element: <NotFound /> }
  ],
  { basename: import.meta.env.VITE_APP_BASE_NAME || '/' }
);

export default router;
