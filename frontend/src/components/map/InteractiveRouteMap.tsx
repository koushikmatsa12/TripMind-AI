import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { DayPlan, LocationRef } from '../../types';

interface InteractiveRouteMapProps {
  day?: DayPlan;
  destinations: LocationRef[];
  className?: string;
}

export const InteractiveRouteMap: React.FC<InteractiveRouteMapProps> = ({
  day,
  destinations,
  className = 'h-96 w-full rounded-2xl overflow-hidden shadow-inner',
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Center coordinates
    const defaultLat = destinations[0]?.lat || (day?.activities[0]?.location.lat ?? 48.8566);
    const defaultLng = destinations[0]?.lng || (day?.activities[0]?.location.lng ?? 2.3522);

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap Contributors',
          },
        },
        layers: [
          {
            id: 'osm-layer',
            type: 'raster',
            source: 'osm-tiles',
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: [defaultLng, defaultLat],
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  // Update markers and route lines when day or destinations change
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const bounds = new maplibregl.LngLatBounds();
    let hasPoints = false;

    // 1. Add Destination Marker
    destinations.forEach(dest => {
      const el = document.createElement('div');
      el.className = 'w-4 h-4 bg-teal-600 rounded-full border-2 border-white shadow-md';
      const m = new maplibregl.Marker({ element: el })
        .setLngLat([dest.lng, dest.lat])
        .setPopup(new maplibregl.Popup({ offset: 12 }).setText(dest.name))
        .addTo(map);
      markersRef.current.push(m);
      bounds.extend([dest.lng, dest.lat]);
      hasPoints = true;
    });

    // 2. Add Itinerary Stop Markers
    if (day && day.activities.length > 0) {
      const coordinatesList: [number, number][] = [];

      day.activities.forEach((act, idx) => {
        const el = document.createElement('div');
        el.className =
          'w-7 h-7 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-2 border-teal-500 font-bold text-xs flex items-center justify-center shadow-lg transition-transform hover:scale-125 cursor-pointer';
        el.innerText = `${idx + 1}`;

        const popupHtml = `
          <div style="font-family: sans-serif; padding: 4px;">
            <div style="font-weight: 700; font-size: 13px; color: #0f172a;">${act.title}</div>
            <div style="font-size: 11px; color: #0d9488; text-transform: uppercase; font-weight: 600; margin-top: 2px;">
              ${act.start_time} - ${act.end_time} (${act.duration_minutes} min)
            </div>
            <div style="font-size: 11px; color: #64748b; margin-top: 2px;">${act.address || 'Central Location'}</div>
          </div>
        `;

        const marker = new maplibregl.Marker({ element: el })
          .setLngLat([act.location.lng, act.location.lat])
          .setPopup(new maplibregl.Popup({ offset: 15 }).setHTML(popupHtml))
          .addTo(map);

        markersRef.current.push(marker);
        bounds.extend([act.location.lng, act.location.lat]);
        coordinatesList.push([act.location.lng, act.location.lat]);
        hasPoints = true;
      });

      // Draw route connecting lines
      const updateRouteLayer = () => {
        if (map.getSource('route-line')) {
          (map.getSource('route-line') as maplibregl.GeoJSONSource).setData({
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: coordinatesList,
            },
          });
        } else {
          map.addSource('route-line', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: coordinatesList,
              },
            },
          });

          map.addLayer({
            id: 'route-line-layer',
            type: 'line',
            source: 'route-line',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#0d9488',
              'line-width': 4,
              'line-dasharray': [2, 1],
            },
          });
        }
      };

      if (map.isStyleLoaded()) {
        updateRouteLayer();
      } else {
        map.once('load', updateRouteLayer);
      }
    }

    if (hasPoints) {
      map.fitBounds(bounds, { padding: 45, maxZoom: 15 });
    }
  }, [day, destinations]);

  return <div ref={mapContainer} className={className} />;
};
