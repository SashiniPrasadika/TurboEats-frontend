import { TRACKING_POLL_MS, USE_MOCK } from 'config';
import { deliveryService, orderService } from 'api/services/orders';
import useApi from './useApi';
import { useEffect } from 'react';

const LIVE = ['confirmed', 'preparing', 'ready', 'picked_up'];

/** Polls the courier position for an order. Replace polling with a WebSocket here when you are ready. */
export function useOrderTracking(order) {
  const live = !!order && LIVE.includes(order.status);
  const res = useApi(() => orderService.tracking(order.id), [order?.id, order?.status], {
    pollMs: live ? TRACKING_POLL_MS : 0,
    enabled: !!order
  });
  return res;
}

/**
 * Delivery partner side: while a delivery is active, push the phone's GPS position to the backend.
 * In mock mode the backend simulates movement, so nothing is sent.
 */
export function useCourierBroadcast(active) {
  useEffect(() => {
    if (!active || USE_MOCK || !('geolocation' in navigator)) return undefined;
    let last = 0;
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        if (Date.now() - last < 8000) return;
        last = Date.now();
        deliveryService.sendLocation(pos.coords.latitude, pos.coords.longitude).catch(() => {});
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [active]);
}
