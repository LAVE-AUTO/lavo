/**
 * PATCH /api/v1/me/locale
 * Updates the authenticated user's preferred locale for notifications and emails.
 *
 * Body: { locale: 'fr' | 'en' }
 * Auth: required (any role)
 *
 * Returns 200 { ok: true, locale } on success.
 */
import { requireRole } from '@/lib/require-role';
import { successResponse, error400 } from '@/lib/responses';
import { ApiCode } from '@/types/api-codes';
import { setUserLocale, type SupportedLocale } from '@/server/notifications/user-locale-service';
import { applyNoStoreHeaders } from '@/lib/response-headers';
import type { NextResponse } from 'next/server';

const VALID_LOCALES: readonly SupportedLocale[] = ['fr', 'en'];

export async function PATCH(request: Request): Promise<NextResponse> {
  const auth = await requireRole(request, 'client', 'station', 'admin');
  if (auth instanceof Response) return applyNoStoreHeaders(auth as NextResponse);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return applyNoStoreHeaders(error400('Invalid JSON body', ApiCode.VALIDATION_FAILED));
  }

  const locale = (body as { locale?: unknown })?.locale;
  if (typeof locale !== 'string' || !VALID_LOCALES.includes(locale as SupportedLocale)) {
    return applyNoStoreHeaders(
      error400('locale must be "fr" or "en"', ApiCode.VALIDATION_FAILED)
    );
  }

  await setUserLocale(auth.sub, locale as SupportedLocale);

  return applyNoStoreHeaders(successResponse({ ok: true, locale }));
}
