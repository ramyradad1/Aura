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
import { parseBlogBlocks } from '../src/lib/blogBlocks';

interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  date: string;
  updated?: string;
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
  locale?: string;
  hreflangs?: { lang: string; href: string }[];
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
  const locale = page.locale || 'ar_EG';
  const hreflangTags = page.hreflangs
    ? page.hreflangs.map((h) => `<link rel="alternate" hreflang="${h.lang}" href="${esc(h.href)}" />`)
    : [
        `<link rel="alternate" hreflang="ar-EG" href="${esc(canonical)}" />`,
        `<link rel="alternate" hreflang="ar" href="${esc(canonical)}" />`,
        `<link rel="alternate" hreflang="x-default" href="${esc(canonical)}" />`,
      ];
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    page.keywords ? `<meta name="keywords" content="${esc(page.keywords)}" />` : '',
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    ...hreflangTags,
    `<meta property="og:type" content="${page.ogType || 'website'}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:alt" content="${esc(page.h1)}" />`,
    image.endsWith('/og-image.jpg') ? `<meta property="og:image:width" content="1200" />` : '',
    image.endsWith('/og-image.jpg') ? `<meta property="og:image:height" content="630" />` : '',
    `<meta property="og:locale" content="${locale}" />`,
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
    ['/quiz', 'اختبار العطور'],
    ['/عطور-رجالي-مصر', 'عطور رجالي مصر'],
    ['/عطور-نسائية-فاخرة', 'عطور نسائية فاخرة'],
    ['/عطور-هدايا', 'عطور هدايا'],
    ['/مقارنة-العطور', 'مقارنة العطور'],
    ['/noir-vs-creed-aventus', 'Noir vs Aventus'],
    ['/rose-vs-baccarat-rouge-540', 'Rose vs BR540'],
    ['/oud-vs-tom-ford-oud-wood', 'Oud vs Oud Wood'],
    ['/عرض-عطور-أورا', 'عرض عطور أورا'],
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
      a: `ثبات ${product.name} بيختلف حسب نوع البشرة والطقس ومكان الرش، وعلى الملابس والأقمشة بيدوم أطول من البشرة عادة. الرش على نقاط النبض بعد الاستحمام بيساعد على الثبات.`,
    },
    {
      q: `هل رائحة ${product.name} مطابقة لعطر ${product.inspiredBy || 'الأصلي'}؟`,
      a: `لا، ليست مطابقة للأصلي. ${product.name} مستوحى من ${product.inspiredBy || 'العطر الأصلي'} ومن نفس العائلة العطرية، بتركيبة أصلية من Aura وسعر أقل بكثير من سعر الأصل في مصر.`,
    },
    {
      q: 'هل يمكنني إرجاع العطر إذا لم يعجبني؟',
      a: 'الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع.',
    },
  ];
  return `<article>
    <p><a href="${categoryPath(product.category)}">${esc(categoryLabel(product.category))}</a></p>
    <h1>${esc(product.name)}</h1>
    ${product.inspiredBy ? `<p>مستوحى من <a href="${categoryPath(product.category)}?brand=${encodeURIComponent(product.inspiredBy)}">${esc(product.inspiredBy)}</a></p>` : ''}
    <p class="seo-price">${esc(priceText(product))}</p>
    <p>${inStock(product) ? 'متوفر للطلب' : 'غير متوفر حالياً'}</p>
    <img src="${esc(productImages(product)[0])}" alt="${esc(product.name)}" />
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

const NOIR_FAQS = [
  {
    q: 'Is Aura Noir the same perfume as Creed Aventus?',
    a: 'No. Noir is inspired by Aventus. It shares the same fragrance family and nine of the twelve notes listed for Aventus, but it is a different perfume made by a different house. It is not affiliated with Creed, and it does not smell identical.',
  },
  {
    q: 'How much cheaper is Noir than Aventus?',
    a: 'Noir costs 120 EGP. Creed Aventus Eau de Parfum 100ml cost 28,850 EGP at Ramfa Beauty in Egypt on 11 December 2026. Noir is about 0.4% of that price. Aventus costs about 240 times more.',
  },
  {
    q: 'What notes does Aura Noir have?',
    a: 'Top: pineapple, bergamot, apple. Heart: patchouli, jasmine, rose. Base: musk, oakmoss, vanilla. These are the nine notes in Aura’s own catalog.',
  },
  {
    q: 'What does Noir leave out compared with Aventus?',
    a: 'Three notes: blackcurrant, birch, and ambergris. Blackcurrant is the tart snap in the opening, birch is the dry smoky wood in the heart, and ambergris is the warm depth in the base.',
  },
  {
    q: 'Can I return Noir if I do not like it?',
    a: 'Yes, within 14 days of delivery, if the bottle is unopened and in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned unless there is a manufacturing defect.',
  },
  {
    q: 'Where do the original prices on this page come from?',
    a: 'Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co), checked 11 December 2026. Prices change. Where two stores list different prices for the same bottle — Tom Ford Oud Wood 100ml was 44,100 EGP at Ramfa Beauty and 21,855 EGP at Mai Pharmacy, both checked 12 December 2026 — we list both, with the store, rather than picking one.',
  },
];

function noirVsAventusBody(products: CatalogProduct[]): string {
  const noir = findByName(products, 'Aura Noir');
  const noirHref = noir ? productPath(noir) : '/perfume/aura-noir--1';
  return `<article lang="en" dir="ltr">
    <p>Same fragrance family. Never the same experience. Here are the numbers, the notes, and what to expect. Prices checked 11 December 2026.</p>
    <section><h2>The short answer</h2><p>Aura Noir costs 120 EGP. Creed Aventus Eau de Parfum 100ml costs 28,850 EGP at Ramfa Beauty in Egypt, checked 11 December 2026. That makes Noir about 0.4% of the price of Aventus. Put the other way, Aventus costs about 240 times what Noir costs. Noir is inspired by Aventus. It shares the same fragrance family and nine of the twelve notes listed for Aventus. It is not Aventus, it is not made by Creed, and it does not smell identical. This page gives you the numbers and the notes so you can decide whether the family resemblance is worth 120 EGP to you, and whether the original is worth 28,850 EGP.</p></section>
    <p><a href="https://wa.me/201030769960?text=Hi%20Aura%20Perfumes%2C%20I%20want%20to%20order%20Aura%20Noir%20(120%20EGP).%20Please%20confirm%20availability%20and%20delivery." target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#25D366;color:#fff;font-weight:bold;padding:12px 24px;border-radius:12px;text-decoration:none">Order Noir on WhatsApp (120 EGP)</a></p>
    <p>WhatsApp is our order channel. Cash on delivery.</p>
    <section><h2>The price, side by side</h2><table><thead><tr><th></th><th>Aura Noir</th><th>Creed Aventus</th></tr></thead><tbody><tr><td>Price</td><td>120 EGP</td><td>28,850 EGP</td></tr><tr><td>Size</td><td>50ml / 100ml</td><td>Eau de Parfum, 100ml</td></tr><tr><td>Where checked</td><td>Aura Perfumes, own price</td><td>Ramfa Beauty, Egypt</td></tr><tr><td>Checked</td><td>11 December 2026</td><td>11 December 2026</td></tr><tr><td>Ratio</td><td>About 0.4% of Aventus</td><td>About 240 times Noir</td></tr></tbody></table><p>The Aventus price is the Eau de Parfum 100ml bottle at Ramfa Beauty, a sealed retail listing in Egypt. A second Ramfa listing, Aventus Cologne EDP 100ml, was 24,900 EGP on the same day. Prices change. These are the numbers on 11 December 2026.</p></section>
    <section><h2>What 0.4% means</h2><p>0.4% is not a small discount. It is a different price universe. For the price of one bottle of Aventus EDP 100ml, you could buy about 240 bottles of Noir. That gap is the whole point of an inspired fragrance: the scent family of a famous perfume at a price that does not need a special occasion.</p><p>The gap does not mean Noir is the same perfume for less money. It means Noir gives you the family, the fruity opening, the floral heart, the mossy base, without the original’s exact formula, its blackcurrant snap, its birch smoke, or its ambergris warmth. Whether that trade is worth it depends on what you want the perfume for. If you want the style, the family is enough. If you want the exact original, no inspired version will do, at any price.</p><p>Per millilitre, the gap is the same story. Noir at 120 EGP for 100ml is 1.20 EGP per millilitre. Aventus at 28,850 EGP for 100ml is 288.50 EGP per millilitre. A spray is about a tenth of a millilitre, so one spray of Aventus costs about 29 EGP, and one spray of Noir costs about 0.12 EGP. The arithmetic does not change the smell. It changes what the smell costs you.</p></section>
    <section><h2>The notes, side by side</h2><p>A fragrance is its notes. Here are the two lists. Noir’s nine notes come from Aura’s own catalog. Aventus’s twelve come from the fragrance references that list it, including Fragrantica.</p><p><strong>Noir.</strong> Top: pineapple, bergamot, apple. Heart: patchouli, jasmine, rose. Base: musk, oakmoss, vanilla.</p><p><strong>Aventus.</strong> Top: pineapple, blackcurrant, apple, bergamot. Heart: birch, patchouli, jasmine, rose. Base: musk, oakmoss, ambergris, vanilla.</p><p>Nine notes are shared: pineapple, bergamot, apple, patchouli, jasmine, rose, musk, oakmoss, vanilla. Three notes in Aventus are not in Noir: blackcurrant, birch, and ambergris. Blackcurrant gives Aventus its tart snap at the opening. Birch gives it the dry, smoky wood in the heart, the note most people name when they describe Aventus. Ambergris gives the base its warm, salty depth. Noir has the fruit, the flowers, and the moss. It does not have the snap, the smoke, or the ambergris. That is the difference you are most likely to notice.</p></section>
    <section><h2>What “inspired by” means</h2><p>Aura Noir is inspired by Creed Aventus. That sentence has a precise meaning here. It means the perfumers used Aventus as the reference for the scent family: fruity at the top, floral and woody in the middle, mossy and musky at the base. It does not mean Noir is Aventus in a different bottle. It is a different perfume, made by a different house, with a different formula. Aura is not affiliated with Creed, and Creed does not make Noir.</p><p>We do not claim a similarity percentage. We do not measure one, and a number would pretend to a precision nobody can defend. What we can say, and what the note lists above show, is that the two share a family and nine notes, and differ in three. Even Aventus varies from batch to batch, so the original is not a single fixed smell either. If you want the exact original, buy the original. If you want the family at 120 EGP, Noir is the honest way to get it.</p></section>
    <section><h2>Who should buy which</h2><p>Buy Noir if you want to wear this style of scent every day without thinking about the price. Buy it if you are curious about the Aventus family and want to try the shape of it before spending more. Buy it if you want a gift that smells expensive and costs 120 EGP. It is also the low-risk way to learn whether this family suits your skin, before you spend 28,850 EGP on a bottle you have never worn.</p><p>Buy Aventus if you want the exact original: the blackcurrant, the birch, the ambergris, the Creed bottle, and the name. Buy it if you have worn Aventus before and you know the difference matters to you. Buy it if the bottle itself, and what it stands for, is part of what you are paying for. There is no wrong answer. There is only the question of what the extra 28,730 EGP is worth to you.</p></section>
    <section><h2>The same pattern, two more pairs</h2><p>The same pattern holds across Aura’s range. Aura Rose costs 95 EGP. Baccarat Rouge 540 Extrait 70ml was listed at 37,500 EGP at Ramfa and 26,877 EGP at Mai Pharmacy on 11 December 2026. Mai listed it on sale, down from 35,000 EGP. That puts Rose at about 0.25% to 0.35% of the original’s listed price, depending on the store.</p><p>Aura Oud costs 150 EGP. Tom Ford Oud Wood EDP 100ml was listed at 44,100 EGP at Ramfa and 21,855 EGP at Mai Pharmacy the same day. Those are two different stores with two different prices for the same bottle, and we list both rather than picking one. At Ramfa’s price, Oud is about 0.34% of Oud Wood. At Mai’s, about 0.69%. The pattern is the same: the inspired version costs well under 1% of the original’s listed price in Egypt.</p></section>
    <section><h2>How to buy Noir</h2><p>Aura Noir costs 120 EGP, in 50ml and 100ml. You can order it from the Aura store or on WhatsApp at +20 103 076 9960. Payment is cash on delivery. Shipping is 90 EGP, and delivery takes 2 to 5 working days in Egypt.</p><p>If the perfume does not suit you, you can return it within 14 days of delivery, as long as it is unopened, in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned, except when there is a manufacturing defect. Those are the store’s own terms, and they are the same terms on the <a href="/refund">returns page</a>.</p><p><a href="https://wa.me/201030769960?text=Hi%20Aura%20Perfumes%2C%20I%20want%20to%20order%20Aura%20Noir%20(120%20EGP).%20Please%20confirm%20availability%20and%20delivery." target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#25D366;color:#fff;font-weight:bold;padding:12px 24px;border-radius:12px;text-decoration:none">Order Noir on WhatsApp (120 EGP)</a></p><p><a href="${noirHref}">See Aura Noir — 120 EGP</a></p></section>
    <section><h2>Frequently asked questions</h2>${NOIR_FAQS.map((item) => `<h3>${esc(item.q)}</h3><p>${esc(item.a)}</p>`).join('')}</section>
    <section><h2>Sources</h2><p>Prices checked 11 December 2026: Aura’s own catalog for Noir (120 EGP); Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co) for the originals, read live by Aura’s price monitor. Aventus notes as listed by Fragrantica and other fragrance references; Noir notes from Aura’s catalog. Prices change. Check the store before you buy.</p><p><a href="/shop/men">Shop men’s fragrances</a> · <a href="/compare">Compare perfumes</a> · <a href="/about">About Aura</a> · <a href="/contact">Contact us</a></p></section>
  </article>`;
}

const ROSE_FAQS = [
  {
    q: 'Is Aura Rose the same perfume as Baccarat Rouge 540?',
    a: 'No. Rose is inspired by Baccarat Rouge 540. It shares the same fragrance family and five of the six notes listed for the original, but it is a different perfume made by a different house. It is not affiliated with Maison Francis Kurkdjian, and it does not smell identical.',
  },
  {
    q: 'How much cheaper is Rose than Baccarat Rouge 540?',
    a: 'Rose costs 95 EGP. Baccarat Rouge 540 Extrait de Parfum 70ml cost 37,500 EGP at Ramfa Beauty in Egypt on 12 December 2026, and 26,877 EGP at Mai Pharmacy on sale the same day. Rose is about 0.25% of the Ramfa price. The Extrait costs about 395 times more.',
  },
  {
    q: 'What notes does Aura Rose have?',
    a: 'Top: saffron, jasmine. Heart: amberwood. Base: fir resin, cedar. These are the five notes in Aura’s own catalog.',
  },
  {
    q: 'What does Rose leave out compared with Baccarat Rouge 540?',
    a: 'One note: ambergris. It is the warm, mineral depth under the amberwood in the original. Rose shares the other five listed notes: saffron, jasmine, amberwood, fir resin, and cedar.',
  },
  {
    q: 'Can I return Rose if I do not like it?',
    a: 'Yes, within 14 days of delivery, if the bottle is unopened and in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned unless there is a manufacturing defect.',
  },
  {
    q: 'Where do the original prices on this page come from?',
    a: 'Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co), checked 12 December 2026. Prices change. Where two stores list different prices for the same bottle, we list both, with the store, rather than picking one. The Extrait 70ml was 37,500 EGP at Ramfa and 26,877 EGP at Mai on sale.',
  },
];

function roseVsBr540Body(products: CatalogProduct[]): string {
  const rose = findByName(products, 'Aura Rose');
  const roseHref = rose ? productPath(rose) : '/perfume/aura-rose--2';
  const btn = '<p><a href="https://wa.me/201030769960?text=Hi%20Aura%20Perfumes%2C%20I%20want%20to%20order%20Aura%20Rose%20(95%20EGP).%20Please%20confirm%20availability%20and%20delivery." target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#25D366;color:#fff;font-weight:bold;padding:12px 24px;border-radius:12px;text-decoration:none">Order Rose on WhatsApp (95 EGP)</a></p>';
  return `<article lang="en" dir="ltr">
    <p>Same fragrance family. Never the same experience. Here are the numbers, the notes, and what to expect. Prices checked 12 December 2026.</p>
    <section><h2>The short answer</h2><p>Aura Rose costs 95 EGP. Baccarat Rouge 540 Extrait de Parfum 70ml costs 37,500 EGP at Ramfa Beauty in Egypt, checked 12 December 2026. That makes Rose about 0.25% of the price of the Extrait. Put the other way, the Extrait costs about 395 times what Rose costs. Rose is inspired by Baccarat Rouge 540. It shares the same fragrance family and five of the six notes listed for the original. It is not Baccarat Rouge 540, it is not made by Maison Francis Kurkdjian, and it does not smell identical. This page gives you the numbers and the notes so you can decide whether the family resemblance is worth 95 EGP to you, and whether the original is worth 37,500 EGP.</p></section>
    ${btn}
    <p>WhatsApp is our order channel. Cash on delivery.</p>
    <section><h2>The price, side by side</h2><table><thead><tr><th></th><th>Aura Rose</th><th>Baccarat Rouge 540</th></tr></thead><tbody><tr><td>Price</td><td>95 EGP</td><td>37,500 EGP</td></tr><tr><td>Size</td><td>50ml / 100ml</td><td>Extrait de Parfum, 70ml</td></tr><tr><td>Where checked</td><td>Aura Perfumes, own price</td><td>Ramfa Beauty, Egypt</td></tr><tr><td>Checked</td><td>12 December 2026</td><td>12 December 2026</td></tr><tr><td>Ratio</td><td>About 0.25% of the Extrait</td><td>About 395 times Rose</td></tr></tbody></table><p>The Baccarat Rouge 540 price is the Extrait de Parfum 70ml bottle at Ramfa Beauty, a sealed retail listing in Egypt. Mai Pharmacy listed the same Extrait 70ml at 26,877 EGP on the same day, on sale from 35,000 EGP. Ramfa also listed the eau de parfum 70ml at 31,500 EGP. Two stores, two prices for the Extrait, and we list both rather than picking one. Prices change. These are the numbers on 12 December 2026.</p></section>
    <section><h2>What 0.25% means</h2><p>0.25% is not a small discount. It is a different price universe. For the price of one bottle of Baccarat Rouge 540 Extrait, you could buy about 395 bottles of Rose. Even at Mai Pharmacy’s sale price of 26,877 EGP, one Extrait costs about 283 bottles of Rose. That gap is the whole point of an inspired fragrance: the scent family of a famous perfume at a price that does not need a special occasion.</p><p>The gap does not mean Rose is the same perfume for less money. It means Rose gives you the family, the saffron and jasmine opening, the amberwood heart, the fir resin and cedar base, without the original’s exact formula and without its ambergris. Whether that trade is worth it depends on what you want the perfume for. If you want the style, the family is enough. If you want the exact original, no inspired version will do, at any price.</p><p>Per millilitre, the gap is the same story. Rose at 95 EGP for 100ml is 0.95 EGP per millilitre. The Extrait at 37,500 EGP for 70ml is about 536 EGP per millilitre at Ramfa, and about 384 EGP per millilitre at Mai’s sale price. A spray is about a tenth of a millilitre, so one spray of the Extrait costs about 54 EGP at Ramfa’s price, and one spray of Rose costs about 0.10 EGP. The arithmetic does not change the smell. It changes what the smell costs you.</p></section>
    <section><h2>The notes, side by side</h2><p>A fragrance is its notes. Here are the two lists. Rose’s five notes come from Aura’s own catalog. Baccarat Rouge 540’s six come from the fragrance references that list it.</p><p><strong>Rose.</strong> Top: saffron, jasmine. Heart: amberwood. Base: fir resin, cedar.</p><p><strong>Baccarat Rouge 540.</strong> Top: saffron, jasmine. Heart: amberwood, ambergris. Base: fir resin, cedar.</p><p>Five notes are shared: saffron, jasmine, amberwood, fir resin, cedar. One note in Baccarat Rouge 540 is not in Rose: ambergris. Ambergris is the warm, mineral depth under the amberwood, the note that gives the original its glowing, skin-like warmth. Rose has the saffron, the jasmine, the amberwood, and the dry cedar base. It does not have the ambergris. That is the difference you are most likely to notice.</p></section>
    <section><h2>What “inspired by” means</h2><p>Aura Rose is inspired by Baccarat Rouge 540. That sentence has a precise meaning here. It means the perfumers used Baccarat Rouge 540 as the reference for the scent family: saffron and jasmine at the top, amberwood in the middle, fir resin and cedar at the base. It does not mean Rose is Baccarat Rouge 540 in a different bottle. It is a different perfume, made by a different house, with a different formula. Aura is not affiliated with Maison Francis Kurkdjian, and Maison Francis Kurkdjian does not make Rose.</p><p>We do not claim a similarity percentage. We do not measure one, and a number would pretend to a precision nobody can defend. What we can say, and what the note lists above show, is that the two share a family and five notes, and differ in one. The Extrait is also the denser, more concentrated version of Baccarat Rouge 540, which is part of what its price pays for. If you want the exact original, buy the original. If you want the family at 95 EGP, Rose is the honest way to get it.</p></section>
    <section><h2>Who should buy which</h2><p>Buy Rose if you want to wear this style of scent every day without thinking about the price. Buy it if you are curious about the Baccarat Rouge 540 family and want to try the shape of it before spending more. Buy it if you want a gift that smells expensive and costs 95 EGP. It is also the low-risk way to learn whether this family suits your skin, before you spend 37,500 EGP on a bottle you have never worn.</p><p>Buy Baccarat Rouge 540 if you want the exact original: the ambergris, the Maison Francis Kurkdjian bottle, and the name. Buy it if you have worn it before and you know the difference matters to you. Buy it if the bottle itself, and what it stands for, is part of what you are paying for. There is no wrong answer. There is only the question of what the extra 37,405 EGP is worth to you.</p></section>
    <section><h2>The same pattern, two more pairs</h2><p>The same pattern holds across Aura’s range. Aura Noir costs 120 EGP. Creed Aventus Eau de Parfum 100ml was listed at 28,850 EGP at Ramfa Beauty on 12 December 2026. That puts Noir at about 0.4% of the original’s listed price. <a href="/noir-vs-creed-aventus">Read the Noir vs Aventus test</a>.</p><p>Aura Oud costs 150 EGP. Tom Ford Oud Wood EDP 100ml was listed at 44,100 EGP at Ramfa and 21,855 EGP at Mai Pharmacy the same day. Those are two different stores with two different prices for the same bottle, and we list both rather than picking one. At Ramfa’s price, Oud is about 0.34% of Oud Wood. At Mai’s, about 0.69%. The pattern is the same: the inspired version costs well under 1% of the original’s listed price in Egypt.</p></section>
    <section><h2>How to buy Rose</h2><p>Aura Rose costs 95 EGP, in 50ml and 100ml. You can order it from the Aura store or on WhatsApp at +20 103 076 9960. Payment is cash on delivery. Shipping is 90 EGP, and delivery takes 2 to 5 working days in Egypt.</p><p>If the perfume does not suit you, you can return it within 14 days of delivery, as long as it is unopened, in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned, except when there is a manufacturing defect. Those are the store’s own terms, and they are the same terms on the <a href="/refund">returns page</a>.</p>${btn}<p><a href="${roseHref}">See Aura Rose — 95 EGP</a></p></section>
    <section><h2>Frequently asked questions</h2>${ROSE_FAQS.map((item) => `<h3>${esc(item.q)}</h3><p>${esc(item.a)}</p>`).join('')}</section>
    <section><h2>Sources</h2><p>Prices checked 12 December 2026: Aura’s own catalog for Rose (95 EGP); Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co) for the originals, read live by Aura’s price monitor. Baccarat Rouge 540 notes as listed by fragrance references; Rose notes from Aura’s catalog. Prices change. Check the store before you buy.</p><p><a href="/shop/women">Shop women’s fragrances</a> · <a href="/noir-vs-creed-aventus">Noir vs Aventus</a> · <a href="/compare">Compare perfumes</a> · <a href="/about">About Aura</a> · <a href="/contact">Contact us</a></p></section>
  </article>`;
}

const OUD_FAQS = [
  {
    q: 'Is Aura Oud the same perfume as Tom Ford Oud Wood?',
    a: 'No. Oud is inspired by Tom Ford Oud Wood. It shares the same fragrance family and six of the nine notes listed for the original, but it is a different perfume made by a different house. It is not affiliated with Tom Ford, and it does not smell identical.',
  },
  {
    q: 'How much cheaper is Oud than Oud Wood?',
    a: 'Oud costs 150 EGP. Tom Ford Oud Wood Eau de Parfum 100ml cost 44,100 EGP at Ramfa Beauty and 21,855 EGP at Mai Pharmacy in Egypt on 12 December 2026. Oud is about 0.34% of the Ramfa price and about 0.69% of the Mai price. The two stores list very different prices for the same bottle, so we give both.',
  },
  {
    q: 'What notes does Aura Oud have?',
    a: 'Top: rosewood, cardamom. Heart: oud, sandalwood. Base: tonka, amber. These are the six notes in Aura’s own catalog.',
  },
  {
    q: 'What does Oud leave out compared with Oud Wood?',
    a: 'Three notes: Chinese pepper, vetiver, and vanilla. Chinese pepper is the dry spice in the opening, vetiver is the earthy wood in the heart, and vanilla is part of the warm base. Oud shares the other six listed notes.',
  },
  {
    q: 'Can I return Oud if I do not like it?',
    a: 'Yes, within 14 days of delivery, if the bottle is unopened and in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned unless there is a manufacturing defect.',
  },
  {
    q: 'Where do the original prices on this page come from?',
    a: 'Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co), checked 12 December 2026. Prices change. The two stores list very different prices for Oud Wood EDP 100ml, 44,100 EGP at Ramfa and 21,855 EGP at Mai, so we list both, with the store, rather than picking one.',
  },
];

function oudVsOudWoodBody(products: CatalogProduct[]): string {
  const oud = findByName(products, 'Aura Oud');
  const oudHref = oud ? productPath(oud) : '/perfume/aura-oud--3';
  const btn = '<p><a href="https://wa.me/201030769960?text=Hi%20Aura%20Perfumes%2C%20I%20want%20to%20order%20Aura%20Oud%20(150%20EGP).%20Please%20confirm%20availability%20and%20delivery." target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#25D366;color:#fff;font-weight:bold;padding:12px 24px;border-radius:12px;text-decoration:none">Order Oud on WhatsApp (150 EGP)</a></p>';
  return `<article lang="en" dir="ltr">
    <p>Same fragrance family. Never the same experience. Here are the numbers, the notes, and what to expect. Prices checked 12 December 2026.</p>
    <section><h2>The short answer</h2><p>Aura Oud costs 150 EGP. Tom Ford Oud Wood Eau de Parfum 100ml costs 44,100 EGP at Ramfa Beauty and 21,855 EGP at Mai Pharmacy in Egypt, checked 12 December 2026. The two stores list very different prices for the same bottle, so this page gives both. Against the Ramfa price, Oud is about 0.34%. Against the Mai price, about 0.69%. Either way, the original costs well over a hundred times what Oud costs. Oud is inspired by Oud Wood. It shares the same fragrance family and six of the nine notes listed for the original. It is not Oud Wood, it is not made by Tom Ford, and it does not smell identical. This page gives you the numbers and the notes so you can decide whether the family resemblance is worth 150 EGP to you.</p></section>
    ${btn}
    <p>WhatsApp is our order channel. Cash on delivery.</p>
    <section><h2>The price, side by side</h2><table><thead><tr><th></th><th>Aura Oud</th><th>Tom Ford Oud Wood</th></tr></thead><tbody><tr><td>Price</td><td>150 EGP</td><td>44,100 EGP at Ramfa; 21,855 EGP at Mai</td></tr><tr><td>Size</td><td>50ml / 100ml</td><td>Eau de Parfum, 100ml</td></tr><tr><td>Where checked</td><td>Aura Perfumes, own price</td><td>Ramfa Beauty and Mai Pharmacy, Egypt</td></tr><tr><td>Checked</td><td>12 December 2026</td><td>12 December 2026</td></tr><tr><td>Ratio</td><td>About 0.34% of the Ramfa price; about 0.69% of the Mai price</td><td>About 294 times Oud at Ramfa; about 146 times at Mai</td></tr></tbody></table><p>Both Oud Wood prices are the Eau de Parfum 100ml bottle, checked on the same day at two Egyptian stores. Ramfa Beauty listed it at 44,100 EGP. Mai Pharmacy listed it at 21,855 EGP. That is a wide gap for the same bottle, and we do not know which listing you would pay, so we list both, with the store, rather than picking one. Prices change. These are the numbers on 12 December 2026.</p></section>
    <section><h2>What under 1% means</h2><p>Under 1% is not a small discount. It is a different price universe. For the price of one bottle of Oud Wood at Ramfa, you could buy about 294 bottles of Oud. At Mai’s price, one bottle of Oud Wood costs about 146 bottles of Oud. Whichever store you use, the gap is the whole point of an inspired fragrance: the scent family of a famous perfume at a price that does not need a special occasion.</p><p>The gap does not mean Oud is the same perfume for less money. It means Oud gives you the family, the rosewood and cardamom opening, the oud and sandalwood heart, the tonka and amber base, without the original’s exact formula and without its Chinese pepper, vetiver, and vanilla. Whether that trade is worth it depends on what you want the perfume for. If you want the style, the family is enough. If you want the exact original, no inspired version will do, at any price.</p><p>Per millilitre, the gap is the same story. Oud at 150 EGP for 100ml is 1.50 EGP per millilitre. Oud Wood at 44,100 EGP for 100ml is 441 EGP per millilitre at Ramfa, and about 219 EGP per millilitre at Mai’s price. A spray is about a tenth of a millilitre, so one spray of Oud Wood costs about 44 EGP at Ramfa’s price and about 22 EGP at Mai’s, and one spray of Oud costs about 0.15 EGP. The arithmetic does not change the smell. It changes what the smell costs you.</p></section>
    <section><h2>The notes, side by side</h2><p>A fragrance is its notes. Here are the two lists. Oud’s six notes come from Aura’s own catalog. Oud Wood’s nine come from the fragrance references that list it.</p><p><strong>Oud.</strong> Top: rosewood, cardamom. Heart: oud, sandalwood. Base: tonka, amber.</p><p><strong>Oud Wood.</strong> Top: rosewood, cardamom, Chinese pepper. Heart: oud, sandalwood, vetiver. Base: tonka bean, vanilla, amber.</p><p>Six notes are shared: rosewood, cardamom, oud, sandalwood, tonka, amber. Three notes in Oud Wood are not in Oud: Chinese pepper, vetiver, and vanilla. Chinese pepper gives the original its dry, spicy edge in the opening. Vetiver gives the heart its earthy, root-like wood. Vanilla softens the base. Oud has the rosewood, the cardamom, the oud, and the warm amber base. It does not have the pepper, the vetiver, or the vanilla. That is the difference you are most likely to notice.</p></section>
    <section><h2>What “inspired by” means</h2><p>Aura Oud is inspired by Tom Ford Oud Wood. That sentence has a precise meaning here. It means the perfumers used Oud Wood as the reference for the scent family: rosewood and cardamom at the top, oud and sandalwood in the middle, tonka and amber at the base. It does not mean Oud is Oud Wood in a different bottle. It is a different perfume, made by a different house, with a different formula. Aura is not affiliated with Tom Ford, and Tom Ford does not make Oud.</p><p>We do not claim a similarity percentage. We do not measure one, and a number would pretend to a precision nobody can defend. What we can say, and what the note lists above show, is that the two share a family and six notes, and differ in three. If you want the exact original, buy the original. If you want the family at 150 EGP, Oud is the honest way to get it.</p></section>
    <section><h2>Who should buy which</h2><p>Buy Oud if you want to wear this style of scent every day without thinking about the price. Buy it if you are curious about the Oud Wood family and want to try the shape of it before spending more. Buy it if you want a gift that smells expensive and costs 150 EGP. It is also the low-risk way to learn whether this family suits your skin, before you spend tens of thousands of pounds on a bottle you have never worn.</p><p>Buy Oud Wood if you want the exact original: the Chinese pepper, the vetiver, the vanilla, the Tom Ford bottle, and the name. Buy it if you have worn it before and you know the difference matters to you. Buy it if the bottle itself, and what it stands for, is part of what you are paying for. There is no wrong answer. There is only the question of what the extra tens of thousands of pounds are worth to you, at whichever store you would buy it.</p></section>
    <section><h2>The same pattern, two more pairs</h2><p>The same pattern holds across Aura’s range. Aura Noir costs 120 EGP. Creed Aventus Eau de Parfum 100ml was listed at 28,850 EGP at Ramfa Beauty on 12 December 2026. That puts Noir at about 0.4% of the original’s listed price. <a href="/noir-vs-creed-aventus">Read the Noir vs Aventus test</a>.</p><p>Aura Rose costs 95 EGP. Baccarat Rouge 540 Extrait 70ml was listed at 37,500 EGP at Ramfa and 26,877 EGP at Mai Pharmacy on sale the same day. That puts Rose at about 0.25% to 0.35% of the original’s listed price, depending on the store. <a href="/rose-vs-baccarat-rouge-540">Read the Rose vs Baccarat Rouge 540 test</a>. The pattern is the same: the inspired version costs well under 1% of the original’s listed price in Egypt.</p></section>
    <section><h2>How to buy Oud</h2><p>Aura Oud costs 150 EGP, in 50ml and 100ml. You can order it from the Aura store or on WhatsApp at +20 103 076 9960. Payment is cash on delivery. Shipping is 90 EGP, and delivery takes 2 to 5 working days in Egypt.</p><p>If the perfume does not suit you, you can return it within 14 days of delivery, as long as it is unopened, in its original packaging, and you have the invoice or proof of purchase. Opened perfumes cannot be returned, except when there is a manufacturing defect. Those are the store’s own terms, and they are the same terms on the <a href="/refund">returns page</a>.</p>${btn}<p><a href="${oudHref}">See Aura Oud — 150 EGP</a></p></section>
    <section><h2>Frequently asked questions</h2>${OUD_FAQS.map((item) => `<h3>${esc(item.q)}</h3><p>${esc(item.a)}</p>`).join('')}</section>
    <section><h2>Sources</h2><p>Prices checked 12 December 2026: Aura’s own catalog for Oud (150 EGP); Ramfa Beauty (ramfabeauty.com) and Mai Pharmacy (maipharmacy.co) for the originals, read live by Aura’s price monitor. Oud Wood notes as listed by fragrance references; Oud notes from Aura’s catalog. Prices change. Check the store before you buy.</p><p><a href="/shop/unisex">Shop unisex fragrances</a> · <a href="/noir-vs-creed-aventus">Noir vs Aventus</a> · <a href="/rose-vs-baccarat-rouge-540">Rose vs Baccarat Rouge 540</a> · <a href="/compare">Compare perfumes</a> · <a href="/about">About Aura</a> · <a href="/contact">Contact us</a></p></section>
  </article>`;
}

const HOME_FAQ = [
  {
    q: 'ما هي العطور المستوحاة؟',
    a: 'العطور المستوحاة هي عطور مُصنعة بمكونات عالية الجودة لتقديم رائحة مشابهة للعطور العالمية المشهورة بسعر مناسب. وهي ليست مقلدة بل تركيبات أصلية مستوحاة من الروائح الشهيرة.',
  },
  {
    q: 'كم يدوم ثبات عطور Aura؟',
    a: 'ثبات العطر بيختلف حسب نوع البشرة والطقس ومكان الرش، وعلى الملابس والأقمشة بيدوم أطول من البشرة عادة.',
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
      title: `عطور رجالية مستوحاة في مصر من 110 جنيهات | ${SITE_NAME}`,
      description: 'عطور رجالية مستوحاة من كريد أفينتوس وبلو دي شانيل وتوم فورد عود وود: نوار 120، بلو 110، عود 150 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. دفع عند الاستلام.',
      h1: 'عطور رجالية',
      keywords: 'عطور رجالية, عطور رجالي مستوحاة, Aura Perfumes رجالي',
    };
  }
  if (category === 'women') {
    return {
      title: `عطور نسائية مستوحاة في مصر من 85 جنيهًا | ${SITE_NAME}`,
      description: 'عطور نسائية مستوحاة من باكارات روج 540 وشانيل نمبر 5: أورا روز 95 جنيهًا وأورا بلان 85 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. دفع عند الاستلام وتوصيل 2-5 أيام عمل في مصر.',
      h1: 'عطور نسائية',
      keywords: 'عطور نسائية, عطور نسائية مصر, عطور نسائية مستوحاة, بديل باكارات روج 540, بديل شانيل نمبر 5, Aura Perfumes نسائي',
    };
  }
  if (category === 'unisex') {
    return {
      title: `عطور للجنسين مستوحاة في مصر من 130 جنيهًا | ${SITE_NAME}`,
      description: 'عطور للجنسين مستوحاة من توم فورد عود وود وأمواج ريفليكشن: عود 150 وجولد 130 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. دفع عند الاستلام وتوصيل 2-5 أيام عمل في مصر.',
      h1: 'عطور للجنسين',
      keywords: 'عطور للجنسين, عطور يونيسيكس, Aura Perfumes يونيسيكس',
    };
  }
  return {
    title: `كل عطور أورا المستوحاة في مصر من 85 جنيهًا | ${SITE_NAME}`,
    description: 'الستة عطور المستوحاة من أورا: نوار 120، روز 95، عود 150، بلان 85، بلو 110، جولد 130 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. دفع عند الاستلام.',
    h1: 'جميع العطور',
    keywords: 'عطور مستوحاة, جميع العطور, Aura Perfumes',
  };
}

function homeBody(products: CatalogProduct[]): string {
  return `${paragraphs([
    'Aura Perfumes — عطور أورا مستوحاة من عطور عالمية معروفة: رائحة من نفس العائلة، ليست مطابقة للأصلي.',
    'ستة عطور مستوحاة من عطور عالمية معروفة، من 85 إلى 150 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي، والدفع عند الاستلام.',
  ])}
  <section>
    <h2>باقات عطور أورا</h2>
    <p>باقة الاثنين (Aura Noir + Aura Rose) بـ215 جنيهًا، وباقة الثلاثة بـ365 جنيهًا، والطقم الكامل للستة عطور بـ690 جنيهًا قبل الشحن. <a href="/عرض-عطور-أورا">شوف عرض عطور أورا واطلب واتساب</a>، والدفع عند الاستلام.</p>
  </section>
  <section>
    <h2>بدائل العطور العالمية</h2>
    <ul>
      <li><a href="/بديل-كريد-أفينتوس">بديل كريد أفينتوس: أورا نوار بـ120 جنيهًا</a></li>
      <li><a href="/بديل-باكارا-روج-540">بديل باكارا روج 540: أورا روز بـ95 جنيهًا</a></li>
      <li><a href="/بديل-عود-وود">بديل عود وود: أورا عود بـ150 جنيهًا</a></li>
      <li><a href="/بديل-شانيل-نمبر-5">بديل شانيل نمبر 5: أورا بلان بـ85 جنيهًا</a></li>
      <li><a href="/بديل-بلو-دي-شانيل">بديل بلو دي شانيل: أورا بلو بـ110 جنيهات</a></li>
      <li><a href="/بديل-أمواج-ريفليكشن">بديل أمواج ريفليكشن: أورا جولد بـ130 جنيهًا</a></li>
    </ul>
  </section>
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
  const womenLinks =
    category === 'women'
      ? `<section><h2>العطران النسائيان بالتفصيل</h2><h3>أورا روز (Aura Rose) — 95 جنيهًا</h3><p>نسائي، مستوحى من Baccarat Rouge 540. زعفران وياسمين، ثم خشب عنبر، وقاعدة راتنج تنوب وأرز. رائحة من نفس العائلة، ليست مطابقة للأصلي.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Rose%20%D8%A8%D8%B3%D8%B9%D8%B1%2095%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا روز على واتساب (95 جنيهًا)</a></p><h3>أورا بلان (Aura Blanc) — 85 جنيهًا</h3><p>نسائي، مستوحى من Chanel No. 5. ألدهيدات ويلانغ يلانغ، ثم ورد وياسمين، وقاعدة خشب صندل وفانيليا. رائحة من نفس العائلة، ليست مطابقة للأصلي.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Blanc%20%D8%A8%D8%B3%D8%B9%D8%B1%2085%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا بلان على واتساب (85 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p></section><section><h2>قبل ما تختاري</h2><p>اقرأي <a href="/عطور-نسائية-فاخرة">دليل العطور النسائية الفاخرة في مصر</a> أو <a href="/compare">قارني أسعار عطور أورا بأسعار الأصول</a> أو <a href="/عرض-عطور-أورا">شوفي عرض عطور أورا</a> قبل الطلب. وبتـدوري على بديل بعينه؟ <a href="/بديل-باكارا-روج-540">بديل باكارا روج 540</a> أو <a href="/بديل-شانيل-نمبر-5">بديل شانيل نمبر 5</a> بالأسعار والنوتات.</p></section>`
      : '';
  return `${paragraphs([copy.description, 'عطور مستوحاة من عطور عالمية معروفة: رائحة من نفس العائلة، ليست مطابقة للأصلي. دفع عند الاستلام وتوصيل 2-5 أيام عمل في مصر.'])}
    ${productGrid(list)}
    ${womenLinks}`;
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

function blogBlockHtml(block: ReturnType<typeof parseBlogBlocks>[number], products: CatalogProduct[]): string {
  if (block.kind === 'h2') return `<h2>${esc(block.text)}</h2>`;
  if (block.kind === 'h3') return `<h3>${esc(block.text)}</h3>`;
  if (block.kind === 'table') {
    const cellStyle = 'padding:8px 10px;border:1px solid rgba(0,0,0,0.12);text-align:right;vertical-align:top';
    const [head, ...rows] = block.rows;
    const headHtml = `<thead><tr>${head
      .map((cell) => `<th style="${cellStyle};font-weight:700">${esc(cell)}</th>`)
      .join('')}</tr></thead>`;
    const bodyHtml = rows.length
      ? `<tbody>${rows
          .map((row) => `<tr>${row.map((cell) => `<td style="${cellStyle}">${esc(cell)}</td>`).join('')}</tr>`)
          .join('')}</tbody>`
      : '';
    return `<table style="width:100%;border-collapse:collapse;margin:1rem 0">${headHtml}${bodyHtml}</table>`;
  }
  // Unknown block kinds and plain text both land here, so nothing is dropped.
  return `<p>${linkProductNames(esc(block.text).replace(/\n/g, '<br>'), products)}</p>`;
}

function blogPostBody(article: BlogArticle, products: CatalogProduct[]): string {
  const body = article.content
    .flatMap((paragraph) => parseBlogBlocks(paragraph))
    .map((block) => blogBlockHtml(block, products))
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
    dateModified: article.updated || article.date,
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
      updated: pick('updated') || undefined,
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

const ORIGINAL_PRICES: Record<string, { price: string; source: string }> = {
  'Aura Noir': { price: '28,850 ج.م لـ100 مل', source: 'رامفا بيوتي — 12 ديسمبر 2026' },
  'Aura Rose': { price: '37,500 ج.م لإكستريت 70 مل، و26,877 ج.م في صيدلية مي', source: 'رامفا وصيدلية مي — 12 ديسمبر 2026' },
  'Aura Oud': { price: '17,305 إلى 23,845 ج.م لـ100 مل', source: 'سويت كير وصيدلية مي وبلوم فارماسي — 9 ديسمبر 2026' },
  'Aura Blanc': { price: '12,430 ج.م لـ100 مل', source: 'رامفا بيوتي — 12 ديسمبر 2026' },
  'Aura Bleu': { price: '12,975 ج.م لـ EDP 100 مل، و15,937 ج.م لـ Parfum 100 مل', source: 'دليل أسعار رامفا — 7 ديسمبر 2026' },
  'Aura Gold': { price: '20,790 ج.م لـ100 مل (قبل التخفيض 23,100)', source: 'رامفا — 9 ديسمبر 2026' },
};

function comparisonTable(products: CatalogProduct[]): string {
  const rows = products
    .map((product) => {
      const original = ORIGINAL_PRICES[product.name];
      return `<tr><td><a href="${productPath(product)}">${esc(product.name)}</a></td><td>${esc(priceText(product))}</td><td>${esc(product.inspiredBy || '')}</td><td>${esc(original?.price || '')}</td><td>${esc(original?.source || '')}</td></tr>`;
    })
    .join('');
  return `<table>
    <caption>سعر عطور Aura مقابل سعر العطر الأصلي في مصر</caption>
    <thead><tr><th>العطر</th><th>سعر Aura</th><th>مستوحى من</th><th>سعر الأصل في مصر</th><th>المصدر وتاريخ التحقق</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p>أسعار Aura من كتالوج المتجر. الأسعار تتغير، وسعر صفحة المنتج وقت الطلب هو المرجع النهائي. عطور Aura مستوحاة من عطور عالمية معروفة وليست نسخاً مطابقة لها. <a href="/عرض-عطور-أورا">شوف عرض عطور أورا واطلب واتساب</a></p>`;
}

interface PageDoc {
  path: string;
  title: string;
  description: string;
  h1: string;
  keywords?: string;
  image?: string;
  ogType?: string;
  locale?: string;
  hreflangs?: { lang: string; href: string }[];
  body: string;
  jsonLd?: object[];
}

const EN_ARTICLE_DATES: Record<string, { published: string; modified: string }> = {
  '/noir-vs-creed-aventus': { published: '2026-12-11', modified: '2026-12-12' },
  '/rose-vs-baccarat-rouge-540': { published: '2026-12-12', modified: '2026-12-12' },
  '/oud-vs-tom-ford-oud-wood': { published: '2026-12-12', modified: '2026-12-12' },
};

function articleSchemaFor(page: PageDoc) {
  const d = EN_ARTICLE_DATES[page.path];
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.h1,
    description: page.description,
    inLanguage: 'en',
    datePublished: d.published,
    dateModified: d.modified,
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(page.path) },
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  };
}
function wrap(template: string, page: PageDoc): string {
  const head = `${PRERENDER_STYLE}\n  ${buildHead({ ...page, jsonLd: page.jsonLd })}`;
  let html = template.replace('</head>', `  ${head}\n</head>`);
  const main = `<main class="seo-static" dir="rtl" lang="ar">${navHtml()}<h1>${esc(page.h1)}</h1>${page.body}</main>`;
  // Product and blog templates already include their own h1 inside the body.
  const withHeading = page.body.includes('<h1>')
    ? `<main class="seo-static" dir="rtl" lang="ar">${navHtml()}${page.body}</main>`
    : main;
  if (page.path in EN_ARTICLE_DATES) {
    html = html.replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">');
    html = html.replace('</head>', '  <script type="application/ld+json">' + JSON.stringify(articleSchemaFor(page)) + '</script>\n</head>');
  }
  return html.replace('<div id="root"></div>', `<div id="root">${withHeading}</div>`);
}

function shell(template: string, title: string, robots: string, body: string): string {
  const head = `<title>${esc(title)}</title>\n  <meta name="robots" content="${robots}" />\n  <meta name="description" content="${esc(title)}" />`;
  const html = template.replace('</head>', `  ${head}\n</head>`);
  return html.replace('<div id="root"></div>', `<div id="root"><main class="seo-static" dir="rtl" lang="ar">${body}</main></div>`);
}

function buildPages(products: CatalogProduct[], articles: BlogArticle[]): PageDoc[] {
  const pages: PageDoc[] = [];

  pages.push({
    path: '/',
    title: `${SITE_NAME} | عطور أورا المستوحاة في مصر من 85 جنيهًا`,
    description: 'Aura Perfumes — عطور أورا مستوحاة من أشهر العطور العالمية من 85 إلى 150 جنيهًا، وباقات بـ215 و365 و690 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.',
    h1: 'عطور أورا المستوحاة في مصر',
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
    { q: 'ما أفضل عطر رجالي مستوحى في مصر؟', a: 'عطر Aura Noir المستوحى من Creed Aventus من نفس العائلة العطرية وليس مطابقاً للأصلي، وسعره 120 ج.م. وAura Bleu المستوحى من Bleu de Chanel بسعر 110 ج.م.' },
    { q: 'كم سعر العطور الرجالية في Aura?', a: 'Aura Bleu بسعر 110 ج.م، وAura Noir بسعر 120 ج.م، وAura Oud بسعر 150 ج.م، والحجمان المتاحان 50 و100 مل.' },
    { q: 'هل العطور الرجالية المستوحاة فيها فرق عن الأصلية؟', a: 'عطور Aura مستوحاة من عطور عالمية ومن نفس العائلة العطرية، وليست مطابقة للأصلي. الفرق الأساسي في السعر والعلامة التجارية.' },
    { q: 'هل فيه شحن لجميع محافظات مصر؟', a: 'نعم، التوصيل من 2 إلى 5 أيام عمل داخل مصر، والشحن 90 ج.م، والدفع عند الاستلام. تأكيد الطلب على واتساب قبل الشحن.' },
  ];
  pages.push({
    path: '/عطور-رجالي-مصر',
    title: `أفضل عطور رجالي في مصر 2026 — عطور مستوحاة فاخرة | ${SITE_NAME}`,
    description: 'عطور رجالي مستوحاة من Creed Aventus وBleu de Chanel في مصر من 110 جنيهات: رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.',
    h1: 'أفضل عطور رجالي في مصر',
    keywords: 'عطور رجالي مصر, أفضل عطور رجالية 2026, عطر كريد أفينتوس مصر',
    body: `${paragraphs(['عطور رجالي مستوحاة من عطور عالمية معروفة مثل Creed Aventus وBleu de Chanel، من 110 إلى 150 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل في مصر.'])}
      <h2>أشهر العطور الرجالية</h2>
      ${namedCards(products, [
        { name: 'Aura Noir', inspired: 'Creed Aventus', desc: 'عطر خشبي فاخر: أناناس وبرغموت وتفاح، وقلب باتشولي وياسمين وورد، وقاعدة مسك وطحلب البلوط وفانيليا.' },
        { name: 'Aura Bleu', inspired: 'Bleu de Chanel', desc: 'عطر منعش بنوتات حمضية وخشب الأرز. مثالي للعمل والنهار.' },
        { name: 'Aura Oud', inspired: 'Tom Ford Oud Wood', desc: 'خشب ورد وهيل، ثم عود وخشب صندل، وقاعدة تونكا وعنبر.' },
      ])}
      <section><h2>اطلب على واتساب</h2><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Noir%20%D8%A8%D8%B3%D8%B9%D8%B1%20120%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا نوار على واتساب (120 جنيهًا)</a></p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Bleu%20%D8%A8%D8%B3%D8%B9%D8%B1%20110%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا بلو على واتساب (110 جنيهًا)</a></p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Oud%20%D8%A8%D8%B3%D8%B9%D8%B1%20150%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا عود على واتساب (150 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><p><a href="/compare">قارن أسعار عطور أورا بأسعار الأصول</a> أو <a href="/shop/men">تصفح العطور الرجالية</a> أو <a href="/عرض-عطور-أورا">شوف عرض عطور أورا</a>.</p></section>
      ${faqHtml(menFaq)}`,
    jsonLd: [faqSchema(menFaq)],
  });

  const womenFaq = [
    { q: 'ما أفضل عطر نسائي مستوحى في مصر؟', a: 'عطر Aura Rose المستوحى من Baccarat Rouge 540 من نفس العائلة العطرية وليس مطابقاً للأصلي، بسعر 95 ج.م. يتميز بتركيبة من الزعفران والياسمين وخشب العنبر.' },
    { q: 'كم سعر العطور النسائية في Aura?', a: 'تبدأ أسعار العطور النسائية من 85 ج.م، وعطر Aura Rose بسعر 95 ج.م، والحجمان المتاحان 50 و100 مل بنفس السعر.' },
    { q: 'هل العطور النسائية المستوحاة آمنة على البشرة؟', a: 'لو بشرتك حساسة، جرّبي العطر على منطقة صغيرة أولاً واستني قبل الاستخدام الكامل. ولو ظهر أي تهيج وقّفي الاستخدام.' },
    { q: 'ما أفضل عطر نسائي للعرايس؟', a: 'ننصح بـ Aura Rose (مستوحى من Baccarat Rouge 540) أو Aura Blanc (مستوحى من Chanel No. 5). كلاهما يتميز بأناقة فاخرة تناسب ليلة العمر.' },
  ];
  pages.push({
    path: '/عطور-نسائية-فاخرة',
    title: `أجمل عطور نسائية فاخرة في مصر 2026 | ${SITE_NAME}`,
    description: 'عطور نسائية مستوحاة من Baccarat Rouge 540 وChanel No. 5 في مصر من 85 جنيهًا: رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلبي واتساب والدفع عند الاستلام.',
    h1: 'أجمل عطور نسائية فاخرة',
    keywords: 'عطور نسائية فاخرة مصر, عطور عرايس, عطر باكارا روج',
    body: `${paragraphs(['اكتشفي مجموعتنا الفاخرة من العطور النسائية المستوحاة من أشهر الماركات العالمية. من Baccarat Rouge 540 إلى Chanel No. 5 — كل الروائح التي تحبينها بأسعار مناسبة.'])}
      <h2>أشهر العطور النسائية</h2>
      ${namedCards(products, [
        { name: 'Aura Rose', inspired: 'Baccarat Rouge 540', desc: 'عطر زهري فاخر بالزعفران والياسمين وخشب العنبر.' },
        { name: 'Aura Blanc', inspired: 'Chanel No. 5', desc: 'عطر كلاسيكي أنيق بالألدهيدات واليلانغ يلانغ والورد. أناقة لا تُقاوم.' },
        { name: 'Aura Gold', inspired: 'Amouage Reflection', desc: 'مقدمة إكليل الجبل والفلفل الأحمر، وقلب الياسمين وجذور السوسن، وقاعدة خشب الصندل ونجيل الهند.' },
      ])}
      ${faqHtml(womenFaq)}`,
    jsonLd: [faqSchema(womenFaq)],
  });

  const giftFaq = [
    { q: 'ما أفضل عطر هدية لرجل في مصر؟', a: 'Aura Noir المستوحى من Creed Aventus بسعر 120 ج.م، وAura Bleu المستوحى من Bleu de Chanel بسعر 110 ج.م. رائحة من نفس العائلة، ليست مطابقة للأصلي.' },
    { q: 'ما أفضل عطر هدية لعروسة؟', a: 'ننصح بـ Aura Rose المستوحى من Baccarat Rouge 540 أو Aura Blanc المستوحى من Chanel No. 5. كلاهما يأتي في تغليف فاخر مناسب كهدية زفاف.' },
    { q: 'هل يوجد تغليف هدايا؟', a: 'جميع عطورنا تأتي في علب أنيقة فاخرة مناسبة للإهداء مباشرة. يمكنك أيضاً إضافة رسالة شخصية مع الطلب.' },
    { q: 'هل يمكن إرجاع عطر الهدية؟', a: 'الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع.' },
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
    { q: 'هل العطر المستوحى نفس الأصلي؟', a: 'العطر المستوحى من نفس العائلة العطرية للأصلي، لكنه ليس مطابقاً له ولا نسخة طبق الأصل. الفرق الأساسي في السعر والعلامة التجارية.' },
    { q: 'لماذا العطور المستوحاة أرخص؟', a: 'العطور الأصلية تشمل تكاليف التسويق والعلامة التجارية والتوزيع العالمي. العطور المستوحاة تركز على جودة المكونات فقط، مما يجعلها اقتصادية بدون التنازل عن الرائحة.' },
  ];
  pages.push({
    path: '/مقارنة-العطور',
    title: `مقارنة العطور المستوحاة بالأصلية | ${SITE_NAME}`,
    description: 'مقارنة تفصيلية بين عطور Aura المستوحاة والعطور الأصلية. تعرف على الفرق في الثبات والرائحة والسعر.',
    h1: 'مقارنة العطور المستوحاة بالأصلية',
    keywords: 'مقارنة عطور, عطور مستوحاة مقابل أصلية, Aura Noir vs Creed Aventus',
    body: `${paragraphs([
      'العطور المستوحاة من نفس العائلة العطرية وليست مطابقة للأصلي. قارن النوتات والسعر بنفسك.',
      'Aura Noir مستوحى من Creed Aventus ومن نفس العائلة العطرية، وليس مطابقاً للأصلي. سعره 120 ج.م، وثباته بيختلف حسب البشرة والطقس ومكان الرش.',
      'Aura Rose مستوحى من Baccarat Rouge 540 ومن نفس العائلة العطرية، وليس مطابقاً للأصلي. سعره 95 ج.م.',
    ])}
      <h2>كل عطور Aura ومقارنتها بالأصلي</h2>
      <p>كل عطر من Aura مستوحى من عطر عالمي مشهور. اضغط على اسم العطر لتشوف النوتات والسعر.</p>
      ${comparisonTable(products)}
      ${faqHtml(compareFaq)}`,
    jsonLd: [faqSchema(compareFaq), itemListSchema(products, 'مقارنة عطور Aura')],
  });

  pages.push({
    path: '/about',
    title: `من نحن: عطور أورا المستوحاة في مصر من 85 جنيهًا | ${SITE_NAME}`,
    description: 'أورا للعطور: 6 عطور مستوحاة من عطور عالمية مشهورة من 85 إلى 150 جنيهًا، رائحة من نفس العائلة وليست مطابقة للأصلي. دفع عند الاستلام وتوصيل 2-5 أيام عمل في مصر.',
    h1: 'أورا للعطور',
    body: paragraphs([
      'نحن نقدم عطوراً مستوحاة من عطور عالمية مشهورة.',
      'عطور مستوحاة: كل عطورنا مستوحاة من عطور عالمية مشهورة، برائحة من نفس العائلة — ليست مطابقة للأصلي.',
      'التوصيل والدفع: الدفع عند الاستلام، ورسوم الشحن 90 جنيه، والتوصيل خلال 2–5 أيام عمل.',
      'الاسترجاع: يمكنك إرجاع المنتجات خلال 14 يوماً من استلام الطلب، بشرط أن تكون غير مفتوحة وفي غلافها الأصلي مع الفاتورة أو إثبات الشراء.',
    ]),
  });

  pages.push({
    path: '/contact',
    title: `اتصل بنا | ${SITE_NAME}`,
    description: 'تواصل مع خدمة عملاء أورا للعطور عبر واتساب لأي استفسار أو لتأكيد طلبك.',
    h1: 'اتصل بنا',
    body:
      paragraphs([
        'نحن هنا لمساعدتك. تواصل معنا لأي استفسار أو مساعدة تحتاجها.',
        'قناة التواصل الوحيدة هي واتساب.',
        'واتساب: +201030769960.',
        'لتأكيد طلبك، راسلنا على واتساب واذكر اسم العطر والمقاس المطلوب.',
        'قبل ما تراسلنا: الدفع عند الاستلام، والتوصيل خلال 2–5 أيام عمل، والاسترجاع خلال 14 يوماً من الاستلام للمنتجات غير المفتوحة في غلافها الأصلي.',
      ]) +
      '<p><a href="https://wa.me/201030769960?text=' +
      encodeURIComponent('مرحباً أورا للعطور، أريد تأكيد طلب / الاستفسار عن حالة طلبي. اسم العطر: ... المقاس: ...') +
      '">راسلنا على واتساب</a> · <a href="/refund">سياسة الاسترجاع</a> · <a href="/terms">الشروط والأحكام</a> · <a href="/privacy">سياسة الخصوصية</a> · <a href="/about">من نحن</a></p>',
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
    title: `مقارنة عطور أورا المستوحاة بالأسعار | ${SITE_NAME}`,
    description: 'قارن عطور أورا المستوحاة جنبًا إلى جنب: النوتات والفئة والسعر، وسعر العطر الأصلي في مصر بمصدره. رائحة من نفس العائلة، ليست مطابقة للأصلي. أسعار أورا من 85 إلى 150 جنيهًا.',
    h1: 'مقارنة العطور',
    body: `${paragraphs(['قارن بين عطور Aura Perfumes المستوحاة جنبًا إلى جنب — قارن النوتات والأسعار والفئات لاختيار العطر المثالي.'])}
      ${comparisonTable(products)}`,
    jsonLd: [itemListSchema(products, 'مقارنة عطور Aura')],
  });

  const noirProduct = findByName(products, 'Aura Noir');
  const noirSchema = noirProduct
    ? {
        ...productSchema(noirProduct),
        description:
          'Aura Noir is a fragrance inspired by Creed Aventus. Same fragrance family, never the same experience. 120 EGP.',
      }
    : null;
  pages.push({
    path: '/noir-vs-creed-aventus',
    title: 'Aura Noir vs Creed Aventus: The Honest Value Test | Aura Perfumes',
    description:
      'Aura Noir costs 120 EGP. Creed Aventus EDP 100ml is 28,850 EGP at Ramfa Beauty, checked 11 Dec 2026. Same family, never the same scent.',
    h1: 'Aura Noir vs Creed Aventus: 120 EGP vs 28,850 EGP',
    keywords: 'Creed Aventus dupe, Aura Noir, Aventus alternative, cheap Aventus, Noir vs Aventus',
    ogType: 'article',
    locale: 'en_US',
    hreflangs: [
      { lang: 'en', href: `${SITE_URL}/noir-vs-creed-aventus` },
      { lang: 'x-default', href: `${SITE_URL}/noir-vs-creed-aventus` },
    ],
    body: noirVsAventusBody(products),
    jsonLd: noirSchema ? [noirSchema, faqSchema(NOIR_FAQS)] : [faqSchema(NOIR_FAQS)],
  });

  const roseProduct = findByName(products, 'Aura Rose');
  const roseSchema = roseProduct
    ? {
        ...productSchema(roseProduct),
        description:
          'Aura Rose is a fragrance inspired by Baccarat Rouge 540. Same fragrance family, never the same experience. 95 EGP.',
      }
    : null;
  pages.push({
    path: '/rose-vs-baccarat-rouge-540',
    title: 'Aura Rose vs Baccarat Rouge 540: The Honest Value Test | Aura Perfumes',
    description:
      'Aura Rose costs 95 EGP. Baccarat Rouge 540 Extrait 70ml is 37,500 EGP at Ramfa, checked 12 Dec 2026. Same family, never the same scent.',
    h1: 'Aura Rose vs Baccarat Rouge 540: 95 EGP vs 37,500 EGP',
    keywords: 'Baccarat Rouge 540 dupe, Aura Rose, BR540 alternative, cheap Baccarat Rouge, Rose vs Baccarat Rouge 540',
    ogType: 'article',
    locale: 'en_US',
    hreflangs: [
      { lang: 'en', href: `${SITE_URL}/rose-vs-baccarat-rouge-540` },
      { lang: 'x-default', href: `${SITE_URL}/rose-vs-baccarat-rouge-540` },
    ],
    body: roseVsBr540Body(products),
    jsonLd: roseSchema ? [roseSchema, faqSchema(ROSE_FAQS)] : [faqSchema(ROSE_FAQS)],
  });

  const oudProduct = findByName(products, 'Aura Oud');
  const oudSchema = oudProduct
    ? {
        ...productSchema(oudProduct),
        description:
          'Aura Oud is a fragrance inspired by Tom Ford Oud Wood. Same fragrance family, never the same experience. 150 EGP.',
      }
    : null;
  pages.push({
    path: '/oud-vs-tom-ford-oud-wood',
    title: 'Aura Oud vs Tom Ford Oud Wood: The Honest Value Test | Aura Perfumes',
    description:
      'Aura Oud costs 150 EGP. Tom Ford Oud Wood EDP 100ml is 44,100 EGP at Ramfa, checked 12 Dec 2026. Same family, never the same scent.',
    h1: 'Aura Oud vs Tom Ford Oud Wood: 150 EGP vs 44,100 EGP',
    keywords: 'Tom Ford Oud Wood dupe, Aura Oud, Oud Wood alternative, cheap Oud Wood, Oud vs Oud Wood',
    ogType: 'article',
    locale: 'en_US',
    hreflangs: [
      { lang: 'en', href: `${SITE_URL}/oud-vs-tom-ford-oud-wood` },
      { lang: 'x-default', href: `${SITE_URL}/oud-vs-tom-ford-oud-wood` },
    ],
    body: oudVsOudWoodBody(products),
    jsonLd: oudSchema ? [oudSchema, faqSchema(OUD_FAQS)] : [faqSchema(OUD_FAQS)],
  });

const OFFER_FAQS = [
  {
    q: 'إزاي أطلب من عرض عطور أورا؟',
    a: 'اختار العطر واضغط زر الطلب على واتساب. الرسالة بتتجهز باسم العطر وسعره، ابعتها وهنأكد معاك التوفر والتوصيل قبل الشحن.',
  },
  {
    q: 'الدفع إزاي؟',
    a: 'الدفع عند الاستلام. الشحن 90 جنيهًا، والتوصيل من 2 إلى 5 أيام عمل داخل مصر.',
  },
  {
    q: 'هل عطور أورا هي نفس العطور العالمية؟',
    a: 'لأ. عطور أورا مستوحاة من عطور عالمية معروفة: رائحة من نفس العائلة، ليست مطابقة للأصلي، ومش تابعة لأي ماركة عالمية.',
  },
  {
    q: 'سعر باقة الثلاثة كام؟',
    a: 'باقة الثلاثة فيها Aura Noir بـ120 جنيهًا وAura Rose بـ95 جنيهًا وAura Oud بـ150 جنيهًا، ومجموعها 365 جنيهًا قبل الشحن.',
  },
  {
    q: 'سعر باقة الاثنين والطقم الكامل كام؟',
    a: 'باقة الاثنين فيها Aura Noir بـ120 جنيهًا وAura Rose بـ95 جنيهًا، ومجموعها 215 جنيهًا قبل الشحن. والطقم الكامل فيه الستة عطور ومجموعه 690 جنيهًا قبل الشحن.',
  },
  {
    q: 'ينفع أرجع العطر؟',
    a: 'الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع.',
  },
];

function auraOfferBody(): string {
  return `${paragraphs([
    'ستة عطور مستوحاة من عطور عالمية معروفة، أسعارها من 85 إلى 150 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. الطلب على واتساب، والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر.',
    'اختار عطرك واضغط زر الطلب. الرسالة بتتجهز باسم العطر وسعره، ابعتها وهنأكد معاك التوفر والتوصيل قبل الشحن. الشحن 90 جنيهًا.',
  ])}
    <section><h2>باقة الثلاثة: 365 جنيهًا</h2><p>Aura Noir بـ120 جنيهًا، وAura Rose بـ95 جنيهًا، وAura Oud بـ150 جنيهًا. مجموع الباقة 365 جنيهًا قبل الشحن، وطلبها برسالة واتساب واحدة.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20%D8%A8%D8%A7%D9%82%D8%A9%20%D8%A7%D9%84%D8%AB%D9%84%D8%A7%D8%AB%D8%A9%20%28Aura%20Noir%20%2B%20Aura%20Rose%20%2B%20Aura%20Oud%29%20%D8%A8%D8%B3%D8%B9%D8%B1%20365%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب باقة الثلاثة على واتساب (365 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p></section>
    <section><h2>باقة الاثنين: 215 جنيهًا</h2><p>Aura Noir بـ120 جنيهًا مستوحى من Creed Aventus، وAura Rose بـ95 جنيهًا مستوحى من Baccarat Rouge 540. مجموع الباقة 215 جنيهًا قبل الشحن، وطلبها برسالة واتساب واحدة.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20%D8%A8%D8%A7%D9%82%D8%A9%20%D8%A7%D9%84%D8%A7%D8%AB%D9%86%D9%8A%D9%86%20%28Aura%20Noir%20%2B%20Aura%20Rose%29%20%D8%A8%D8%B3%D8%B9%D8%B1%20215%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب باقة الاثنين على واتساب (215 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p></section>
    <section><h2>الطقم الكامل: 690 جنيهًا</h2><p>الستة عطور كلها: Aura Noir بـ120 جنيهًا، وAura Rose بـ95 جنيهًا، وAura Oud بـ150 جنيهًا، وAura Blanc بـ85 جنيهًا، وAura Bleu بـ110 جنيهات، وAura Gold بـ130 جنيهًا. مجموع الطقم 690 جنيهًا قبل الشحن، وطلبه برسالة واتساب واحدة.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20%D8%A7%D9%84%D8%B7%D9%82%D9%85%20%D8%A7%D9%84%D9%83%D8%A7%D9%85%D9%84%20%28%D8%A7%D9%84%D8%B3%D8%AA%D8%A9%20%D8%B9%D8%B7%D9%88%D8%B1%29%20%D8%A8%D8%B3%D8%B9%D8%B1%20690%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب الطقم الكامل على واتساب (690 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p></section>
    <section><h2>العطور الستة وأسعارها</h2></section>
    <section><h3>أورا نوار (Aura Noir) — 120 جنيهًا</h3><p>رجالي، مستوحى من Creed Aventus. أناناس وبرغموت وتفاح، ثم باتشولي وياسمين وورد، وقاعدة مسك وطحلب بلوط وفانيليا. رائحة من نفس العائلة، ليست مطابقة للأصلي.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Noir%20%D8%A8%D8%B3%D8%B9%D8%B1%20120%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا نوار على واتساب (120 جنيهًا)</a></p><p><a href="/perfume/aura-noir--1">تفاصيل أورا نوار</a></p></section>
    <section><h3>أورا روز (Aura Rose) — 95 جنيهًا</h3><p>نسائي، مستوحى من Baccarat Rouge 540. زعفران وياسمين، ثم خشب عنبر، وقاعدة راتنج تنوب وأرز. رائحة من نفس العائلة، ليست مطابقة للأصلي.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Rose%20%D8%A8%D8%B3%D8%B9%D8%B1%2095%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا روز على واتساب (95 جنيهًا)</a></p><p><a href="/perfume/aura-rose--2">تفاصيل أورا روز</a></p></section>
    <section><h3>أورا عود (Aura Oud) — 150 جنيهًا</h3><p>للجنسين، مستوحى من Tom Ford Oud Wood. خشب ورد وهيل، ثم عود وخشب صندل، وقاعدة تونكا وعنبر. رائحة من نفس العائلة، ليست مطابقة للأصلي.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Oud%20%D8%A8%D8%B3%D8%B9%D8%B1%20150%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا عود على واتساب (150 جنيهًا)</a></p><p><a href="/perfume/aura-oud--3">تفاصيل أورا عود</a></p></section>
    <section><h3>أورا بلان (Aura Blanc) — 85 جنيهًا</h3><p>نسائي، مستوحى من Chanel No. 5. ألدهيدات ويلانغ يلانغ، ثم ورد وياسمين، وقاعدة خشب صندل وفانيليا. رائحة من نفس العائلة، ليست مطابقة للأصلي.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Blanc%20%D8%A8%D8%B3%D8%B9%D8%B1%2085%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا بلان على واتساب (85 جنيهًا)</a></p><p><a href="/perfume/aura-blanc--4">تفاصيل أورا بلان</a></p></section>
    <section><h3>أورا بلو (Aura Bleu) — 110 جنيهًا</h3><p>رجالي، مستوحى من Bleu de Chanel. جريب فروت وليمون، ثم زنجبيل وجوزة طيب، وقاعدة بخور وخشب أرز. رائحة من نفس العائلة، ليست مطابقة للأصلي.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Bleu%20%D8%A8%D8%B3%D8%B9%D8%B1%20110%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا بلو على واتساب (110 جنيهًا)</a></p><p><a href="/perfume/aura-bleu--5">تفاصيل أورا بلو</a></p></section>
    <section><h3>أورا جولد (Aura Gold) — 130 جنيهًا</h3><p>للجنسين، مستوحى من Amouage Reflection Man. إكليل جبل وفلفل أحمر، ثم جذور سوسن وياسمين، وقاعدة خشب صندل ونجيل هند. رائحة من نفس العائلة، ليست مطابقة للأصلي.</p><p><a href="https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Gold%20%D8%A8%D8%B3%D8%B9%D8%B1%20130%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84." target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none">اطلب أورا جولد على واتساب (130 جنيهًا)</a></p><p><a href="/perfume/aura-gold--6">تفاصيل أورا جولد</a></p></section>
    <section><h2>قبل ما تطلب</h2><p>الدفع عند الاستلام، والشحن 90 جنيهًا، والتوصيل من 2 إلى 5 أيام عمل داخل مصر. الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء، والعطر المفتوح لا يُرجع إلا لعيب تصنيع. التفاصيل في <a href="/refund">سياسة الإرجاع</a>.</p><p>محتار بين عطرين؟ <a href="/compare">قارن أسعار عطور أورا بأسعار الأصول</a> أو تصفح <a href="/shop/women">العطور النسائية</a> و<a href="/shop/men">العطور الرجالية</a> و<a href="/shop/all">كل العطور</a>.</p></section>
    ${faqHtml(OFFER_FAQS)}`;
}

  pages.push({
    path: "/بديل-كريد-أفينتوس",
    title: `بديل كريد أفينتوس في مصر: أورا نوار بـ120 جنيهًا | ${SITE_NAME}`,
    description: "أورا نوار (Aura Noir) عطر رجالي مستوحى من Creed Aventus بسعر 120 جنيهًا، وسعر الأصل في مصر 28,850 جنيهًا لـ100 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
    h1: "بديل كريد أفينتوس في مصر: أورا نوار بـ120 جنيهًا",
    keywords: "بديل كريد أفينتوس, Creed Aventus بديل, عطر مستوحى من Creed Aventus, Aura Noir, عطور مستوحاة مصر",
    body: "<p>أورا نوار (Aura Noir) عطر رجالي مستوحى من Creed Aventus، رائحة من نفس العائلة العطرية وليست مطابقة للأصلي. سعره 120 جنيهًا قبل الشحن، وسعر الأصل في مصر 28,850 جنيهًا لـ100 مل (رامفا بيوتي، تم التحقق في 15 ديسمبر 2026).</p><p><img src=\"/images/perfumes/aura_noir.png\" alt=\"أورا نوار Aura Noir\" width=\"400\" height=\"400\" loading=\"lazy\" /></p><p><a href=\"https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Noir%20%D8%A8%D8%B3%D8%B9%D8%B1%20120%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84.\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none\">اطلب أورا نوار على واتساب (120 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر والشحن 90 جنيهًا. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><section><h2>النوتات: إيه المشترك وإيه المختلف؟</h2><p>نوتات أورا نوار: أناناس وبرغموت وتفاح، ثم باتشولي وياسمين وورد، وقاعدة مسك وطحلب بلوط وفانيليا.</p><p>نوتات الأصل Creed Aventus حسب مراجع العطور: أناناس وكشمش أسود وتفاح وبرغموت، ثم بتولا وباتشولي وياسمين وورد، وقاعدة مسك وطحلب بلوط وعنبر رمادي وفانيليا.</p><p>الفرق بصراحة: الكشمش الأسود والبتولا والعنبر الرمادي موجودة في الأصل ومش موجودة في أورا نوار. عشان كده الريحة من نفس العائلة، لكنها مش نسخة مطابقة، وده لازم يبقى واضح قبل ما تطلب.</p></section><section><h2>السعر جنب السعر</h2><p>أورا نوار بـ120 جنيهًا قبل الشحن، والأصل 28,850 جنيهًا لـ100 مل (رامفا بيوتي، تم التحقق في 15 ديسمبر 2026). الفرق ده هو سبب وجود العطور المستوحاة أصلاً: تجرب عائلة الريحة بسعر صغير قبل ما تدفع سعر الأصل، أو تفضل عليها لو ناسبتك.</p><p>شوف <a href=\"/compare\">مقارنة أسعار عطور أورا بأسعار الأصول</a> أو <a href=\"/عرض-عطور-أورا\">عرض عطور أورا والباقات</a> أو <a href=\"/perfume/aura-noir--1\">صفحة أورا نوار</a>.</p></section><section><h2>محتار بين عائلتين؟ شوف الباقات</h2><p>باقة الاثنين (Aura Noir + Aura Rose) بـ215 جنيهًا، وباقة الثلاثة (Aura Noir + Aura Rose + Aura Oud) بـ365 جنيهًا، والطقم الكامل (الستة عطور) بـ690 جنيهًا. دي مجموع أسعار العطور منفردة قبل الشحن، من غير خصم موعود. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا، والإرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><p><a href=\"/عرض-عطور-أورا\">شوف الباقات في صفحة العرض</a></p></section><section><h2>بدائل تانية من أورا</h2><ul><li><a href=\"/بديل-باكارا-روج-540\">بديل باكارا روج 540: أورا روز بـ95 جنيهًا</a></li><li><a href=\"/بديل-عود-وود\">بديل توم فورد عود وود: أورا عود بـ150 جنيهًا</a></li><li><a href=\"/بديل-شانيل-نمبر-5\">بديل شانيل نمبر 5: أورا بلان بـ85 جنيهًا</a></li><li><a href=\"/بديل-بلو-دي-شانيل\">بديل بلو دي شانيل: أورا بلو بـ110 جنيهًا</a></li><li><a href=\"/بديل-أمواج-ريفليكشن\">بديل أمواج ريفليكشن مان: أورا جولد بـ130 جنيهًا</a></li></ul></section>" + faqHtml([
        { q: "هل أورا نوار هو نفس عطر كريد أفينتوس؟", a: "لأ. أورا نوار عطر مستوحى من Creed Aventus ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر كريد أفينتوس الأصلي في مصر كام؟", a: "سعر الأصل 28,850 جنيهًا لـ100 مل (رامفا بيوتي، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا نوار كام وإزاي أطلب؟", a: "أورا نوار بسعر 120 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: "Aura Noir",
        image: absoluteUrl("/images/perfumes/aura_noir.png"),
        description: "أورا نوار (Aura Noir) عطر رجالي مستوحى من Creed Aventus بسعر 120 جنيهًا، وسعر الأصل في مصر 28,850 جنيهًا لـ100 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EGP',
          price: '120.00',
          url: absoluteUrl("/بديل-كريد-أفينتوس"),
        },
      },
      faqSchema([
        { q: "هل أورا نوار هو نفس عطر كريد أفينتوس؟", a: "لأ. أورا نوار عطر مستوحى من Creed Aventus ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر كريد أفينتوس الأصلي في مصر كام؟", a: "سعر الأصل 28,850 جنيهًا لـ100 مل (رامفا بيوتي، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا نوار كام وإزاي أطلب؟", a: "أورا نوار بسعر 120 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    ],
  });

  pages.push({
    path: "/بديل-باكارا-روج-540",
    title: `بديل باكارا روج 540 في مصر: أورا روز بـ95 جنيهًا | ${SITE_NAME}`,
    description: "أورا روز (Aura Rose) عطر نسائي مستوحى من Baccarat Rouge 540 بسعر 95 جنيهًا، وسعر الأصل في مصر 37,500 جنيه لإكستريت 70 مل في رامفا بيوتي، و26,877 جنيهًا في صيدلية مي. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
    h1: "بديل باكارا روج 540 في مصر: أورا روز بـ95 جنيهًا",
    keywords: "بديل باكارا روج 540, Baccarat Rouge 540 بديل, عطر مستوحى من Baccarat Rouge 540, Aura Rose, عطور مستوحاة مصر",
    body: "<p>أورا روز (Aura Rose) عطر نسائي مستوحى من Baccarat Rouge 540، رائحة من نفس العائلة العطرية وليست مطابقة للأصلي. سعره 95 جنيهًا قبل الشحن، وسعر الأصل في مصر 37,500 جنيه لإكستريت 70 مل في رامفا بيوتي، و26,877 جنيهًا في صيدلية مي (رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026).</p><p><img src=\"/images/perfumes/aura_rose.png\" alt=\"أورا روز Aura Rose\" width=\"400\" height=\"400\" loading=\"lazy\" /></p><p><a href=\"https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Rose%20%D8%A8%D8%B3%D8%B9%D8%B1%2095%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84.\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none\">اطلب أورا روز على واتساب (95 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر والشحن 90 جنيهًا. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><section><h2>النوتات: إيه المشترك وإيه المختلف؟</h2><p>نوتات أورا روز: زعفران وياسمين، ثم خشب عنبر، وقاعدة راتنج تنوب وأرز.</p><p>نوتات الأصل Baccarat Rouge 540 حسب مراجع العطور: زعفران وياسمين، ثم خشب عنبر وعنبر رمادي، وقاعدة راتنج تنوب وأرز.</p><p>الفرق بصراحة: العنبر الرمادي موجود في الأصل ومش موجود في أورا روز. عشان كده الريحة من نفس العائلة، لكنها مش نسخة مطابقة، وده لازم يبقى واضح قبل ما تطلب.</p></section><section><h2>السعر جنب السعر</h2><p>أورا روز بـ95 جنيهًا قبل الشحن، والأصل 37,500 جنيه لإكستريت 70 مل في رامفا بيوتي، و26,877 جنيهًا في صيدلية مي (رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026). الفرق ده هو سبب وجود العطور المستوحاة أصلاً: تجرب عائلة الريحة بسعر صغير قبل ما تدفع سعر الأصل، أو تفضل عليها لو ناسبتك.</p><p>شوف <a href=\"/compare\">مقارنة أسعار عطور أورا بأسعار الأصول</a> أو <a href=\"/عرض-عطور-أورا\">عرض عطور أورا والباقات</a> أو <a href=\"/perfume/aura-rose--2\">صفحة أورا روز</a>.</p></section><section><h2>محتار بين عائلتين؟ شوف الباقات</h2><p>باقة الاثنين (Aura Noir + Aura Rose) بـ215 جنيهًا، وباقة الثلاثة (Aura Noir + Aura Rose + Aura Oud) بـ365 جنيهًا، والطقم الكامل (الستة عطور) بـ690 جنيهًا. دي مجموع أسعار العطور منفردة قبل الشحن، من غير خصم موعود. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا، والإرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><p><a href=\"/عرض-عطور-أورا\">شوف الباقات في صفحة العرض</a></p></section><section><h2>بدائل تانية من أورا</h2><ul><li><a href=\"/بديل-كريد-أفينتوس\">بديل كريد أفينتوس: أورا نوار بـ120 جنيهًا</a></li><li><a href=\"/بديل-عود-وود\">بديل توم فورد عود وود: أورا عود بـ150 جنيهًا</a></li><li><a href=\"/بديل-شانيل-نمبر-5\">بديل شانيل نمبر 5: أورا بلان بـ85 جنيهًا</a></li><li><a href=\"/بديل-بلو-دي-شانيل\">بديل بلو دي شانيل: أورا بلو بـ110 جنيهًا</a></li><li><a href=\"/بديل-أمواج-ريفليكشن\">بديل أمواج ريفليكشن مان: أورا جولد بـ130 جنيهًا</a></li></ul></section>" + faqHtml([
        { q: "هل أورا روز هو نفس عطر باكارا روج 540؟", a: "لأ. أورا روز عطر مستوحى من Baccarat Rouge 540 ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر باكارا روج 540 الأصلي في مصر كام؟", a: "سعر الأصل 37,500 جنيه لإكستريت 70 مل في رامفا بيوتي، و26,877 جنيهًا في صيدلية مي (رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا روز كام وإزاي أطلب؟", a: "أورا روز بسعر 95 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: "Aura Rose",
        image: absoluteUrl("/images/perfumes/aura_rose.png"),
        description: "أورا روز (Aura Rose) عطر نسائي مستوحى من Baccarat Rouge 540 بسعر 95 جنيهًا، وسعر الأصل في مصر 37,500 جنيه لإكستريت 70 مل في رامفا بيوتي، و26,877 جنيهًا في صيدلية مي. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EGP',
          price: '95.00',
          url: absoluteUrl("/بديل-باكارا-روج-540"),
        },
      },
      faqSchema([
        { q: "هل أورا روز هو نفس عطر باكارا روج 540؟", a: "لأ. أورا روز عطر مستوحى من Baccarat Rouge 540 ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر باكارا روج 540 الأصلي في مصر كام؟", a: "سعر الأصل 37,500 جنيه لإكستريت 70 مل في رامفا بيوتي، و26,877 جنيهًا في صيدلية مي (رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا روز كام وإزاي أطلب؟", a: "أورا روز بسعر 95 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    ],
  });

  pages.push({
    path: "/بديل-عود-وود",
    title: `بديل توم فورد عود وود في مصر: أورا عود بـ150 جنيهًا | ${SITE_NAME}`,
    description: "أورا عود (Aura Oud) عطر للجنسين مستوحى من Tom Ford Oud Wood بسعر 150 جنيهًا، وسعر الأصل في مصر 44,100 جنيه لـ100 مل في رامفا بيوتي، و21,855 جنيهًا في صيدلية مي. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
    h1: "بديل توم فورد عود وود في مصر: أورا عود بـ150 جنيهًا",
    keywords: "بديل توم فورد عود وود, Tom Ford Oud Wood بديل, عطر مستوحى من Tom Ford Oud Wood, Aura Oud, عطور مستوحاة مصر",
    body: "<p>أورا عود (Aura Oud) عطر للجنسين مستوحى من Tom Ford Oud Wood، رائحة من نفس العائلة العطرية وليست مطابقة للأصلي. سعره 150 جنيهًا قبل الشحن، وسعر الأصل في مصر 44,100 جنيه لـ100 مل في رامفا بيوتي، و21,855 جنيهًا في صيدلية مي (رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026، والسعر بيختلف من متجر لمتجر).</p><p><img src=\"/images/perfumes/aura_oud.png\" alt=\"أورا عود Aura Oud\" width=\"400\" height=\"400\" loading=\"lazy\" /></p><p><a href=\"https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Oud%20%D8%A8%D8%B3%D8%B9%D8%B1%20150%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84.\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none\">اطلب أورا عود على واتساب (150 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر والشحن 90 جنيهًا. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><section><h2>النوتات: إيه المشترك وإيه المختلف؟</h2><p>نوتات أورا عود: خشب ورد وهيل، ثم عود وخشب صندل، وقاعدة تونكا وعنبر.</p><p>نوتات الأصل Tom Ford Oud Wood حسب مراجع العطور: عود وخشب ورد وهيل وفلفل صيني، ثم خشب صندل ونجيل هند، وقاعدة تونكا وعنبر وفانيليا.</p><p>الفرق بصراحة: الفلفل الصيني ونجيل الهند والفانيليا موجودة في الأصل ومش موجودة في أورا عود. عشان كده الريحة من نفس العائلة، لكنها مش نسخة مطابقة، وده لازم يبقى واضح قبل ما تطلب.</p></section><section><h2>السعر جنب السعر</h2><p>أورا عود بـ150 جنيهًا قبل الشحن، والأصل 44,100 جنيه لـ100 مل في رامفا بيوتي، و21,855 جنيهًا في صيدلية مي (رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026، والسعر بيختلف من متجر لمتجر). الفرق ده هو سبب وجود العطور المستوحاة أصلاً: تجرب عائلة الريحة بسعر صغير قبل ما تدفع سعر الأصل، أو تفضل عليها لو ناسبتك.</p><p>شوف <a href=\"/compare\">مقارنة أسعار عطور أورا بأسعار الأصول</a> أو <a href=\"/عرض-عطور-أورا\">عرض عطور أورا والباقات</a> أو <a href=\"/perfume/aura-oud--3\">صفحة أورا عود</a>.</p></section><section><h2>محتار بين عائلتين؟ شوف الباقات</h2><p>باقة الاثنين (Aura Noir + Aura Rose) بـ215 جنيهًا، وباقة الثلاثة (Aura Noir + Aura Rose + Aura Oud) بـ365 جنيهًا، والطقم الكامل (الستة عطور) بـ690 جنيهًا. دي مجموع أسعار العطور منفردة قبل الشحن، من غير خصم موعود. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا، والإرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><p><a href=\"/عرض-عطور-أورا\">شوف الباقات في صفحة العرض</a></p></section><section><h2>بدائل تانية من أورا</h2><ul><li><a href=\"/بديل-كريد-أفينتوس\">بديل كريد أفينتوس: أورا نوار بـ120 جنيهًا</a></li><li><a href=\"/بديل-باكارا-روج-540\">بديل باكارا روج 540: أورا روز بـ95 جنيهًا</a></li><li><a href=\"/بديل-شانيل-نمبر-5\">بديل شانيل نمبر 5: أورا بلان بـ85 جنيهًا</a></li><li><a href=\"/بديل-بلو-دي-شانيل\">بديل بلو دي شانيل: أورا بلو بـ110 جنيهًا</a></li><li><a href=\"/بديل-أمواج-ريفليكشن\">بديل أمواج ريفليكشن مان: أورا جولد بـ130 جنيهًا</a></li></ul></section>" + faqHtml([
        { q: "هل أورا عود هو نفس عطر توم فورد عود وود؟", a: "لأ. أورا عود عطر مستوحى من Tom Ford Oud Wood ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر توم فورد عود وود الأصلي في مصر كام؟", a: "سعر الأصل 44,100 جنيه لـ100 مل في رامفا بيوتي، و21,855 جنيهًا في صيدلية مي (رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026، والسعر بيختلف من متجر لمتجر). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا عود كام وإزاي أطلب؟", a: "أورا عود بسعر 150 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: "Aura Oud",
        image: absoluteUrl("/images/perfumes/aura_oud.png"),
        description: "أورا عود (Aura Oud) عطر للجنسين مستوحى من Tom Ford Oud Wood بسعر 150 جنيهًا، وسعر الأصل في مصر 44,100 جنيه لـ100 مل في رامفا بيوتي، و21,855 جنيهًا في صيدلية مي. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EGP',
          price: '150.00',
          url: absoluteUrl("/بديل-عود-وود"),
        },
      },
      faqSchema([
        { q: "هل أورا عود هو نفس عطر توم فورد عود وود؟", a: "لأ. أورا عود عطر مستوحى من Tom Ford Oud Wood ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر توم فورد عود وود الأصلي في مصر كام؟", a: "سعر الأصل 44,100 جنيه لـ100 مل في رامفا بيوتي، و21,855 جنيهًا في صيدلية مي (رامفا بيوتي وصيدلية مي، تم التحقق في 15 ديسمبر 2026، والسعر بيختلف من متجر لمتجر). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا عود كام وإزاي أطلب؟", a: "أورا عود بسعر 150 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    ],
  });

  pages.push({
    path: "/بديل-شانيل-نمبر-5",
    title: `بديل شانيل نمبر 5 في مصر: أورا بلان بـ85 جنيهًا | ${SITE_NAME}`,
    description: "أورا بلان (Aura Blanc) عطر نسائي مستوحى من Chanel No. 5 بسعر 85 جنيهًا، وسعر الأصل في مصر 12,430 جنيهًا لـ100 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
    h1: "بديل شانيل نمبر 5 في مصر: أورا بلان بـ85 جنيهًا",
    keywords: "بديل شانيل نمبر 5, Chanel No. 5 بديل, عطر مستوحى من Chanel No. 5, Aura Blanc, عطور مستوحاة مصر",
    body: "<p>أورا بلان (Aura Blanc) عطر نسائي مستوحى من Chanel No. 5، رائحة من نفس العائلة العطرية وليست مطابقة للأصلي. سعره 85 جنيهًا قبل الشحن، وسعر الأصل في مصر 12,430 جنيهًا لـ100 مل (رامفا بيوتي، تم التحقق في 15 ديسمبر 2026).</p><p><img src=\"/images/perfumes/aura_blanc.png\" alt=\"أورا بلان Aura Blanc\" width=\"400\" height=\"400\" loading=\"lazy\" /></p><p><a href=\"https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Blanc%20%D8%A8%D8%B3%D8%B9%D8%B1%2085%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84.\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none\">اطلب أورا بلان على واتساب (85 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر والشحن 90 جنيهًا. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><section><h2>النوتات: إيه المشترك وإيه المختلف؟</h2><p>نوتات أورا بلان: ألدهيدات ويلانغ يلانغ، ثم ورد وياسمين، وقاعدة خشب صندل وفانيليا.</p><p>نوتات الأصل Chanel No. 5 حسب مراجع العطور: ألدهيدات ويلانغ يلانغ ونيرولي وبرغموت وليمون، ثم ورد وياسمين وزنبق الوادي وسوسن، وقاعدة خشب صندل وفانيليا ومسك وعنبر وباتشولي.</p><p>الفرق بصراحة: الأصل فيه نوتات أكتر بكتير من أورا بلان، فالريحة أبسط وأهدى. عشان كده الريحة من نفس العائلة، لكنها مش نسخة مطابقة، وده لازم يبقى واضح قبل ما تطلب.</p></section><section><h2>السعر جنب السعر</h2><p>أورا بلان بـ85 جنيهًا قبل الشحن، والأصل 12,430 جنيهًا لـ100 مل (رامفا بيوتي، تم التحقق في 15 ديسمبر 2026). الفرق ده هو سبب وجود العطور المستوحاة أصلاً: تجرب عائلة الريحة بسعر صغير قبل ما تدفع سعر الأصل، أو تفضل عليها لو ناسبتك.</p><p>شوف <a href=\"/compare\">مقارنة أسعار عطور أورا بأسعار الأصول</a> أو <a href=\"/عرض-عطور-أورا\">عرض عطور أورا والباقات</a> أو <a href=\"/perfume/aura-blanc--4\">صفحة أورا بلان</a>.</p></section><section><h2>محتار بين عائلتين؟ شوف الباقات</h2><p>باقة الاثنين (Aura Noir + Aura Rose) بـ215 جنيهًا، وباقة الثلاثة (Aura Noir + Aura Rose + Aura Oud) بـ365 جنيهًا، والطقم الكامل (الستة عطور) بـ690 جنيهًا. دي مجموع أسعار العطور منفردة قبل الشحن، من غير خصم موعود. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا، والإرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><p><a href=\"/عرض-عطور-أورا\">شوف الباقات في صفحة العرض</a></p></section><section><h2>بدائل تانية من أورا</h2><ul><li><a href=\"/بديل-كريد-أفينتوس\">بديل كريد أفينتوس: أورا نوار بـ120 جنيهًا</a></li><li><a href=\"/بديل-باكارا-روج-540\">بديل باكارا روج 540: أورا روز بـ95 جنيهًا</a></li><li><a href=\"/بديل-عود-وود\">بديل توم فورد عود وود: أورا عود بـ150 جنيهًا</a></li><li><a href=\"/بديل-بلو-دي-شانيل\">بديل بلو دي شانيل: أورا بلو بـ110 جنيهًا</a></li><li><a href=\"/بديل-أمواج-ريفليكشن\">بديل أمواج ريفليكشن مان: أورا جولد بـ130 جنيهًا</a></li></ul></section>" + faqHtml([
        { q: "هل أورا بلان هو نفس عطر شانيل نمبر 5؟", a: "لأ. أورا بلان عطر مستوحى من Chanel No. 5 ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر شانيل نمبر 5 الأصلي في مصر كام؟", a: "سعر الأصل 12,430 جنيهًا لـ100 مل (رامفا بيوتي، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا بلان كام وإزاي أطلب؟", a: "أورا بلان بسعر 85 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: "Aura Blanc",
        image: absoluteUrl("/images/perfumes/aura_blanc.png"),
        description: "أورا بلان (Aura Blanc) عطر نسائي مستوحى من Chanel No. 5 بسعر 85 جنيهًا، وسعر الأصل في مصر 12,430 جنيهًا لـ100 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EGP',
          price: '85.00',
          url: absoluteUrl("/بديل-شانيل-نمبر-5"),
        },
      },
      faqSchema([
        { q: "هل أورا بلان هو نفس عطر شانيل نمبر 5؟", a: "لأ. أورا بلان عطر مستوحى من Chanel No. 5 ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر شانيل نمبر 5 الأصلي في مصر كام؟", a: "سعر الأصل 12,430 جنيهًا لـ100 مل (رامفا بيوتي، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا بلان كام وإزاي أطلب؟", a: "أورا بلان بسعر 85 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    ],
  });

  pages.push({
    path: "/بديل-بلو-دي-شانيل",
    title: `بديل بلو دي شانيل في مصر: أورا بلو بـ110 جنيهًا | ${SITE_NAME}`,
    description: "أورا بلو (Aura Bleu) عطر رجالي مستوحى من Bleu de Chanel بسعر 110 جنيهًا، وسعر الأصل في مصر 12,975 جنيهًا لـ EDP 100 مل، و15,937 جنيهًا لـ Parfum 100 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
    h1: "بديل بلو دي شانيل في مصر: أورا بلو بـ110 جنيهًا",
    keywords: "بديل بلو دي شانيل, Bleu de Chanel بديل, عطر مستوحى من Bleu de Chanel, Aura Bleu, عطور مستوحاة مصر",
    body: "<p>أورا بلو (Aura Bleu) عطر رجالي مستوحى من Bleu de Chanel، رائحة من نفس العائلة العطرية وليست مطابقة للأصلي. سعره 110 جنيهًا قبل الشحن، وسعر الأصل في مصر 12,975 جنيهًا لـ EDP 100 مل، و15,937 جنيهًا لـ Parfum 100 مل (دليل أسعار رامفا، تم التحقق في 15 ديسمبر 2026).</p><p><img src=\"/images/perfumes/aura_bleu.png\" alt=\"أورا بلو Aura Bleu\" width=\"400\" height=\"400\" loading=\"lazy\" /></p><p><a href=\"https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Bleu%20%D8%A8%D8%B3%D8%B9%D8%B1%20110%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84.\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none\">اطلب أورا بلو على واتساب (110 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر والشحن 90 جنيهًا. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><section><h2>النوتات: إيه المشترك وإيه المختلف؟</h2><p>نوتات أورا بلو: جريب فروت وليمون، ثم زنجبيل وجوزة طيب، وقاعدة بخور وخشب أرز.</p><p>نوتات الأصل Bleu de Chanel حسب مراجع العطور: جريب فروت وليمون ونعناع وفلفل وردي، ثم زنجبيل وجوزة طيب وياسمين، وقاعدة بخور وخشب أرز وخشب صندل وباتشولي ونجيل هند.</p><p>الفرق بصراحة: الأصل فيه نعناع وفلفل وردي وياسمين وخشب صندل وباتشولي ونجيل هند مش موجودة في أورا بلو. عشان كده الريحة من نفس العائلة، لكنها مش نسخة مطابقة، وده لازم يبقى واضح قبل ما تطلب.</p></section><section><h2>السعر جنب السعر</h2><p>أورا بلو بـ110 جنيهًا قبل الشحن، والأصل 12,975 جنيهًا لـ EDP 100 مل، و15,937 جنيهًا لـ Parfum 100 مل (دليل أسعار رامفا، تم التحقق في 15 ديسمبر 2026). الفرق ده هو سبب وجود العطور المستوحاة أصلاً: تجرب عائلة الريحة بسعر صغير قبل ما تدفع سعر الأصل، أو تفضل عليها لو ناسبتك.</p><p>شوف <a href=\"/compare\">مقارنة أسعار عطور أورا بأسعار الأصول</a> أو <a href=\"/عرض-عطور-أورا\">عرض عطور أورا والباقات</a> أو <a href=\"/perfume/aura-bleu--5\">صفحة أورا بلو</a>.</p></section><section><h2>محتار بين عائلتين؟ شوف الباقات</h2><p>باقة الاثنين (Aura Noir + Aura Rose) بـ215 جنيهًا، وباقة الثلاثة (Aura Noir + Aura Rose + Aura Oud) بـ365 جنيهًا، والطقم الكامل (الستة عطور) بـ690 جنيهًا. دي مجموع أسعار العطور منفردة قبل الشحن، من غير خصم موعود. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا، والإرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><p><a href=\"/عرض-عطور-أورا\">شوف الباقات في صفحة العرض</a></p></section><section><h2>بدائل تانية من أورا</h2><ul><li><a href=\"/بديل-كريد-أفينتوس\">بديل كريد أفينتوس: أورا نوار بـ120 جنيهًا</a></li><li><a href=\"/بديل-باكارا-روج-540\">بديل باكارا روج 540: أورا روز بـ95 جنيهًا</a></li><li><a href=\"/بديل-عود-وود\">بديل توم فورد عود وود: أورا عود بـ150 جنيهًا</a></li><li><a href=\"/بديل-شانيل-نمبر-5\">بديل شانيل نمبر 5: أورا بلان بـ85 جنيهًا</a></li><li><a href=\"/بديل-أمواج-ريفليكشن\">بديل أمواج ريفليكشن مان: أورا جولد بـ130 جنيهًا</a></li></ul></section>" + faqHtml([
        { q: "هل أورا بلو هو نفس عطر بلو دي شانيل؟", a: "لأ. أورا بلو عطر مستوحى من Bleu de Chanel ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر بلو دي شانيل الأصلي في مصر كام؟", a: "سعر الأصل 12,975 جنيهًا لـ EDP 100 مل، و15,937 جنيهًا لـ Parfum 100 مل (دليل أسعار رامفا، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا بلو كام وإزاي أطلب؟", a: "أورا بلو بسعر 110 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: "Aura Bleu",
        image: absoluteUrl("/images/perfumes/aura_bleu.png"),
        description: "أورا بلو (Aura Bleu) عطر رجالي مستوحى من Bleu de Chanel بسعر 110 جنيهًا، وسعر الأصل في مصر 12,975 جنيهًا لـ EDP 100 مل، و15,937 جنيهًا لـ Parfum 100 مل. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EGP',
          price: '110.00',
          url: absoluteUrl("/بديل-بلو-دي-شانيل"),
        },
      },
      faqSchema([
        { q: "هل أورا بلو هو نفس عطر بلو دي شانيل؟", a: "لأ. أورا بلو عطر مستوحى من Bleu de Chanel ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر بلو دي شانيل الأصلي في مصر كام؟", a: "سعر الأصل 12,975 جنيهًا لـ EDP 100 مل، و15,937 جنيهًا لـ Parfum 100 مل (دليل أسعار رامفا، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا بلو كام وإزاي أطلب؟", a: "أورا بلو بسعر 110 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    ],
  });

  pages.push({
    path: "/بديل-أمواج-ريفليكشن",
    title: `بديل أمواج ريفليكشن مان في مصر: أورا جولد بـ130 جنيهًا | ${SITE_NAME}`,
    description: "أورا جولد (Aura Gold) عطر للجنسين مستوحى من Amouage Reflection Man بسعر 130 جنيهًا، وسعر الأصل في مصر 20,790 جنيهًا لـ100 مل (قبل التخفيض 23,100 جنيه). رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
    h1: "بديل أمواج ريفليكشن مان في مصر: أورا جولد بـ130 جنيهًا",
    keywords: "بديل أمواج ريفليكشن مان, Amouage Reflection Man بديل, عطر مستوحى من Amouage Reflection Man, Aura Gold, عطور مستوحاة مصر",
    body: "<p>أورا جولد (Aura Gold) عطر للجنسين مستوحى من Amouage Reflection Man، رائحة من نفس العائلة العطرية وليست مطابقة للأصلي. سعره 130 جنيهًا قبل الشحن، وسعر الأصل في مصر 20,790 جنيهًا لـ100 مل (قبل التخفيض 23,100 جنيه) (رامفا، تم التحقق في 15 ديسمبر 2026).</p><p><img src=\"/images/perfumes/aura_gold.png\" alt=\"أورا جولد Aura Gold\" width=\"400\" height=\"400\" loading=\"lazy\" /></p><p><a href=\"https://wa.me/201030769960?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%A3%D9%88%D8%B1%D8%A7%D8%8C%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%B7%D9%84%D8%A8%20Aura%20Gold%20%D8%A8%D8%B3%D8%B9%D8%B1%20130%20%D8%AC%D9%86%D9%8A%D9%87.%20%D9%85%D9%86%20%D9%81%D8%B6%D9%84%D9%83%D9%85%20%D8%A3%D9%83%D8%AF%D9%88%D8%A7%20%D8%A7%D9%84%D8%AA%D9%88%D9%81%D8%B1%20%D9%88%D8%A7%D9%84%D8%AA%D9%88%D8%B5%D9%8A%D9%84.\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"display:inline-block;background-color:#25D366;color:#ffffff;font-weight:700;padding:12px 24px;border-radius:9999px;text-decoration:none\">اطلب أورا جولد على واتساب (130 جنيهًا)</a></p><p>دفع عند الاستلام. توصيل 2-5 أيام عمل في مصر والشحن 90 جنيهًا. إرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><section><h2>النوتات: إيه المشترك وإيه المختلف؟</h2><p>نوتات أورا جولد: إكليل جبل وفلفل أحمر، ثم جذور سوسن وياسمين، وقاعدة خشب صندل ونجيل هند.</p><p>نوتات الأصل Amouage Reflection Man حسب مراجع العطور: إكليل جبل وفلفل أحمر وورق برتقال مر، ثم جذور سوسن وياسمين ونيرولي، وقاعدة خشب صندل ونجيل هند وباتشولي وخشب أرز.</p><p>الفرق بصراحة: ورق البرتقال المر والنيرولي والباتشولي وخشب الأرز موجودة في الأصل ومش موجودة في أورا جولد. عشان كده الريحة من نفس العائلة، لكنها مش نسخة مطابقة، وده لازم يبقى واضح قبل ما تطلب.</p></section><section><h2>السعر جنب السعر</h2><p>أورا جولد بـ130 جنيهًا قبل الشحن، والأصل 20,790 جنيهًا لـ100 مل (قبل التخفيض 23,100 جنيه) (رامفا، تم التحقق في 15 ديسمبر 2026). الفرق ده هو سبب وجود العطور المستوحاة أصلاً: تجرب عائلة الريحة بسعر صغير قبل ما تدفع سعر الأصل، أو تفضل عليها لو ناسبتك.</p><p>شوف <a href=\"/compare\">مقارنة أسعار عطور أورا بأسعار الأصول</a> أو <a href=\"/عرض-عطور-أورا\">عرض عطور أورا والباقات</a> أو <a href=\"/perfume/aura-gold--6\">صفحة أورا جولد</a>.</p></section><section><h2>محتار بين عائلتين؟ شوف الباقات</h2><p>باقة الاثنين (Aura Noir + Aura Rose) بـ215 جنيهًا، وباقة الثلاثة (Aura Noir + Aura Rose + Aura Oud) بـ365 جنيهًا، والطقم الكامل (الستة عطور) بـ690 جنيهًا. دي مجموع أسعار العطور منفردة قبل الشحن، من غير خصم موعود. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا، والإرجاع خلال 14 يومًا من الاستلام لغير المفتوح بعلبته الأصلية مع الفاتورة.</p><p><a href=\"/عرض-عطور-أورا\">شوف الباقات في صفحة العرض</a></p></section><section><h2>بدائل تانية من أورا</h2><ul><li><a href=\"/بديل-كريد-أفينتوس\">بديل كريد أفينتوس: أورا نوار بـ120 جنيهًا</a></li><li><a href=\"/بديل-باكارا-روج-540\">بديل باكارا روج 540: أورا روز بـ95 جنيهًا</a></li><li><a href=\"/بديل-عود-وود\">بديل توم فورد عود وود: أورا عود بـ150 جنيهًا</a></li><li><a href=\"/بديل-شانيل-نمبر-5\">بديل شانيل نمبر 5: أورا بلان بـ85 جنيهًا</a></li><li><a href=\"/بديل-بلو-دي-شانيل\">بديل بلو دي شانيل: أورا بلو بـ110 جنيهًا</a></li></ul></section>" + faqHtml([
        { q: "هل أورا جولد هو نفس عطر أمواج ريفليكشن مان؟", a: "لأ. أورا جولد عطر مستوحى من Amouage Reflection Man ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر أمواج ريفليكشن مان الأصلي في مصر كام؟", a: "سعر الأصل 20,790 جنيهًا لـ100 مل (قبل التخفيض 23,100 جنيه) (رامفا، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا جولد كام وإزاي أطلب؟", a: "أورا جولد بسعر 130 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: "Aura Gold",
        image: absoluteUrl("/images/perfumes/aura_gold.png"),
        description: "أورا جولد (Aura Gold) عطر للجنسين مستوحى من Amouage Reflection Man بسعر 130 جنيهًا، وسعر الأصل في مصر 20,790 جنيهًا لـ100 مل (قبل التخفيض 23,100 جنيه). رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.",
        offers: {
          '@type': 'Offer',
          priceCurrency: 'EGP',
          price: '130.00',
          url: absoluteUrl("/بديل-أمواج-ريفليكشن"),
        },
      },
      faqSchema([
        { q: "هل أورا جولد هو نفس عطر أمواج ريفليكشن مان؟", a: "لأ. أورا جولد عطر مستوحى من Amouage Reflection Man ومن نفس العائلة العطرية، بتركيبة أصلية من Aura، وليس العطر الأصلي ولا تابع للماركة." },
        { q: "سعر أمواج ريفليكشن مان الأصلي في مصر كام؟", a: "سعر الأصل 20,790 جنيهًا لـ100 مل (قبل التخفيض 23,100 جنيه) (رامفا، تم التحقق في 15 ديسمبر 2026). الأسعار بتتغير، وسعر المتجر وقت الشراء هو المرجع." },
        { q: "سعر أورا جولد كام وإزاي أطلب؟", a: "أورا جولد بسعر 130 جنيهًا قبل الشحن. الطلب على واتساب والدفع عند الاستلام، والتوصيل من 2 إلى 5 أيام عمل داخل مصر والشحن 90 جنيهًا." },
        { q: "ينفع أرجع العطر؟", a: "الإرجاع خلال 14 يومًا من الاستلام للمنتج غير المفتوح بعلبته الأصلية مع الفاتورة أو إثبات الشراء. العطر المفتوح لا يُرجع إلا لعيب تصنيع." },
      ]),
    ],
  });

  pages.push({
    path: '/عرض-عطور-أورا',
    title: `عرض عطور أورا المستوحاة في مصر من 85 جنيهًا | ${SITE_NAME}`,
    description: 'ستة عطور مستوحاة من عطور عالمية من 85 إلى 150 جنيهًا: باقة الاثنين بـ215 جنيهًا، وباقة الثلاثة بـ365 جنيهًا، والطقم الكامل بـ690 جنيهًا. رائحة من نفس العائلة، ليست مطابقة للأصلي. اطلب واتساب والدفع عند الاستلام.',
    h1: 'عرض عطور أورا المستوحاة: من 85 جنيهًا والدفع عند الاستلام',
    keywords: 'عرض عطور, عطور مستوحاة مصر, عطور أورا, اطلب واتساب, دفع عند الاستلام, بديل كريد أفينتوس, بديل باكارات روج, Aura Perfumes',
    body: auraOfferBody(),
    jsonLd: [itemListSchema(products, 'عرض عطور أورا المستوحاة'), faqSchema(OFFER_FAQS)],
  });

  pages.push({
    path: '/ai-studio',
    noindex: true,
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
