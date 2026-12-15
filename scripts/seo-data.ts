/**
 * Shared catalog + URL helpers for the sitemap, product feed, prerender, and
 * the perfume-slug redirect function. Firestore is the live catalog when it
 * returns products; otherwise every surface uses the same storefront fallback.
 */
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { mockPerfumes } from '../src/data/mockData';
import { generateProductSlug } from '../src/utils/slugUtils';
import { SITE_URL, absoluteUrl } from '../src/utils/absoluteUrl';

export { SITE_URL, absoluteUrl, generateProductSlug };

export const SITE_NAME = 'Aura Perfumes';

const firebaseConfig = {
  projectId: 'gen-lang-client-0122523488',
  appId: '1:855051927733:web:b529ce82f7d44f71f07efc',
  apiKey: 'AIzaSyDh0SNxRrcd3btOxgfIDnX8Uzf5YRsurTo',
  authDomain: 'gen-lang-client-0122523488.firebaseapp.com',
  storageBucket: 'gen-lang-client-0122523488.firebasestorage.app',
};

export interface CatalogProduct {
  id: string;
  name: string;
  price?: number;
  category?: string;
  inspiredBy?: string;
  imageUrl?: string;
  images?: string[];
  description?: string;
  notes?: { top?: string; middle?: string; base?: string };
  sizes?: string[];
  stock?: number;
  updatedAt?: unknown;
  createdAt?: unknown;
  seoOptimizedAt?: unknown;
}

export interface StaticPage {
  path: string;
  priority: string;
  changefreq: string;
  hreflangs?: string[];
}

export const STATIC_PAGES: StaticPage[] = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/shop/all', priority: '0.9', changefreq: 'daily' },
  { path: '/shop/men', priority: '0.9', changefreq: 'daily' },
  { path: '/shop/women', priority: '0.9', changefreq: 'daily' },
  { path: '/shop/unisex', priority: '0.9', changefreq: 'daily' },
  { path: '/quiz', priority: '0.7', changefreq: 'monthly' },
  { path: '/compare', priority: '0.5', changefreq: 'monthly' },
  { path: '/about', priority: '0.6', changefreq: 'monthly' },
  { path: '/contact', priority: '0.6', changefreq: 'monthly' },
  { path: '/privacy', priority: '0.3', changefreq: 'yearly' },
  { path: '/terms', priority: '0.3', changefreq: 'yearly' },
  { path: '/refund', priority: '0.3', changefreq: 'yearly' },
  { path: '/blog', priority: '0.8', changefreq: 'weekly' },
  { path: '/blog/افضل-عطور-رجالي-2025', priority: '0.7', changefreq: 'monthly' },
  { path: '/blog/دليل-اختيار-العطر-المناسب', priority: '0.7', changefreq: 'monthly' },
  { path: '/blog/عطور-نسائية-فاخرة-2025', priority: '0.7', changefreq: 'monthly' },
  { path: '/blog/افضل-عطور-صيف-2025', priority: '0.7', changefreq: 'monthly' },
  { path: '/blog/عطور-مناسبات-وافراح-مصر', priority: '0.7', changefreq: 'monthly' },
  { path: '/blog/مقارنة-عطور-رجالي-مستوحاة-بالاصلية', priority: '0.8', changefreq: 'monthly' },
  { path: '/blog/الفرق-بين-العطر-الاصلي-والمستوحى', priority: '0.8', changefreq: 'monthly' },
  { path: '/blog/افضل-عطور-2026-في-مصر', priority: '0.8', changefreq: 'monthly' },
  { path: '/عطور-رجالي-مصر', priority: '0.9', changefreq: 'weekly' },
  { path: '/عطور-نسائية-فاخرة', priority: '0.9', changefreq: 'weekly' },
  { path: '/عطور-هدايا', priority: '0.9', changefreq: 'weekly' },
  { path: '/مقارنة-العطور', priority: '0.8', changefreq: 'monthly' },
  { path: '/noir-vs-creed-aventus', priority: '0.8', changefreq: 'monthly', hreflangs: ['en', 'x-default'] },
  { path: '/rose-vs-baccarat-rouge-540', priority: '0.8', changefreq: 'monthly', hreflangs: ['en', 'x-default'] },
  { path: '/oud-vs-tom-ford-oud-wood', priority: '0.8', changefreq: 'monthly', hreflangs: ['en', 'x-default'] },
  { path: '/عرض-عطور-أورا', priority: '0.9', changefreq: 'weekly' },
  { path: '/بديل-كريد-أفينتوس', priority: '0.8', changefreq: 'monthly' },
  { path: '/بديل-باكارا-روج-540', priority: '0.8', changefreq: 'monthly' },
  { path: '/بديل-عود-وود', priority: '0.8', changefreq: 'monthly' },
  { path: '/بديل-شانيل-نمبر-5', priority: '0.8', changefreq: 'monthly' },
  { path: '/بديل-بلو-دي-شانيل', priority: '0.8', changefreq: 'monthly' },
  { path: '/بديل-أمواج-ريفليكشن', priority: '0.8', changefreq: 'monthly' },
];

function asProduct(raw: Record<string, unknown>): CatalogProduct | null {
  const id = raw.id != null ? String(raw.id) : '';
  const name = String(raw.name || '').trim();
  if (!id || !name) return null;
  const priceNum = typeof raw.price === 'number' ? raw.price : Number(raw.price);
  const notesRaw = raw.notes;
  let notes: CatalogProduct['notes'];
  if (notesRaw && typeof notesRaw === 'object') {
    const n = notesRaw as Record<string, unknown>;
    notes = {
      top: n.top ? String(n.top) : undefined,
      middle: n.middle ? String(n.middle) : undefined,
      base: n.base ? String(n.base) : undefined,
    };
  }
  return {
    id,
    name,
    price: Number.isFinite(priceNum) ? priceNum : undefined,
    category: raw.category ? String(raw.category) : undefined,
    inspiredBy: raw.inspiredBy ? String(raw.inspiredBy) : undefined,
    imageUrl: raw.imageUrl ? String(raw.imageUrl) : undefined,
    images: Array.isArray(raw.images) ? raw.images.map((img) => String(img)) : undefined,
    description: raw.description ? String(raw.description) : undefined,
    notes,
    sizes: Array.isArray(raw.sizes) ? raw.sizes.map((size) => String(size)) : undefined,
    stock: typeof raw.stock === 'number' ? raw.stock : undefined,
    updatedAt: raw.updatedAt,
    createdAt: raw.createdAt,
    seoOptimizedAt: raw.seoOptimizedAt,
  };
}

function fallbackCatalog(): CatalogProduct[] {
  return mockPerfumes
    .map((item) => asProduct(item as unknown as Record<string, unknown>))
    .filter((item): item is CatalogProduct => item !== null);
}

export async function loadProducts(): Promise<CatalogProduct[]> {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const db = getFirestore(app, 'ai-studio-59a2416c-b76e-42b3-aa2f-20bea9c00712');
    const snap = await getDocs(collection(db, 'perfumes'));
    const rows = snap.docs
      .map((doc) => asProduct({ id: doc.id, ...(doc.data() as Record<string, unknown>) }))
      .filter((item): item is CatalogProduct => item !== null);
    if (rows.length > 0) {
      console.log(`Catalog: ${rows.length} products from Firestore (${rows.map((p) => p.name).join(', ')})`);
      return rows;
    }
    console.warn('Catalog: Firestore returned no products; using the storefront catalog');
  } catch (err) {
    console.warn('Catalog: Firestore unavailable; using the storefront catalog:', (err as Error).message);
  }
  const fallback = fallbackCatalog();
  console.log(`Catalog: ${fallback.length} storefront products (${fallback.map((p) => p.name).join(', ')})`);
  return fallback;
}

export function productSlug(product: CatalogProduct): string {
  return generateProductSlug(product.name, product.id);
}

export function productPath(product: CatalogProduct): string {
  return `/perfume/${productSlug(product)}`;
}

export function productUrl(product: CatalogProduct): string {
  return `${SITE_URL}${productPath(product)}`;
}

export function categoryLabel(category?: string): string {
  if (category === 'men') return 'عطور رجالية';
  if (category === 'women') return 'عطور نسائية';
  return 'عطور للجنسين';
}

export function categoryPath(category?: string): string {
  if (category === 'men' || category === 'women' || category === 'unisex') return `/shop/${category}`;
  return '/shop/all';
}

export function productImages(product: CatalogProduct): string[] {
  const raw = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [];
  const absolute = raw.map((src) => absoluteUrl(src)).filter(Boolean);
  return absolute.length ? absolute : [absoluteUrl(undefined)];
}

export function inStock(product: CatalogProduct): boolean {
  return product.stock === undefined || product.stock > 0;
}

export type SlugMatch =
  | { kind: 'canonical'; path: string }
  | { kind: 'alias'; path: string }
  | { kind: 'unknown' };

/** Map a requested perfume slug to its canonical path, including short aliases. */
export function resolvePerfumeSlug(products: CatalogProduct[], rawSlug: string): SlugMatch {
  let slug = rawSlug.trim();
  try {
    slug = decodeURIComponent(slug);
  } catch {
    /* keep the raw slug */
  }
  slug = slug.replace(/^\/+|\/+$/g, '');
  if (!slug || slug.includes('/')) return { kind: 'unknown' };

  const lower = slug.toLowerCase();
  for (const product of products) {
    const canonical = productSlug(product);
    const path = `/perfume/${canonical}`;
    if (slug === canonical) return { kind: 'canonical', path };

    const id = String(product.id);
    const namePart = canonical.endsWith(`--${id}`) ? canonical.slice(0, -(id.length + 2)) : canonical;
    const aliases = new Set([
      id,
      id.toLowerCase(),
      namePart,
      namePart.toLowerCase(),
      `${namePart}-${id}`,
      `${namePart}-${id}`.toLowerCase(),
      canonical.toLowerCase(),
    ]);
    if (aliases.has(slug) || aliases.has(lower)) return { kind: 'alias', path };
  }
  return { kind: 'unknown' };
}
