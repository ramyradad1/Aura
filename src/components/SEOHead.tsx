import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from '../context/TranslationContext';
import { absoluteUrl, SITE_URL } from '../utils/absoluteUrl';

interface SEOHeadProps {
  title?: string;
  rawTitle?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  noindex?: boolean;
  schema?: object | object[];
  canonicalUrl?: string;
  locale?: string;
  hreflangs?: { lang: string; href: string }[];
}

const SITE_NAME = 'Aura Perfumes';
const DEFAULT_DESCRIPTION = 'Aura Perfumes — عطور أورا مستوحاة من أشهر العطور العالمية: رائحة من نفس العائلة، ليست مطابقة للأصلي. 6 عطور رجالية ونسائية ويونيسكس من 85 إلى 150 جنيهًا، دفع عند الاستلام وتوصيل 2-5 أيام عمل في مصر.';
const DEFAULT_IMAGE = absoluteUrl('/og-image.jpg');
const BASE_URL = SITE_URL;

export default function SEOHead({
  title,
  rawTitle,
  description = DEFAULT_DESCRIPTION,
  keywords,
  ogImage = DEFAULT_IMAGE,
  ogUrl,
  ogType = 'website',
  noindex = false,
  schema,
  canonicalUrl,
  locale,
  hreflangs,
}: SEOHeadProps) {
  const { t, language } = useTranslation();

  const translatedTitle = title ? t(title) : undefined;
  const translatedDesc = t(description);
  const defaultTitleSuffix = t('عطور أورا المستوحاة في مصر من 85 جنيهًا');

  const fullTitle = rawTitle
    ? rawTitle
    : translatedTitle
      ? `${translatedTitle} | ${SITE_NAME}`
      : `${SITE_NAME} | ${defaultTitleSuffix}`;
  const fullUrl = canonicalUrl ? `${BASE_URL}${canonicalUrl}` : ogUrl ? `${BASE_URL}${ogUrl}` : `${BASE_URL}/`;
  const canonical = canonicalUrl ? `${BASE_URL}${canonicalUrl}` : fullUrl;
  const image = absoluteUrl(ogImage, DEFAULT_IMAGE);

  const schemas = schema ? (Array.isArray(schema) ? schema : [schema]) : [];
  const isArabic = language === 'ar';
  const pageLocale = locale || (isArabic ? 'ar_EG' : 'en_US');
  // The language context drives <html lang>, but an English page has to declare en so the
  // document and its hreflang tags agree for crawlers.
  const pageLang = pageLocale.startsWith('en') ? 'en' : 'ar';
  useEffect(() => {
    const prevLang = document.documentElement.lang;
    const prevDir = document.documentElement.dir;
    document.documentElement.lang = pageLang;
    document.documentElement.dir = pageLang === 'ar' ? 'rtl' : 'ltr';
    return () => {
      document.documentElement.lang = prevLang;
      document.documentElement.dir = prevDir;
    };
  }, [pageLang]);
  const pageHreflangs = hreflangs || [
    { lang: 'ar-EG', href: canonical },
    { lang: 'ar', href: canonical },
    { lang: 'x-default', href: canonical },
  ];

  // Pre-rendered pages ship static head tags (marked data-prerender) for crawlers
  // that do not run JavaScript. Once React Helmet has applied the live tags, drop
  // the static copies so each page has exactly one title/description/canonical.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      document.querySelectorAll('head [data-prerender]').forEach((el) => el.remove());
      if (!document.querySelector('head title')) document.title = fullTitle;
    });
    return () => cancelAnimationFrame(id);
  }, [fullTitle, canonical]);

  return (
    <Helmet>
      {/* Primary */}
      <title>{fullTitle}</title>
      <meta name="description" content={translatedDesc} />
      {keywords && <meta name="keywords" content={t(keywords)} />}
      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      )}
      <link rel="canonical" href={canonical} />

      {/* hreflang */}
      {pageHreflangs.map((h) => (
        <link key={h.lang} rel="alternate" hrefLang={h.lang} href={h.href} />
      ))}

      {/* Geo / Regional tags for Local SEO */}
      <meta name="geo.region" content="EG" />
      <meta name="geo.placename" content="Cairo" />
      <meta httpEquiv="content-language" content={isArabic ? 'ar' : 'en'} />

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={translatedDesc} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={pageLocale} />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={translatedDesc} />
      <meta name="twitter:image" content={image} />

      {/* JSON-LD Schemas */}
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  );
}
