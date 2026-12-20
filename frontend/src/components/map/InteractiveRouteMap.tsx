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
  className = 'h-96 w-full rounded-2xl overflow-hidden border border-[#EBEBEB] dark:border-zinc-800',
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

  // Helper to guard against missing / zero placeholder coordinates
  const isValidCoord = (lat?: number | null, lng?: number | null): lat is number => {
    if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
      return false;
    }
    return !(Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001);
  };

  const escapeHtml = (value: string) =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  // Update markers and route lines when day or destinations change
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // Ensure container dimensions are measured when switching tabs
    const resizeTimer = window.setTimeout(() => {
      map.resize();
    }, 60);

    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const bounds = new maplibregl.LngLatBounds();
    let hasPoints = false;

    // 1. Add Destination Marker
    destinations.forEach(dest => {
      if (!isValidCoord(dest.lat, dest.lng)) return;
      const el = document.createElement('div');
      el.className = 'w-5 h-5 bg-[#FF385C] rounded-full border-2 border-white shadow-md flex items-center justify-center';
      const m = new maplibregl.Marker({ element: el })
        .setLngLat([dest.lng, dest.lat])
        .setPopup(new maplibregl.Popup({ offset: 12 }).setText(dest.name))
        .addTo(map);
      markersRef.current.push(m);
      bounds.extend([dest.lng, dest.lat]);
      hasPoints = true;
    });

    // 2. Add Activity Stop Markers & Route Line (strictly valid coords)
    const coordinates: [number, number][] = [];

    if (day && day.activities) {
      day.activities.forEach((act, idx) => {
        const actLng = act.location?.lng ?? act.place?.lng;
        const actLat = act.location?.lat ?? act.place?.lat;
        if (!isValidCoord(actLat, actLng)) return;

        const el = document.createElement('div');
        el.className =
          'w-7 h-7 rounded-full bg-[#FF385C] text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow-md hover:scale-110 transition-transform cursor-pointer';
        el.innerText = `${act.sequence_order || idx + 1}`;

        const slotText = escapeHtml((act.slot || act.category || 'Sightseeing').toUpperCase());
        const placeName = escapeHtml(act.place?.name || act.title);
        const safeTitle = escapeHtml(act.title);
        const safeTime = escapeHtml(`${act.start_time} - ${act.end_time}`);

        const popupContent = `
          <div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 4px;">
            <strong style="font-size: 13px; color: #222222; display: block;">${safeTitle}</strong>
            <span style="font-size: 11px; color: #FF385C; font-weight: bold;">${slotText} &bull; ${safeTime}</span>
            <p style="font-size: 11px; color: #717171; margin: 4px 0 0 0;">${placeName}</p>
          </div>
        `;

        const m = new maplibregl.Marker({ element: el })
          .setLngLat([actLng, actLat])
          .setPopup(new maplibregl.Popup({ offset: 16 }).setHTML(popupContent))
          .addTo(map);

        markersRef.current.push(m);
        bounds.extend([actLng, actLat]);
        coordinates.push([actLng, actLat]);
        hasPoints = true;
      });
    }

    const sourceId = 'route-source';
    const layerId = 'route-layer';

    const geojsonData: GeoJSON.FeatureCollection =
      coordinates.length >= 2
        ? {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'LineString',
                  coordinates,
                },
              },
            ],
          }
        : {
            type: 'FeatureCollection',
            features: [],
          };

    const updateRoute = () => {
      if (map.getSource(sourceId)) {
        (map.getSource(sourceId) as maplibregl.GeoJSONSource).setData(geojsonData);
      } else {
        map.addSource(sourceId, {
          type: 'geojson',
          data: geojsonData,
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
            'line-color': '#FF385C',
            'line-width': 3.5,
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

    if (hasPoints) {
      map.fitBounds(bounds, { padding: 48, maxZoom: 14 });
    }

    return () => {
      window.clearTimeout(resizeTimer);
    };
  }, [day, destinations]);

  return <div ref={mapContainer} className={className} />;
};
