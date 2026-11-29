'use client';

import { useEffect, useRef, useState } from 'react';
import { Map, Marker, NavigationControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const points = [
  { name: 'Almora', coordinates: [79.659, 29.598] },
  { name: 'Binsar', coordinates: [79.754, 29.706] },
  { name: 'Kasar Devi', coordinates: [79.668, 29.645] },
];

export default function TourismMap() {
  const container = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let map;
    try {
      map = new Map({
        container: container.current,
        center: [79.69, 29.65],
        zoom: 10,
        style: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#cdded1' } }] },
      });
      map.addControl(new NavigationControl({ showCompass: false }));
      for (const point of points) {
        const marker = document.createElement('button');
        marker.type = 'button';
        marker.textContent = point.name;
        new Marker({ element: marker }).setLngLat(point.coordinates).addTo(map);
        marker.addEventListener('click', () => map.jumpTo({ center: point.coordinates, zoom: 12 }));
      }
    } catch {
      setError(true);
    }
    return () => map?.remove();
  }, []);

  return <>
    <div ref={container} className="thh-lab-map" aria-label="Interactive map of sample destinations" />
    {error && <p role="status">Interactive map unavailable on this device.</p>}
    <p>Sample location markers for Almora, Binsar and Kasar Devi. This map uses a plain background without external tiles.</p>
  </>;
}
