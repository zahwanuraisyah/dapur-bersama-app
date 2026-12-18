export const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.max(1, Math.floor(diff / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function simpleHash(value: string) {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  return `demo-${(hash >>> 0).toString(16)}`;
}

/**
 * Validate a post-login redirect target. Only internal app paths are
 * accepted, so a crafted link can never bounce the user outside the app
 * or back into the auth screens.
 */
export function safeRedirectPath(value: unknown): string {
  if (typeof value !== 'string') return '/(tabs)';
  const path = value.trim();
  if (
    !path.startsWith('/') ||
    path.startsWith('//') ||
    path.includes('://') ||
    path.includes('\\') ||
    path.length > 200 ||
    path === '/login' ||
    path === '/register' ||
    path.startsWith('/login?') ||
    path.startsWith('/register?')
  ) {
    return '/(tabs)';
  }
  return path;
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
