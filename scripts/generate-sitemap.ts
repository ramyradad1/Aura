/**
 * Sitemap generator.
 * Fetches the live catalog (Firestore, or the storefront fallback) and writes public/sitemap.xml.
 */
import { writeFileSync } from 'fs';
import { resolve } from 'path';
import { execSync } from 'child_process';
import {
  SITE_URL,
  STATIC_PAGES,
  absoluteUrl,
  loadProducts,
  productUrl,
  type CatalogProduct,
} from './seo-data';

// Source files whose last content change dates each static page. Used for honest
// <lastmod> values instead of stamping every URL with the build date.
const PAGE_SOURCES: Record<string, string[]> = {
  '/': ['src/pages/Home.tsx'],
  '/shop/all': ['src/pages/Shop.tsx'],
  '/shop/men': ['src/pages/Shop.tsx'],
  '/shop/women': ['src/pages/Shop.tsx'],
  '/shop/unisex': ['src/pages/Shop.tsx'],
  '/quiz': ['src/pages/PerfumeQuiz.tsx'],
  '/compare': ['src/pages/Compare.tsx'],
  '/about': ['src/pages/About.tsx'],
  '/contact': ['src/pages/Contact.tsx'],
  '/privacy': ['src/pages/Privacy.tsx'],
  '/terms': ['src/pages/Terms.tsx'],
  '/refund': ['src/pages/Refund.tsx'],
  '/blog': ['src/pages/Blog.tsx', 'src/pages/BlogPost.tsx'],
  '/مقارنة-العطور': ['src/pages/PerfumeComparison.tsx'],
  '/noir-vs-creed-aventus': ['src/pages/NoirVsAventus.tsx'],
  '/rose-vs-baccarat-rouge-540': ['src/pages/RoseVsBr540.tsx'],
  '/oud-vs-tom-ford-oud-wood': ['src/pages/OudVsOudWood.tsx'],
  '/عرض-عطور-أورا': ['src/pages/AuraOffer.tsx'],
  '/بديل-كريد-أفينتوس': ['src/pages/AlternativePerfume.tsx', 'src/data/alternatives.ts'],
  '/بديل-باكارا-روج-540': ['src/pages/AlternativePerfume.tsx', 'src/data/alternatives.ts'],
  '/بديل-عود-وود': ['src/pages/AlternativePerfume.tsx', 'src/data/alternatives.ts'],
  '/بديل-شانيل-نمبر-5': ['src/pages/AlternativePerfume.tsx', 'src/data/alternatives.ts'],
  '/بديل-بلو-دي-شانيل': ['src/pages/AlternativePerfume.tsx', 'src/data/alternatives.ts'],
  '/بديل-أمواج-ريفليكشن': ['src/pages/AlternativePerfume.tsx', 'src/data/alternatives.ts'],
  '/عطور-رجالي-مصر': ['src/pages/LandingMenPerfumes.tsx'],
  '/عطور-نسائية-فاخرة': ['src/pages/LandingWomenPerfumes.tsx'],
  '/عطور-هدايا': ['src/pages/LandingGiftPerfumes.tsx'],
};

// Last git commit date (YYYY-MM-DD) that touched any of the given paths, or
// undefined when git history is unavailable (e.g. a shallow CI clone).
function gitLastmod(paths: string[]): string | undefined {
  for (const p of paths) {
    try {
      const out = execSync(`git log -1 --format=%cs -- "${p}"`, {
        stdio: ['ignore', 'pipe', 'ignore'],
      })
        .toString()
        .trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
    } catch {
      // keep trying fallbacks
    }
  }
  return undefined;
}

// Blog articles live inside the SEO page generator, so they date with it.
const CONTENT_SOURCES = ['scripts/generate-seo-pages.ts', 'scripts/seo-data.ts'];

function staticPageLastmod(path: string, fallback: string): string {
  const sources = PAGE_SOURCES[path];
  if (sources) {
    const d = gitLastmod(sources);
    if (d) return d;
  }
  if (path.startsWith('/blog/')) {
    const d = gitLastmod(CONTENT_SOURCES);
    if (d) return d;
  }
  return gitLastmod(['src/pages']) || fallback;
}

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

function urlEntry(rawLoc: string, lastmod: string, changefreq: string, priority: string, image?: { loc: string; title: string; caption: string }, hreflangs?: string[]): string {
  // Percent-encode non-ASCII paths (Arabic slugs); Search Console flags raw Arabic in <loc> as invalid.
  const loc = new URL(rawLoc).href;
  const links = (hreflangs || ['ar-EG', 'ar', 'x-default'])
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
    const lastmod = staticPageLastmod(page.path, today);
    xml += urlEntry(`${SITE_URL}${page.path}`, lastmod, page.changefreq, page.priority, undefined, page.hreflangs);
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
