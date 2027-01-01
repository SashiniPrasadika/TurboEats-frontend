import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import { GOOGLE_MAPS_API_KEY } from 'config';
import GoogleTrackingMap from './GoogleTrackingMap';

// Projects lat/lng onto a simple local canvas so tracking works with zero external dependencies.
// If VITE_GOOGLE_MAPS_API_KEY is set, the real Google Map (GoogleTrackingMap) is used instead -
// same props, drop-in swap. See docs/GOOGLE_MAPS.md.
function project(points, padding = 40, w = 640, h = 360) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats),
    maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs),
    maxLng = Math.max(...lngs);
  const spanLat = Math.max(maxLat - minLat, 0.002);
  const spanLng = Math.max(maxLng - minLng, 0.002);
  return (p) => ({
    x: padding + ((p.lng - minLng) / spanLng) * (w - padding * 2),
    y: h - padding - ((p.lat - minLat) / spanLat) * (h - padding * 2)
  });
}

export default function TrackingMap({ restaurant, destination, courier, height = 300 }) {
  const w = 640;
  const h = height;
  const points = [restaurant, destination, courier].filter(Boolean);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const toXY = useMemo(() => project(points, 44, w, h), [JSON.stringify(points)]);

  if (GOOGLE_MAPS_API_KEY) {
    return <GoogleTrackingMap restaurant={restaurant} destination={destination} courier={courier} height={height} />;
  }

  const r = toXY(restaurant);
  const d = toXY(destination);
  const c = courier ? toXY(courier) : null;

  return (
    <Box sx={{ position: 'relative', width: '100%', borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height={h}
        style={{ display: 'block', background: 'linear-gradient(180deg,#F3F6FB,#EAF0FA)' }}
      >
        <defs>
          <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#DDE4F0" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={w} height={h} fill="url(#grid)" />
        <line x1={r.x} y1={r.y} x2={d.x} y2={d.y} stroke="#C7CEDC" strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" />
        {c && <line x1={r.x} y1={r.y} x2={c.x} y2={c.y} stroke="#F47B20" strokeWidth={4} strokeLinecap="round" opacity={0.85} />}

        {/* restaurant */}
        <g transform={`translate(${r.x},${r.y})`}>
          <circle r={16} fill="#1F2937" />
          <text textAnchor="middle" dy="6" fontSize="15">
            🏪
          </text>
        </g>
        {/* destination */}
        <g transform={`translate(${d.x},${d.y})`}>
          <circle r={16} fill="#1DA57A" />
          <text textAnchor="middle" dy="6" fontSize="15">
            📍
          </text>
        </g>
        {/* courier */}
        {c && (
          <g transform={`translate(${c.x},${c.y})`}>
            <circle r={20} fill="#F47B20" opacity={0.25}>
              <animate attributeName="r" values="16;24;16" dur="1.6s" repeatCount="indefinite" />
            </circle>
            <circle r={15} fill="#F47B20" stroke="#fff" strokeWidth={3} />
            <text textAnchor="middle" dy="5" fontSize="14">
              🛵
            </text>
          </g>
        )}
      </svg>
      <Tooltip title="Approximate live position - upgrade to Google Maps with an API key">
        <Box
          sx={{
            position: 'absolute',
            bottom: 8,
            right: 10,
            fontSize: 11,
            color: 'text.secondary',
            bgcolor: 'rgba(255,255,255,0.85)',
            px: 1,
            borderRadius: 1
          }}
        >
          demo map
        </Box>
      </Tooltip>
    </Box>
  );
}
