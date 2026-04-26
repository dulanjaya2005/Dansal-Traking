'use client';
import { useEffect, useRef } from 'react';
import { isDansalOpen, calculateDistance, formatDistanceSinhala, formatTime12 } from '@/lib/api';

interface Dansal {
  id: number;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  food_type: string;
  start_time: string;
  end_time: string;
  image: string;
  status: string;
  creator_name: string;
}

interface UserLocation {
  lat: number;
  lng: number;
  city?: string;
}

interface Props {
  dansals: Dansal[];
  userLocation: UserLocation | null;
  selectedDansal: Dansal | null;
  onDansalSelect: (d: Dansal | null) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function MapView({ dansals, userLocation, selectedDansal, onDansalSelect }: Props) {
  const mapRef = useRef<any>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Map<number, any>>(new Map());
  const userMarkerRef = useRef<any>(null);

  // Initialize map
  useEffect(() => {
    if (typeof window === 'undefined' || mapInstanceRef.current) return;

    const L = require('leaflet');

    // Default center: Sri Lanka
    const defaultCenter = [7.8731, 80.7718];

    const map = L.map(mapRef.current, {
      center: defaultCenter,
      zoom: 8,
      zoomControl: false,
    });

    // Add dark tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    // Add zoom control to top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update user location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !userLocation) return;
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const userIcon = L.divIcon({
      className: '',
      html: `
        <div style="position:relative;width:24px;height:24px;">
          <div style="position:absolute;inset:0;border-radius:50%;background:rgba(99,102,241,0.3);animation:pulse 2s infinite;"></div>
          <div style="position:absolute;inset:4px;border-radius:50%;background:#6366f1;border:2px solid white;box-shadow:0 2px 8px rgba(99,102,241,0.6);"></div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
      .addTo(map)
      .bindPopup(`<div style="font-family:'Noto Sans Sinhala',sans-serif;text-align:center;padding:4px;">
        <strong style="color:#a5b4fc;">📍 ඔබේ ස්ථානය</strong><br>
        <small style="color:#94a3b8;">${userLocation.city || 'ශ්‍රී ලංකාව'}</small>
      </div>`);

    map.flyTo([userLocation.lat, userLocation.lng], 13, { duration: 1.5 });
  }, [userLocation]);

  // Update dansal markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    // Remove old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current.clear();

    dansals.forEach(dansal => {
      const open = isDansalOpen(dansal.start_time, dansal.end_time);
      const color = open ? '#10b981' : '#ef4444';
      const glowColor = open ? 'rgba(16,185,129,0.5)' : 'rgba(239,68,68,0.5)';

      const icon = L.divIcon({
        className: '',
        html: `
          <div style="position:relative;width:40px;height:48px;">
            <div style="
              position:absolute;
              bottom:0;left:50%;transform:translateX(-50%);
              width:36px;height:44px;
              background:${color};
              border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;
              border:2px solid rgba(255,255,255,0.3);
              box-shadow:0 4px 15px ${glowColor};
              display:flex;align-items:center;justify-content:center;
              font-size:18px;
            ">🍛</div>
            <div style="
              position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);
              width:8px;height:8px;background:${color};
              clip-path:polygon(50% 100%, 0 0, 100% 0);
            "></div>
          </div>
        `,
        iconSize: [40, 52],
        iconAnchor: [20, 52],
        popupAnchor: [0, -52],
      });

      const dist = userLocation
        ? calculateDistance(userLocation.lat, userLocation.lng, dansal.latitude, dansal.longitude)
        : null;

      const imgHtml = dansal.image
        ? `<img src="${API_URL}${dansal.image}" style="width:100%;height:80px;object-fit:cover;border-radius:8px;margin-bottom:8px;" onerror="this.style.display='none'" />`
        : '';

      const popupContent = `
        <div style="min-width:220px;font-family:'DM Sans',sans-serif;">
          ${imgHtml}
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <div style="width:8px;height:8px;border-radius:50%;background:${color};flex-shrink:0;"></div>
            <strong style="color:#f1f5f9;font-size:14px;font-family:'Noto Sans Sinhala',sans-serif;">${dansal.name}</strong>
          </div>
          <div style="color:#94a3b8;font-size:12px;margin-bottom:8px;">
            🍽️ ${dansal.food_type}<br>
            🕐 ${formatTime12(dansal.start_time)} - ${formatTime12(dansal.end_time)}<br>
            ${dist !== null ? `📍 <span style="color:#f97316;">${formatDistanceSinhala(dist)}</span>` : ''}
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <span style="
              font-size:11px;padding:3px 8px;border-radius:20px;font-family:'Noto Sans Sinhala',sans-serif;
              background:${open ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)'};
              color:${open ? '#34d399' : '#f87171'};
              border:1px solid ${open ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'};
            ">${open ? '🟢 විවෘතයි' : '🔴 වසා ඇත'}</span>
          </div>
          ${dansal.description ? `<p style="color:#94a3b8;font-size:11px;margin-top:8px;line-height:1.4;">${dansal.description.substring(0, 100)}${dansal.description.length > 100 ? '...' : ''}</p>` : ''}
          <div style="margin-top:10px;display:flex;gap:6px;">
            <a href="https://www.google.com/maps/dir/?api=1&destination=${dansal.latitude},${dansal.longitude}" 
               target="_blank" 
               style="
                flex:1;text-align:center;padding:7px;background:linear-gradient(135deg,#ff7c11,#ff3370);
                color:white;border-radius:8px;text-decoration:none;font-size:12px;font-weight:600;
                font-family:'Noto Sans Sinhala',sans-serif;
               ">
              🧭 මෙතැනට යන්න
            </a>
          </div>
        </div>
      `;

      const marker = L.marker([dansal.latitude, dansal.longitude], { icon })
        .addTo(map)
        .bindPopup(popupContent, { maxWidth: 260 })
        .on('click', () => onDansalSelect(dansal));

      markersRef.current.set(dansal.id, marker);
    });
  }, [dansals, userLocation, onDansalSelect]);

  // Pan to selected dansal
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedDansal) return;
    const map = mapInstanceRef.current;
    const marker = markersRef.current.get(selectedDansal.id);
    if (marker) {
      map.flyTo([selectedDansal.latitude, selectedDansal.longitude], 16, { duration: 1 });
      setTimeout(() => marker.openPopup(), 1000);
    }
  }, [selectedDansal]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
      {/* Map overlay stats */}
      <div className="absolute bottom-4 left-4 z-10 flex gap-2">
        <div className="glass px-3 py-2 rounded-xl text-xs flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="font-sinhala text-slate-300">
            {dansals.filter(d => isDansalOpen(d.start_time, d.end_time)).length} විවෘතයි
          </span>
        </div>
        <div className="glass px-3 py-2 rounded-xl text-xs flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-400" />
          <span className="font-sinhala text-slate-300">
            {dansals.filter(d => !isDansalOpen(d.start_time, d.end_time)).length} වසා ඇත
          </span>
        </div>
      </div>
    </div>
  );
}
