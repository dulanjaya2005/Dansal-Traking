import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'Dansal Finder Sri Lanka | දන්සල් සොයන්නා',
  description: 'Find free food stalls (dansals) near you in Sri Lanka during Vesak season',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  keywords: ['dansal', 'vesak', 'sri lanka', 'free food', 'දන්සල'],
}

export const viewport: Viewport = {
  themeColor: '#ff7c11',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="si" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@300;400;500;600;700&family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap" 
          rel="stylesheet" 
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(15, 20, 40, 0.95)',
              color: '#f1f5f9',
              border: '1px solid rgba(255, 124, 17, 0.3)',
              borderRadius: '12px',
              backdropFilter: 'blur(20px)',
            },
            success: {
              iconTheme: {
                primary: '#00e882',
                secondary: '#0a0e1a',
              },
            },
            error: {
              iconTheme: {
                primary: '#ff3370',
                secondary: '#0a0e1a',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
