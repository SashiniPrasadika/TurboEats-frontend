import { normalizeRole } from 'utils/constants';

// The ONE place to adapt the frontend to the real backend's field names / types.
// (TypeORM returns decimal columns as strings, so numbers are coerced here.)

const num = (v, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};
const coord = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

export const mapUser = (u) =>
  u && {
    ...u,
    first_name: u.first_name ?? u.firstName ?? '',
    last_name: u.last_name ?? u.lastName ?? '',
    phone_number: u.phone_number ?? u.phone ?? '',
    user_type: normalizeRole(u.user_type ?? u.role),
    status: u.status ?? 'active',
    rating: num(u.rating)
  };

export const mapRestaurant = (r) =>
  r && {
    ...r,
    rating: num(r.rating),
    review_count: num(r.review_count),
    delivery_fee: num(r.delivery_fee),
    min_order: num(r.min_order),
    delivery_time_min: num(r.delivery_time_min, 25),
    delivery_time_max: num(r.delivery_time_max, 40),
    latitude: coord(r.latitude),
    longitude: coord(r.longitude),
    is_open: r.is_open ?? true,
    status: r.status ?? 'approved'
  };

export const mapMenuItem = (m) => m && { ...m, price: num(m.price), is_available: m.is_available ?? true };

export const mapOrder = (o) =>
  o && {
    ...o,
    status: String(o.status || 'pending').toLowerCase(),
    subtotal: num(o.subtotal),
    delivery_fee: num(o.delivery_fee),
    discount: num(o.discount),
    total: num(o.total),
    driver_earning: num(o.driver_earning ?? o.delivery_fee),
    items: (o.items || []).map((i) => ({ ...i, price: num(i.price), quantity: num(i.quantity, 1) })),
    delivery_address: o.delivery_address && {
      ...o.delivery_address,
      latitude: coord(o.delivery_address.latitude),
      longitude: coord(o.delivery_address.longitude)
    }
  };

export const mapList = (mapper) => (list) => (Array.isArray(list) ? list.map(mapper) : []);
