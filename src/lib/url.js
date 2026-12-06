/**
 * Shared URL, Asset Path, and Formatting Helpers
 */

export function assetUrl(path) {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = import.meta.env.BASE_URL || '/';
  const normalized = trimmed.replace(/^\/+/, '');
  return `${base}${normalized}`;
}

export function getSafeUrl(value, allowRelative = false) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const url = value.trim();

  if (allowRelative && /^(\/|\.\/|assets\/)/i.test(url) && !url.startsWith('//')) {
    return assetUrl(url.replace(/^\.\//, ''));
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? url : '';
  } catch {
    return '';
  }
}

export function validateWebUrl(value, label, allowRelative = false) {
  if (!value) return;
  if (allowRelative && /^(\/|\.\/|assets\/)/i.test(value) && !value.startsWith('//')) return;

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${label} must be a valid HTTP or HTTPS URL.`);
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`${label} must use HTTP or HTTPS.`);
  }
}

export function getInitials(name) {
  if (!name) return 'ED';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
