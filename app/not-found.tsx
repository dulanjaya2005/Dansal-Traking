import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen hero-bg flex items-center justify-center text-center px-4">
      <div>
        <div className="text-8xl mb-6">🍛</div>
        <h1 className="font-sinhala text-4xl font-bold text-white mb-3">404</h1>
        <p className="font-sinhala text-xl text-slate-400 mb-2">මෙම පිටුව හමු නොවිණි</p>
        <p className="text-slate-500 text-sm mb-8">Page not found</p>
        <Link href="/" className="btn-primary inline-flex items-center gap-2">
          <span className="font-sinhala">ගෙදර යන්න</span>
        </Link>
      </div>
    </div>
  );
}
