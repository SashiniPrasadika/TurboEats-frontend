import axios from 'axios';
import { getDb, saveDb, uid } from './db';
import { normalizeRole } from 'utils/constants';
import { distanceKm, lerpPoint } from 'utils/geo';

// ============================================================================
// Mock backend: an axios adapter that answers the same REST endpoints the real
// NestJS API is expected to expose (see docs/API_CONTRACT.md). Enabled with
// VITE_USE_MOCK=true. The rest of the app never knows the difference.
// ============================================================================

const TRAVEL_SECONDS = 150; // demo courier reaches the customer this many seconds after pickup
const nowIso = () => new Date().toISOString();

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (status, message) => {
  throw new HttpError(status, message);
};

const publicUser = ({ password, ...u }) => u;
const nameOf = (u) => (u ? `${u.first_name} ${u.last_name}`.trim() : '');
const clone = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
const rnd2 = (n) => Math.round(n * 100) / 100;

// ---- helpers ---------------------------------------------------------------

function recalcRating(db, restaurantId) {
  const r = db.restaurants.find((x) => x.id === restaurantId);
  const list = db.reviews.filter((v) => v.restaurant_id === restaurantId);
  if (r) {
    r.review_count = list.length;
    r.rating = list.length ? Math.round((list.reduce((s, v) => s + v.rating, 0) / list.length) * 10) / 10 : 0;
  }
}

function hydrate(db, o) {
  const restaurant = db.restaurants.find((r) => r.id === o.restaurant_id);
  const customer = db.users.find((u) => u.id === o.customer_id);
  const driver = db.users.find((u) => u.id === o.delivery_person_id);
  return {
    ...o,
    restaurant: restaurant && {
      id: restaurant.id,
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      address: restaurant.address,
      phone: restaurant.phone,
      latitude: restaurant.latitude,
      longitude: restaurant.longitude
    },
    customer: customer && { id: customer.id, name: nameOf(customer), phone_number: customer.phone_number },
    delivery_person: driver && {
      id: driver.id,
      name: nameOf(driver),
      phone_number: driver.phone_number,
      vehicle_type: driver.vehicle_type,
      vehicle_number: driver.vehicle_number,
      rating: driver.rating
    }
  };
}

const ownedRestaurant = (db, user) => db.restaurants.find((r) => r.owner_id === user.id);

function canSeeOrder(db, user, o) {
  if (user.user_type === 'admin') return true;
  if (user.user_type === 'customer') return o.customer_id === user.id;
  if (user.user_type === 'restaurant_owner') return ownedRestaurant(db, user)?.id === o.restaurant_id;
  if (user.user_type === 'delivery_person') return o.delivery_person_id === user.id;
  return false;
}

function setStatus(o, status) {
  o.status = status;
  o.timeline = { ...(o.timeline || {}), [status]: nowIso() };
  if (status === 'picked_up') o.picked_up_at = nowIso();
  if (status === 'delivered') {
    o.payment_status = 'paid';
    o.driver_earning = o.delivery_fee;
  }
}

function computeDiscount(promo, subtotal) {
  if (!promo) return 0;
  let d = promo.discount_type === 'percent' ? (subtotal * promo.discount_value) / 100 : promo.discount_value;
  if (promo.max_discount) d = Math.min(d, promo.max_discount);
  return rnd2(Math.min(d, subtotal));
}

function checkPromo(db, code, subtotal) {
  const promo = db.promotions.find(
    (p) =>
      p.code.toLowerCase() ===
      String(code || '')
        .trim()
        .toLowerCase()
  );
  if (!promo || !promo.is_active) fail(400, 'Invalid or inactive promo code');
  if (promo.expires_at && new Date(promo.expires_at) < new Date()) fail(400, 'This promo code has expired');
  if (subtotal < (promo.min_order || 0)) fail(400, `Spend at least Rs. ${promo.min_order} to use this code`);
  return promo;
}

function trackingFor(db, o) {
  const restaurant = db.restaurants.find((r) => r.id === o.restaurant_id);
  const rPos = { lat: restaurant.latitude, lng: restaurant.longitude };
  const dest = { lat: o.delivery_address.latitude, lng: o.delivery_address.longitude };
  const driver = db.users.find((u) => u.id === o.delivery_person_id);
  let courier = null;
  let progress = 0;
  if (driver && ['ready', 'confirmed', 'preparing', 'picked_up', 'delivered'].includes(o.status)) {
    const live = driver.location && Date.now() - new Date(driver.location.updated_at).getTime() < 30000;
    if (o.status === 'delivered') {
      courier = dest;
      progress = 1;
    } else if (o.status === 'picked_up') {
      progress = Math.min(
        1,
        (Date.now() - new Date(o.picked_up_at || o.timeline?.picked_up || Date.now()).getTime()) / (TRAVEL_SECONDS * 1000)
      );
      courier = live ? { lat: driver.location.lat, lng: driver.location.lng } : lerpPoint(rPos, dest, progress);
    } else {
      const since = (Date.now() - new Date(o.assigned_at || Date.now()).getTime()) / 90000;
      courier = live
        ? { lat: driver.location.lat, lng: driver.location.lng }
        : lerpPoint({ lat: rPos.lat + 0.006, lng: rPos.lng - 0.006 }, rPos, Math.min(1, since));
    }
  }
  const remainingKm = courier ? distanceKm(courier, o.status === 'picked_up' || o.status === 'delivered' ? dest : rPos) : null;
  const eta =
    o.status === 'delivered' ? 0 : o.status === 'picked_up' ? Math.max(1, Math.ceil((1 - progress) * (TRAVEL_SECONDS / 60))) : null;
  return {
    order_id: o.id,
    status: o.status,
    restaurant: { ...rPos, name: restaurant.name },
    destination: dest,
    courier,
    progress,
    remaining_km: remainingKm,
    eta_minutes: eta,
    driver: driver
      ? {
          id: driver.id,
          name: nameOf(driver),
          phone_number: driver.phone_number,
          vehicle_type: driver.vehicle_type,
          vehicle_number: driver.vehicle_number
        }
      : null,
    updated_at: nowIso()
  };
}

// ---- route table -----------------------------------------------------------

const routes = [];
const route = (method, path, handler, roles) =>
  routes.push({ method, roles, handler, re: new RegExp(`^${path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}/?$`) });
const ANY = null; // anonymous allowed
const AUTH = []; // any logged-in user

// ---- auth
route(
  'POST',
  '/auth/register',
  ({ db, body }) => {
  const email = String(body.email || '')
    .trim()
    .toLowerCase();
  if (!email || !body.password || !body.first_name) fail(400, 'First name, email and password are required');
  if (String(body.password).length < 8) fail(400, 'Password must be at least 8 characters');
  if (db.users.some((u) => u.email.toLowerCase() === email)) fail(409, 'An account with this email already exists');
  let role = normalizeRole(body.user_type);
  if (role === 'admin') role = 'customer';
  const user = {
    id: uid('u'),
    first_name: body.first_name.trim(),
    last_name: (body.last_name || '').trim(),
    email,
    password: body.password,
    phone_number: body.phone_number || '',
    user_type: role,
    status: role === 'delivery_person' ? 'pending' : 'active',
    profile_picture: null,
    created_at: nowIso()
  };
  if (role === 'delivery_person')
    Object.assign(user, {
      is_online: false,
      vehicle_type: body.vehicle_type || 'Motorbike',
      vehicle_number: body.vehicle_number || '',
      rating: 0
    });
  db.users.push(user);
  if (role === 'restaurant_owner') {
    db.restaurants.push({
      id: uid('r'),
      owner_id: user.id,
      name: body.restaurant_name || `${user.first_name}'s Kitchen`,
      cuisine: body.cuisine || 'Sri Lankan',
      description: '',
      address: body.address || '',
      city: 'Colombo',
      latitude: 6.9271,
      longitude: 79.8612,
      phone: user.phone_number,
      image_url: null,
      rating: 0,
      review_count: 0,
      delivery_fee: 150,
      min_order: 500,
      delivery_time_min: 25,
      delivery_time_max: 40,
      is_open: false,
      opening_hours: '10:00 - 22:00',
      status: 'pending',
      created_at: nowIso()
    });
  }
  return { access_token: `mock.${user.id}`, user: publicUser(user) };
  },
  ANY
);

route(
  'POST',
  '/auth/login',
  ({ db, body }) => {
  const email = String(body.email || '')
    .trim()
    .toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === email && u.password === body.password);
  if (!user) fail(401, 'Invalid email or password');
  if (user.status === 'suspended') fail(403, 'Your account has been suspended. Please contact support.');
  return { access_token: `mock.${user.id}`, user: publicUser(user) };
  },
  ANY
);

route('POST', '/auth/forgot-password', () => ({ message: 'If an account exists for that email, a reset link is on its way.' }), ANY);

route('GET', '/auth/me', ({ user }) => publicUser(user), AUTH);

route(
  'POST',
  '/auth/change-password',
  ({ user, body }) => {
    if (user.password !== body.current_password) fail(400, 'Current password is incorrect');
    if (String(body.new_password || '').length < 8) fail(400, 'New password must be at least 8 characters');
    user.password = body.new_password;
    return { message: 'Password updated' };
  },
  AUTH
);

// ---- users
route(
  'GET',
  '/user',
  ({ db, query }) => {
    let list = db.users;
    if (query.role) list = list.filter((u) => u.user_type === query.role);
    if (query.search) list = list.filter((u) => `${nameOf(u)} ${u.email}`.toLowerCase().includes(query.search.toLowerCase()));
    return list.map(publicUser);
  },
  ['admin']
);

route(
  'PATCH',
  '/user/:id/status',
  ({ db, params, body }) => {
    const u = db.users.find((x) => x.id === params.id) || fail(404, 'User not found');
    if (u.user_type === 'admin') fail(400, 'Administrator accounts cannot be changed here');
    u.status = body.status;
    if (body.status !== 'active') u.is_online = false;
    return publicUser(u);
  },
  ['admin']
);

route(
  'PATCH',
  '/user/:id',
  ({ db, user, params, body }) => {
    if (user.id !== params.id && user.user_type !== 'admin') fail(403, 'Not allowed');
    const u = db.users.find((x) => x.id === params.id) || fail(404, 'User not found');
    ['first_name', 'last_name', 'phone_number', 'profile_picture', 'vehicle_type', 'vehicle_number'].forEach((k) => {
      if (body[k] !== undefined) u[k] = body[k];
    });
    return publicUser(u);
  },
  AUTH
);

route(
  'DELETE',
  '/user/:id',
  ({ db, params }) => {
    const u = db.users.find((x) => x.id === params.id) || fail(404, 'User not found');
    if (u.user_type === 'admin') fail(400, 'Administrator accounts cannot be deleted');
    db.users = db.users.filter((x) => x.id !== params.id);
    return { message: 'User deleted' };
  },
  ['admin']
);

// ---- categories
route('GET', '/categories', ({ db }) => db.categories, ANY);
route(
  'POST',
  '/categories',
  ({ db, body }) => {
    if (!body.name) fail(400, 'Name is required');
    const c = { id: uid('c'), name: body.name, emoji: body.emoji || '🍽️' };
    db.categories.push(c);
    return c;
  },
  ['admin']
);
route(
  'PATCH',
  '/categories/:id',
  ({ db, params, body }) => Object.assign(db.categories.find((c) => c.id === params.id) || fail(404, 'Not found'), body),
  ['admin']
);
route(
  'DELETE',
  '/categories/:id',
  ({ db, params }) => {
    db.categories = db.categories.filter((c) => c.id !== params.id);
    return { message: 'Deleted' };
  },
  ['admin']
);

// ---- restaurants
route(
  'GET',
  '/restaurants',
  ({ db, user, query }) => {
    let list = db.restaurants.filter((r) => user?.user_type === 'admin' || r.status === 'approved');
    if (query.search)
      list = list.filter((r) => `${r.name} ${r.cuisine} ${r.description}`.toLowerCase().includes(query.search.toLowerCase()));
    if (query.cuisine) list = list.filter((r) => r.cuisine === query.cuisine);
    if (query.open === 'true') list = list.filter((r) => r.is_open);
    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      delivery_time: (a, b) => a.delivery_time_min - b.delivery_time_min,
      delivery_fee: (a, b) => a.delivery_fee - b.delivery_fee
    };
    return [...list].sort(sorters[query.sort] || sorters.rating);
  },
  ANY
);

route('GET', '/restaurants/mine', ({ db, user }) => ownedRestaurant(db, user) || fail(404, 'No restaurant linked to this account'), [
  'restaurant_owner'
]);

route(
  'GET',
  '/restaurants/:id',
  ({ db, user, params }) => {
    const r = db.restaurants.find((x) => x.id === params.id) || fail(404, 'Restaurant not found');
    const privileged = user && (user.user_type === 'admin' || r.owner_id === user.id);
    if (r.status !== 'approved' && !privileged) fail(404, 'Restaurant not found');
    return r;
  },
  ANY
);

route(
  'POST',
  '/restaurants',
  ({ db, user, body }) => {
    if (ownedRestaurant(db, user)) fail(409, 'You already have a restaurant');
    const r = {
      id: uid('r'),
      owner_id: user.id,
      rating: 0,
      review_count: 0,
      image_url: null,
      status: 'pending',
      is_open: false,
      created_at: nowIso(),
      latitude: 6.9271,
      longitude: 79.8612,
      ...body
    };
    db.restaurants.push(r);
    return r;
  },
  ['restaurant_owner']
);

route(
  'PATCH',
  '/restaurants/:id/status',
  ({ db, params, body }) => {
    const r = db.restaurants.find((x) => x.id === params.id) || fail(404, 'Restaurant not found');
    r.status = body.status;
    if (body.status !== 'approved') r.is_open = false;
    return r;
  },
  ['admin']
);

route(
  'PATCH',
  '/restaurants/:id',
  ({ db, user, params, body }) => {
    const r = db.restaurants.find((x) => x.id === params.id) || fail(404, 'Restaurant not found');
    if (user.user_type !== 'admin' && r.owner_id !== user.id) fail(403, 'Not allowed');
    const allowed = [
      'name',
      'description',
      'cuisine',
      'address',
      'city',
      'phone',
      'latitude',
      'longitude',
      'delivery_fee',
      'min_order',
      'delivery_time_min',
      'delivery_time_max',
      'is_open',
      'opening_hours',
      'image_url'
    ];
    allowed.forEach((k) => body[k] !== undefined && (r[k] = body[k]));
    if (r.status !== 'approved') r.is_open = false;
    return r;
  },
  AUTH
);

route(
  'DELETE',
  '/restaurants/:id',
  ({ db, params }) => {
    db.restaurants = db.restaurants.filter((r) => r.id !== params.id);
    db.menu_items = db.menu_items.filter((m) => m.restaurant_id !== params.id);
    return { message: 'Restaurant deleted' };
  },
  ['admin']
);

// ---- menu items
route(
  'GET',
  '/menu-items',
  ({ db, query }) => db.menu_items.filter((m) => !query.restaurant_id || m.restaurant_id === query.restaurant_id),
  ANY
);
route(
  'POST',
  '/menu-items',
  ({ db, user, body }) => {
    const r = ownedRestaurant(db, user) || fail(400, 'No restaurant linked to this account');
    if (!body.name || !(Number(body.price) > 0)) fail(400, 'Name and a valid price are required');
    const item = {
      id: uid('m'),
      restaurant_id: r.id,
      name: body.name,
      description: body.description || '',
      price: Number(body.price),
      category: body.category || 'Mains',
      emoji: body.emoji || '🍽️',
      image_url: body.image_url || null,
      is_available: body.is_available !== false,
      is_popular: !!body.is_popular,
      created_at: nowIso()
    };
    db.menu_items.push(item);
    return item;
  },
  ['restaurant_owner', 'admin']
);
route(
  'PATCH',
  '/menu-items/:id',
  ({ db, user, params, body }) => {
    const item = db.menu_items.find((m) => m.id === params.id) || fail(404, 'Menu item not found');
    if (user.user_type !== 'admin' && ownedRestaurant(db, user)?.id !== item.restaurant_id) fail(403, 'Not allowed');
    ['name', 'description', 'price', 'category', 'emoji', 'image_url', 'is_available', 'is_popular'].forEach(
      (k) => body[k] !== undefined && (item[k] = k === 'price' ? Number(body[k]) : body[k])
    );
    return item;
  },
  ['restaurant_owner', 'admin']
);
route(
  'DELETE',
  '/menu-items/:id',
  ({ db, user, params }) => {
    const item = db.menu_items.find((m) => m.id === params.id) || fail(404, 'Menu item not found');
    if (user.user_type !== 'admin' && ownedRestaurant(db, user)?.id !== item.restaurant_id) fail(403, 'Not allowed');
    db.menu_items = db.menu_items.filter((m) => m.id !== params.id);
    return { message: 'Deleted' };
  },
  ['restaurant_owner', 'admin']
);

// ---- reviews
route(
  'GET',
  '/reviews',
  ({ db, query }) =>
    db.reviews
      .filter((v) => !query.restaurant_id || v.restaurant_id === query.restaurant_id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
  ANY
);
route(
  'POST',
  '/reviews',
  ({ db, user, body }) => {
    const order =
      db.orders.find((o) => o.id === body.order_id && o.customer_id === user.id) || fail(400, 'You can only review your own orders');
    if (order.status !== 'delivered') fail(400, 'You can review an order once it has been delivered');
    if (db.reviews.some((v) => v.order_id === order.id)) fail(409, 'You already reviewed this order');
    const rating = Number(body.rating);
    if (!(rating >= 1 && rating <= 5)) fail(400, 'Rating must be between 1 and 5');
    const review = {
      id: uid('rv'),
      restaurant_id: order.restaurant_id,
      user_id: user.id,
      user_name: `${user.first_name} ${(user.last_name || '')[0] || ''}.`,
      order_id: order.id,
      rating,
      comment: body.comment || '',
      reply: null,
      created_at: nowIso()
    };
    db.reviews.push(review);
    recalcRating(db, order.restaurant_id);
    return review;
  },
  ['customer']
);
route(
  'PATCH',
  '/reviews/:id',
  ({ db, user, params, body }) => {
    const v = db.reviews.find((x) => x.id === params.id) || fail(404, 'Review not found');
    if (user.user_type !== 'admin' && ownedRestaurant(db, user)?.id !== v.restaurant_id) fail(403, 'Not allowed');
    v.reply = body.reply;
    return v;
  },
  ['restaurant_owner', 'admin']
);

// ---- addresses
route('GET', '/user-address', ({ db, user }) => db.addresses.filter((a) => a.user_id === user.id), ['customer']);
route(
  'POST',
  '/user-address',
  ({ db, user, body }) => {
    if (!body.line1) fail(400, 'Address is required');
    const mine = db.addresses.filter((a) => a.user_id === user.id);
    const a = {
      id: uid('a'),
      user_id: user.id,
      label: body.label || 'Home',
      line1: body.line1,
      city: body.city || 'Colombo',
      latitude: body.latitude ?? 6.9271 + (Math.random() - 0.5) * 0.05,
      longitude: body.longitude ?? 79.8612 + (Math.random() - 0.5) * 0.05,
      is_default: !mine.length || !!body.is_default
    };
    if (a.is_default) mine.forEach((x) => (x.is_default = false));
    db.addresses.push(a);
    return a;
  },
  ['customer']
);
route(
  'PATCH',
  '/user-address/:id',
  ({ db, user, params, body }) => {
    const a = db.addresses.find((x) => x.id === params.id && x.user_id === user.id) || fail(404, 'Address not found');
    if (body.is_default) db.addresses.filter((x) => x.user_id === user.id).forEach((x) => (x.is_default = false));
    ['label', 'line1', 'city', 'latitude', 'longitude', 'is_default'].forEach((k) => body[k] !== undefined && (a[k] = body[k]));
    return a;
  },
  ['customer']
);
route(
  'DELETE',
  '/user-address/:id',
  ({ db, user, params }) => {
    db.addresses = db.addresses.filter((a) => !(a.id === params.id && a.user_id === user.id));
    return { message: 'Deleted' };
  },
  ['customer']
);

// ---- favourites
route(
  'GET',
  '/favorites',
  ({ db, user }) => {
    const ids = db.favorites.filter((f) => f.user_id === user.id).map((f) => f.restaurant_id);
    return db.restaurants.filter((r) => ids.includes(r.id) && r.status === 'approved');
  },
  ['customer']
);
route(
  'POST',
  '/favorites/:restaurantId',
  ({ db, user, params }) => {
    if (!db.favorites.some((f) => f.user_id === user.id && f.restaurant_id === params.restaurantId))
      db.favorites.push({ user_id: user.id, restaurant_id: params.restaurantId });
    return { message: 'Added' };
  },
  ['customer']
);
route(
  'DELETE',
  '/favorites/:restaurantId',
  ({ db, user, params }) => {
    db.favorites = db.favorites.filter((f) => !(f.user_id === user.id && f.restaurant_id === params.restaurantId));
    return { message: 'Removed' };
  },
  ['customer']
);

// ---- promotions
route(
  'GET',
  '/promotions',
  ({ db, user }) =>
    user?.user_type === 'admin'
      ? db.promotions
      : db.promotions.filter((p) => p.is_active && (!p.expires_at || new Date(p.expires_at) > new Date())),
  ANY
);
route(
  'POST',
  '/promotions/validate',
  ({ db, body }) => {
    const promo = checkPromo(db, body.code, Number(body.subtotal) || 0);
    return { code: promo.code, description: promo.description, discount: computeDiscount(promo, Number(body.subtotal) || 0) };
  },
  AUTH
);
route(
  'POST',
  '/promotions',
  ({ db, body }) => {
    if (!body.code || !(Number(body.discount_value) > 0)) fail(400, 'Code and discount value are required');
    if (db.promotions.some((p) => p.code.toLowerCase() === body.code.toLowerCase())) fail(409, 'That code already exists');
    const p = {
      id: uid('p'),
      code: body.code.toUpperCase(),
      description: body.description || '',
      discount_type: body.discount_type || 'percent',
      discount_value: Number(body.discount_value),
      min_order: Number(body.min_order) || 0,
      max_discount: body.max_discount ? Number(body.max_discount) : null,
      expires_at: body.expires_at || null,
      is_active: body.is_active !== false,
      usage_count: 0
    };
    db.promotions.push(p);
    return p;
  },
  ['admin']
);
route(
  'PATCH',
  '/promotions/:id',
  ({ db, params, body }) => Object.assign(db.promotions.find((p) => p.id === params.id) || fail(404, 'Not found'), body),
  ['admin']
);
route(
  'DELETE',
  '/promotions/:id',
  ({ db, params }) => {
    db.promotions = db.promotions.filter((p) => p.id !== params.id);
    return { message: 'Deleted' };
  },
  ['admin']
);

// ---- orders
route(
  'POST',
  '/orders',
  ({ db, user, body }) => {
    const restaurant = db.restaurants.find((r) => r.id === body.restaurant_id) || fail(404, 'Restaurant not found');
    if (restaurant.status !== 'approved' || !restaurant.is_open) fail(400, `${restaurant.name} is not accepting orders right now`);
    if (!Array.isArray(body.items) || !body.items.length) fail(400, 'Your cart is empty');
    const addr = body.delivery_address;
    if (!addr?.line1) fail(400, 'A delivery address is required');
    const items = body.items.map((i) => {
      const m =
        db.menu_items.find((x) => x.id === i.menu_item_id && x.restaurant_id === restaurant.id) ||
        fail(400, 'An item in your cart is no longer available');
      if (!m.is_available) fail(400, `${m.name} is currently unavailable`);
      return { menu_item_id: m.id, name: m.name, price: m.price, quantity: Math.max(1, Number(i.quantity) || 1), notes: i.notes || '' };
    });
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    if (subtotal < restaurant.min_order) fail(400, `Minimum order for ${restaurant.name} is Rs. ${restaurant.min_order}`);
    let discount = 0;
    let promo_code = null;
    if (body.promo_code) {
      const promo = checkPromo(db, body.promo_code, subtotal);
      discount = computeDiscount(promo, subtotal);
      promo_code = promo.code;
      promo.usage_count += 1;
    }
    const n = 100200 + db.orders.length + 1;
    const order = {
      id: uid('o'),
      order_number: `TE-${n}`,
      customer_id: user.id,
      restaurant_id: restaurant.id,
      delivery_person_id: null,
      status: 'pending',
      items,
      subtotal,
      delivery_fee: restaurant.delivery_fee,
      discount,
      total: rnd2(subtotal + restaurant.delivery_fee - discount),
      promo_code,
      payment_method: body.payment_method || 'cash',
      payment_status: 'pending',
      notes: body.notes || '',
      delivery_address: {
        label: addr.label || '',
        line1: addr.line1,
        city: addr.city || 'Colombo',
        latitude: addr.latitude ?? 6.9271,
        longitude: addr.longitude ?? 79.8612
      },
      created_at: nowIso(),
      timeline: { pending: nowIso() }
    };
    db.orders.push(order);
    return hydrate(db, order);
  },
  ['customer']
);

route(
  'GET',
  '/orders',
  ({ db, user, query }) => {
    let list = db.orders.filter((o) => canSeeOrder(db, user, o));
    if (query.status) {
      const set = String(query.status).split(',');
      list = list.filter((o) => set.includes(o.status));
    }
    return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map((o) => hydrate(db, o));
  },
  AUTH
);

route(
  'GET',
  '/orders/:id/tracking',
  ({ db, user, params }) => {
    const o = db.orders.find((x) => x.id === params.id) || fail(404, 'Order not found');
    if (!canSeeOrder(db, user, o)) fail(403, 'Not allowed');
    return trackingFor(db, o);
  },
  AUTH
);

route(
  'GET',
  '/orders/:id',
  ({ db, user, params }) => {
    const o = db.orders.find((x) => x.id === params.id) || fail(404, 'Order not found');
    if (!canSeeOrder(db, user, o)) fail(403, 'Not allowed');
    return hydrate(db, o);
  },
  AUTH
);

route(
  'POST',
  '/orders/:id/cancel',
  ({ db, user, params, body }) => {
    const o = db.orders.find((x) => x.id === params.id && x.customer_id === user.id) || fail(404, 'Order not found');
    if (o.status !== 'pending') fail(400, 'This order has already been accepted and can no longer be cancelled');
    setStatus(o, 'cancelled');
    o.cancel_reason = body.reason || 'Cancelled by customer';
    return hydrate(db, o);
  },
  ['customer']
);

route(
  'PATCH',
  '/orders/:id/status',
  ({ db, user, params, body }) => {
    const o = db.orders.find((x) => x.id === params.id) || fail(404, 'Order not found');
    if (!canSeeOrder(db, user, o)) fail(403, 'Not allowed');
    const next = body.status;
    const flow = {
      restaurant_owner: { pending: ['confirmed', 'cancelled'], confirmed: ['preparing', 'cancelled'], preparing: ['ready', 'cancelled'] },
      delivery_person: { ready: ['picked_up'], preparing: [], picked_up: ['delivered'] }
    };
    if (user.user_type !== 'admin') {
      const allowed = flow[user.user_type]?.[o.status] || [];
      if (!allowed.includes(next)) fail(400, `You can't move an order from "${o.status}" to "${next}"`);
    }
    setStatus(o, next);
    if (next === 'cancelled') o.cancel_reason = body.reason || `Rejected by ${user.user_type === 'admin' ? 'admin' : 'restaurant'}`;
    return hydrate(db, o);
  },
  ['restaurant_owner', 'delivery_person', 'admin']
);

route(
  'PATCH',
  '/orders/:id/assign',
  ({ db, params, body }) => {
    const o = db.orders.find((x) => x.id === params.id) || fail(404, 'Order not found');
    const d =
      db.users.find((u) => u.id === body.delivery_person_id && u.user_type === 'delivery_person' && u.status === 'active') ||
      fail(400, 'Choose an active delivery partner');
    o.delivery_person_id = d.id;
    o.assigned_at = nowIso();
    return hydrate(db, o);
  },
  ['admin']
);

// ---- delivery partner
const ACTIVE_DELIVERY = ['confirmed', 'preparing', 'ready', 'picked_up'];
route(
  'GET',
  '/delivery/available',
  ({ db, user }) => {
    if (user.status !== 'active') fail(403, 'Your account is awaiting approval');
    if (!user.is_online) return [];
    return db.orders
      .filter((o) => !o.delivery_person_id && ['confirmed', 'preparing', 'ready'].includes(o.status))
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map((o) => hydrate(db, o));
  },
  ['delivery_person']
);
route(
  'POST',
  '/delivery/orders/:id/accept',
  ({ db, user, params }) => {
    if (user.status !== 'active') fail(403, 'Your account is awaiting approval');
    if (db.orders.some((o) => o.delivery_person_id === user.id && ACTIVE_DELIVERY.includes(o.status)))
      fail(409, 'Finish your current delivery before accepting another');
    const o = db.orders.find((x) => x.id === params.id) || fail(404, 'Order not found');
    if (o.delivery_person_id) fail(409, 'Another delivery partner already took this order');
    o.delivery_person_id = user.id;
    o.assigned_at = nowIso();
    return hydrate(db, o);
  },
  ['delivery_person']
);
route(
  'PATCH',
  '/delivery/availability',
  ({ user, body }) => {
    if (user.status !== 'active') fail(403, 'Your account is awaiting approval');
    user.is_online = !!body.is_online;
    return publicUser(user);
  },
  ['delivery_person']
);
route(
  'PUT',
  '/delivery/location',
  ({ user, body }) => {
    user.location = { lat: Number(body.lat), lng: Number(body.lng), updated_at: nowIso() };
    return { ok: true };
  },
  ['delivery_person']
);

// ---- adapter ---------------------------------------------------------------

export default async function mockAdapter(config) {
  await new Promise((r) => setTimeout(r, 120 + Math.random() * 160));
  const db = getDb();
  const url = new URL(config.url, 'http://mock.local');
  const path = url.pathname;
  const query = { ...Object.fromEntries(url.searchParams), ...(config.params || {}) };
  let body = config.data;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  body = body || {};
  const method = (config.method || 'get').toUpperCase();

  const respond = (status, data) => {
    const response = { data: clone(data), status, statusText: status < 400 ? 'OK' : 'Error', headers: {}, config, request: {} };
    if (status < 400) return response;
    throw new axios.AxiosError(data.message, status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST', config, {}, response);
  };

  try {
    const match = routes.find((r) => r.method === method && r.re.test(path));
    if (!match) fail(404, `Cannot ${method} ${path}`);
    const params = path.match(match.re).groups || {};

    let user = null;
    const auth = config.headers?.get?.('Authorization') ?? config.headers?.Authorization;
    const token = typeof auth === 'string' ? auth.replace('Bearer ', '') : '';
    if (token.startsWith('mock.')) user = db.users.find((u) => u.id === token.slice(5)) || null;

    if (match.roles !== null) {
      if (!user) fail(401, 'Please sign in to continue');
      if (user.status === 'suspended') fail(403, 'Your account has been suspended');
      if (match.roles.length && !match.roles.includes(user.user_type)) fail(403, 'You do not have permission to do that');
    }

    const result = match.handler({ db, user, params, query, body });
    saveDb();
    return respond(200, result);
  } catch (e) {
    if (e instanceof HttpError) return respond(e.status, { statusCode: e.status, message: e.message });
    if (e?.isAxiosError) throw e;
    console.error('[mock api]', e);
    return respond(500, { statusCode: 500, message: 'Mock server error' });
  }
}
