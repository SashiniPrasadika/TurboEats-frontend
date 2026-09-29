import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import PageLoader from './PageLoader';
import { GOOGLE_MAPS_API_KEY } from 'config';

// Loaded lazily and only when a Google Maps API key is configured - see docs/GOOGLE_MAPS.md.
let loadPromise = null;
function loadGoogleMaps() {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (loadPromise) return loadPromise;
  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=geometry`;
    script.async = true;
    script.onload = () => resolve(window.google.maps);
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return loadPromise;
}

const icon = (emoji, bg) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><circle cx="20" cy="20" r="17" fill="${bg}" stroke="#fff" stroke-width="3"/><text x="20" y="26" font-size="17" text-anchor="middle">${emoji}</text></svg>`
  )}`;

export default function GoogleTrackingMap({ restaurant, destination, courier, height = 300 }) {
  const ref = useRef(null);
  const map = useRef(null);
  const markers = useRef({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadGoogleMaps().then((maps) => {
      if (!mounted || !ref.current) return;
      map.current = new maps.Map(ref.current, { center: restaurant, zoom: 14, disableDefaultUI: true, zoomControl: true });
      markers.current.restaurant = new maps.Marker({
        map: map.current,
        position: restaurant,
        icon: { url: icon('🏪', '#1F2937'), scaledSize: new maps.Size(36, 36) }
      });
      markers.current.destination = new maps.Marker({
        map: map.current,
        position: destination,
        icon: { url: icon('📍', '#1DA57A'), scaledSize: new maps.Size(36, 36) }
      });
      setReady(true);
    });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !window.google) return;
    const maps = window.google.maps;
    const bounds = new maps.LatLngBounds();
    [restaurant, destination, courier].filter(Boolean).forEach((p) => bounds.extend(p));
    if (courier) {
      if (!markers.current.courier) {
        markers.current.courier = new maps.Marker({
          map: map.current,
          icon: { url: icon('🛵', '#F47B20'), scaledSize: new maps.Size(40, 40) },
          zIndex: 999
        });
      }
      markers.current.courier.setPosition(courier);
    }
    map.current.fitBounds(bounds, 60);
  }, [ready, restaurant, destination, courier]);

  return (
    <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
      {!ready && <PageLoader minHeight={height} />}
      <div ref={ref} style={{ width: '100%', height, display: ready ? 'block' : 'none' }} />
    </Box>
  );
}
