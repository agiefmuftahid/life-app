import Script from 'next/script';
import './globals.css';
import { AppProvider } from '@/context/AppContext';

export const metadata = {
  title: 'life-app — Personal Life OS',
  description: 'Aplikasi Personal Life OS berbasis PWA untuk pencatatan harian yang nyaman di HP maupun desktop.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'life-app',
  },
};

export const viewport = {
  themeColor: '#FAF9F6',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="icon" href="/icons/icon-192.png" type="image/png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
      </head>
      <body className="bg-[#FAF9F6] text-[#2B2A29] antialiased selection:bg-[#D96B43]/20">
        <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
