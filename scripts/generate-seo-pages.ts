/**
 * Post-build SEO Pre-render Script
 * 
 * Generates static HTML files for each route with correct:
 * - <title>, <meta description>, <link rel="canonical">
 * - <h1> tag for content
 * - Open Graph & hreflang tags
 * 
 * This ensures crawlers (Ahrefs, Google) see proper SEO metadata
 * without needing JavaScript rendering.
 * 
 * Run after `vite build`: `tsx scripts/generate-seo-pages.ts`
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';

const SITE_URL = 'https://www.aura-perfumes.online';
const SITE_NAME = 'Aura Perfumes';

interface PageMeta {
  path: string;
  title: string;
  description: string;
  h1: string;
  keywords?: string;
}

const PAGES: PageMeta[] = [
  {
    path: '/',
    title: `${SITE_NAME} | عطور مستوحاة بجودة عالمية وثبات عالي`,
    description: 'Aura Perfumes — متجر عطور مستوحاة من أشهر الماركات العالمية بجودة عالية وثبات يدوم. عطور رجالية ونسائية بأسعار مناسبة وشحن سريع لمصر.',
    h1: 'أورا بيرفيومز — عطور مستوحاة بجودة عالمية',
    keywords: 'عطور, عطور مستوحاة, عطور رجالية, عطور نسائية, Aura Perfumes, عطور مصر',
  },
  {
    path: '/shop/all',
    title: `جميع العطور | ${SITE_NAME}`,
    description: 'تسوق جميع العطور المستوحاة من أشهر الماركات العالمية. عطور رجالية ونسائية وللجنسين بجودة عالية وثبات يدوم.',
    h1: 'جميع العطور',
    keywords: 'عطور مستوحاة, جميع العطور, Aura Perfumes',
  },
  {
    path: '/shop/men',
    title: `عطور رجالية | ${SITE_NAME}`,
    description: 'اكتشف أفضل العطور الرجالية المستوحاة من أشهر الماركات العالمية. ثبات عالي وأسعار مناسبة.',
    h1: 'عطور رجالية',
    keywords: 'عطور رجالية, عطور رجالي مستوحاة, Aura Perfumes رجالي',
  },
  {
    path: '/shop/women',
    title: `عطور نسائية | ${SITE_NAME}`,
    description: 'اكتشفي أجمل العطور النسائية المستوحاة من أشهر الماركات العالمية. روائح فاخرة بأسعار مناسبة.',
    h1: 'عطور نسائية',
    keywords: 'عطور نسائية, عطور نسائي مستوحاة, Aura Perfumes نسائي',
  },
  {
    path: '/shop/unisex',
    title: `عطور للجنسين | ${SITE_NAME}`,
    description: 'عطور للجنسين مستوحاة من أشهر الماركات العالمية. روائح مميزة تناسب الجميع.',
    h1: 'عطور للجنسين',
    keywords: 'عطور للجنسين, عطور يونيسيكس, Aura Perfumes يونيسيكس',
  },
  {
    path: '/about',
    title: `من نحن | ${SITE_NAME}`,
    description: 'تعرف على أورا للعطور، وجهتك الأولى لاكتشاف العطور المستوحاة بجودة عالمية وثبات لا يضاهى.',
    h1: 'من نحن',
  },
  {
    path: '/contact',
    title: `اتصل بنا | ${SITE_NAME}`,
    description: 'تواصل مع خدمة عملاء أورا للعطور لأي استفسار أو مساعدة. نحن هنا لخدمتكم.',
    h1: 'اتصل بنا',
  },
  {
    path: '/blog',
    title: `المدونة | ${SITE_NAME}`,
    description: 'مدونة Aura Perfumes — مقالات ونصائح حول اختيار العطور وأفضل العطور الرجالية والنسائية في مصر.',
    h1: 'مدونة أورا للعطور',
    keywords: 'مدونة عطور, نصائح عطور, أفضل عطور',
  },
  {
    path: '/quiz',
    title: `اختبار العطور | ${SITE_NAME}`,
    description: 'اكتشف عطرك المثالي من خلال اختبار العطور الذكي. أجب على بعض الأسئلة واحصل على توصيات مخصصة.',
    h1: 'اختبار العطور',
  },
  {
    path: '/compare',
    title: `مقارنة العطور | ${SITE_NAME}`,
    description: 'قارن بين عطور Aura Perfumes المستوحاة جنبًا إلى جنب. قارن النوتات والأسعار والفئات.',
    h1: 'مقارنة العطور',
  },
  {
    path: '/ai-studio',
    title: `ستوديو الذكاء الاصطناعي | ${SITE_NAME}`,
    description: 'استخدم الذكاء الاصطناعي لاكتشاف العطور المناسبة لك. توصيات مخصصة بناءً على تفضيلاتك.',
    h1: 'ستوديو الذكاء الاصطناعي',
  },
  {
 * Post-build SEO Pre-render Script
 * 
 * Generates static HTML files for each route with correct:
 * - <title>, <meta description>, <link rel="canonical">
 * - <h1> tag for content
 * - Open Graph & hreflang tags
 * 
 * This ensures crawlers (Ahrefs, Google) see proper SEO metadata
 * without needing JavaScript rendering.
 * 
 * Run after `vite build`: `tsx scripts/generate-seo-pages.ts`
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { mockPerfumes } from '../src/data/mockData';
import { generateProductSlug } from '../src/utils/slugUtils';

const SITE_URL = 'https://www.aura-perfumes.online';
const SITE_NAME = 'Aura Perfumes';

interface PageMeta {
  path: string;
  title: string;
  description: string;
  h1: string;
  keywords?: string;
  image?: string;
  ogType?: string;
}

const PAGES: PageMeta[] = [
  {
    path: '/',
    title: `${SITE_NAME} | عطور مستوحاة بجودة عالمية وثبات عالي`,
    description: 'Aura Perfumes — متجر عطور مستوحاة من أشهر الماركات العالمية بجودة عالية وثبات يدوم. عطور رجالية ونسائية بأسعار مناسبة وشحن سريع لمصر.',
    h1: 'أورا بيرفيومز — عطور مستوحاة بجودة عالمية',
    keywords: 'عطور, عطور مستوحاة, عطور رجالية, عطور نسائية, Aura Perfumes, عطور مصر',
  },
  {
    path: '/shop/all',
    title: `جميع العطور | ${SITE_NAME}`,
    description: 'تسوق جميع العطور المستوحاة من أشهر الماركات العالمية. عطور رجالية ونسائية وللجنسين بجودة عالية وثبات يدوم.',
    h1: 'جميع العطور',
    keywords: 'عطور مستوحاة, جميع العطور, Aura Perfumes',
  },
  {
    path: '/shop/men',
    title: `عطور رجالية | ${SITE_NAME}`,
    description: 'اكتشف أفضل العطور الرجالية المستوحاة من أشهر الماركات العالمية. ثبات عالي وأسعار مناسبة.',
    h1: 'عطور رجالية',
    keywords: 'عطور رجالية, عطور رجالي مستوحاة, Aura Perfumes رجالي',
  },
  {
    path: '/shop/women',
    title: `عطور نسائية | ${SITE_NAME}`,
    description: 'اكتشفي أجمل العطور النسائية المستوحاة من أشهر الماركات العالمية. روائح فاخرة بأسعار مناسبة.',
    h1: 'عطور نسائية',
    keywords: 'عطور نسائية, عطور نسائي مستوحاة, Aura Perfumes نسائي',
  },
  {
    path: '/shop/unisex',
    title: `عطور للجنسين | ${SITE_NAME}`,
    description: 'عطور للجنسين مستوحاة من أشهر الماركات العالمية. روائح مميزة تناسب الجميع.',
    h1: 'عطور للجنسين',
    keywords: 'عطور للجنسين, عطور يونيسيكس, Aura Perfumes يونيسيكس',
  },
  {
    path: '/about',
    title: `من نحن | ${SITE_NAME}`,
    description: 'تعرف على أورا للعطور، وجهتك الأولى لاكتشاف العطور المستوحاة بجودة عالمية وثبات لا يضاهى.',
    h1: 'من نحن',
  },
  {
    path: '/contact',
    title: `اتصل بنا | ${SITE_NAME}`,
    description: 'تواصل مع خدمة عملاء أورا للعطور لأي استفسار أو مساعدة. نحن هنا لخدمتكم.',
    h1: 'اتصل بنا',
  },
  {
    path: '/blog',
    title: `المدونة | ${SITE_NAME}`,
    description: 'مدونة Aura Perfumes — مقالات ونصائح حول اختيار العطور وأفضل العطور الرجالية والنسائية في مصر.',
    h1: 'مدونة أورا للعطور',
    keywords: 'مدونة عطور, نصائح عطور, أفضل عطور',
  },
  {
    path: '/quiz',
    title: `اختبار العطور | ${SITE_NAME}`,
    description: 'اكتشف عطرك المثالي من خلال اختبار العطور الذكي. أجب على بعض الأسئلة واحصل على توصيات مخصصة.',
    h1: 'اختبار العطور',
  },
  {
    path: '/compare',
    title: `مقارنة العطور | ${SITE_NAME}`,
    description: 'قارن بين عطور Aura Perfumes المستوحاة جنبًا إلى جنب. قارن النوتات والأسعار والفئات.',
    h1: 'مقارنة العطور',
  },
  {
    path: '/ai-studio',
    title: `ستوديو الذكاء الاصطناعي | ${SITE_NAME}`,
    description: 'استخدم الذكاء الاصطناعي لاكتشاف العطور المناسبة لك. توصيات مخصصة بناءً على تفضيلاتك.',
    h1: 'ستوديو الذكاء الاصطناعي',
  },
  {
    path: '/privacy',
    title: `سياسة الخصوصية | ${SITE_NAME}`,
    description: 'تعرف على سياسة الخصوصية وكيفية حماية بياناتك الشخصية في متجر أورا للعطور.',
    h1: 'سياسة الخصوصية',
  },
  {
    path: '/terms',
    title: `الشروط والأحكام | ${SITE_NAME}`,
    description: 'اقرأ الشروط والأحكام الخاصة بشراء العطور واستخدام موقع أورا للعطور.',
    h1: 'الشروط والأحكام',
  },
  {
    path: '/refund',
    title: `سياسة الاسترجاع | ${SITE_NAME}`,
    description: 'تعرف على سياسة الاسترجاع والاستبدال لمنتجات أورا للعطور.',
    h1: 'سياسة الاسترجاع',
  },
  {
    path: '/عطور-رجالي-مصر',
    title: `أفضل عطور رجالي في مصر 2025 — عطور مستوحاة فاخرة | ${SITE_NAME}`,
    description: 'اكتشف أفضل العطور الرجالية المستوحاة من Creed Aventus و Bleu de Chanel في مصر. عطور فاخرة بثبات 8-12 ساعة وأسعار تبدأ من 85 ج.م.',
    h1: 'أفضل عطور رجالي في مصر',
    keywords: 'عطور رجالي مصر, أفضل عطور رجالية 2025, عطر كريد أفينتوس مصر',
  },
  {
    path: '/عطور-نسائية-فاخرة',
    title: `أجمل عطور نسائية فاخرة في مصر 2025 | ${SITE_NAME}`,
    description: 'اكتشفي أجمل العطور النسائية المستوحاة من Baccarat Rouge 540 و Chanel No. 5 في مصر. عطور فاخرة للعرايس بأسعار تبدأ من 95 ج.م.',
    h1: 'أجمل عطور نسائية فاخرة',
    keywords: 'عطور نسائية فاخرة مصر, عطور عرايس, عطر باكارا روج',
  },
  {
    path: '/عطور-هدايا',
    title: `أفضل عطور هدايا في مصر 2025 | ${SITE_NAME}`,
    description: 'اكتشف أفضل العطور المناسبة كهدايا في مصر. عطور هدايا رجالي وعطور عرايس بتغليف فاخر. أسعار تبدأ من 85 ج.م وشحن سريع.',
    h1: 'أفضل عطور هدايا في مصر',
    keywords: 'عطور هدايا, عطور عرايس مصر, هدية عطر فاخر',
  },
  {
    path: '/مقارنة-العطور',
    title: `مقارنة العطور المستوحاة بالأصلية | ${SITE_NAME}`,
    description: 'مقارنة تفصيلية بين عطور Aura المستوحاة والعطور الأصلية. تعرف على الفرق في الثبات والرائحة والسعر.',
    h1: 'مقارنة العطور المستوحاة بالأصلية',
    keywords: 'مقارنة عطور, عطور مستوحاة مقابل أصلية, Aura Noir vs Creed Aventus',
  },
];

const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function buildHeadTags(page: PageMeta): string {
  const canonical = `${SITE_URL}${page.path}`;
  const image = page.image || `${SITE_URL}/og-image.jpg`;
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    page.keywords ? `<meta name="keywords" content="${esc(page.keywords)}" />` : '',
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="ar-EG" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="ar" href="${esc(canonical)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${esc(canonical)}" />`,
    `<meta property="og:type" content="${page.ogType || 'website'}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:locale" content="ar_EG" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  ].filter(Boolean);
  // data-prerender: SEOHead removes these after hydration so the live DOM has one set.
  return tags.map((t) => t.replace(/^<(\w+)/, '<$1 data-prerender="1"')).join('\n  ');
}

function generatePageHtml(template: string, page: PageMeta, navLinksHtml: string): string {
  let html = template.replace('</head>', `  ${buildHeadTags(page)}\n</head>`);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"><div style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">
        <h1>${esc(page.h1)}</h1>
        <nav aria-label="Site Navigation">${navLinksHtml}</nav>
      </div></div>`
  );
  return html;
}

// Products come from Firestore at build time (same source as the sitemap script).
async function loadProductPages(): Promise<PageMeta[]> {
  try {
    const { initializeApp } = await import('firebase/app');
    const { getFirestore, collection, getDocs } = await import('firebase/firestore');
    const app = initializeApp({
      projectId: 'gen-lang-client-0122523488',
      appId: '1:855051927733:web:b529ce82f7d44f71f07efc',
      apiKey: 'AIzaSyDh0SNxRrcd3btOxgfIDnX8Uzf5YRsurTo',
      authDomain: 'gen-lang-client-0122523488.firebaseapp.com',
      storageBucket: 'gen-lang-client-0122523488.firebasestorage.app',
    });
    const db = getFirestore(app, 'ai-studio-59a2416c-b76e-42b3-aa2f-20bea9c00712');
    const snap = await getDocs(collection(db, 'perfumes'));
    const rows: any[] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const source = rows.length ? rows : (mockPerfumes as any[]);
    return source.map((p: any) => {
      const d = { id: p.id };
      const name = String(p.name || '').trim();
      const insp = p.inspiredBy ? ` — مستوحى من ${p.inspiredBy}` : '';
      const desc = `${name}${insp}. ${p.description || ''} السعر: ${p.price} ج.م.`.replace(/\s+/g, ' ').trim();
      return {
        path: `/perfume/${generateProductSlug(name, d.id)}`,
        title: `${name}${insp} | ${SITE_NAME}`,
        description: desc.length > 160 ? desc.slice(0, 157) + '...' : desc,
        h1: name,
        image: p.imageUrl || undefined,
        ogType: 'product',
      } as PageMeta;
    }).filter((p) => p.h1);
  } catch (err) {
    console.warn('Could not load products for prerender:', (err as Error).message);
    return [];
  }
}

// Blog articles live in src/pages/Blog.tsx; read slug/title/excerpt without importing React code.
function loadBlogPages(): PageMeta[] {
  const src = readFileSync(resolve(process.cwd(), 'src/pages/Blog.tsx'), 'utf-8');
  const out: PageMeta[] = [];
  const re = /slug:\s*'([^']+)',\s*title:\s*'([^']+)',\s*excerpt:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(src))) {
    out.push({ path: `/blog/${m[1]}`, title: `${m[2]} | ${SITE_NAME}`, description: m[3], h1: m[2], ogType: 'article' });
  }
  return out;
}

async function generateSEOPages() {
  console.log('🔍 Generating SEO-optimized HTML pages...');

  const distDir = resolve(process.cwd(), 'dist');
  const templatePath = resolve(distDir, 'index.html');

  if (!existsSync(templatePath)) {
    console.error('❌ dist/index.html not found. Run `vite build` first.');
    process.exit(1);
  }

  const template = readFileSync(templatePath, 'utf-8');
  let generated = 0;

  const products = await loadProductPages();
  const blogPages = loadBlogPages();
  const allPages = [...PAGES, ...blogPages, ...products];
  const navLinksHtml = [...PAGES, ...blogPages].map((p) => `<a href="${p.path}">${esc(p.title)}</a>`).join(' | ');

  // Clean app shell (no page-specific tags) for client-only routes such as /cart.
  // vercel.json rewrites known dynamic routes here; unknown URLs get a real 404 (dist/404.html).
  writeFileSync(resolve(distDir, 'app-shell.html'), template, 'utf-8');
  writeFileSync(resolve(distDir, '404.html'), template, 'utf-8');

  for (const page of allPages) {
    if (page.path === '/') continue;
    const outputDir = resolve(distDir, page.path.slice(1));
    if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
    writeFileSync(resolve(outputDir, 'index.html'), generatePageHtml(template, page, navLinksHtml), 'utf-8');
    generated++;
  }

  const homePage = PAGES.find((p) => p.path === '/');
  if (homePage) {
    writeFileSync(templatePath, generatePageHtml(template, homePage, navLinksHtml), 'utf-8');
  }

  console.log(`✅ Generated ${generated} SEO pages in dist/ (${products.length} products, ${blogPages.length} blog posts)`);
  process.exit(0);
}

generateSEOPages().catch(err => {
  console.error('❌ SEO page generation failed:', err);
  process.exit(1);
});
