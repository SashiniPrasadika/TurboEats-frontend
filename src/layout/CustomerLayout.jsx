import { useState } from 'react';
import { Outlet, Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import MenuIcon from '@mui/icons-material/Menu';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LogoutIcon from '@mui/icons-material/Logout';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import Logo from 'components/Logo';
import { useAuth } from 'contexts/AuthContext';
import { useCart } from 'contexts/CartContext';
import { initials } from 'utils/format';
import { ROLE_HOME } from 'utils/constants';

const NAV = [
  { to: '/', label: 'Restaurants' },
  { to: '/orders', label: 'My orders' },
  { to: '/favorites', label: 'Favorites' }
];

export default function CustomerLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchor, setAnchor] = useState(null);
  const [drawer, setDrawer] = useState(false);

  const isOtherPortal = isAuthenticated && user.user_type !== 'customer';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" color="inherit" sx={{ bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 2 }}>
            <IconButton sx={{ display: { md: 'none' } }} onClick={() => setDrawer(true)}>
              <MenuIcon />
            </IconButton>
            <Logo />
            <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' }, ml: 3 }}>
              {NAV.map((n) => (
                <Button
                  key={n.to}
                  component={RouterLink}
                  to={n.to}
                  color={location.pathname === n.to ? 'primary' : 'inherit'}
                  sx={{ fontWeight: location.pathname === n.to ? 700 : 500 }}
                >
                  {n.label}
                </Button>
              ))}
            </Stack>
            <Box sx={{ flexGrow: 1 }} />
            {isOtherPortal && (
              <Button
                component={RouterLink}
                to={ROLE_HOME[user.user_type]}
                variant="outlined"
                size="small"
                startIcon={<DashboardOutlinedIcon />}
                sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
              >
                My dashboard
              </Button>
            )}
            <IconButton component={RouterLink} to="/cart" color="inherit">
              <Badge badgeContent={count} color="primary">
                <ShoppingCartOutlinedIcon />
              </Badge>
            </IconButton>
            {isAuthenticated ? (
              <>
                <IconButton onClick={(e) => setAnchor(e.currentTarget)} size="small">
                  <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 14 }}>{initials(user)}</Avatar>
                </IconButton>
                <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} onClick={() => setAnchor(null)}>
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="subtitle2">
                      {user.first_name} {user.last_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user.email}
                    </Typography>
                  </Box>
                  <Divider />
                  <MenuItem component={RouterLink} to="/profile">
                    <ListItemIcon>
                      <PersonOutlineIcon fontSize="small" />
                    </ListItemIcon>
                    Profile
                  </MenuItem>
                  <MenuItem component={RouterLink} to="/orders">
                    <ListItemIcon>
                      <ReceiptLongOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    My orders
                  </MenuItem>
                  <MenuItem component={RouterLink} to="/favorites">
                    <ListItemIcon>
                      <FavoriteBorderIcon fontSize="small" />
                    </ListItemIcon>
                    Favorites
                  </MenuItem>
                  <Divider />
                  <MenuItem
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                  >
                    <ListItemIcon>
                      <LogoutIcon fontSize="small" />
                    </ListItemIcon>
                    Sign out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Stack direction="row" spacing={1}>
                <Button component={RouterLink} to="/login" color="inherit">
                  Sign in
                </Button>
                <Button component={RouterLink} to="/register" variant="contained">
                  Sign up
                </Button>
              </Stack>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer open={drawer} onClose={() => setDrawer(false)}>
        <Box sx={{ width: 260, pt: 2 }} role="presentation" onClick={() => setDrawer(false)}>
          <Box sx={{ px: 2, pb: 2 }}>
            <Logo />
          </Box>
          <List>
            {NAV.map((n) => (
              <ListItemButton key={n.to} component={RouterLink} to={n.to}>
                <ListItemText primary={n.label} />
              </ListItemButton>
            ))}
            {isOtherPortal && (
              <ListItemButton component={RouterLink} to={ROLE_HOME[user.user_type]}>
                <ListItemText primary="My dashboard" />
              </ListItemButton>
            )}
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>

      <Box component="footer" sx={{ borderTop: '1px solid', borderColor: 'divider', py: 3, mt: 6 }}>
        <Container maxWidth="lg">
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={1}>
            <Logo size={26} />
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} TurboEats. Fast food delivery across Colombo.
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
