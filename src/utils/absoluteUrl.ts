export const SITE_URL = 'https://www.aura-perfumes.online';

/** Turn a root-relative or protocol-relative asset into an absolute URL. */
export function absoluteUrl(value?: string | null, fallback = `${SITE_URL}/og-image.jpg`): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  return `${SITE_URL}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}
