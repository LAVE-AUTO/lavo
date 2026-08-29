/**
 * User locale service: reads and writes the per-user locale preference.
 * Used by all notification dispatchers to resolve the recipient's language
 * from the database instead of the NEXT_LOCALE cookie.
 *
 * L1 in-memory cache avoids N+1 queries when dispatching batch notifications.
 * TTL: 5 minutes; invalidated immediately on setUserLocale.
 */

import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export type SupportedLocale = 'fr' | 'en';

const localeCache = new Map<string, { locale: SupportedLocale; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX_ENTRIES = 10_000;

/**
 * Returns the preferred locale for the given user.
 * Reads from an in-memory cache first; falls back to a DB query.
 * Defaults to 'fr' when the stored value is missing or unsupported.
 */
export async function getUserLocale(userId: string): Promise<SupportedLocale> {
  const now = Date.now();
  const cached = localeCache.get(userId);
  if (cached && cached.expiresAt > now) {
    return cached.locale;
  }

  const row = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { locale: true },
  });

  const locale: SupportedLocale = row?.locale === 'en' ? 'en' : 'fr';

  // Evict expired entries when the cache reaches its max size to prevent
  // unbounded memory growth on long-running servers.
  if (localeCache.size >= CACHE_MAX_ENTRIES) {
    for (const [key, entry] of localeCache) {
      if (entry.expiresAt <= now) localeCache.delete(key);
    }
    // If no expired entries were found, skip caching this lookup to prevent
    // the map from growing past the limit. The next call will re-query the DB.
    if (localeCache.size >= CACHE_MAX_ENTRIES) {
      return locale;
    }
  }

  localeCache.set(userId, { locale, expiresAt: now + CACHE_TTL_MS });
  return locale;
}

/**
 * Updates the preferred locale for the given user and invalidates the cache.
 */
export async function setUserLocale(userId: string, locale: SupportedLocale): Promise<void> {
  await db.update(users).set({ locale, updated_at: new Date() }).where(eq(users.id, userId));
  localeCache.delete(userId);
}

/**
 * Explicitly invalidates the cached locale for a user.
 * Called after setUserLocale; exposed for testability.
 */
export function invalidateLocaleCache(userId: string): void {
  localeCache.delete(userId);
}
