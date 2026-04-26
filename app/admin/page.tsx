'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import api, { isDansalOpen, formatTime12 } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, Users, MapPin, CheckCircle, XCircle, Trash2,
  Bell, LogOut, ArrowLeft, Activity, Clock, AlertCircle,
  TrendingUp, Shield, Eye, Filter, RefreshCw
} from 'lucide-react';

interface Stats {
  total_dansals: number;
  approved_dansals: number;
  pending_dansals: number;
  rejected_dansals: number;
  total_users: number;
  open_now: number;
  notifications: Notification[];
}

interface Notification {
  id: number;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface Dansal {
  id: number;
  name: string;
  food_type: string;
  start_time: string;
  end_time: string;
  status: string;
  creator_name: string;
  creator_email: string;
  created_at: string;
  latitude: number;
  longitude: number;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

function AdminDashboard() {
  const { user, isAdmin, isLoading, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [dansals, setDansals] = useState<Dansal[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'dansals' | 'users' | 'notifications'>('overview');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loadingAction, setLoadingAction] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!isLoading && (!isAdmin)) {
      router.push('/');
    }
  }, [isAdmin, isLoading, router]);

  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [statsRes, dansalsRes, usersRes] = await Promise.all([
        api.get('/users/admin/stats'),
        api.get('/dansals/admin/all'),
        api.get('/users'),
      ]);
      setStats(statsRes.data.data);
      setDansals(dansalsRes.data.data);
      setUsers(usersRes.data.data);
    } catch (err) {
      toast.error('දත්ත ලෝඩ් කිරීම අසාර්ථකයි');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchData();
  }, [isAdmin]);

  const handleStatusChange = async (id: number, status: 'approved' | 'rejected') => {
    setLoadingAction(id);
    try {
      await api.patch(`/dansals/${id}/status`, { status });
      toast.success(status === 'approved' ? 'දන්සල අනුමත කරන ලදී ✅' : 'දන්සල ප්‍රතික්ෂේප කරන ලදී');
      fetchData();
    } catch {
      toast.error('ක්‍රියාව අසාර්ථකයි');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('ඔබට මෙම දන්සල මකා දැමීමට අවශ්‍යද?')) return;
    setLoadingAction(id);
    try {
      await api.delete(`/dansals/${id}`);
      toast.success('දන්සල මකා දමන ලදී');
      fetchData();
    } catch {
      toast.error('මකා දැමීම අසාර්ථකයි');
    } finally {
      setLoadingAction(null);
    }
  };

  const markNotificationsRead = async () => {
    await api.patch('/users/admin/notifications/read');
    fetchData();
  };

  const filteredDansals = filterStatus === 'all' ? dansals : dansals.filter(d => d.status === filterStatus);

  const unreadCount = stats?.notifications?.filter(n => !n.is_read).length || 0;

  if (isLoading) return (
    <div className="min-h-screen hero-bg flex items-center justify-center">
      <div className="spinner w-12 h-12" />
    </div>
  );

  return (
    <div className="min-h-screen hero-bg">
      {/* Sidebar + Main layout */}
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 glass border-r border-white/10 flex flex-col hidden md:flex">
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-saffron-500 to-lotus-500 flex items-center justify-center text-xl">ද</div>
              <div>
                <p className="font-bold text-white text-sm">Admin Panel</p>
                <p className="text-xs text-slate-400 font-sinhala">දන්සල් සොයන්නා</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            {[
              { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
              { id: 'dansals', icon: MapPin, label: 'දන්සල්', badge: stats?.pending_dansals },
              { id: 'users', icon: Users, label: 'පරිශීලකයෝ' },
              { id: 'notifications', icon: Bell, label: 'දැනුම්දීම්', badge: unreadCount },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  activeTab === item.id
                    ? 'bg-saffron-500/20 text-saffron-400 border border-saffron-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="font-sinhala">{item.label}</span>
                {item.badge ? (
                  <span className="ml-auto bg-saffron-500 text-white text-xs rounded-full px-2 py-0.5 font-bold">{item.badge}</span>
                ) : null}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-white/10">
            <div className="glass rounded-xl p-3 mb-3">
              <p className="text-xs text-slate-400">ලොග් වී ඇත:</p>
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <span className="text-xs text-saffron-400 flex items-center gap-1 mt-0.5">
                <Shield className="w-3 h-3" /> Super Admin
              </span>
            </div>
            <div className="flex gap-2">
              <Link href="/" className="flex-1 glass px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white transition-all text-center flex items-center justify-center gap-1">
                <ArrowLeft className="w-3 h-3" /> ආපසු
              </Link>
              <button onClick={logout} className="flex-1 glass px-3 py-2 rounded-xl text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all flex items-center justify-center gap-1">
                <LogOut className="w-3 h-3" /> ඉවත
              </button>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto">
          {/* Top bar */}
          <div className="glass border-b border-white/10 sticky top-0 z-10 px-6 py-4 flex items-center justify-between">
            <h1 className="font-sinhala text-xl font-bold text-white">
              {activeTab === 'overview' && '📊 Overview'}
              {activeTab === 'dansals' && '🍛 දන්සල් කළමනාකරණය'}
              {activeTab === 'users' && '👥 පරිශීලක කළමනාකරණය'}
              {activeTab === 'notifications' && '🔔 දැනුම්දීම්'}
            </h1>
            <button onClick={fetchData} disabled={refreshing} className="glass px-3 py-2 rounded-xl text-sm text-slate-400 hover:text-white transition-all flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && stats && (
              <div className="space-y-6">
                {/* Stats grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                    { label: 'සම්පූර්ණ', value: stats.total_dansals, icon: MapPin, color: 'from-saffron-500 to-amber-500' },
                    { label: 'අනුමත', value: stats.approved_dansals, icon: CheckCircle, color: 'from-emerald-500 to-jade-500' },
                    { label: 'රැඳී ඇත', value: stats.pending_dansals, icon: Clock, color: 'from-amber-500 to-orange-500' },
                    { label: 'ප්‍රතික්ෂේප', value: stats.rejected_dansals, icon: XCircle, color: 'from-red-500 to-rose-500' },
                    { label: 'විවෘතයි', value: stats.open_now, icon: Activity, color: 'from-jade-500 to-emerald-500' },
                    { label: 'පරිශීලකයෝ', value: stats.total_users, icon: Users, color: 'from-violet-500 to-purple-500' },
                  ].map((stat, i) => (
                    <div key={i} className="glass rounded-2xl p-4 border border-white/10 hover:border-white/20 transition-all">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3 shadow-lg`}>
                        <stat.icon className="w-5 h-5 text-white" />
                      </div>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                      <p className="text-xs text-slate-400 font-sinhala mt-1">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Pending dansals quick view */}
                {dansals.filter(d => d.status === 'pending').length > 0 && (
                  <div className="glass rounded-2xl p-6 border border-amber-500/20 bg-amber-500/5">
                    <h3 className="font-sinhala font-semibold text-amber-400 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5" /> අනුමතය රැඳී ඇති දන්සල්
                    </h3>
                    <div className="space-y-3">
                      {dansals.filter(d => d.status === 'pending').slice(0, 5).map(d => (
                        <div key={d.id} className="flex items-center justify-between p-3 glass rounded-xl">
                          <div>
                            <p className="font-sinhala text-sm font-semibold text-white">{d.name}</p>
                            <p className="text-xs text-slate-400">{d.food_type} · {d.creator_name}</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleStatusChange(d.id, 'approved')}
                              disabled={loadingAction === d.id}
                              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs hover:bg-emerald-500/30 transition-all font-sinhala"
                            >
                              <CheckCircle className="w-3 h-3" /> අනුමත
                            </button>
                            <button
                              onClick={() => handleStatusChange(d.id, 'rejected')}
                              disabled={loadingAction === d.id}
                              className="flex items-center gap-1 px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs hover:bg-red-500/30 transition-all font-sinhala"
                            >
                              <XCircle className="w-3 h-3" /> ප්‍රතික්ෂේප
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Dansals Tab */}
            {activeTab === 'dansals' && (
              <div className="space-y-4">
                {/* Filter */}
                <div className="flex gap-2 flex-wrap">
                  {['all', 'pending', 'approved', 'rejected'].map(s => (
                    <button
                      key={s}
                      onClick={() => setFilterStatus(s)}
                      className={`px-4 py-2 rounded-xl text-sm transition-all font-sinhala ${
                        filterStatus === s ? 'bg-saffron-500 text-white' : 'glass text-slate-400 hover:text-white'
                      }`}
                    >
                      {s === 'all' ? 'සියල්ල' : s === 'pending' ? 'රැඳී ඇත' : s === 'approved' ? 'අනුමත' : 'ප්‍රතික්ෂේප'}
                      <span className="ml-2 opacity-70">({dansals.filter(d => s === 'all' || d.status === s).length})</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {filteredDansals.map(dansal => (
                    <div key={dansal.id} className="glass rounded-2xl p-4 border border-white/10 hover:border-white/20 transition-all">
                      <div className="flex items-start justify-between flex-wrap gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-sinhala font-semibold text-white">{dansal.name}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-sinhala ${
                              dansal.status === 'approved' ? 'badge-open' :
                              dansal.status === 'pending' ? 'badge-pending' : 'badge-closed'
                            }`}>
                              {dansal.status === 'approved' ? 'අනුමත' : dansal.status === 'pending' ? 'රැඳී ඇත' : 'ප්‍රතික්ෂේප'}
                            </span>
                            {dansal.status === 'approved' && (
                              <span className={`text-xs px-2 py-0.5 rounded-full ${isDansalOpen(dansal.start_time, dansal.end_time) ? 'badge-open' : 'badge-closed'}`}>
                                {isDansalOpen(dansal.start_time, dansal.end_time) ? '🟢 විවෘතයි' : '🔴 වසා ඇත'}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-400">
                            <span>🍽️ {dansal.food_type}</span>
                            <span>🕐 {formatTime12(dansal.start_time)} - {formatTime12(dansal.end_time)}</span>
                            <span>👤 {dansal.creator_name}</span>
                            <span>📅 {new Date(dansal.created_at).toLocaleDateString('si-LK')}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={`https://www.google.com/maps?q=${dansal.latitude},${dansal.longitude}`}
                            target="_blank"
                            className="glass p-2 rounded-lg text-slate-400 hover:text-saffron-400 transition-all"
                            title="View on map"
                          >
                            <Eye className="w-4 h-4" />
                          </a>
                          {dansal.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleStatusChange(dansal.id, 'approved')}
                                disabled={loadingAction === dansal.id}
                                className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs hover:bg-emerald-500/30 transition-all font-sinhala"
                              >
                                <CheckCircle className="w-3 h-3" /> අනුමත
                              </button>
                              <button
                                onClick={() => handleStatusChange(dansal.id, 'rejected')}
                                disabled={loadingAction === dansal.id}
                                className="flex items-center gap-1 px-3 py-1.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs hover:bg-red-500/30 transition-all font-sinhala"
                              >
                                <XCircle className="w-3 h-3" /> ප්‍රතික්ෂේප
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleDelete(dansal.id)}
                            disabled={loadingAction === dansal.id}
                            className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-xs hover:bg-red-500/20 transition-all"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-3">
                {users.map(u => (
                  <div key={u.id} className="glass rounded-xl p-4 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/30 to-purple-500/30 border border-violet-500/20 flex items-center justify-center text-violet-400 font-bold">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-white text-sm">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-saffron-500/20 text-saffron-400 border border-saffron-500/30' : 'bg-white/10 text-slate-400'}`}>
                        {u.role === 'admin' ? '👑 Admin' : '👤 User'}
                      </span>
                      <span className="text-xs text-slate-500">{new Date(u.created_at).toLocaleDateString('si-LK')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-4">
                {unreadCount > 0 && (
                  <button onClick={markNotificationsRead} className="glass px-4 py-2 rounded-xl text-sm text-saffron-400 hover:bg-saffron-500/10 transition-all border border-saffron-500/20">
                    ✓ සියල්ල කියවූ ලෙස සලකුණු කරන්න
                  </button>
                )}
                {stats?.notifications?.length === 0 ? (
                  <div className="text-center py-16">
                    <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="font-sinhala text-slate-400">දැනුම්දීම් නොමැත</p>
                  </div>
                ) : (
                  stats?.notifications?.map(notif => (
                    <div key={notif.id} className={`glass rounded-xl p-4 border transition-all ${!notif.is_read ? 'border-saffron-500/30 bg-saffron-500/5' : 'border-white/10'}`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${!notif.is_read ? 'bg-saffron-500' : 'bg-white/20'}`} />
                        <div>
                          <p className="font-sinhala text-sm text-white">{notif.message}</p>
                          <p className="text-xs text-slate-500 mt-1">{new Date(notif.created_at).toLocaleString('si-LK')}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  return <AuthProvider><AdminDashboard /></AuthProvider>;
}
