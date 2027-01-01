import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined';
import ListAltIcon from '@mui/icons-material/ListAltOutlined';
import HistoryIcon from '@mui/icons-material/HistoryOutlined';
import DashboardLayout from './DashboardLayout';

const nav = [
  {
    items: [
      { to: '/delivery', label: 'Available orders', icon: <DashboardIcon fontSize="small" />, end: true },
      { to: '/delivery/active', label: 'Active delivery', icon: <ListAltIcon fontSize="small" /> },
      { to: '/delivery/history', label: 'Earnings & history', icon: <HistoryIcon fontSize="small" /> }
    ]
  }
];

export default function DeliveryLayout() {
  return <DashboardLayout nav={nav} title="Delivery portal" />;
}
