import client from 'api/client';
import { mapList, mapOrder } from 'api/mappers';

const mapOrders = mapList(mapOrder);

export const orderService = {
  async create(body) {
    return mapOrder(await client.post('/orders', body));
  },
  // Role-scoped by the backend: customers get their own, restaurants theirs, drivers their deliveries, admins everything
  async list(params) {
    return mapOrders(await client.get('/orders', { params }));
  },
  async get(id) {
    return mapOrder(await client.get(`/orders/${id}`));
  },
  async updateStatus(id, status, reason) {
    return mapOrder(await client.patch(`/orders/${id}/status`, { status, reason }));
  },
  async cancel(id, reason) {
    return mapOrder(await client.post(`/orders/${id}/cancel`, { reason }));
  },
  async assign(id, deliveryPersonId) {
    return mapOrder(await client.patch(`/orders/${id}/assign`, { delivery_person_id: deliveryPersonId }));
  },
  // Live position of the courier. Later this can be swapped for a WebSocket / Google Maps Directions feed.
  tracking: (id) => client.get(`/orders/${id}/tracking`)
};

export const promoService = {
  validate: (code, subtotal) => client.post('/promotions/validate', { code, subtotal }),
  list: () => client.get('/promotions')
};

export const deliveryService = {
  async available() {
    return mapOrders(await client.get('/delivery/available'));
  },
  async accept(orderId) {
    return mapOrder(await client.post(`/delivery/orders/${orderId}/accept`));
  },
  setAvailability: (is_online) => client.patch('/delivery/availability', { is_online }),
  sendLocation: (lat, lng) => client.put('/delivery/location', { lat, lng })
};
