/**
 * Prefix an internal route with Astro's configured BASE_URL so links work
 * seamlessly on GitHub Pages (/vetanmeter/...), Cloudflare Pages (/...), or a custom domain.
 */
export function withBase(path: string): string {
  const base = (import.meta.env?.BASE_URL ?? '/').replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (!base || base === '/') return clean;
  if (clean === '/') return `${base}/`;
  return `${base}${clean}`;
}
