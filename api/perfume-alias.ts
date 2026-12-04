import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  SITE_NAME,
  SITE_URL,
  categoryLabel,
  inStock,
  loadProducts,
  productImages,
  productPath,
  productUrl,
  resolvePerfumeSlug,
  type CatalogProduct,
} from '../scripts/seo-data';

function notFoundHtml(): string {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>الصفحة غير موجودة | ${SITE_NAME}</title>
  <meta name="robots" content="noindex, nofollow" />
  <link rel="canonical" href="${SITE_URL}/shop/all" />
</head>
<body>
  <main>
    <h1>الصفحة غير موجودة</h1>
    <p>هذا الرابط لا يطابق عطراً منشوراً في متجر أورا.</p>
    <p><a href="${SITE_URL}/shop/all">تصفح العطور</a> · <a href="${SITE_URL}/">الرئيسية</a></p>
  </main>
</body>
</html>`;
}

function esc(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Used only when the prerendered file is not on disk (a product added after the last build). */
function productHtml(product: CatalogProduct): string {
  const url = productUrl(product);
  const image = productImages(product)[0];
  const description = product.description || `عطر مستوحى من ${product.inspiredBy || ''}`.trim();
  const price = product.price != null ? product.price.toFixed(2) : undefined;
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    image: productImages(product),
    sku: `AURA-${product.id}`,
    brand: { '@type': 'Brand', name: SITE_NAME },
    url,
  };
  if (price) {
    schema.offers = {
      '@type': 'Offer',
      url,
      priceCurrency: 'EGP',
      price,
      availability: inStock(product) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    };
  }
  const notes = [
    product.notes?.top ? `النوتات العليا: ${product.notes.top}` : '',
    product.notes?.middle ? `نوتات القلب: ${product.notes.middle}` : '',
    product.notes?.base ? `النوتات القاعدية: ${product.notes.base}` : '',
  ].filter(Boolean);
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>${esc(product.name)}${product.inspiredBy ? ` — مستوحى من ${esc(product.inspiredBy)}` : ''} | ${SITE_NAME}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="product" />
  <meta property="og:title" content="${esc(product.name)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${esc(image)}" />
  <meta property="og:url" content="${url}" />
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
</head>
<body>
  <main>
    <p><a href="${SITE_URL}${product.category ? `/shop/${product.category}` : '/shop/all'}">${esc(categoryLabel(product.category))}</a></p>
    <h1>${esc(product.name)}</h1>
    ${product.inspiredBy ? `<p>مستوحى من ${esc(product.inspiredBy)}</p>` : ''}
    ${product.price != null ? `<p>${product.price} ج.م</p>` : ''}
    <p>${inStock(product) ? 'متوفر للطلب' : 'غير متوفر حالياً'}</p>
    <img src="${esc(image)}" alt="${esc(product.name)}" />
    <p>${esc(description)}</p>
    ${notes.length ? `<ul>${notes.map((note) => `<li>${esc(note)}</li>`).join('')}</ul>` : ''}
  </main>
</body>
</html>`;
}

/**
 * Perfume URLs that were not prerendered land here.
 * Short and legacy slugs (aura-noir, aura-noir-1, 1) 301 to the canonical slug.
 * A canonical slug with no static file is rendered with its price and description.
 * Unknown slugs are a real 404 with noindex.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const raw = req.query.slug;
  const slug = (Array.isArray(raw) ? raw[0] : raw) || '';
  try {
    const products = await loadProducts();
    const match = resolvePerfumeSlug(products, slug);
    if (match.kind === 'alias') {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.redirect(301, `${SITE_URL}${match.path}`);
      return;
    }
    if (match.kind === 'canonical') {
      const product = products.find((item) => productPath(item) === match.path);
      if (product) {
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.status(200).send(productHtml(product));
        return;
      }
    }
  } catch (err) {
    console.error('Perfume slug lookup failed', err);
  }
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(404).send(notFoundHtml());
}
