/**
 * Google Merchant Center product feed.
 * Product links use the canonical slug, and image URLs are absolute.
 */
import { writeFileSync } from 'fs';
import { resolve } from 'path';
import {
  SITE_URL,
  absoluteUrl,
  categoryLabel,
  inStock,
  loadProducts,
  productUrl,
} from './seo-data';

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function generateProductFeed() {
  console.log('Generating product feed...');
  const products = await loadProducts();

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
<channel>
<title>Aura Perfumes — منتجات العطور</title>
<link>${SITE_URL}</link>
<description>تشكيلة فاخرة من العطور المستوحاة من أشهر الماركات العالمية</description>`;

  for (const product of products) {
    if (product.price == null) continue;
    const description = product.description || `عطر مستوحى من ${product.inspiredBy || ''}`;
    xml += `
<item>
  <g:id>AURA-${escapeXml(product.id)}</g:id>
  <g:title>${escapeXml(product.name)}</g:title>
  <g:description>${escapeXml(description)}</g:description>
  <g:link>${productUrl(product)}</g:link>
  <g:image_link>${escapeXml(absoluteUrl(product.imageUrl))}</g:image_link>
  <g:price>${product.price.toFixed(2)} EGP</g:price>
  <g:availability>${inStock(product) ? 'in_stock' : 'out_of_stock'}</g:availability>
  <g:condition>new</g:condition>
  <g:brand>Aura Perfumes</g:brand>
  <g:google_product_category>Health &amp; Beauty &gt; Personal Care &gt; Cosmetics &gt; Perfume &amp; Cologne</g:google_product_category>
  <g:product_type>${escapeXml(categoryLabel(product.category))}</g:product_type>
  <g:shipping>
    <g:country>EG</g:country>
    <g:price>50 EGP</g:price>
  </g:shipping>
</item>`;
  }

  xml += `
</channel>
</rss>
`;

  const outputPath = resolve(process.cwd(), 'public', 'product-feed.xml');
  writeFileSync(outputPath, xml, 'utf-8');
  console.log(`Product feed generated: ${outputPath} (${products.length} products)`);
  process.exit(0);
}

generateProductFeed().catch((err) => {
  console.error('Product feed generation failed:', err);
  process.exit(1);
});
