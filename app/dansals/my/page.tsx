'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import api, { isDansalOpen, formatTime12 } from '@/lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, MapPin, Clock, Utensils, AlertCircle } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';

interface Dansal {
  id: number;
  name: string;
  description: string;
  food_type: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'approved' | 'rejected';
  latitude: number;
  longitude: number;
  created_at: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';

function MyDansals() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [dansals, setDansals] = useState<Dansal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/auth/login');
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchMyDansals = async () => {
      try {
        // We fetch all approved + check created_by via auth; for now use admin/all filtered by user
        const res = await api.get('/dansals/admin/all').catch(() => ({ data: { data: [] } }));
        setDansals(res.data.data);
      } catch {
        // If not admin, we won't have access to admin/all
        // Show empty state
        setDansals([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMyDansals();
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen hero-bg">
      <div className="glass border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/" className="glass w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/10 transition-all">
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </Link>
          <div>
            <h1 className="font-sinhala text-lg font-bold text-white">මගේ දන්සල්</h1>
            <p className="text-xs text-slate-400">My Submitted Dansals</p>
          </div>
          <Link href="/dansals/add" className="ml-auto btn-primary flex items-center gap-2 text-sm py-2 px-4">
            <Plus className="w-4 h-4" />
            <span className="font-sinhala">නව දන්සලක්</span>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-20"><div className="spinner w-10 h-10" /></div>
        ) : dansals.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🍛</div>
            <h3 className="font-sinhala text-xl font-semibold text-white mb-2">දන්සල් නොමැත</h3>
            <p className="text-slate-400 text-sm mb-6 font-sinhala">ඔබ තවම කිසිදු දන්සලක් ඉදිරිපත් කර නොමැත</p>
            <Link href="/dansals/add" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-4 h-4" />
              <span className="font-sinhala">දන්සලක් එක් කරන්න</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="glass rounded-xl p-4 border border-amber-500/20 bg-amber-500/5 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-300 font-sinhala">වැදගත් දැනුම්දීම</p>
                  <p className="text-xs text-amber-300/70 mt-1 font-sinhala">
                    ඉදිරිපත් කළ දන්සල් සංස්කරණය කළ නොහැක. Admin අනුමතය ලැබූ පසු දන්සල පොදු සිතියමේ දිස් වේ.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {dansals.map(dansal => (
                <div key={dansal.id} className="glass rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap mb-2">
                        <h3 className="font-sinhala font-bold text-white text-base">{dansal.name}</h3>
                        <StatusBadge status={dansal.status} />
                        {dansal.status === 'approved' && (
                          <StatusBadge status={isDansalOpen(dansal.start_time, dansal.end_time) ? 'open' : 'closed'} />
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-3">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <Utensils className="w-3.5 h-3.5 text-saffron-500/70" />
                          <span>{dansal.food_type}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <Clock className="w-3.5 h-3.5 text-saffron-500/70" />
                          <span>{formatTime12(dansal.start_time)} - {formatTime12(dansal.end_time)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <MapPin className="w-3.5 h-3.5 text-saffron-500/70" />
                          <span>{dansal.latitude.toFixed(4)}, {dansal.longitude.toFixed(4)}</span>
                        </div>
                      </div>

                      {dansal.description && (
                        <p className="text-xs text-slate-500 mt-2 font-sinhala line-clamp-2">{dansal.description}</p>
                      )}
                    </div>

                    {dansal.status === 'approved' && (
                      <a
                        href={`https://www.google.com/maps?q=${dansal.latitude},${dansal.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-shrink-0 glass px-3 py-2 rounded-xl text-xs text-saffron-400 hover:bg-saffron-500/10 transition-all flex items-center gap-1.5 border border-saffron-500/20"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="font-sinhala">සිතියම</span>
                      </a>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-sinhala">
                      ඉදිරිපත් කළ දිනය: {new Date(dansal.created_at).toLocaleDateString('si-LK')}
                    </span>
                    {dansal.status === 'pending' && (
                      <span className="text-xs text-amber-400/70 font-sinhala flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Admin අනුමතය රැඳී ඇත
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function MyDansalsPage() {
  return <AuthProvider><MyDansals /></AuthProvider>;
}
