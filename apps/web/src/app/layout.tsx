import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LanguageProvider } from '@/components/LanguageProvider';

export const metadata: Metadata = {
  title: 'Tigomara — Every Peso Has a Purpose',
  description:
    'Modern Philippine personal finance app & responsive web workspace. Manage wallets, budgets, savings, bills, calculator, and real OCR receipt scanning in English, Filipino, and Bisaya.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/branding/favicon.svg', type: 'image/svg+xml' },
      { url: '/branding/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Tigomara',
  },
  openGraph: {
    title: 'Tigomara — Every Peso Has a Purpose',
    description: 'Your Money. Your Goals. Your Future. Free across Android APK, iPhone, iPad, Mac, and desktop.',
    type: 'website',
    locale: 'en_PH',
  },
};

export const viewport: Viewport = {
  themeColor: '#111215',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen bg-[#111215] text-[#FAF8F4]">
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
