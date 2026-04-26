'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-react';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return toast.error('සියලු ක්ෂේත්‍ර පුරවන්න');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        toast.success('සාදරයෙන් පිළිගනිමු! 🎉');
        router.push(res.data.user.role === 'admin' ? '/admin' : '/');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'ඇතුල් වීම අසාර්ථකයි');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="font-sinhala text-sm">ආපසු යන්න</span>
        </Link>

        <div className="glass rounded-3xl p-8 border border-white/10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-saffron-500 to-lotus-500 flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg shadow-saffron-500/30">
              ද
            </div>
            <h1 className="font-sinhala text-2xl font-bold text-white mb-1">ඇතුල් වන්න</h1>
            <p className="text-slate-400 text-sm">දන්සල් සොයන්නා වෙත සාදරයෙන් පිළිගනිමු</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 font-sinhala">ඊමේල් ලිපිනය</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="yourname@email.com"
                className="input-field"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 font-sinhala">මුරපදය</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pr-12"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Demo credentials hint */}
            <div className="glass rounded-xl p-3 border border-saffron-500/20 bg-saffron-500/5">
              <p className="text-xs text-saffron-400 font-semibold mb-1">Demo Credentials:</p>
              <p className="text-xs text-slate-400">Admin: admin@dansalfinder.lk / Admin@123456</p>
              <p className="text-xs text-slate-400">User: user@example.com / Admin@123456</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="spinner w-5 h-5" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span className="font-sinhala">ඇතුල් වන්න</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6 font-sinhala">
            ගිණුමක් නොමැතිද?{' '}
            <Link href="/auth/register" className="text-saffron-400 hover:text-saffron-300 font-semibold transition-colors">
              ලියාපදිංචි වන්න
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <AuthProvider><LoginForm /></AuthProvider>;
}
