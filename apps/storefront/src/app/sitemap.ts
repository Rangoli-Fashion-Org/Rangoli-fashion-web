import type { MetadataRoute } from 'next';

const BASE_URL = 'https://rangolifashions.in';
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export const revalidate = 3600; // Refresh sitemap every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${BASE_URL}/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/track-order`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/policies/shipping`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/policies/returns`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/policies/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/policies/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const dynamicRoutes: MetadataRoute.Sitemap = [];

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const [prodRes, catRes] = await Promise.all([
      fetch(`${API_BASE}/products?limit=200`, { signal: controller.signal, next: { revalidate: 3600 } }).catch(() => null),
      fetch(`${API_BASE}/categories`, { signal: controller.signal, next: { revalidate: 3600 } }).catch(() => null),
    ]);

    clearTimeout(timeoutId);

    if (prodRes && prodRes.ok) {
      const prodJson = await prodRes.json();
      const products = Array.isArray(prodJson?.data)
        ? prodJson.data
        : Array.isArray(prodJson?.data?.data)
        ? prodJson.data.data
        : [];
      for (const p of products) {
        if (p?.slug) {
          dynamicRoutes.push({
            url: `${BASE_URL}/products/${p.slug}`,
            lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
            changeFrequency: 'weekly',
            priority: 0.8,
          });
        }
      }
    }

    if (catRes && catRes.ok) {
      const catJson = await catRes.json();
      const categories = Array.isArray(catJson?.data) ? catJson.data : [];
      for (const c of categories) {
        if (c?.slug) {
          dynamicRoutes.push({
            url: `${BASE_URL}/shop?category=${c.slug}`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.8,
          });
        }
      }
    }
  } catch {
    // Gracefully fall back to static routes if API is unavailable during build
  }

  return [...staticRoutes, ...dynamicRoutes];
}
