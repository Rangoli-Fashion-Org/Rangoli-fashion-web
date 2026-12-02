import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/dashboard/', '/account/', '/checkout/', '/order-success/'],
      },
    ],
    sitemap: 'https://rangolifashions.in/sitemap.xml',
  };
}
