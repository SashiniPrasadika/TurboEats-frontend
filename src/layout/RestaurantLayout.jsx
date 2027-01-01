import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined';
import MenuBookIcon from '@mui/icons-material/MenuBookOutlined';
import ReceiptIcon from '@mui/icons-material/ReceiptLongOutlined';
import StarIcon from '@mui/icons-material/StarBorderOutlined';
import StoreIcon from '@mui/icons-material/StorefrontOutlined';
import DashboardLayout from './DashboardLayout';

const nav = [
  {
    items: [
      { to: '/restaurant', label: 'Overview', icon: <DashboardIcon fontSize="small" />, end: true },
      { to: '/restaurant/orders', label: 'Orders', icon: <ReceiptIcon fontSize="small" /> },
      { to: '/restaurant/menu', label: 'Menu', icon: <MenuBookIcon fontSize="small" /> },
      { to: '/restaurant/reviews', label: 'Reviews', icon: <StarIcon fontSize="small" /> },
      { to: '/restaurant/settings', label: 'Restaurant profile', icon: <StoreIcon fontSize="small" /> }
    ]
  }
];

export default function RestaurantLayout() {
  return <DashboardLayout nav={nav} title="Restaurant portal" />;
}
