// ==============================|| APP CONFIG ||============================== //

const env = import.meta.env;

export const APP_NAME = 'TurboEats';
export const USE_MOCK = String(env.VITE_USE_MOCK).toLowerCase() === 'true';
export const API_BASE_URL = env.VITE_API_BASE_URL || 'http://localhost:3000';
export const GOOGLE_MAPS_API_KEY = env.VITE_GOOGLE_MAPS_API_KEY || '';

export const CURRENCY = 'Rs.';
export const DRAWER_WIDTH = 264;

// Default map centre (Colombo) - used until real coordinates are available
export const DEFAULT_MAP_CENTER = { lat: 6.9271, lng: 79.8612 };

// Polling interval for live order tracking (ms). Swap for WebSockets later without touching the UI.
export const TRACKING_POLL_MS = 4000;
export const ORDERS_POLL_MS = 8000;
