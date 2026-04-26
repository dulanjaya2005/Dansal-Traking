'use client';
import { Navigation, Utensils, Clock, User, ExternalLink } from 'lucide-react';
import { isDansalOpen, calculateDistance, formatTime12 } from '@/lib/api';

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
  creator_name: string;
  created_at: string;
}

interface UserLocation { lat: number; lng: number; }

interface Props {
  dansal: Dansal;
  userLocation?: UserLocation | null;
  onClick?: () => void;
  selected?: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';

export default function DansalCard({ dansal, userLocation, onClick, selected }: Props) {
  const open = isDansalOpen(dansal.start_time, dansal.end_time);
  const dist = userLocation
    ? calculateDistance(userLocation.lat, userLocation.lng, dansal.latitude, dansal.longitude)
    : null;

  return (
    <div
      onClick={onClick}
      className={`dansal-card cursor-pointer ${selected ? 'border-saffron-500/50 bg-saffron-500/5' : ''}`}
    >
      {/* Image */}
      {dansal.image && (
        <div className="h-32 overflow-hidden bg-slate-800/50">
          <img
            src={`${API_URL}${dansal.image}`}
            alt={dansal.name}
            className="w-full h-full object-cover"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </div>
      )}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-sinhala font-bold text-white text-sm leading-tight">{dansal.name}</h3>
          <span className={`flex-shrink-0 flex items-center gap-1 text-xs px-2 py-1 rounded-full font-sinhala ${open ? 'badge-open' : 'badge-closed'}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${open ? 'bg-emerald-400' : 'bg-red-400'}`} />
            {open ? 'විවෘතයි' : 'වසා ඇත'}
          </span>
        </div>

        {/* Info */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Utensils className="w-3.5 h-3.5 text-saffron-500/70 flex-shrink-0" />
            <span>{dansal.food_type}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock className="w-3.5 h-3.5 text-saffron-500/70 flex-shrink-0" />
            <span>{formatTime12(dansal.start_time)} - {formatTime12(dansal.end_time)}</span>
          </div>
          {dist !== null && (
            <div className="flex items-center gap-2 text-xs text-saffron-400 font-sinhala font-medium">
              <Navigation className="w-3.5 h-3.5 flex-shrink-0" />
              <span>
                {dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`} දුරින් ඇත
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        {dansal.description && (
          <p className="text-xs text-slate-500 mb-3 line-clamp-2 font-sinhala">{dansal.description}</p>
        )}

        {/* Navigate button */}
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${dansal.latitude},${dansal.longitude}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="flex items-center justify-center gap-2 w-full py-2 bg-gradient-to-r from-saffron-500/20 to-lotus-500/20 border border-saffron-500/20 rounded-xl text-xs text-saffron-400 hover:from-saffron-500/30 hover:to-lotus-500/30 transition-all font-sinhala group"
        >
          <Navigation className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
          <span>මෙතැනට යන්න</span>
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>
      </div>
    </div>
  );
}
