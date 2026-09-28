// Small geo helpers used by tracking (no map library required)

const toRad = (d) => (d * Math.PI) / 180;

export function distanceKm(a, b) {
  if (!a || !b) return 0;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const lerpPoint = (a, b, t) => ({ lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t });

// Rough ETA in minutes for a motorbike in city traffic (~22 km/h)
export const etaMinutes = (a, b) => Math.max(1, Math.round((distanceKm(a, b) / 22) * 60));
