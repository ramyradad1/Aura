/**
 * Post-build prerender.
 *
 * Writes a real document for each public route: title, description, canonical,
 * absolute Open Graph image, JSON-LD, and the page body (product details,
 * prices, blog text, product grids). Crawlers that do not run JavaScript
 * see the same content the storefront shows after hydration.
 *
 * Run after `vite build`.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';
import {
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  categoryLabel,
  categoryPath,
  inStock,
  loadProducts,
  productImages,
  productPath,
  productUrl,
  type CatalogProduct,
} from './seo-data';

interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  date: string;
  readTime: string;
  image: string;
  keywords: string;
}

interface HeadInput {
  path: string;
  title: string;
  description: string;
  h1: string;
  keywords?: string;
  image?: string;
  ogType?: string;
  noindex?: boolean;
  jsonLd?: object[];
}

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function jsonScript(data: object): string {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

function buildHead(page: HeadInput): string {
  const canonical = `${SITE_URL}${page.path}`;
  const image = absoluteUrl(page.image);
  const robots = page.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1';
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    page.keywords ? `<meta name="keywords" content="${esc(page.keywords)}" />` : '',
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="ar-EG" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="ar" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${esc(canonical)}" />`,
    `<meta property="og:type" content="${page.ogType || 'website'}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:alt" content="${esc(page.h1)}" />`,
    image.endsWith('/og-image.jpg') ? `<meta property="og:image:width" content="1200" />` : '',
    image.endsWith('/og-image.jpg') ? `<meta property="og:image:height" content="630" />` : '',
    `<meta property="og:locale" content="ar_EG" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...(page.jsonLd || []).map(jsonScript),
  ].filter(Boolean);
  return tags.map((tag) => tag.replace(/^<(\w+)/, '<$1 data-prerender="1"')).join('\n  ');
}

const PRERENDER_STYLE = `<style data-prerender="1">
  .seo-static{max-width:960px;margin:0 auto;padding:2rem 1.25rem 4rem;color:#1a1230;line-height:1.75;font-family:Tajawal,"Segoe UI",sans-serif}
  .seo-static h1{font-size:2rem;line-height:1.3;margin:0 0 .75rem}
  .seo-static h2{font-size:1.4rem;margin:2rem 0 .75rem}
  .seo-static h3{font-size:1.1rem;margin:0 0 .35rem}
  .seo-static a{color:#5b3a8c}
  .seo-nav{display:flex;flex-wrap:wrap;gap:.75rem 1rem;margin:0 0 1.5rem;padding:0;list-style:none}
  .seo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1rem;list-style:none;padding:0;margin:0}
  .seo-card{border:1px solid #e6e0ea;border-radius:12px;padding:1rem;background:#fff}
  .seo-card img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:8px;background:#f4f0f6}
  .seo-price{font-weight:700;margin:.25rem 0}
  .seo-static table{width:100%;border-collapse:collapse;margin:1rem 0}
  .seo-static th,.seo-static td{border-bottom:1px solid #e6e0ea;padding:.5rem;text-align:right}
</style>`;

function navHtml(): string {
  const links = [
    ['/', 'الرئيسية'],
    ['/shop/all', 'جميع العطور'],
    ['/shop/men', 'عطور رجالية'],
    ['/shop/women', 'عطور نسائية'],
    ['/shop/unisex', 'عطور للجنسين'],
    ['/blog', 'المدونة'],
    ['/عطور-رجالي-مصر', 'عطور رجالي مصر'],
    ['/عطور-نسائية-فاخرة', 'عطور نسائية فاخرة'],
    ['/عطور-هدايا', 'عطور هدايا'],
    ['/مقارنة-العطور', 'مقارنة العطور'],
    ['/about', 'من نحن'],
    ['/contact', 'اتصل بنا'],
  ];
  return `<ul class="seo-nav">${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>`;
}

function priceText(product: CatalogProduct): string {
  return product.price != null ? `${product.price} ج.م` : '';
}

function productCard(product: CatalogProduct): string {
  const href = productPath(product);
  const image = productImages(product)[0];
  const inspired = product.inspiredBy ? `<p>مستوحى من ${esc(product.inspiredBy)}</p>` : '';
  const description = product.description ? `<p>${esc(product.description)}</p>` : '';
  return `<li class="seo-card">
    <a href="${href}">
      <img src="${esc(image)}" alt="${esc(product.name)}${product.inspiredBy ? ` — عطر مستوحى من ${esc(product.inspiredBy)}` : ''}" />
      <h3>${esc(product.name)}</h3>
    </a>
    ${inspired}
    <p class="seo-price">${esc(priceText(product))}</p>
    <p>${esc(categoryLabel(product.category))}${inStock(product) ? ' — متوفر' : ' — غير متوفر'}</p>
    ${description}
  </li>`;
}

function productGrid(products: CatalogProduct[]): string {
  if (!products.length) return '<p>لا توجد عطور في هذا القسم حالياً.</p>';
  return `<ul class="seo-grid">${products.map(productCard).join('\n')}</ul>`;
}

function itemListSchema(products: CatalogProduct[], name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: productUrl(product),
    })),
  };
}

function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

function faqHtml(items: { q: string; a: string }[]): string {
  return `<section><h2>الأسئلة الشائعة</h2>${items
    .map((item) => `<h3>${esc(item.q)}</h3><p>${esc(item.a)}</p>`)
    .join('')}</section>`;
}

function productSchema(product: CatalogProduct) {
  const images = productImages(product);
  const description =
    product.description ||
    (product.inspiredBy ? `عطر مستوحى من ${product.inspiredBy}` : product.name);
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    image: images,
    sku: `AURA-${product.id}`,
    brand: { '@type': 'Brand', name: SITE_NAME },
    category: categoryLabel(product.category),
    url: productUrl(product),
  };
  if (product.price != null) {
    schema.offers = {
      '@type': 'Offer',
      url: productUrl(product),
      priceCurrency: 'EGP',
      price: product.price.toFixed(2),
      availability: inStock(product) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: SITE_NAME },
    };
  }
  return schema;
}

function productBody(product: CatalogProduct): string {
  const notes = product.notes;
  const noteList = notes
    ? `<ul>
        ${notes.top ? `<li>النوتات العليا: ${esc(notes.top)}</li>` : ''}
        ${notes.middle ? `<li>نوتات القلب: ${esc(notes.middle)}</li>` : ''}
        ${notes.base ? `<li>النوتات القاعدية: ${esc(notes.base)}</li>` : ''}
      </ul>`
    : '';
  const sizes = product.sizes?.length ? `<p>الأحجام: ${esc(product.sizes.join('، '))}</p>` : '';
  const faqs = [
    {
      q: `ما مدى ثبات عطر ${product.name}؟`,
      a: `عطر ${product.name} مصمم بتركيز Eau de Parfum عالٍ ليدوم طويلاً، حيث يصل ثباته من 8 إلى 12 ساعة على البشرة، ويدوم لفترة أطول على الملابس والأقمشة.`,
    },
    {
      q: `هل رائحة ${product.name} مطابقة لعطر ${product.inspiredBy || 'الأصلي'}؟`,
      a: `تركيبتنا مستوحاة بدقة من ${product.inspiredBy || 'العطر الأصلي'} لتقديم تجربة عطرية قريبة بجودة عالية وسعر مناسب.`,
    },
    {
      q: 'هل يمكنني إرجاع العطر إذا لم يعجبني؟',
      a: 'نعم، نوفر سياسة إرجاع خلال 14 يوماً من استلام الطلب بشرط أن يكون المنتج في حالته الأصلية غير مستخدم وبالتغليف الكامل.',
    },
  ];
  return `<article>
    <p><a href="${categoryPath(product.category)}">${esc(categoryLabel(product.category))}</a></p>
    <h1>${esc(product.name)}</h1>
    ${product.inspiredBy ? `<p>مستوحى من <a href="${categoryPath(product.category)}?brand=${encodeURIComponent(product.inspiredBy)}">${esc(product.inspiredBy)}</a></p>` : ''}
    <p class="seo-price">${esc(priceText(product))}</p>
    <p>${inStock(product) ? 'متوفر للطلب' : 'غير متوفر حالياً'}</p>
    <img src="${esc(productImages(product)[0])}" alt="${esc(product.name)}${product.inspiredBy ? ` — عطر مستوحى من ${esc(product.inspiredBy)}` : ''}" width="640" height="640" />
    ${product.description ? `<p>${esc(product.description)}</p>` : ''}
    ${noteList}
    ${sizes}
    <p><a href="${categoryPath(product.category)}">تسوق ${esc(categoryLabel(product.category))}</a></p>
    ${faqHtml(faqs)}
  </article>`;
}

function paragraphs(items: string[]): string {
  return items.map((item) => `<p>${esc(item)}</p>`).join('\n');
}

const HOME_FAQ = [
  {
    q: 'ما هي العطور المستوحاة؟',
    a: 'العطور المستوحاة هي عطور مُصنعة بمكونات عالية الجودة لتقديم رائحة مشابهة للعطور العالمية المشهورة بسعر مناسب. وهي ليست مقلدة بل تركيبات أصلية مستوحاة من الروائح الشهيرة.',
  },
  {
    q: 'كم يدوم ثبات عطور Aura؟',
    a: 'عطورنا مُصنعة بتركيز عالي من الزيوت العطرية لضمان ثبات يدوم من 8 إلى 12 ساعة على البشرة، وأكثر على الملابس والأقمشة.',
  },
  {
    q: 'هل تشحنون لجميع أنحاء الوطن العربي؟',
    a: 'نعم! نوفر شحن سريع لجميع أنحاء مصر والوطن العربي مع خاصية تتبع الطلبات لضمان وصولها بأمان.',
  },
  {
    q: 'ما الأحجام المتاحة؟',
    a: 'جميع عطورنا متوفرة بحجم 50ml و100ml. بعض العطور قد تتوفر أيضاً بأحجام سفر صغيرة.',
  },
  {
    q: 'هل هذه عطور أصلية؟',
    a: 'عطور Aura هي عطور مستوحاة من العطور العالمية وليست العطور الأصلية نفسها. نحن غير مرتبطين بأي من العلامات التجارية الأصلية المذكورة. جميع العلامات التجارية ملك لأصحابها.',
  },
];

function filterCategory(products: CatalogProduct[], category: string): CatalogProduct[] {
  if (category === 'all') return products;
  return products.filter((product) => product.category === category);
}

function shopCopy(category: string): { title: string; description: string; h1: string; keywords: string } {
  if (category === 'men') {
    return {
      title: `عطور رجالية | ${SITE_NAME}`,
      description: 'تسوق أفضل العطور الرجالية المستوحاة من أشهر الماركات العالمية مثل Creed Aventus و Bleu de Chanel. جودة عالية وثبات يدوم بأسعار مناسبة.',
      h1: 'عطور رجالية',
      keywords: 'عطور رجالية, عطور رجالي مستوحاة, Aura Perfumes رجالي',
    };
  }
  if (category === 'women') {
    return {
      title: `عطور نسائية | ${SITE_NAME}`,
      description: 'اكتشفي مجموعة العطور النسائية المستوحاة من Baccarat Rouge 540 و Chanel No. 5 وأشهر العطور العالمية. رائحة فاخرة بسعر مناسب.',
      h1: 'عطور نسائية',
      keywords: 'عطور نسائية, عطور نسائي مستوحاة, Aura Perfumes نسائي',
    };
  }
  if (category === 'unisex') {
    return {
      title: `عطور للجنسين | ${SITE_NAME}`,
      description: 'تسوق عطور للجنسين مستوحاة من Tom Ford Oud Wood و Amouage Reflection. عطور شرقية وغربية تناسب الجميع.',
      h1: 'عطور للجنسين',
      keywords: 'عطور للجنسين, عطور يونيسيكس, Aura Perfumes يونيسيكس',
    };
  }
  return {
    title: `جميع العطور | ${SITE_NAME}`,
    description: 'اكتشف مجموعتنا الكاملة من العطور المستوحاة من أشهر الماركات العالمية. عطور رجالية ونسائية وللجنسين بجودة عالية.',
    h1: 'جميع العطور',
    keywords: 'عطور مستوحاة, جميع العطور, Aura Perfumes',
  };
}

function homeBody(products: CatalogProduct[]): string {
  return `${paragraphs([
    'أورا بيرفيومز — عطور مستوحاة بجودة عالمية وثبات عالي.',
    'نقدم لك تشكيلة فاخرة من العطور المستوحاة من أشهر الماركات العالمية، بثبات عالي وسعر مناسب.',
  ])}
  <section>
    <h2>تسوق حسب الفئة</h2>
    <ul>
      <li><a href="/shop/women">عطور نسائية</a> — عطور زهرية وأنيقة</li>
      <li><a href="/shop/men">عطور رجالية</a> — عطور خشبية وقوية</li>
      <li><a href="/shop/unisex">عطور للجنسين</a> — عطور عصرية ومنعشة</li>
    </ul>
  </section>
  <section>
    <h2>جميع العطور</h2>
    <p>تصفح مجموعتنا الكاملة من العطور الفاخرة المستوحاة من أشهر الماركات العالمية.</p>
    ${productGrid(products)}
  </section>
  ${faqHtml(HOME_FAQ)}`;
}

function shopBody(category: string, products: CatalogProduct[]): string {
  const copy = shopCopy(category);
  const list = filterCategory(products, category);
  return `${paragraphs([copy.description, 'اكتشف مجموعتنا المميزة من العطور المستوحاة بدقة وثبات عالي.'])}
    ${productGrid(list)}`;
}

function linkProductNames(escapedText: string, products: CatalogProduct[]): string {
  const sorted = [...products].sort((a, b) => b.name.length - a.name.length);
  let out = escapedText;
  for (const product of sorted) {
    const name = esc(product.name);
    if (!name || !out.includes(name)) continue;
    out = out.split(name).join(`<a href="${productPath(product)}">${name}</a>`);
  }
  return out;
}

function blogIndexBody(articles: BlogArticle[]): string {
  return `<p>مقالات ونصائح لاختيار العطر المثالي لك.</p>
    <ul class="seo-grid">
      ${articles
        .map(
          (article) => `<li class="seo-card">
            <a href="/blog/${article.slug}"><h2>${esc(article.title)}</h2></a>
            <p>${esc(article.category)} — ${esc(article.readTime)}</p>
            <p>${esc(article.excerpt)}</p>
          </li>`
        )
        .join('\n')}
    </ul>`;
}

function blogPostBody(article: BlogArticle, products: CatalogProduct[]): string {
  const body = article.content
    .map((paragraph) => `<p>${linkProductNames(esc(paragraph).replace(/\n/g, '<br>'), products)}</p>`)
    .join('\n');
  return `<article>
    <p><a href="/blog">المدونة</a> — ${esc(article.category)} — ${esc(article.readTime)}</p>
    <h1>${esc(article.title)}</h1>
    <p>${esc(article.excerpt)}</p>
    <img src="${esc(absoluteUrl(article.image))}" alt="${esc(article.title)}" />
    ${body}
    <p><a href="/shop/all">تسوق عطور Aura</a></p>
  </article>`;
}

function blogSchema(article: BlogArticle) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    image: absoluteUrl(article.image),
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: 'ar',
    keywords: article.keywords,
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon.png` },
    },
    mainEntityOfPage: `${SITE_URL}/blog/${article.slug}`,
  };
}

function loadBlogArticles(): BlogArticle[] {
  const src = readFileSync(resolve(process.cwd(), 'src/pages/Blog.tsx'), 'utf-8');
  const start = src.indexOf('export const blogArticles');
  const end = src.indexOf('];', start);
  if (start < 0 || end < 0) throw new Error('Could not find blogArticles in src/pages/Blog.tsx');
  const arraySrc = src.slice(start, end);
  const out: BlogArticle[] = [];
  const blockRe = /\{\s*id:\s*'[^']+',([\s\S]*?)\n  \}/g;
  let block: RegExpExecArray | null;
  while ((block = blockRe.exec(arraySrc))) {
    const body = block[1];
    const pick = (key: string) => {
      const match = new RegExp(`${key}:\\s*'((?:\\\\'|[^'])*)'`).exec(body);
      return match ? match[1].replace(/\\'/g, "'").replace(/\\n/g, '\n') : '';
    };
    const contentMatch = /content:\s*\[([\s\S]*?)\]\s*,/.exec(body);
    const content: string[] = [];
    if (contentMatch) {
      const strRe = /'((?:\\'|[^'])*)'/g;
      let piece: RegExpExecArray | null;
      while ((piece = strRe.exec(contentMatch[1]))) {
        content.push(piece[1].replace(/\\'/g, "'").replace(/\\n/g, '\n'));
      }
    }
    const slug = pick('slug');
    const title = pick('title');
    if (!slug || !title || content.length === 0) continue;
    out.push({
      slug,
      title,
      excerpt: pick('excerpt'),
      content,
      category: pick('category'),
      date: pick('date'),
      readTime: pick('readTime'),
      image: pick('image'),
      keywords: pick('keywords'),
    });
  }
  if (out.length === 0) throw new Error('Blog prerender found no articles');
  return out;
}

function findByName(products: CatalogProduct[], name: string): CatalogProduct | undefined {
  return products.find((product) => product.name === name);
}

function namedCards(
  products: CatalogProduct[],
  cards: { name: string; inspired: string; desc: string }[]
): string {
  return `<ul class="seo-grid">${cards
    .map((card) => {
      const product = findByName(products, card.name);
      const href = product ? productPath(product) : '/shop/all';
      const price = product ? `<p class="seo-price">${esc(priceText(product))}</p>` : '';
      return `<li class="seo-card"><a href="${href}"><h3>${esc(card.name)}</h3></a><p>مستوحى من ${esc(card.inspired)}</p>${price}<p>${esc(card.desc)}</p></li>`;
    })
    .join('')}</ul>`;
}

function comparisonTable(products: CatalogProduct[]): string {
  const rows = products
    .map(
      (product) =>
        `<tr><td><a href="${productPath(product)}">${esc(product.name)}</a></td><td>${esc(product.inspiredBy || '')}</td><td>${esc(priceText(product))}</td></tr>`
    )
    .join('');
  return `<table>
    <thead><tr><th>عطر Aura</th><th>مستوحى من</th><th>السعر</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

interface PageDoc {
  path: string;
  title: string;
  description: string;
  h1: string;
  keywords?: string;
  image?: string;
  ogType?: string;
  body: string;
  jsonLd?: object[];
}

function wrap(template: string, page: PageDoc): string {
  const head = `${PRERENDER_STYLE}\n  ${buildHead({ ...page, jsonLd: page.jsonLd })}`;
  const html = template.replace('</head>', `  ${head}\n</head>`);
  const main = `<main class="seo-static" dir="rtl" lang="ar">${navHtml()}<h1>${esc(page.h1)}</h1>${page.body}</main>`;
  // Product and blog templates already include their own h1 inside the body.
  const withHeading = page.body.includes('<h1>')
    ? `<main class="seo-static" dir="rtl" lang="ar">${navHtml()}${page.body}</main>`
    : main;
  return html.replace('<div id="root"></div>', `<div id="root">${withHeading}</div>`);
}

function shell(template: string, title: string, robots: string, body: string): string {
  const head = `<title>${esc(title)}</title>\n  <meta name="robots" content="${robots}" />\n  <meta name="description" content="${esc(title)}" />`;
  const html = template.replace('</head>', `  ${head}\n</head>`);
  return html.replace('<div id="root"></div>', `<div id="root"><main class="seo-static" dir="rtl" lang="ar">${body}</main></div>`);
}

interface AlternativeRow {
  slug: string;
  auraName: string;
  originalName: string;
  // Original's own notes, sourced per original (theluxurynotes.com,
  // Fragrantica-filed breakdown, updated ~Oct 2026). Rows without sourced
  // notes/price stay unpublished (enrichment: null).
  originalNotes?: { top: string; middle: string; base: string };
  originalPriceText?: string;
  originalPriceSources?: string;
  enrichment: string[] | null;
  faqs: { q: string; a: string }[];
  lastmod: string;
}

// Programmatic "بديل X" pages (item #9). One row per Aura product.
// Only rows with hand-written enrichment are published; the rest wait
// until their original's notes + Egypt price are sourced honestly.
// Design: benskamps/seo-superpower generating-programmatic-seo
// (4 gates: >=400 words, >=60% unique vs siblings, page-type JSON-LD,
// hub + siblings + product links) + vercel/commerce (per-record lastmod).
const ALTERNATIVES: AlternativeRow[] = [
  {
    slug: 'بديل-كريد-أفينتوس',
    auraName: 'Aura Noir',
    originalName: 'Creed Aventus',
    originalNotes: {
      top: 'برغموت، كشمش أسود، تفاح، ليمون، فلفل وردي',
      middle: 'أناناس، باتشولي، ياسمين مغربي',
      base: 'بتولا، مسك، طحلب بلوط، خشب أرز، أمبروكسان',
    },
    originalPriceText: 'حوالي 19,000 – 23,250 ج.م (100 مل)',
    originalPriceSources:
      'المتاجر التي تم التحقق منها في 7 ديسمبر 2026: Mai Pharmacy ‏23,250 ج.م؛ Grand Sillage ‏19,000 ج.م مع العلبة. موقع Creed نفسه يعرض 100 مل بسعر 510 دولارات (ديسمبر 2026).',
    enrichment: [
      'كريد أفينتوس واحد من أشهر العطور الرجالية في العالم منذ إطلاقه عام 2010، وهو عطر فواكه شيبر يتميز بتوقيع الأناناس مع البتولا المدخن. يفتتح بالبرغموت والكشمش الأسود والتفاح والليمون والفلفل الوردي، وقلبه أناناس وباتشولي وياسمين مغربي، وقاعدته بتولا ومسك وطحلب بلوط وخشب أرز وأمبروكسان. هذا المزيج من الفاكهة والخشب المدخن جعل أفينتوس عطراً مميزاً، لكن سعره في مصر يضعه خارج متناول كثيرين.',
      'سعر أفينتوس الأصلي 100 مل في مصر يتراوح من حوالي 19,000 إلى 23,250 جنيهاً في المتاجر التي تم التحقق منها في 7 ديسمبر 2026 (Mai Pharmacy ‏23,250؛ Grand Sillage ‏19,000 مع العلبة)، بينما يعرض موقع كريد نفسه زجاجة 100 مل بسعر 510 دولارات. أمام هذا السعر يبحث كثيرون عن عطر خشبي فاكهي من نفس العائلة بسعر مناسب، وهنا يأتي Aura Noir بسعر 120 جنيهاً.',
      'أورا نوار مستوحى من أفينتوس ويتشارك معه في عدة نوتات: الأناناس والبرغموت والتفاح في الافتتاحية، والباتشولي والياسمين في القلب، والمسك وطحلب البلوط في القاعدة. الفرق أن نوار يضيف الورد والفانيليا بينما يعتمد الأصلي على البتولا وخشب الأرز والأمبروكسان في قاعدته. النتيجة عطر خشبي فاكهي من نفس العائلة، بحجمين 50 مل و100 مل، وثبات 10+ ساعات حسب وصف المتجر. نوار ليس الأصلي ولا يدعي ذلك، بل بديل مستوحى بسعر أقل بكثير.',
      'يناسب نوار من يبحث عن عطر توقيع نهاري للعمل والمناسبات، بطابع فاكهي منعش ولمسة خشبية دافئة. إذا كنت تحب الأناناس والبرغموت في الافتتاحية والمسك في القاعدة، فستجد في نوار ما تبحث عنه دون دفع سعر العطر الأصلي.',
    ],
    faqs: [
      {
        q: 'هل Aura Noir هو نفس Creed Aventus؟',
        a: 'لا. أورا نوار عطر مستوحى من كريد أفينتوس وليس نسخة طبق الأصل. يتشارك معه في عدة نوتات مثل الأناناس والبرغموت والتفاح والباتشولي والياسمين والمسك وطحلب البلوط، لكنه يضيف الورد والفانيليا، بينما يعتمد الأصلي على البتولا وخشب الأرز والأمبروكسان.',
      },
      {
        q: 'كم سعر Creed Aventus الأصلي في مصر؟',
        a: 'زجاجة 100 مل تتراوح من حوالي 19,000 إلى 23,250 جنيهاً مصرياً في المتاجر التي تم التحقق منها في 7 ديسمبر 2026 (Mai Pharmacy ‏23,250؛ Grand Sillage ‏19,000 مع العلبة)، وموقع كريد نفسه يعرضها بسعر 510 دولارات. أما Aura Noir فيباع بسعر 120 جنيهاً.',
      },
      {
        q: 'ما الفرق بين نوتات الأصلي ونوتات Aura Noir؟',
        a: 'الأصلي يفتتح بالبرغموت والكشمش الأسود والتفاح والليمون والفلفل الوردي، وقلبه أناناس وباتشولي وياسمين مغربي، وقاعدته بتولا ومسك وطحلب بلوط وخشب أرز وأمبروكسان. نوار يفتتح بالأناناس والبرغموت والتفاح، وقلبه باتشولي وياسمين وورد، وقاعدته مسك وطحلب بلوط وفانيليا.',
      },
      {
        q: 'هل Aura Noir مناسب للاستخدام اليومي؟',
        a: 'نعم، نوار عطر خشبي فاكهي يناسب النهار والعمل والمناسبات، بثبات 10+ ساعات حسب وصف المتجر، ويأتي بحجمين 50 مل و100 مل.',
      },
    ],
    lastmod: '2026-12-07',
  },
  // Rows below are NOT published yet: their originals' notes + Egypt
  // prices are not sourced. Do not add enrichment until researched.
  { slug: 'بديل-باكارا-روج-540', auraName: 'Aura Rose', originalName: 'Baccarat Rouge 540', enrichment: null, faqs: [], lastmod: '2026-12-07' },
  { slug: 'بديل-توم-فورد-عود-وود', auraName: 'Aura Oud', originalName: 'Tom Ford Oud Wood', enrichment: null, faqs: [], lastmod: '2026-12-07' },
  { slug: 'بديل-شانيل-5', auraName: 'Aura Blanc', originalName: 'Chanel No. 5', enrichment: null, faqs: [], lastmod: '2026-12-07' },
  { slug: 'بديل-بلو-دي-شانيل', auraName: 'Aura Bleu', originalName: 'Bleu de Chanel', enrichment: null, faqs: [], lastmod: '2026-12-07' },
  { slug: 'بديل-أمواج-ريفلكشن', auraName: 'Aura Gold', originalName: 'Amouage Reflection', enrichment: null, faqs: [], lastmod: '2026-12-07' },
];

function alternativeBody(row: AlternativeRow, product: CatalogProduct, products: CatalogProduct[]): string {
  const notes = product.notes;
  const auraNotes = {
    top: notes?.top || '',
    middle: notes?.middle || '',
    base: notes?.base || '',
  };
  const orig = row.originalNotes || { top: '', middle: '', base: '' };
  const table = `<table>
    <thead><tr><th></th><th>${esc(row.originalName)} (الأصلي)</th><th>${esc(product.name)} (البديل)</th></tr></thead>
    <tbody>
      <tr><td>الافتتاحية</td><td>${esc(orig.top)}</td><td>${esc(auraNotes.top)}</td></tr>
      <tr><td>القلب</td><td>${esc(orig.middle)}</td><td>${esc(auraNotes.middle)}</td></tr>
      <tr><td>القاعدة</td><td>${esc(orig.base)}</td><td>${esc(auraNotes.base)}</td></tr>
      <tr><td>السعر (100 مل)</td><td>${esc(row.originalPriceText || '')}</td><td>${esc(priceText(product))}</td></tr>
      <tr><td>الأحجام</td><td>30 مل إلى 980 مل (حسب موقع كريد)</td><td>${esc(product.sizes?.join('، ') || '')}</td></tr>
    </tbody>
  </table>`;
  const publishedSiblings = ALTERNATIVES.filter((r) => r.enrichment && r.slug !== row.slug);
  const siblingLinks = publishedSiblings.length
    ? `<ul>${publishedSiblings.map((r) => `<li><a href="/${esc(r.slug)}">بديل ${esc(r.originalName)} — ${esc(r.auraName)}</a></li>`).join('')}</ul>`
    : '';
  const otherProducts = ALTERNATIVES.filter((r) => !r.enrichment).map((r) => findByName(products, r.auraName)).filter((p): p is CatalogProduct => Boolean(p));
  return `${paragraphs(row.enrichment || [])}
      <h2>مقارنة النوتات: الأصلي مقابل ${esc(product.name)}</h2>
      ${table}
      <p class="seo-note">مصدر سعر الأصلي: ${esc(row.originalPriceSources || '')}</p>
      <h2>اشترِ ${esc(product.name)}</h2>
      <p><a href="${productPath(product)}">${esc(product.name)} — ${esc(priceText(product))}</a> · <a href="/shop/all">تصفح كل العطور</a></p>
      ${siblingLinks ? `<h2>بدائل أخرى من Aura</h2>${siblingLinks}` : ''}
      ${otherProducts.length ? `<h2>عطور Aura الأخرى</h2><ul>${otherProducts.map((p) => `<li><a href="${productPath(p)}">${esc(p.name)}</a> — مستوحى من ${esc(p.inspiredBy || '')} — ${esc(priceText(p))}</li>`).join('')}</ul>` : ''}
      ${faqHtml(row.faqs)}`;
}

function alternativeSchema(row: AlternativeRow, product: CatalogProduct, title: string, description: string) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      datePublished: row.lastmod,
      dateModified: row.lastmod,
      mainEntityOfPage: `${SITE_URL}/${row.slug}`,
      about: { '@type': 'Product', name: product.name, url: productUrl(product) },
    },
    faqSchema(row.faqs),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'كل العطور', item: `${SITE_URL}/shop/all` },
        { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}/${row.slug}` },
      ],
    },
  ];
}

function buildPages(products: CatalogProduct[], articles: BlogArticle[]): PageDoc[] {
  const pages: PageDoc[] = [];

  pages.push({
    path: '/',
    title: `${SITE_NAME} | عطور مستوحاة بجودة عالمية وثبات عالي`,
    description:
      'Aura Perfumes — متجر عطور مستوحاة من أشهر الماركات العالمية بجودة عالية وثبات يدوم. عطور رجالية ونسائية بأسعار مناسبة وشحن سريع لمصر.',
    h1: 'اكتشف عطرك المفضل الجديد',
    keywords: 'عطور, عطور مستوحاة, عطور رجالية, عطور نسائية, Aura Perfumes, عطور مصر',
    body: homeBody(products),
    jsonLd: [itemListSchema(products, 'عطور Aura Perfumes'), faqSchema(HOME_FAQ)],
  });

  for (const category of ['all', 'men', 'women', 'unisex']) {
    const copy = shopCopy(category);
    const list = filterCategory(products, category);
    pages.push({
      path: `/shop/${category}`,
      ...copy,
      body: shopBody(category, products),
      jsonLd: [itemListSchema(list, copy.h1)],
    });
  }

  for (const product of products) {
    const inspired = product.inspiredBy ? ` — مستوحى من ${product.inspiredBy}` : '';
    const desc = `${product.name}${inspired}. ${product.description || ''} السعر: ${priceText(product)}.`.replace(/\s+/g, ' ').trim();
    pages.push({
      path: productPath(product),
      title: `${product.name}${inspired} | ${SITE_NAME}`,
      description: desc.length > 160 ? `${desc.slice(0, 157)}...` : desc,
      h1: product.name,
      image: productImages(product)[0],
      ogType: 'product',
      body: productBody(product),
      jsonLd: [
        productSchema(product),
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: categoryLabel(product.category), item: `${SITE_URL}${categoryPath(product.category)}` },
            { '@type': 'ListItem', position: 3, name: product.name, item: productUrl(product) },
          ],
        },
      ],
    });
  }

  pages.push({
    path: '/blog',
    title: `المدونة | ${SITE_NAME}`,
    description: 'مدونة Aura Perfumes — مقالات ونصائح حول اختيار العطور وأفضل العطور الرجالية والنسائية في مصر.',
    h1: 'عالم العطور',
    keywords: 'مدونة عطور, نصائح عطور, أفضل عطور',
    body: blogIndexBody(articles),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'مدونة Aura Perfumes',
        url: `${SITE_URL}/blog`,
        blogPost: articles.map((article) => ({
          '@type': 'BlogPosting',
          headline: article.title,
          url: `${SITE_URL}/blog/${article.slug}`,
        })),
      },
    ],
  });

  for (const article of articles) {
    pages.push({
      path: `/blog/${article.slug}`,
      title: `${article.title} | ${SITE_NAME}`,
      description: article.excerpt,
      h1: article.title,
      keywords: article.keywords,
      image: absoluteUrl(article.image),
      ogType: 'article',
      body: blogPostBody(article, products),
      jsonLd: [blogSchema(article)],
    });
  }

  const menFaq = [
    { q: 'ما أفضل عطر رجالي مستوحى في مصر؟', a: 'عطر Aura Noir المستوحى من Creed Aventus يعتبر الأكثر مبيعاً بين الرجال في مصر بفضل ثباته من 8-12 ساعة وسعره المناسب. يليه Aura Bleu المستوحى من Bleu de Chanel.' },
    { q: 'كم سعر العطور الرجالية في Aura?', a: 'تبدأ أسعار العطور الرجالية من 85 ج.م لحجم 50ml وتصل إلى 150 ج.م لحجم 100ml. جميع العطور بتركيز Eau de Parfum لثبات عالي.' },
    { q: 'هل العطور الرجالية المستوحاة فيها فرق عن الأصلية؟', a: 'عطور Aura مصنوعة بمكونات عالية الجودة لتقديم 90-95% من نفس الرائحة الأصلية. الفرق في السعر فقط — نفس التجربة العطرية بسعر أقل بكثير.' },
    { q: 'هل فيه شحن لجميع محافظات مصر؟', a: 'نعم، نوفر شحن سريع (2-4 أيام عمل) لجميع محافظات مصر مع إمكانية المعاينة عند الاستلام وتأكيد الطلب مباشرة عبر واتساب.' },
  ];
  pages.push({
    path: '/عطور-رجالي-مصر',
    title: `أفضل عطور رجالي في مصر 2026 — عطور مستوحاة فاخرة | ${SITE_NAME}`,
    description: 'اكتشف أفضل العطور الرجالية المستوحاة من Creed Aventus و Bleu de Chanel في مصر. عطور فاخرة بثبات 8-12 ساعة وأسعار تبدأ من 85 ج.م.',
    h1: 'أفضل عطور رجالي في مصر',
    keywords: 'عطور رجالي مصر, أفضل عطور رجالية 2026, عطر كريد أفينتوس مصر',
    body: `${paragraphs(['اكتشف مجموعتنا من العطور الرجالية المستوحاة من أشهر الماركات العالمية مثل Creed Aventus و Bleu de Chanel. جودة عالية وثبات يدوم بأسعار مناسبة مع شحن سريع لجميع محافظات مصر.'])}
      <h2>أشهر العطور الرجالية</h2>
      ${namedCards(products, [
        { name: 'Aura Noir', inspired: 'Creed Aventus', desc: 'عطر خشبي فاخر بنوتات أناناس وبلاك كرنت وبتولا. ثبات 10+ ساعات.' },
        { name: 'Aura Bleu', inspired: 'Bleu de Chanel', desc: 'عطر منعش بنوتات حمضية وخشب الأرز. مثالي للعمل والنهار.' },
        { name: 'Aura Oud', inspired: 'Tom Ford Oud Wood', desc: 'عطر شرقي فاخر بالعود الهندي والعنبر. مثالي للمناسبات.' },
      ])}
      ${faqHtml(menFaq)}`,
    jsonLd: [faqSchema(menFaq)],
  });

  const womenFaq = [
    { q: 'ما أفضل عطر نسائي مستوحى في مصر؟', a: 'عطر Aura Rose المستوحى من Baccarat Rouge 540 هو الأكثر مبيعاً بين النساء في مصر. يتميز بتركيبة فريدة من الزعفران والياسمين وخشب العنبر.' },
    { q: 'كم سعر العطور النسائية في Aura?', a: 'تبدأ أسعار العطور النسائية من 95 ج.م لحجم 50ml. جميع العطور بتركيز Eau de Parfum لثبات يدوم من 8-12 ساعة.' },
    { q: 'هل العطور النسائية المستوحاة آمنة على البشرة؟', a: 'نعم، جميع عطورنا مصنوعة من مكونات عالية الجودة وآمنة تماماً على البشرة. ننصح بتجربة العطر على منطقة صغيرة أولاً إذا كانت بشرتك حساسة.' },
    { q: 'ما أفضل عطر نسائي للعرايس؟', a: 'ننصح بـ Aura Rose (مستوحى من Baccarat Rouge 540) أو Aura Blanc (مستوحى من Chanel No. 5). كلاهما يتميز بأناقة فاخرة تناسب ليلة العمر.' },
  ];
  pages.push({
    path: '/عطور-نسائية-فاخرة',
    title: `أجمل عطور نسائية فاخرة في مصر 2026 | ${SITE_NAME}`,
    description: 'اكتشفي أجمل العطور النسائية المستوحاة من Baccarat Rouge 540 و Chanel No. 5 في مصر. عطور فاخرة للعرايس بأسعار تبدأ من 95 ج.م.',
    h1: 'أجمل عطور نسائية فاخرة',
    keywords: 'عطور نسائية فاخرة مصر, عطور عرايس, عطر باكارا روج',
    body: `${paragraphs(['اكتشفي مجموعتنا الفاخرة من العطور النسائية المستوحاة من أشهر الماركات العالمية. من Baccarat Rouge 540 إلى Chanel No. 5 — كل الروائح التي تحبينها بأسعار مناسبة.'])}
      <h2>أشهر العطور النسائية</h2>
      ${namedCards(products, [
        { name: 'Aura Rose', inspired: 'Baccarat Rouge 540', desc: 'عطر زهري فاخر بالزعفران والياسمين وخشب العنبر. الأكثر مبيعاً.' },
        { name: 'Aura Blanc', inspired: 'Chanel No. 5', desc: 'عطر كلاسيكي أنيق بالألدهيدات واليلانغ يلانغ والورد. أناقة لا تُقاوم.' },
        { name: 'Aura Gold', inspired: 'Amouage Reflection', desc: 'عطر للجنسين بإكليل الجبل والفلفل الأحمر وجذور السوسن والياسمين، بقاعدة خشب الصندل ونجيل الهند.' },
      ])}
      ${faqHtml(womenFaq)}`,
    jsonLd: [faqSchema(womenFaq)],
  });

  const giftFaq = [
    { q: 'ما أفضل عطر هدية لرجل في مصر؟', a: 'عطر Aura Noir المستوحى من Creed Aventus هو الخيار الأمثل كهدية رجالية فاخرة. يأتي في علبة أنيقة مناسبة للإهداء بسعر يبدأ من 85 ج.م.' },
    { q: 'ما أفضل عطر هدية لعروسة؟', a: 'ننصح بـ Aura Rose المستوحى من Baccarat Rouge 540 أو Aura Blanc المستوحى من Chanel No. 5. كلاهما يأتي في تغليف فاخر مناسب كهدية زفاف.' },
    { q: 'هل يوجد تغليف هدايا؟', a: 'جميع عطورنا تأتي في علب أنيقة فاخرة مناسبة للإهداء مباشرة. يمكنك أيضاً إضافة رسالة شخصية مع الطلب.' },
    { q: 'هل يمكن إرجاع عطر الهدية؟', a: 'نعم، نوفر سياسة إرجاع مرنة خلال 14 يوم بشرط عدم فتح العطر. مثالي في حالة عدم ملاءمة الهدية.' },
  ];
  pages.push({
    path: '/عطور-هدايا',
    title: `أفضل عطور هدايا في مصر 2026 | ${SITE_NAME}`,
    description: 'اكتشف أفضل العطور المناسبة كهدايا في مصر. عطور هدايا رجالي وعطور عرايس بتغليف فاخر. أسعار تبدأ من 85 ج.م وشحن سريع.',
    h1: 'أفضل عطور هدايا في مصر',
    keywords: 'عطور هدايا, عطور عرايس مصر, هدية عطر فاخر',
    body: `${paragraphs(['ابحث عن هدية العطر المثالية لأي مناسبة — من هدايا أعياد الميلاد إلى هدايا العرايس. كل عطورنا بتغليف فاخر جاهز للإهداء.'])}
      <h2>اختر هديتك المثالية</h2>
      ${namedCards(products, [
        { name: 'Aura Noir', inspired: 'Creed Aventus', desc: 'الخيار المثالي لكل رجل يحب العطور الفاخرة. ثبات عالي ورائحة أنيقة.' },
        { name: 'Aura Rose', inspired: 'Baccarat Rouge 540', desc: 'أروع هدية لليلة العمر. عطر ساحر بتركيبة فريدة ورائحة لا تُنسى.' },
        { name: 'Aura Oud', inspired: 'Tom Ford Oud Wood', desc: 'عطر عود شرقي فاخر يناسب الجنسين. مثالي لمحبي العطور التقليدية.' },
        { name: 'Aura Bleu', inspired: 'Bleu de Chanel', desc: 'عطر منعش وأنيق للاستخدام اليومي. هدية عملية يستخدمها كل يوم.' },
      ])}
      ${faqHtml(giftFaq)}`,
    jsonLd: [faqSchema(giftFaq)],
  });

  const compareFaq = [
    { q: 'هل العطر المستوحى نفس الأصلي؟', a: 'العطر المستوحى يقدم 90-95% من نفس الرائحة بمكونات عالية الجودة، لكن ليس نسخة طبق الأصل. الفرق الأساسي في السعر والعلامة التجارية.' },
    { q: 'لماذا العطور المستوحاة أرخص؟', a: 'العطور الأصلية تشمل تكاليف التسويق والعلامة التجارية والتوزيع العالمي. العطور المستوحاة تركز على جودة المكونات فقط، مما يجعلها اقتصادية بدون التنازل عن الرائحة.' },
  ];
  pages.push({
    path: '/مقارنة-العطور',
    title: `مقارنة العطور المستوحاة بالأصلية | ${SITE_NAME}`,
    description: 'مقارنة تفصيلية بين عطور Aura المستوحاة والعطور الأصلية. تعرف على الفرق في الثبات والرائحة والسعر.',
    h1: 'مقارنة العطور المستوحاة بالأصلية',
    keywords: 'مقارنة عطور, عطور مستوحاة مقابل أصلية, Aura Noir vs Creed Aventus',
    body: `${paragraphs([
      'هل فعلاً العطور المستوحاة بنفس جودة الأصلية؟ قارن بنفسك واكتشف الفرق الحقيقي في الثبات والرائحة والسعر.',
      'Aura Noir يقدم 90-95% من نفس تجربة Creed Aventus الأصلي ولكن بسعر أقل بـ 98%. الفرق في الثبات بسيط جداً (2 ساعة فقط) والرائحة شبه مطابقة.',
      'Aura Rose يقدم تجربة مذهلة بنسبة تطابق 92-95% مع Baccarat Rouge 540 الأصلي. الفرق الأساسي في السعر — توفير أكثر من 97% مع نفس الفخامة.',
    ])}
      <h2>كل عطور Aura ومقارنتها بالأصلي</h2>
      <p>كل عطر من Aura مستوحى من عطر عالمي مشهور. اضغط على اسم العطر لتشوف النوتات والسعر.</p>
      ${comparisonTable(products)}
      ${faqHtml(compareFaq)}`,
    jsonLd: [faqSchema(compareFaq), itemListSchema(products, 'مقارنة عطور Aura')],
  });

  for (const row of ALTERNATIVES) {
    if (!row.enrichment) continue;
    const product = findByName(products, row.auraName);
    if (!product) continue;
    const title = `بديل ${row.originalName} في مصر 2026 — ${product.name} | ${SITE_NAME}`;
    const description = `بديل ${row.originalName} في مصر: ${product.name} بسعر ${priceText(product)} مقابل ${row.originalPriceText || ''} للأصلي. قارن النوتات والأسعار واختر الأنسب لك.`;
    pages.push({
      path: `/${row.slug}`,
      title,
      description: description.length > 160 ? `${description.slice(0, 157)}...` : description,
      h1: `بديل ${row.originalName} في مصر: ${product.name}`,
      keywords: `بديل ${row.originalName}, ${row.originalName} مصر, ${product.name}, عطور مستوحاة مصر`,
      image: productImages(product)[0],
      ogType: 'article',
      body: alternativeBody(row, product, products),
      jsonLd: alternativeSchema(row, product, title, description),
    });
  }

  pages.push({
    path: '/about',
    title: `من نحن | ${SITE_NAME}`,
    description: 'تعرف على أورا للعطور، وجهتك الأولى لاكتشاف العطور المستوحاة بجودة عالمية وثبات لا يضاهى.',
    h1: 'أورا للعطور',
    body: paragraphs([
      'وجهتك الأولى لاكتشاف الجاذبية العطرية المتميزة. نحن نقدم تشكيلة راقية من العطور المستوحاة المصممة بحرفية لتناسب أصحاب الذوق الرفيع.',
      'جودة عالمية: نستخدم أفضل الزيوت العطرية العالمية في صياغة منتجاتنا لضمان الجودة.',
      'ثبات يدوم: عطورنا مصممة بتركيز عالي لتبقى معك وترافقك أينما كنت.',
      'تسوق آمن: نضمن لك تجربة تسوق آمنة ومريحة مع سياسة استرجاع مرنة.',
    ]),
  });

  pages.push({
    path: '/contact',
    title: `اتصل بنا | ${SITE_NAME}`,
    description: 'تواصل مع خدمة عملاء أورا للعطور لأي استفسار أو مساعدة. نحن هنا لخدمتكم.',
    h1: 'اتصل بنا',
    body: paragraphs([
      'نحن هنا لمساعدتك. تواصل معنا لأي استفسار أو مساعدة تحتاجها.',
      'العنوان: المملكة العربية السعودية، الرياض.',
      'رقم الهاتف: +966 50 000 0000.',
      'البريد الإلكتروني: support@auraperfumes.com.',
    ]),
  });

  pages.push({
    path: '/privacy',
    title: `سياسة الخصوصية | ${SITE_NAME}`,
    description: 'تعرف على سياسة الخصوصية وكيفية حماية بياناتك الشخصية في متجر أورا للعطور.',
    h1: 'سياسة الخصوصية',
    body: paragraphs([
      'في أورا للعطور، نأخذ خصوصيتك على محمل الجد. توضح هذه السياسة كيفية جمعنا واستخدامنا وحمايتنا لمعلوماتك الشخصية.',
      'جمع المعلومات: نقوم بجمع المعلومات التي تقدمها لنا مباشرة عند إنشاء حساب، إتمام عملية شراء، أو التواصل معنا. هذه المعلومات قد تشمل اسمك، عنوانك، رقم هاتفك، وبريدك الإلكتروني.',
      'استخدام المعلومات: نستخدم المعلومات التي نجمعها لتقديم وصيانة وتحسين خدماتنا، بما في ذلك معالجة المعاملات وإرسال الإشعارات إليك وتقديم دعم العملاء.',
      'حماية المعلومات: نحن ننفذ مجموعة متنوعة من الإجراءات الأمنية للحفاظ على سلامة معلوماتك الشخصية عندما تقوم بتقديم طلب أو الوصول إلى معلوماتك.',
    ]),
  });

  pages.push({
    path: '/terms',
    title: `الشروط والأحكام | ${SITE_NAME}`,
    description: 'اقرأ الشروط والأحكام الخاصة بشراء العطور واستخدام موقع أورا للعطور.',
    h1: 'الشروط والأحكام',
    body: paragraphs([
      'مرحباً بك في أورا للعطور. باستخدامك لهذا الموقع، فإنك توافق على الالتزام بالشروط والأحكام التالية.',
      'استخدام الموقع: يجب أن تكون بعمر 18 عاماً على الأقل لاستخدام هذا الموقع أو أن تستخدمه تحت إشراف الوالدين.',
      'المنتجات والأسعار: نحتفظ بالحق في تغيير أسعار منتجاتنا في أي وقت دون إشعار مسبق. جميع الأسعار قابلة للتغيير وتخضع للضرائب المطبقة.',
      'الطلبات والإلغاء: يحق لنا رفض أو تقييد أو إلغاء أي طلب تضعه لدينا لأي سبب كان، بما في ذلك الأخطاء في تسعير المنتجات.',
    ]),
  });

  pages.push({
    path: '/refund',
    title: `سياسة الاسترجاع | ${SITE_NAME}`,
    description: 'تعرف على سياسة الاسترجاع والاستبدال لمنتجات أورا للعطور.',
    h1: 'سياسة الاسترجاع',
    body: paragraphs([
      'نحن في أورا نضمن لك الجودة والرضا. إذا لم تكن راضياً عن مشترياتك، يمكنك إرجاعها وفقاً للشروط التالية.',
      'يجب إرجاع المنتجات خلال 14 يوماً من تاريخ استلام الطلب.',
      'يجب أن تكون المنتجات في حالتها الأصلية ومغلفة بغلافها الأصلي، مع فاتورة الشراء أو إثبات الشراء.',
      'لأسباب صحية، لا يمكننا قبول إرجاع العطور بعد فتح غلافها الأصلي واستخدامها، إلا إذا كان هناك عيب مصنعي.',
      'يمكنك بدء عملية الاسترجاع عن طريق التواصل مع فريق خدمة العملاء عبر صفحة اتصل بنا أو عبر البريد الإلكتروني.',
    ]),
  });

  pages.push({
    path: '/quiz',
    title: `اختبار العطور | ${SITE_NAME}`,
    description: 'اكتشف عطرك المثالي من خلال اختبار العطور الذكي. أجب على بعض الأسئلة واحصل على توصيات مخصصة.',
    h1: 'اختبار العطر المثالي',
    body: paragraphs([
      'أجب على بضعة أسئلة وسنجد لك العطر الذي يناسب شخصيتك.',
      'ما هو نوع الروائح الذي تفضله؟ زهري (ورود، ياسمين)، خشبي (خشب الصندل، عود)، حمضي (ليمون، برتقال)، شرقي (توابل، عنبر)، أو منعش (روائح بحرية، نظافة).',
      'ما هو الانطباع الذي تريد تركه؟ أنيق وراقي، حيوي ونشيط، رومانسي وجذاب، غامض ومميز، أو هادئ ومريح.',
      'بعد الإجابة نعرض عطوراً من مجموعة Aura مع السعر والماركة المستوحاة منها.',
    ]),
  });

  pages.push({
    path: '/compare',
    title: `مقارنة العطور | ${SITE_NAME}`,
    description: 'قارن بين عطور Aura Perfumes المستوحاة جنبًا إلى جنب. قارن النوتات والأسعار والفئات.',
    h1: 'مقارنة العطور',
    body: `${paragraphs(['قارن بين عطور Aura Perfumes المستوحاة جنبًا إلى جنب — قارن النوتات والأسعار والفئات لاختيار العطر المثالي.'])}
      ${comparisonTable(products)}`,
    jsonLd: [itemListSchema(products, 'مقارنة عطور Aura')],
  });

  pages.push({
    path: '/ai-studio',
    title: `ستوديو الذكاء الاصطناعي | ${SITE_NAME}`,
    description: 'استخدم الذكاء الاصطناعي لاكتشاف العطور المناسبة لك. توصيات مخصصة بناءً على تفضيلاتك.',
    h1: 'ستوديو Aura للذكاء الاصطناعي',
    body: paragraphs([
      'استكشف أدواتنا المتقدمة المدعومة بنماذج Gemini لإنشاء محتوى إبداعي والبحث عن كل ما يخص العطور.',
      'الأدوات تشمل إعلان فيديو، تصميم زجاجة، أقرب متجر، وتوجهات العطور.',
    ]),
  });

  return pages;
}

function assertPrerender(distDir: string, products: CatalogProduct[], articles: BlogArticle[]) {
  const sample = products[0];
  if (!sample?.description) throw new Error('Prerender check: catalog product is missing a description');
  const productFile = resolve(distDir, productPath(sample).slice(1), 'index.html');
  const productHtml = readFileSync(productFile, 'utf-8');
  const availability = inStock(sample) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
  const required = [
    esc(sample.description),
    esc(sample.name),
    '"@type":"Product"',
    'priceCurrency":"EGP"',
    availability,
    `property="og:image" content="${esc(productImages(sample)[0])}"`,
  ];
  for (const needle of required) {
    if (!productHtml.includes(needle)) {
      throw new Error(`Prerender check failed for ${sample.name}: missing ${needle}`);
    }
  }
  if (productHtml.includes('clip:rect') || productHtml.includes('XXXXXXXXXX')) {
    throw new Error('Prerender check: product HTML still hides content or contains a placeholder pixel id');
  }

  const homeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');
  if (!homeHtml.includes(esc(sample.name)) || (sample.price != null && !homeHtml.includes(`${sample.price} ج.م`))) {
    throw new Error('Prerender check: homepage grid is missing the product name or price');
  }

  const article = articles[0];
  const blogFile = resolve(distDir, 'blog', article.slug, 'index.html');
  const blogHtml = readFileSync(blogFile, 'utf-8');
  const snippet = esc(article.content[0].split('\n')[0].slice(0, 40));
  if (!blogHtml.includes(snippet)) {
    throw new Error(`Prerender check: blog article ${article.slug} is missing its body`);
  }

  const shopHtml = readFileSync(resolve(distDir, 'shop/all/index.html'), 'utf-8');
  if (!shopHtml.includes(esc(sample.name)) || !shopHtml.includes(esc(sample.description))) {
    throw new Error('Prerender check: shop grid is missing product details');
  }
}

async function generateSEOPages() {
  console.log('Generating SEO HTML with page content...');
  const distDir = resolve(process.cwd(), 'dist');
  const templatePath = resolve(distDir, 'index.html');
  if (!existsSync(templatePath)) {
    console.error('dist/index.html not found. Run vite build first.');
    process.exit(1);
  }

  const template = readFileSync(templatePath, 'utf-8');
  const products = await loadProducts();
  const articles = loadBlogArticles();
  const pages = buildPages(products, articles);

  writeFileSync(
    resolve(distDir, 'app-shell.html'),
    shell(
      template,
      SITE_NAME,
      'noindex, nofollow',
      '<h1>Aura Perfumes</h1><p>هذه الصفحة لا تُفهرس. <a href="/shop/all">تصفح العطور</a></p>'
    ),
    'utf-8'
  );
  writeFileSync(
    resolve(distDir, '404.html'),
    shell(
      template,
      `الصفحة غير موجودة | ${SITE_NAME}`,
      'noindex, nofollow',
      '<h1>الصفحة غير موجودة</h1><p>الرابط الذي فتحته غير موجود. <a href="/">الرئيسية</a> · <a href="/shop/all">تسوق العطور</a></p>'
    ),
    'utf-8'
  );

  let generated = 0;
  for (const page of pages) {
    const html = wrap(template, page);
    if (page.path === '/') {
      writeFileSync(templatePath, html, 'utf-8');
    } else {
      const outputDir = resolve(distDir, page.path.slice(1));
      if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
      writeFileSync(resolve(outputDir, 'index.html'), html, 'utf-8');
    }
    generated++;
  }

  assertPrerender(distDir, products, articles);
  console.log(`Generated ${generated} SEO pages (${products.length} products, ${articles.length} blog posts)`);
  process.exit(0);
}

generateSEOPages().catch((err) => {
  console.error('SEO page generation failed:', err);
  process.exit(1);
});
