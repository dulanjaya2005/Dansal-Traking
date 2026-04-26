'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, UserPlus, ArrowLeft, CheckCircle } from 'lucide-react';

function RegisterForm() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[a-z]/.test(p)) s++;
    if (/\d/.test(p)) s++;
    return s;
  };

  const strengthColors = ['', 'bg-red-500', 'bg-amber-500', 'bg-yellow-400', 'bg-emerald-500'];
  const strengthLabels = ['', 'දුර්වලයි', 'සාමාන්‍ය', 'හොඳයි', 'ශක්තිමත්'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('සියලු ක්ෂේත්‍ර පුරවන්න');
    if (form.password !== form.confirmPassword) return toast.error('මුරපද ගැළපෙන්නේ නැත');
    if (passwordStrength() < 3) return toast.error('ශක්තිමත් මුරපදයක් ඇතුළු කරන්න');

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password
      });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        toast.success('ගිණුම සාර්ථකව සෑදිණි! 🎉');
        router.push('/');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'ලියාපදිංචිය අසාර்ථකයි');
    } finally {
      setLoading(false);
    }
  };

  const strength = passwordStrength();

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="font-sinhala text-sm">ආපසු යන්න</span>
        </Link>

        <div className="glass rounded-3xl p-8 border border-white/10">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-saffron-500 to-lotus-500 flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg shadow-saffron-500/30">ද</div>
            <h1 className="font-sinhala text-2xl font-bold text-white mb-1">ලියාපදිංචි වන්න</h1>
            <p className="text-slate-400 text-sm">නව ගිණුමක් සාදන්න</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 font-sinhala">ඔබේ නම</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="ඔබේ නම..."
                className="input-field font-sinhala"
                autoComplete="name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 font-sinhala">ඊමේල් ලිපිනය</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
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
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                  className="input-field pr-12"
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColors[strength] : 'bg-white/10'}`} />
                    ))}
                  </div>
                  <p className={`text-xs ${strength <= 1 ? 'text-red-400' : strength === 2 ? 'text-amber-400' : strength === 3 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                    {strengthLabels[strength]}
                  </p>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 font-sinhala">මුරපදය තහවුරු කරන්න</label>
              <div className="relative">
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  placeholder="••••••••"
                  className="input-field pr-12"
                />
                {form.confirmPassword && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <CheckCircle className={`w-4 h-4 ${form.password === form.confirmPassword ? 'text-emerald-400' : 'text-red-400'}`} />
                  </div>
                )}
              </div>
            </div>

            <div className="glass rounded-xl p-3 border border-white/10">
              <p className="text-xs text-slate-400 font-sinhala">
                🔒 මුරපදයට ඇතුළත් විය යුතුය: විශාල අකුරු (A-Z), කුඩා අකුරු (a-z), සංඛ්‍යා (0-9) - අවම අක්ෂර 6ක්
              </p>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
              {loading ? <div className="spinner w-5 h-5" /> : (
                <><UserPlus className="w-4 h-4" /><span className="font-sinhala">ලියාපදිංචි වන්න</span></>
              )}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-6 font-sinhala">
            ගිණුමක් ඇතිද?{' '}
            <Link href="/auth/login" className="text-saffron-400 hover:text-saffron-300 font-semibold transition-colors">ඇතුල් වන්න</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return <AuthProvider><RegisterForm /></AuthProvider>;
}
