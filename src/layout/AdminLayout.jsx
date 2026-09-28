import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutline';
import StoreIcon from '@mui/icons-material/StorefrontOutlined';
import ReceiptIcon from '@mui/icons-material/ReceiptLongOutlined';
import TwoWheelerIcon from '@mui/icons-material/TwoWheelerOutlined';
import LocalOfferIcon from '@mui/icons-material/LocalOfferOutlined';
import CategoryIcon from '@mui/icons-material/CategoryOutlined';
import DashboardLayout from './DashboardLayout';

const nav = [
  { title: 'Overview', items: [{ to: '/admin', label: 'Dashboard', icon: <DashboardIcon fontSize="small" />, end: true }] },
  {
    title: 'Management',
    items: [
      { to: '/admin/users', label: 'Users', icon: <PeopleIcon fontSize="small" /> },
      { to: '/admin/restaurants', label: 'Restaurants', icon: <StoreIcon fontSize="small" /> },
      { to: '/admin/delivery', label: 'Delivery partners', icon: <TwoWheelerIcon fontSize="small" /> },
      { to: '/admin/orders', label: 'Orders', icon: <ReceiptIcon fontSize="small" /> }
    ]
  },
  {
    title: 'Content',
    items: [
      { to: '/admin/promotions', label: 'Promotions', icon: <LocalOfferIcon fontSize="small" /> },
      { to: '/admin/categories', label: 'Categories', icon: <CategoryIcon fontSize="small" /> }
    ]
  }
];

export default function AdminLayout() {
  return <DashboardLayout nav={nav} title="Admin portal" />;
}
