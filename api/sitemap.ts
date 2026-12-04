import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  SITE_URL,
  STATIC_PAGES,
  absoluteUrl,
  loadProducts,
  productUrl,
  type CatalogProduct,
} from '../scripts/seo-data';

function formatDate(date: unknown): string {
  if (date && typeof date === 'object' && 'toDate' in date && typeof (date as { toDate: () => Date }).toDate === 'function') {
    return (date as { toDate: () => Date }).toDate().toISOString().split('T')[0];
  }
  if (date instanceof Date) return date.toISOString().split('T')[0];
  return new Date().toISOString().split('T')[0];
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function productImage(product: CatalogProduct): string {
  if (!product.imageUrl) return '';
  const name = escapeXml(product.name);
  const caption = `عطر ${product.name} من Aura Perfumes${product.inspiredBy ? ` — مستوحى من ${product.inspiredBy}` : ''}`;
  return `
    <image:image>
      <image:loc>${escapeXml(absoluteUrl(product.imageUrl))}</image:loc>
      <image:title>${name}</image:title>
      <image:caption>${escapeXml(caption)}</image:caption>
    </image:image>`;
}

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const products = await loadProducts();

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`;

    for (const page of STATIC_PAGES) {
      const loc = `${SITE_URL}${page.path}`;
      xml += `
  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <xhtml:link rel="alternate" hreflang="ar-EG" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="ar" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />
  </url>`;
    }

    for (const product of products) {
      const loc = productUrl(product);
      const lastmod = formatDate(product.updatedAt || product.seoOptimizedAt || product.createdAt);
      xml += `
  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
    <xhtml:link rel="alternate" hreflang="ar-EG" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="ar" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />${productImage(product)}
  </url>`;
    }

    xml += '\n</urlset>';
    res.setHeader('Content-Type', 'text/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    res.status(200).send(xml);
  } catch (error) {
    console.error('Error generating sitemap:', error);
    res.status(500).json({ error: 'Failed to generate sitemap' });
  }
}
