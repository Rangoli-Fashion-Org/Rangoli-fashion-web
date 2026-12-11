import React from 'react';
import type { Metadata } from 'next';
import { ProductDetailClient } from './ProductDetailClient';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function getProductBySlug(slug: string): Promise<any | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${API_BASE}/products/slug/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      next: { revalidate: 120 },
    });
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success && json?.data ? json.data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) {
    return {
      title: 'Product | Rangoli Fashions Kerala',
      description:
        'Shop quality kurti sets, cotton kurti sets, co-ord sets & ethnic wear from Rangoli Fashions — Since 2013, Kakkattil, Kozhikode, Kerala.',
    };
  }

  const price = Number(product.salePrice || product.regularPrice || 0);
  const primaryImage =
    product.images?.find((img: any) => img.isPrimary)?.url || product.images?.[0]?.url;
  const description =
    (product.description && String(product.description).slice(0, 155)) ||
    `Buy ${product.name} at ₹${price.toLocaleString('en-IN')} from Rangoli Fashions (Since 2013, Kakkattil, Kozhikode, Kerala). Pan-India delivery.`;

  return {
    title: `${product.name} | Rangoli Fashions Kerala`,
    description,
    openGraph: {
      title: `${product.name} | Rangoli Fashions`,
      description,
      url: `https://rangolifashions.in/products/${product.slug}`,
      images: primaryImage ? [{ url: primaryImage, alt: product.name }] : undefined,
      type: 'website',
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await getProductBySlug(params.slug);

  const primaryImage =
    product?.images?.find((img: any) => img.isPrimary)?.url || product?.images?.[0]?.url;
  const price = product ? Number(product.salePrice || product.regularPrice || 0) : 0;
  const hasStock = product
    ? product.variants?.length > 0
      ? product.variants.some((v: any) => v.stockQuantity > 0)
      : (product.stockQuantity ?? 0) > 0
    : false;

  const productJsonLd = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description || `${product.name} by Rangoli Fashions`,
        sku: product.sku,
        image: primaryImage ? [primaryImage] : undefined,
        brand: {
          '@type': 'Brand',
          name: 'Rangoli Fashions',
        },
        offers: {
          '@type': 'Offer',
          url: `https://rangolifashions.in/products/${product.slug}`,
          priceCurrency: 'INR',
          price: String(price),
          availability: hasStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      }
    : null;

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      <ProductDetailClient slug={params.slug} initialProduct={product} />
    </>
  );
}
