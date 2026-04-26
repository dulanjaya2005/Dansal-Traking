'use client';
import { useEffect, useRef, useState } from 'react';

interface Props {
  onLocationSelect: (loc: { lat: number; lng: number }) => void;
  initialLocation?: { lat: number; lng: number };
}

export default function LocationPicker({ onLocationSelect, initialLocation }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const isMountedRef = useRef(true);
  const [selected, setSelected] = useState<{ lat: number; lng: number } | null>(initialLocation || null);

  useEffect(() => {
    isMountedRef.current = true;

    if (!mapRef.current || mapInstanceRef.current) return;

    const L = require('leaflet');

    const defaultCenter = initialLocation || [7.8731, 80.7718];
    const map = L.map(mapRef.current, {
      center: defaultCenter,
      zoom: initialLocation ? 15 : 8,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: '',
      html: `<div style="
        width:32px;height:40px;
        background:linear-gradient(135deg,#ff7c11,#ff3370);
        border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;
        border:2px solid rgba(255,255,255,0.5);
        box-shadow:0 4px 15px rgba(255,124,17,0.6);
        display:flex;align-items:center;justify-content:center;
        font-size:16px;
      ">📍</div>`,
      iconSize: [32, 40],
      iconAnchor: [16, 40],
    });

    if (initialLocation) {
      markerRef.current = L.marker([initialLocation.lat, initialLocation.lng], { icon: pinIcon }).addTo(map);
    }

    map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      if (markerRef.current) markerRef.current.remove();
      markerRef.current = L.marker([lat, lng], { icon: pinIcon }).addTo(map);
      setSelected({ lat, lng });
      onLocationSelect({ lat, lng });
    });

    // Safe flyTo - check map still alive
    if (navigator.geolocation && !initialLocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        if (isMountedRef.current && mapInstanceRef.current) {
          try {
            mapInstanceRef.current.flyTo(
              [pos.coords.latitude, pos.coords.longitude], 14, { duration: 1.5 }
            );
          } catch (e) {
            // map already destroyed
          }
        }
      });
    }

    mapInstanceRef.current = map;

    return () => {
      isMountedRef.current = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
      {!selected && (
        <div className="absolute z-10 -translate-x-1/2 top-3 left-1/2">
          <div className="px-4 py-2 text-sm border glass rounded-xl text-slate-300 font-sinhala border-white/10 whitespace-nowrap">
            👆 ස්ථානය තෝරන්නට සිතියම මත ක්ලික් කරන්න
          </div>
        </div>
      )}
      {selected && (
        <div className="absolute z-10 bottom-3 left-3">
          <div className="px-3 py-2 text-xs border glass rounded-xl text-emerald-400 border-emerald-500/30">
            ✅ ස්ථානය තෝරාගෙන ඇත
          </div>
        </div>
      )}
    </div>
  );
}