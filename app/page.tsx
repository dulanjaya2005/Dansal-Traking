'use client';
import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import api, { calculateDistance, formatDistanceSinhala, isDansalOpen } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  MapPin, Search, Filter, Plus, LogIn, LogOut, User,
  Bell, Shield, ChevronDown, X, Navigation, Clock, Utensils
} from 'lucide-react';

const MapView = dynamic(() => import('../components/map/MapView'), { ssr: false });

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
  created_at: string;
}

interface UserLocation {
  lat: number;
  lng: number;
  city?: string;
}

function HomeContent() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [dansals, setDansals] = useState<Dansal[]>([]);
  const [filteredDansals, setFilteredDansals] = useState<Dansal[]>([]);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const [manualCity, setManualCity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFoodType, setFilterFoodType] = useState('');
  const [filterOpenNow, setFilterOpenNow] = useState(false);
  const [filterMaxDistance, setFilterMaxDistance] = useState('');
  const [foodTypes, setFoodTypes] = useState<string[]>([]);
  const [selectedDansal, setSelectedDansal] = useState<Dansal | null>(null);
  const [showFilter, setShowFilter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  // Fetch dansals
  useEffect(() => {
    const fetchDansals = async () => {
      try {
        const res = await api.get('/dansals');
        setDansals(res.data.data);
        const types = [...new Set(res.data.data.map((d: Dansal) => d.food_type))] as string[];
        setFoodTypes(types);
      } catch {
        toast.error('දන්සල් ලෝඩ් කිරීම අසාර්ථකයි');
      } finally {
        setLoading(false);
      }
    };
    fetchDansals();
    const interval = setInterval(fetchDansals, 60000);
    return () => clearInterval(interval);
  }, []);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          // Reverse geocode using nominatim
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await res.json();
            const city = data.address?.city || data.address?.town || data.address?.village || 'ශ්‍රී ලංකාව';
            setUserLocation(prev => prev ? { ...prev, city } : null);
          } catch {}
        },
        () => setLocationDenied(true)
      );
    } else {
      setLocationDenied(true);
    }
  }, []);

  // Filter dansals
  useEffect(() => {
    let result = [...dansals];

    if (searchQuery) {
      result = result.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.food_type.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterFoodType) {
      result = result.filter(d => d.food_type === filterFoodType);
    }

    if (filterOpenNow) {
      result = result.filter(d => isDansalOpen(d.start_time, d.end_time));
    }

    if (filterMaxDistance && userLocation) {
      const maxKm = parseFloat(filterMaxDistance);
      result = result.filter(d => {
        const dist = calculateDistance(userLocation.lat, userLocation.lng, d.latitude, d.longitude);
        return dist <= maxKm;
      });
    }

    if (userLocation) {
      result.sort((a, b) => {
        const da = calculateDistance(userLocation.lat, userLocation.lng, a.latitude, a.longitude);
        const db = calculateDistance(userLocation.lat, userLocation.lng, b.latitude, b.longitude);
        return da - db;
      });
    }

    setFilteredDansals(result);
  }, [dansals, searchQuery, filterFoodType, filterOpenNow, filterMaxDistance, userLocation]);

  const handleManualLocation = async () => {
    if (!manualCity.trim()) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(manualCity + ', Sri Lanka')}&format=json&limit=1`
      );
      const data = await res.json();
      if (data.length > 0) {
        setUserLocation({
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          city: manualCity
        });
        setLocationDenied(false);
        toast.success('ස්ථානය සොයාගන්නා ලදී!');
      } else {
        toast.error('ස්ථානය සොයාගත නොහැකිය');
      }
    } catch {
      toast.error('දෝෂයක් ඇතිවිය');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#0a0e1a] overflow-hidden">
      {/* Navbar */}
      <nav className="glass border-b border-white/10 z-50 relative">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-saffron-500 to-lotus-500 flex items-center justify-center text-white font-bold text-lg">ද</div>
            <div>
              <div className="font-sinhala font-bold text-white text-sm leading-tight">දන්සල් සොයන්නා</div>
              <div className="text-xs text-slate-400 font-body">Dansal Finder Sri Lanka</div>
            </div>
          </Link>

          {/* Location display */}
          {userLocation?.city && (
            <div className="hidden md:flex items-center gap-2 glass px-3 py-2 rounded-xl text-sm">
              <MapPin className="w-4 h-4 text-saffron-400" />
              <span className="font-sinhala text-slate-300 text-xs">ඔබ දැන් සිටින ස්ථානය: </span>
              <span className="text-saffron-400 font-semibold text-xs">{userLocation.city}</span>
            </div>
          )}

          {/* Nav actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link href="/admin" className="hidden md:flex items-center gap-2 glass px-3 py-2 rounded-xl text-sm text-saffron-400 hover:bg-saffron-500/10 transition-all">
                    <Shield className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link href="/dansals/add" className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
                  <Plus className="w-4 h-4" />
                  <span className="font-sinhala hidden md:inline">දන්සල එක් කරන්න</span>
                  <span className="md:hidden">Add</span>
                </Link>
                <div className="relative">
                  <button onClick={() => setMenuOpen(!menuOpen)} className="glass w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-all">
                    <User className="w-4 h-4 text-slate-300" />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-12 glass rounded-xl border border-white/10 py-2 w-48 z-50">
                      <div className="px-4 py-2 border-b border-white/10">
                        <p className="text-sm font-semibold text-white">{user?.name}</p>
                        <p className="text-xs text-slate-400">{user?.email}</p>
                      </div>
                      {isAdmin && (
                        <Link href="/admin" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:text-saffron-400 hover:bg-white/5 transition-all">
                          <Shield className="w-4 h-4" /> Admin Dashboard
                        </Link>
                      )}
                      <button onClick={logout} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:text-lotus-400 hover:bg-white/5 transition-all w-full">
                        <LogOut className="w-4 h-4" /> ඉවත් වන්න
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="glass px-4 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2">
                  <LogIn className="w-4 h-4" /> ඇතුල් වන්න
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm py-2 px-4">ලියාපදිංචි වන්න</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Location denied banner */}
      {locationDenied && (
        <div className="glass border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 z-40">
          <div className="max-w-7xl mx-auto flex items-center gap-3 flex-wrap">
            <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span className="font-sinhala text-sm text-amber-300">ස්ථාන අවසරය ප්‍රතික්ෂේප කරන ලදී. ශ්‍රී ලංකාවේ නගරයක් ඇතුළු කරන්න:</span>
            <div className="flex gap-2 flex-1 min-w-48">
              <input
                value={manualCity}
                onChange={e => setManualCity(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleManualLocation()}
                placeholder="නිදසුන: කොළඹ, කංඩි..."
                className="glass px-3 py-1.5 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50 flex-1 font-sinhala"
              />
              <button onClick={handleManualLocation} className="bg-amber-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-amber-400 transition-all">සොයන්න</button>
            </div>
          </div>
        </div>
      )}

      {/* Main content: Map + Sidebar */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-full md:w-96 flex flex-col glass border-r border-white/10 z-10 md:relative absolute md:h-auto h-[45%] bottom-0 md:bottom-auto md:top-auto left-0 right-0 md:left-auto md:right-auto">
          {/* Search & Filter */}
          <div className="p-3 border-b border-white/10 space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="දන්සලක් සොයන්න..."
                className="w-full glass pl-9 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-saffron-500/50 font-sinhala"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFilter(!showFilter)}
                className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg transition-all ${showFilter ? 'bg-saffron-500 text-white' : 'glass text-slate-400 hover:text-white'}`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span className="font-sinhala">පෙරහන</span>
              </button>
              <button
                onClick={() => setFilterOpenNow(!filterOpenNow)}
                className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg transition-all ${filterOpenNow ? 'bg-emerald-500 text-white' : 'glass text-slate-400 hover:text-white'}`}
              >
                <div className={`w-2 h-2 rounded-full ${filterOpenNow ? 'bg-white' : 'bg-emerald-400'}`} />
                <span className="font-sinhala">දැන් විවෘතයි</span>
              </button>
              <span className="glass px-3 py-2 rounded-lg text-xs text-saffron-400 font-semibold">{filteredDansals.length} ක්</span>
            </div>

            {showFilter && (
              <div className="space-y-2 pt-1">
                <select
                  value={filterFoodType}
                  onChange={e => setFilterFoodType(e.target.value)}
                  className="w-full glass px-3 py-2 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-saffron-500/50 bg-transparent"
                >
                  <option value="" className="bg-slate-900">සියලු ආහාර වර්ග</option>
                  {foodTypes.map(ft => (
                    <option key={ft} value={ft} className="bg-slate-900">{ft}</option>
                  ))}
                </select>
                <select
                  value={filterMaxDistance}
                  onChange={e => setFilterMaxDistance(e.target.value)}
                  className="w-full glass px-3 py-2 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-saffron-500/50 bg-transparent"
                >
                  <option value="" className="bg-slate-900">ඕනෑම දුරක්</option>
                  <option value="1" className="bg-slate-900">1km ඇතුළත</option>
                  <option value="3" className="bg-slate-900">3km ඇතුළත</option>
                  <option value="5" className="bg-slate-900">5km ඇතුළත</option>
                  <option value="10" className="bg-slate-900">10km ඇතුළත</option>
                </select>
              </div>
            )}
          </div>

          {/* Dansal list */}
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="spinner w-8 h-8" />
              </div>
            ) : filteredDansals.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-center">
                <Utensils className="w-10 h-10 text-slate-600 mb-2" />
                <p className="font-sinhala text-slate-400 text-sm">දන්සල් හමු නොවිණි</p>
              </div>
            ) : (
              filteredDansals.map(dansal => {
                const open = isDansalOpen(dansal.start_time, dansal.end_time);
                const dist = userLocation
                  ? calculateDistance(userLocation.lat, userLocation.lng, dansal.latitude, dansal.longitude)
                  : null;
                return (
                  <button
                    key={dansal.id}
                    onClick={() => setSelectedDansal(dansal)}
                    className={`w-full text-left p-3 rounded-xl border transition-all duration-200 ${
                      selectedDansal?.id === dansal.id
                        ? 'border-saffron-500/50 bg-saffron-500/10'
                        : 'border-white/5 bg-white/3 hover:bg-white/8 hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${open ? 'bg-emerald-400' : 'bg-red-400'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-sinhala font-semibold text-white text-sm truncate">{dansal.name}</p>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <Utensils className="w-3 h-3" /> {dansal.food_type}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-sinhala ${open ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'}`}>
                            {open ? 'විවෘතයි' : 'වසා ඇත'}
                          </span>
                          {dist !== null && (
                            <span className="text-xs text-saffron-400 flex items-center gap-1">
                              <Navigation className="w-3 h-3" />
                              {dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative hidden md:block">
          <MapView
            dansals={filteredDansals}
            userLocation={userLocation}
            selectedDansal={selectedDansal}
            onDansalSelect={setSelectedDansal}
          />
        </div>
      </div>

      {/* Mobile map view button */}
      <div className="md:hidden fixed top-[40%] right-4 z-30">
        <div className="w-full h-[55vh] absolute right-0" style={{display: 'none'}} />
      </div>

      {/* FAB - Add Dansal */}
      {isAuthenticated && (
        <Link href="/dansals/add" className="fixed bottom-6 right-6 z-50 md:hidden">
          <button className="btn-primary flex items-center gap-2 shadow-2xl shadow-saffron-500/30">
            <Plus className="w-5 h-5" />
            <span className="font-sinhala text-sm">දන්සල එක් කරන්න</span>
          </button>
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <HomeContent />
    </AuthProvider>
  );
}
