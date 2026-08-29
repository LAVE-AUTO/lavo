import { cookies } from 'next/headers';

/**
 * Extracts the locale from the cookie header string set by next-intl middleware.
 * Falls back to 'fr' (the default routing locale) when the cookie is absent or invalid.
 */
export function resolveLocale(cookieHeader: string | null): string {
  if (!cookieHeader) return 'fr';
  const match = cookieHeader.match(/NEXT_LOCALE=(fr|en)/);
  return match?.[1] ?? 'fr';
}

/**
 * Resolves the user locale from the NEXT_LOCALE cookie in the current request.
 * Intended for server actions and route handlers where the cookie store is accessible.
 * Falls back to 'fr' if the cookie is missing or the cookie store cannot be read.
 */
export async function resolveLocaleFromCookies(): Promise<string> {
  try {
    const cookieStore = await cookies();
    return resolveLocale(cookieStore.get('NEXT_LOCALE')?.value ?? null);
  } catch {
    return 'fr';
  }
}
