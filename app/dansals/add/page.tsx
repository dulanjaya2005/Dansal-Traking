'use client';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Clock, Upload, CheckCircle, Loader } from 'lucide-react';

const LocationPicker = dynamic(() => import('@/components/map/LocationPicker'), { ssr: false });

const FOOD_TYPES = [
  'බත් / Rice', 'කිරිබත් / Milk Rice', 'රොටී / Roti', 'ගෝදඹ / Gothamba',
  'කෝල / Kola Kanda', 'සිහිල් බීම / Cold Drinks', 'තේ / Tea', 'ඇල්ල / Thel Dala',
  'මාළු / Fish', 'දාල / Dhal Curry', 'මිශ්‍ර / Mixed', 'වෙනත් / Other'
];

function AddDansalForm() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    food_type: '',
    start_time: '06:00',
    end_time: '22:00',
  });
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, isLoading, router]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('ඡායාරූපය 5MB ට වඩා කුඩා විය යුතුය');
    setImage(file);
    const reader = new FileReader();
    reader.onload = e => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('දන්සලේ නම ඇතුළු කරන්න');
    if (!form.food_type) return toast.error('ආහාර වර්ගය තෝරන්න');
    if (!location) return toast.error('සිතියමේ ස්ථානය තෝරන්න');
    if (form.start_time >= form.end_time) return toast.error('ආරම්භ වේලාව අවසාන වේලාවට වඩා කලින් විය යුතුය');

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('food_type', form.food_type);
      formData.append('latitude', location.lat.toString());
      formData.append('longitude', location.lng.toString());
      formData.append('start_time', form.start_time);
      formData.append('end_time', form.end_time);
      if (image) formData.append('image', image);

      await api.post('/dansals', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('දන්සල ඉදිරිපත් කරන ලදී! අනුමත වීමෙන් පසු දර්ශනය වේ.');
      router.push('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'ඉදිරිපත් කිරීම අසාර්ථකයි');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-screen hero-bg">
      <div className="w-10 h-10 spinner" />
    </div>
  );

  return (
    <div className="min-h-screen hero-bg">
      <div className="sticky top-0 z-50 border-b glass border-white/10">
        <div className="flex items-center max-w-4xl gap-4 px-4 py-4 mx-auto">
          <Link href="/" className="flex items-center justify-center w-10 h-10 transition-all glass rounded-xl hover:bg-white/10">
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-white font-sinhala">දන්සල එක් කරන්න</h1>
            <p className="text-xs text-slate-400">Add a New Dansal</p>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            {[1, 2, 3].map(s => (
              <div key={s} className={`w-2.5 h-2.5 rounded-full transition-all ${s === step ? 'bg-saffron-500 scale-125' : s < step ? 'bg-emerald-500' : 'bg-white/20'}`} />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl px-4 py-8 mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-6 border glass rounded-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-8 h-8 text-sm font-bold border rounded-lg bg-saffron-500/20 border-saffron-500/30 text-saffron-400">1</div>
              <h2 className="text-lg font-semibold text-white font-sinhala">මූලික තොරතුරු</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="block mb-2 text-sm font-medium text-slate-300 font-sinhala">දන්සලේ නම *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="නිදසුන: ශ්‍රී සුදර්ශනාරාමය දන්සල"
                  className="input-field font-sinhala"
                  maxLength={255}
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-slate-300 font-sinhala">ආහාර වර්ගය *</label>
                <select
                  value={form.food_type}
                  onChange={e => setForm(f => ({ ...f, food_type: e.target.value }))}
                  className="bg-transparent input-field font-sinhala"
                >
                  <option value="" className="bg-slate-900">ආහාර වර්ගය තෝරන්න...</option>
                  {FOOD_TYPES.map(ft => (
                    <option key={ft} value={ft} className="bg-slate-900">{ft}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block mb-2 text-sm font-medium text-slate-300 font-sinhala">විස්තරය</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="දන්සල ගැන කෙටි විස්තරයක්..."
                  className="h-24 resize-none input-field font-sinhala"
                  maxLength={500}
                />
                <p className="mt-1 text-xs text-right text-slate-500">{form.description.length}/500</p>
              </div>
            </div>
          </div>

          <div className="p-6 border glass rounded-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-8 h-8 text-sm font-bold border rounded-lg bg-saffron-500/20 border-saffron-500/30 text-saffron-400">2</div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white font-sinhala">
                <Clock className="w-5 h-5 text-saffron-400" /> කාල සීමාව
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 text-sm font-medium text-slate-300 font-sinhala">ආරම්භ වේලාව *</label>
                <input
                  type="time"
                  value={form.start_time}
                  onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-slate-300 font-sinhala">අවසාන වේලාව *</label>
                <input
                  type="time"
                  value={form.end_time}
                  onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="p-6 border glass rounded-2xl border-white/10">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-8 h-8 text-sm font-bold border rounded-lg bg-saffron-500/20 border-saffron-500/30 text-saffron-400">3</div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white font-sinhala">
                <MapPin className="w-5 h-5 text-saffron-400" /> ස්ථානය සහ ඡායාරූපය
              </h2>
            </div>
            <div className="mb-4">
              <label className="block mb-2 text-sm font-medium text-slate-300 font-sinhala">
                සිතියමේ ස්ථානය තෝරන්න * {location && (
                  <span className="ml-2 text-emerald-400">
                    <CheckCircle className="inline w-4 h-4" /> තෝරාගනු ලැබිණි
                  </span>
                )}
              </label>
              <p className="mb-3 text-xs text-slate-500 font-sinhala">සිතියම මත ක්ලික් කර ස්ථානය තෝරන්න</p>
              <div className="overflow-hidden border h-72 rounded-xl border-white/10">
                <LocationPicker onLocationSelect={setLocation} />
              </div>
              {location && (
                <p className="mt-2 text-xs text-slate-500">
                  📍 {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                </p>
              )}
            </div>
            <div>
              <label className="block mb-2 text-sm font-medium text-slate-300 font-sinhala">ඡායාරූපය (විකල්ප)</label>
              <div
                onClick={() => fileRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all hover:border-saffron-500/50 hover:bg-saffron-500/5 ${imagePreview ? 'border-saffron-500/30' : 'border-white/20'}`}
              >
                {imagePreview ? (
                  <div className="relative">
                    <img src={imagePreview} alt="Preview" className="object-contain mx-auto rounded-lg max-h-40" />
                    <p className="mt-2 text-xs text-slate-400 font-sinhala">ඡායාරූපය වෙනස් කිරීමට ක්ලික් කරන්න</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 mx-auto mb-2 text-slate-500" />
                    <p className="text-sm text-slate-400 font-sinhala">ඡායාරූපය ඉහළට දමන්න</p>
                    <p className="mt-1 text-xs text-slate-500">PNG, JPG, WebP - Max 5MB</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </div>
          </div>

          <div className="p-4 border glass rounded-xl border-amber-500/20 bg-amber-500/5">
            <p className="text-sm text-amber-300 font-sinhala">
              ⚠️ ඉදිරිපත් කිරීමෙන් පසු, ඔබේ දන්සල අනුමත වීමෙන් පසු පමණක් දර්ශනය වේ. ඉදිරිපත් කිරීමෙන් පසු සංස්කරණය කළ නොහැක.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center w-full gap-2 py-4 text-base btn-primary"
          >
            {loading ? (
              <><Loader className="w-5 h-5 animate-spin" /><span className="font-sinhala">ඉදිරිපත් කරමින්...</span></>
            ) : (
              <><CheckCircle className="w-5 h-5" /><span className="font-sinhala">දන්සල ඉදිරිපත් කරන්න</span></>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AddDansalPage() {
  return <AuthProvider><AddDansalForm /></AuthProvider>;
}