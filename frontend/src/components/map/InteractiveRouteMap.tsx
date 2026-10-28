import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { DayPlan, LocationRef } from '../../types';

interface InteractiveRouteMapProps {
  day?: DayPlan;
  destinations?: LocationRef[];
  centerLat?: number;
  centerLng?: number;
  className?: string;
}

export const InteractiveRouteMap: React.FC<InteractiveRouteMapProps> = ({
  day,
  destinations = [],
  centerLat,
  centerLng,
  className = 'h-96 w-full rounded-3xl overflow-hidden shadow-inner border border-tripmind-ivory-300 dark:border-tripmind-charcoal-800',
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Center coordinates
    const defaultLat = centerLat ?? destinations[0]?.lat ?? (day?.activities[0]?.location?.lat ?? day?.activities[0]?.place?.lat ?? 26.9124);
    const defaultLng = centerLng ?? destinations[0]?.lng ?? (day?.activities[0]?.location?.lng ?? day?.activities[0]?.place?.lng ?? 75.7873);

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

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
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
      el.className = 'w-5 h-5 bg-tripmind-coral rounded-full border-2 border-white shadow-lg flex items-center justify-center';
      const m = new maplibregl.Marker({ element: el })
        .setLngLat([dest.lng, dest.lat])
        .setPopup(new maplibregl.Popup({ offset: 12 }).setText(dest.name))
        .addTo(map);
      markersRef.current.push(m);
      bounds.extend([dest.lng, dest.lat]);
      hasPoints = true;
    });

    // 2. Add Activity Stop Markers
    if (day && day.activities) {
      day.activities.forEach((act, idx) => {
        const el = document.createElement('div');
        el.className =
          'w-7 h-7 rounded-full bg-tripmind-yellow text-tripmind-charcoal-950 font-black text-xs flex items-center justify-center border-2 border-tripmind-charcoal-900 shadow-warm-md hover:scale-110 transition-transform cursor-pointer';
        el.innerText = `${act.sequence_order || idx + 1}`;

        const actLng = act.location?.lng ?? act.place?.lng ?? 0;
        const actLat = act.location?.lat ?? act.place?.lat ?? 0;
        const slotText = (act.slot || act.category || 'Sightseeing').toUpperCase();
        const placeName = act.place?.name || act.title;

        const popupContent = `
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 4px;">
            <strong style="font-size: 13px; color: #22272E; display: block;">${act.title}</strong>
            <span style="font-size: 11px; color: #E65353; font-weight: bold;">${slotText} • ${act.start_time} - ${act.end_time}</span>
            <p style="font-size: 11px; color: #586069; margin: 4px 0 0 0;">${placeName}</p>
          </div>
        `;

        const m = new maplibregl.Marker({ element: el })
          .setLngLat([actLng, actLat])
          .setPopup(new maplibregl.Popup({ offset: 16 }).setHTML(popupContent))
          .addTo(map);

        markersRef.current.push(m);
        bounds.extend([actLng, actLat]);
        hasPoints = true;
      });

      // 3. Connect Stops with OSRM Polylines
      const coordinates = day.activities.map(a => [
        a.location?.lng ?? a.place?.lng ?? 0,
        a.location?.lat ?? a.place?.lat ?? 0,
      ]);

      const sourceId = 'route-source';
      const layerId = 'route-layer';

      const updateRoute = () => {
        if (map.getSource(sourceId)) {
          (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData({
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates,
            },
          });
        } else {
          map.addSource(sourceId, {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates,
              },
            },
          });

          map.addLayer({
            id: layerId,
            type: 'line',
            source: sourceId,
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#E65353',
              'line-width': 4,
              'line-opacity': 0.85,
            },
          });
        }
      };

      if (map.isStyleLoaded()) {
        updateRoute();
      } else {
        map.once('load', updateRoute);
      }
    }

    if (hasPoints) {
      map.fitBounds(bounds, { padding: 48, maxZoom: 14 });
    }
  }, [day, destinations]);

  return <div ref={mapContainer} className={className} />;
};
