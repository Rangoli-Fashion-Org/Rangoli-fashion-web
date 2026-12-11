import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { StoreLayoutShell } from '../components/layout/StoreLayoutShell';
import { AnalyticsScripts } from '../components/analytics/AnalyticsScripts';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://rangolifashions.in'),
  title: 'Rangoli Fashions | Kurti Sets, Co-ord Sets & Ethnic Wear Online Kerala',
  description:
    'Discover stylish, comfortable, and affordable Indian ethnic fashion from Rangoli Fashions (Since 2013, Kakkattil, Kozhikode, Kerala). Shop Premium Kurti Sets, Cotton Kurti Sets, Co-ord Sets, Short & Long Kurtis across India.',
  keywords:
    'Rangoli Fashions, Kakkattil, Kozhikode, Kerala, Kurti Sets, Cotton Kurti Sets, Co-ord Sets, Short Kurtis, Long Kurtis, Crop Tops, Indian Ethnic Wear Online Kerala',
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
        },
      }
    : {}),
  openGraph: {
    title: 'Rangoli Fashions | Kurti Sets, Co-ord Sets & Ethnic Wear Online Kerala',
    description:
      'Quality Fashion Since 2013 from Kakkattil, Kozhikode, Kerala. Shop Premium Kurti Sets, Cotton Kurti Sets, Co-ord Sets, and Tops with Pan-India delivery.',
    url: 'https://rangolifashions.in',
    siteName: 'Rangoli Fashions',
    locale: 'en_IN',
    type: 'website',
  },
};

const LOCAL_BUSINESS_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'ClothingStore',
  name: 'Rangoli Fashions',
  url: 'https://rangolifashions.in',
  telephone: '+91-9526665005',
  email: 'Rangolifashions.in@gmail.com',
  foundingDate: '2013',
  priceRange: '₹₹',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Kakkattil',
    addressLocality: 'Kozhikode',
    addressRegion: 'Kerala',
    postalCode: '673507',
    addressCountry: 'IN',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(LOCAL_BUSINESS_JSONLD) }}
        />
        <AnalyticsScripts />
        <StoreLayoutShell>{children}</StoreLayoutShell>
      </body>
    </html>
  );
}
