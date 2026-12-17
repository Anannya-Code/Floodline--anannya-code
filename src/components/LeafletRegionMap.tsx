import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapPinOff } from 'lucide-react';
import type { SceneCoordinates } from '../types/floodline';

interface LeafletRegionMapProps {
  sceneName: string;
  coordinates: SceneCoordinates | null;
}

export function LeafletRegionMap({ sceneName, coordinates }: LeafletRegionMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!coordinates || !mapContainerRef.current) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      return;
    }

    // Re-initialize or pan map cleanly when scene coordinates change
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [coordinates.lat, coordinates.lng],
      zoom: coordinates.zoom,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      maxZoom: 18,
    }).addTo(map);

    // Draw an approximate 5.12 km x 5.12 km reference footprint box around the region center
    const latOffset = 0.023;
    const lngOffset = 0.025;
    const bounds: L.LatLngBoundsExpression = [
      [coordinates.lat - latOffset, coordinates.lng - lngOffset],
      [coordinates.lat + latOffset, coordinates.lng + lngOffset],
    ];

    L.rectangle(bounds, {
      color: '#C2185B',
      weight: 2,
      fillColor: '#C2185B',
      fillOpacity: 0.14,
      dashArray: '5 4',
    })
      .addTo(map)
      .bindPopup(
        `<strong>${sceneName}</strong><br/>Approximate flood event region<br/>5.12 × 5.12 km chip scale`
      );

    L.circleMarker([coordinates.lat, coordinates.lng], {
      radius: 5,
      color: '#12262E',
      weight: 2,
      fillColor: '#C2185B',
      fillOpacity: 1,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [coordinates, sceneName]);

  if (!coordinates) {
    return (
      <div className="cartographic-grid flex h-[400px] w-full flex-col items-center justify-center border border-[#C7D0C4] bg-[#E5EAE2] p-6 text-center">
        <div className="mb-3 flex h-10 w-10 items-center justify-center border border-[#C7D0C4] bg-[#F6F8F4]">
          <MapPinOff className="h-5 w-5 text-[#43575E]" aria-hidden="true" />
        </div>
        <h4 className="font-editorial text-xl font-medium text-[#12262E]">
          Geographic coordinates unavailable
        </h4>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#43575E]">
          Because the scene identifier for this 2.6-hectare Colab sample is not present in the
          supplied output, no geographic coordinates are assigned.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col border border-[#C7D0C4] bg-[#F6F8F4]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C7D0C4] px-4 py-2.5 text-xs">
        <span className="font-semibold text-[#12262E]">
          Geographic context · {sceneName}
        </span>
        <span className="font-mono tabular-nums text-[#43575E]">
          {coordinates.lat.toFixed(4)}° N, {coordinates.lng.toFixed(4)}° E
        </span>
      </div>

      <div
        ref={mapContainerRef}
        className="h-[360px] w-full"
        aria-label={`Interactive Leaflet map showing approximate flood event region for ${sceneName}`}
      />

      <div className="border-t border-[#C7D0C4] px-4 py-2.5 text-xs text-[#43575E]">
        {coordinates.locationNote}
      </div>
    </div>
  );
}
