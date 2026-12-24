/** Prefix an internal path with Astro's BASE_URL without producing `//`. */
export function withBase(path = '/'): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  if (!path || path === '/') {
    return base;
  }

  const hashIndex = path.indexOf('#');
  const pathname = hashIndex === -1 ? path : path.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : path.slice(hashIndex);
  const trimmed = pathname.replace(/^\/+/, '');
  return `${base}${trimmed}${hash}`;
}

/** Resolve a local asset or root-relative path; leave absolute URLs unchanged. */
export function withBaseAsset(src: string): string {
  if (!src) return src;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(src)) return src;
  return withBase(src.startsWith('/') ? src : `/${src}`);
}

export function absoluteUrl(path: string, site: URL | string): string {
  return new URL(withBase(path), site).href;
}
