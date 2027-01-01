// ==============================|| SHARED CONSTANTS ||============================== //

export const ROLES = {
  CUSTOMER: 'customer',
  RESTAURANT: 'restaurant_owner',
  DELIVERY: 'delivery_person',
  ADMIN: 'admin'
};

export const ROLE_LABELS = {
  [ROLES.CUSTOMER]: 'Customer',
  [ROLES.RESTAURANT]: 'Restaurant owner',
  [ROLES.DELIVERY]: 'Delivery partner',
  [ROLES.ADMIN]: 'Administrator'
};

// Where each role lands after login
export const ROLE_HOME = {
  [ROLES.CUSTOMER]: '/',
  [ROLES.RESTAURANT]: '/restaurant',
  [ROLES.DELIVERY]: '/delivery',
  [ROLES.ADMIN]: '/admin'
};

// Tolerate different spellings coming back from the backend (CUSTOMER, restaurant, driver ...)
export function normalizeRole(value) {
  const v = String(value || '')
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  if (['admin', 'administrator', 'super_admin'].includes(v)) return ROLES.ADMIN;
  if (['restaurant', 'restaurant_owner', 'owner', 'merchant', 'vendor'].includes(v)) return ROLES.RESTAURANT;
  if (['delivery', 'delivery_person', 'delivery_partner', 'driver', 'courier', 'rider'].includes(v)) return ROLES.DELIVERY;
  return ROLES.CUSTOMER;
}

export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  READY: 'ready',
  PICKED_UP: 'picked_up',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled'
};

export const STATUS_META = {
  pending: { label: 'Pending', color: 'warning' },
  confirmed: { label: 'Confirmed', color: 'info' },
  preparing: { label: 'Preparing', color: 'info' },
  ready: { label: 'Ready for pickup', color: 'secondary' },
  picked_up: { label: 'On the way', color: 'primary' },
  delivered: { label: 'Delivered', color: 'success' },
  cancelled: { label: 'Cancelled', color: 'error' }
};

// Stepper shown to customers (cancelled orders are rendered separately)
export const TRACKING_STEPS = [
  { status: 'pending', label: 'Order placed', hint: 'Waiting for the restaurant to accept' },
  { status: 'confirmed', label: 'Accepted', hint: 'The restaurant confirmed your order' },
  { status: 'preparing', label: 'Preparing', hint: 'Your food is being cooked' },
  { status: 'ready', label: 'Ready for pickup', hint: 'Waiting for the delivery partner' },
  { status: 'picked_up', label: 'On the way', hint: 'Your order is heading to you' },
  { status: 'delivered', label: 'Delivered', hint: 'Enjoy your meal!' }
];

// What a restaurant can do next with an order
export const RESTAURANT_NEXT = {
  pending: { to: 'confirmed', label: 'Accept order' },
  confirmed: { to: 'preparing', label: 'Start preparing' },
  preparing: { to: 'ready', label: 'Mark as ready' }
};

export const ACTIVE_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up'];

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash on delivery', hint: 'Pay the rider in cash' },
  { value: 'card', label: 'Card on delivery', hint: 'Pay the rider by card (POS)' }
];

// Chip colours for non-order statuses (restaurants, accounts, promotions)
export const ENTITY_STATUS_META = {
  approved: { label: 'Approved', color: 'success' },
  active: { label: 'Active', color: 'success' },
  pending: { label: 'Pending approval', color: 'warning' },
  suspended: { label: 'Suspended', color: 'error' },
  open: { label: 'Open', color: 'success' },
  closed: { label: 'Closed', color: 'default' },
  online: { label: 'Online', color: 'success' },
  offline: { label: 'Offline', color: 'default' },
  inactive: { label: 'Inactive', color: 'default' }
};

export const CUISINE_EMOJI = {
  'Sri Lankan': '🍛',
  Seafood: '🦐',
  Italian: '🍕',
  Chinese: '🥡',
  Burgers: '🍔',
  Indian: '🍲',
  Healthy: '🥗',
  Desserts: '🍰',
  Beverages: '🧋',
  Bakery: '🥐'
};

export const AUTH_TOKEN_KEY = 'turboeats_token';
export const AUTH_EXPIRED_EVENT = 'turboeats:auth-expired';
