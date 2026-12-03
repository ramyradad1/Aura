import { Helmet } from 'react-helmet-async';
import { useTranslation } from '../context/TranslationContext';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
import { Helmet } from 'react-helmet-async';
import { useTranslation } from '../context/TranslationContext';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  noindex?: boolean;
  schema?: object | object[];
  canonicalUrl?: string;
}

const SITE_NAME = 'Aura Perfumes';
const DEFAULT_DESCRIPTION = 'Aura Perfumes — متجر عطور مستوحاة من أشهر الماركات العالمية بجودة عالية وثبات يدوم. عطور رجالية ونسائية بأسعار مناسبة وشحن سريع لمصر.';
const DEFAULT_IMAGE = 'https://www.aura-perfumes.online/og-image.jpg';
const BASE_URL = 'https://www.aura-perfumes.online';

export default function SEOHead({
  title,
  description = DEFAULT_DESCRIPTION,
  keywords,
  ogImage = DEFAULT_IMAGE,
  ogUrl,
  ogType = 'website',
  noindex = false,
  schema,
  canonicalUrl,
}: SEOHeadProps) {
  const { t, language } = useTranslation();

  const translatedTitle = title ? t(title) : undefined;
  const translatedDesc = t(description);
  const defaultTitleSuffix = t('عطور مستوحاة بجودة عالمية وثبات عالي');

  const fullTitle = translatedTitle ? `${translatedTitle} | ${SITE_NAME}` : `${SITE_NAME} | ${defaultTitleSuffix}`;
  const fullUrl = ogUrl ? `${BASE_URL}${ogUrl}` : `${BASE_URL}/`;
  const canonical = canonicalUrl ? `${BASE_URL}${canonicalUrl}` : fullUrl;

  const schemas = schema ? (Array.isArray(schema) ? schema : [schema]) : [];
  const isArabic = language === 'ar';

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
      <link rel="alternate" hrefLang="ar-EG" href={canonical} />
      <link rel="alternate" hrefLang="ar" href={canonical} />
      <link rel="alternate" hrefLang="x-default" href={canonical} />

      {/* Geo / Regional tags for Local SEO */}
      <meta name="geo.region" content="EG" />
      <meta name="geo.placename" content="Cairo" />
      <meta httpEquiv="content-language" content={isArabic ? 'ar' : 'en'} />

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={translatedDesc} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:locale" content={isArabic ? 'ar_EG' : 'en_US'} />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={translatedDesc} />
      <meta name="twitter:image" content={ogImage} />

      {/* JSON-LD Schemas */}
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  );
}
