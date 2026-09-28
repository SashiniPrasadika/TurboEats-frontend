import { isSameDay } from './format';

// Statistics are derived from the orders list so the backend only needs to expose GET /orders.

export const revenueOf = (orders) => orders.filter((o) => o.status === 'delivered').reduce((s, o) => s + Number(o.total || 0), 0);

export function lastNDays(n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (n - 1 - i));
    return d;
  });
}

export function dailySeries(orders, n = 7) {
  return lastNDays(n).map((day) => {
    const dayOrders = orders.filter((o) => isSameDay(o.created_at, day));
    return {
      label: day.toLocaleDateString('en-GB', { weekday: 'short' }),
      orders: dayOrders.length,
      revenue: revenueOf(dayOrders)
    };
  });
}

export function topItems(orders, limit = 5) {
  const map = new Map();
  orders
    .filter((o) => o.status !== 'cancelled')
    .forEach((o) =>
      (o.items || []).forEach((i) => {
        const cur = map.get(i.name) || { name: i.name, quantity: 0, revenue: 0 };
        cur.quantity += i.quantity;
        cur.revenue += i.quantity * i.price;
        map.set(i.name, cur);
      })
    );
  return [...map.values()].sort((a, b) => b.quantity - a.quantity).slice(0, limit);
}

export function groupBy(list, keyFn) {
  return list.reduce((acc, x) => {
    const k = keyFn(x);
    if (!acc[k]) acc[k] = [];
    acc[k].push(x);
    return acc;
  }, {});
}
