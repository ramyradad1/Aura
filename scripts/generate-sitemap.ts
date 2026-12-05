/**
 * Sitemap generator.
 * Fetches the live catalog (Firestore, or the storefront fallback) and writes public/sitemap.xml.
 */
import { writeFileSync } from 'fs';
import { resolve } from 'path';
import {
  SITE_URL,
  STATIC_PAGES,
  absoluteUrl,
  loadProducts,
  productUrl,
  type CatalogProduct,
} from './seo-data';

function formatDate(date?: unknown): string {
  if (date && typeof date === 'object' && 'toDate' in date && typeof (date as { toDate: () => Date }).toDate === 'function') {
    return (date as { toDate: () => Date }).toDate().toISOString().split('T')[0];
  }
  if (date instanceof Date) return date.toISOString().split('T')[0];
  return new Date().toISOString().split('T')[0];
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function urlEntry(rawLoc: string, lastmod: string, changefreq: string, priority: string, image?: { loc: string; title: string; caption: string }): string {
  // Percent-encode non-ASCII paths (Arabic slugs); Search Console flags raw Arabic in <loc> as invalid.
  const loc = new URL(rawLoc).href;
  const links = ['ar-EG', 'ar', 'x-default']
    .map((lang) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${loc}" />`)
    .join('\n');
  const imageXml = image
    ? `
    <image:image>
      <image:loc>${escapeXml(image.loc)}</image:loc>
      <image:title>${escapeXml(image.title)}</image:title>
      <image:caption>${escapeXml(image.caption)}</image:caption>
    </image:image>`
    : '';
  return `
  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
${links}${imageXml}
  </url>`;
}

function productImage(product: CatalogProduct): { loc: string; title: string; caption: string } | undefined {
  if (!product.imageUrl) return undefined;
  return {
    loc: absoluteUrl(product.imageUrl),
    title: product.name,
    caption: `عطر ${product.name} من Aura Perfumes${product.inspiredBy ? ` — مستوحى من ${product.inspiredBy}` : ''}`,
  };
}

async function generateSitemap() {
  console.log('Generating sitemap...');
  const today = new Date().toISOString().split('T')[0];
  const products = await loadProducts();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`;

  for (const page of STATIC_PAGES) {
    xml += urlEntry(`${SITE_URL}${page.path}`, today, page.changefreq, page.priority);
  }

  for (const product of products) {
    const lastmod = formatDate(product.updatedAt || product.seoOptimizedAt || product.createdAt);
    xml += urlEntry(productUrl(product), lastmod, 'weekly', '0.8', productImage(product));
  }

  xml += '\n</urlset>\n';

  const outputPath = resolve(process.cwd(), 'public', 'sitemap.xml');
  writeFileSync(outputPath, xml, 'utf-8');
  console.log(`Sitemap generated: ${outputPath}`);
  console.log(`Total URLs: ${STATIC_PAGES.length + products.length} (${products.length} products)`);
  process.exit(0);
}

generateSitemap().catch((err) => {
  console.error('Sitemap generation failed:', err);
  process.exit(1);
});
