/**
 * Resolves static asset paths (`/assets/...` and `/src/assets/...`) against Vite's
 * configured base path so they work both at root (`./`) and on GitHub Pages
 * subpaths such as `/Paket-Sinau-Trimapel/`.
 *
 * External URLs (`http://`, `https://`, `data:`, `blob:`, protocol-relative `//`)
 * are returned unchanged.
 */
export function resolveAssetUrl(
  rawUrl: string | null | undefined,
  baseOverride?: string
): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  if (
    /^(https?:\/\/|data:|blob:|\/\/)/i.test(trimmed) ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../')
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    const rawBase =
      baseOverride ??
      ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './');
    const normalizedBase = normalizeBasePath(rawBase);
    return `${normalizedBase}${trimmed.slice(1)}`;
  }

  return trimmed;
}

function normalizeBasePath(base: string): string {
  const trimmed = base.trim();
  if (!trimmed || trimmed === '.' || trimmed === './') {
    return './';
  }
  return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}
