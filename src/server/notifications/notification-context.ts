/**
 * Shared context enrichment for notification bodies.
 *
 * Fetches station name, reserved time slot and amount from an entry ID
 * in a single JOIN query, then appends a formatted detail line to a body string.
 *
 * Returns gracefully (all fields null) when the entryId does not correspond
 * to a reservation row — e.g. for support-ticket or tip notifications whose
 * entryId is not a reservations.id.
 */
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { reservations, stations, timeSlots } from '@/lib/db/schema';
import { getContextLabels } from './notification-messages';

export interface NotificationContext {
  stationName: string | null;
  slotTime: string | null;
  amount: string | null;
}

const APP_TZ = 'America/Toronto';

function formatSlotDate(date: Date, locale: string): string {
  const localeTag = locale === 'en' ? 'en-US' : 'fr-CA';
  return new Intl.DateTimeFormat(localeTag, {
    timeZone: APP_TZ,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date).replace(',', ' à');
}

/**
 * Returns enrichment data for a reservation entry in one DB round-trip,
 * formatting the time slot in the specified locale.
 * All fields are null when the entry is not found or has no time slot.
 */
export async function fetchNotificationContextWithLocale(
  entryId: string,
  locale: string,
): Promise<NotificationContext> {
  try {
    const [row] = await db
      .select({
        stationName: stations.name,
        slotStart: timeSlots.start_time,
        amount: reservations.amount_paid,
      })
      .from(reservations)
      .leftJoin(stations, eq(stations.id, reservations.station_id))
      .leftJoin(timeSlots, eq(timeSlots.id, reservations.time_slot_id))
      .where(eq(reservations.id, entryId))
      .limit(1);

    if (!row) {
      console.warn('[NOTIF_CTX] No reservation row found for entryId:', entryId);
      return { stationName: null, slotTime: null, amount: null };
    }

    console.log('[NOTIF_CTX] row:', { stationName: row.stationName, slotStart: row.slotStart, amount: row.amount });

    return {
      stationName: row.stationName ?? null,
      slotTime: row.slotStart ? formatSlotDate(row.slotStart, locale) : null,
      amount: row.amount != null ? `${parseFloat(row.amount).toFixed(2)} $` : null,
    };
  } catch (err) {
    console.error('[NOTIF_CTX] fetchNotificationContext failed for entryId:', entryId, err instanceof Error ? err.message : String(err));
    return { stationName: null, slotTime: null, amount: null };
  }
}

/**
 * Appends a compact detail line to a notification body string.
 *
 * Uses the provided locale to select context labels (Station, Créneau/Time slot, Montant/Amount).
 * Only includes fields that are non-null. Returns the original body unchanged
 * if no context is available.
 *
 * Example output (fr):
 *   "Votre réservation est confirmée. À bientôt !\n
 *    Station : Maple Shine Car Wash · Créneau : 22 juin 2026 à 09:30 · Montant : 20.00 $"
 *
 * Example output (en):
 *   "Your reservation is confirmed. See you soon!\n
 *    Station : Maple Shine Car Wash · Time slot : June 22, 2026 at 09:30 · Amount : 20.00 $"
 */
export function appendContextToBody(body: string, ctx: NotificationContext, locale: string = 'fr'): string {
  const labels = getContextLabels(locale);
  const parts: string[] = [];
  if (ctx.stationName) parts.push(`${labels.station} : ${ctx.stationName}`);
  if (ctx.slotTime) parts.push(`${labels.slot} : ${ctx.slotTime}`);
  if (ctx.amount) parts.push(`${labels.amount} : ${ctx.amount}`);
  if (!parts.length) return body;
  return `${body}\n${parts.join(' · ')}`;
}
