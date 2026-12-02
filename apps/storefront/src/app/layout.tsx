import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { StoreLayoutShell } from '../components/layout/StoreLayoutShell';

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
  title: 'Rangoli Fashions | Kurti Sets, Co-ord Sets & Ethnic Wear Since 2013',
  description:
    'Discover stylish, comfortable, and affordable Indian ethnic fashion from Rangoli Fashions (Since 2013, Kakkattil, Kozhikode). Shop Kurti Sets, Cotton Co-ord Sets, Tops & Kurtis across India.',
  keywords:
    'Rangoli Fashions, Kakkattil, Kozhikode, Kurti Sets, Cotton Kurti Sets, Co-ord Sets, Tops & Kurtis, Indian Ethnic Wear, Women Ethnic Fashion Kerala',
  openGraph: {
    title: 'Rangoli Fashions | Quality Ethnic Fashion Since 2013',
    description:
      'Everyday Elegance & Effortless Style. Shop Premium Kurti Sets, Cotton Kurti Sets, Co-ord Sets, and Tops & Kurtis with Pan-India delivery.',
    url: 'https://rangolifashions.in',
    siteName: 'Rangoli Fashions',
    locale: 'en_IN',
    type: 'website',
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
        <StoreLayoutShell>{children}</StoreLayoutShell>
      </body>
    </html>
  );
}
