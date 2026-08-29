/**
 * In-app notifications pushed to the station owner's feed when client-side
 * actions create or impact an entry. Distinct from `notifyEntry` which targets
 * the client via push (FCM); this layer drives `user_notifications` and is
 * surfaced in the station dashboard's notifications panel.
 *
 * All inserts are best-effort: a failed notification must never abort the
 * underlying entry creation - we log and swallow.
 */

import { findStationById, getNotificationPrefs } from '@/server/station/station-repository';
import { insertUserNotification } from './user-notifications-repository';
import { getUserLocale } from './user-locale-service';

type StationFeedKind =
  | 'queue_new'
  | 'reservation_new'
  | 'reservation_cancelled_by_client'
  | 'queue_cancelled_by_client'
  | 'queue_upgraded_to_reservation'
  | 'delay_request'
  | 'station_promo_enrollment';

/** Dynamic data injected into body templates. */
type StationFeedArgs = {
  clientName: string;
  startsAt?: Date;
  createdAt?: Date;
  message?: string;
  amount?: string;
};

interface NotifyStationParams {
  stationId: string;
  entryId: string;
  kind: StationFeedKind;
  args: StationFeedArgs;
}

const KIND_TO_PREF: Record<StationFeedKind, string> = {
  queue_new: 'queue_new',
  reservation_new: 'reservation_new',
  reservation_cancelled_by_client: 'cancellations',
  queue_cancelled_by_client: 'cancellations',
  queue_upgraded_to_reservation: 'reservation_new',
  /* Reuse the cancellations preference: clients running late falls under the
   * same "schedule disruption" bucket from the merchant's point of view. */
  delay_request: 'cancellations',
  station_promo_enrollment: 'reservation_new',
};

/** Format a date to a human-readable short string in the given locale. */
function formatDateTime(d: Date, locale: string): string {
  return d.toLocaleDateString(locale === 'en' ? 'en-CA' : 'fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ---- Bilingual titles ----

const STATION_FEED_TITLES_FR: Record<StationFeedKind, string> = {
  queue_new: 'Nouveau client en file',
  reservation_new: 'Nouvelle réservation',
  reservation_cancelled_by_client: 'Réservation annulée',
  queue_cancelled_by_client: "File d'attente annulée",
  queue_upgraded_to_reservation: 'Conversion file → réservation',
  delay_request: 'Demande de retard',
  station_promo_enrollment: 'Nouveau client via votre QR promo',
};

const STATION_FEED_TITLES_EN: Record<StationFeedKind, string> = {
  queue_new: 'New client in queue',
  reservation_new: 'New reservation',
  reservation_cancelled_by_client: 'Reservation cancelled',
  queue_cancelled_by_client: 'Queue spot cancelled',
  queue_upgraded_to_reservation: 'Queue → reservation upgrade',
  delay_request: 'Delay request',
  station_promo_enrollment: 'New client via promo QR',
};

export function getStationFeedTitles(locale: string): Record<StationFeedKind, string> {
  return locale === 'en' ? STATION_FEED_TITLES_EN : STATION_FEED_TITLES_FR;
}

// ---- Bilingual body patterns (template functions) ----

type BodyPatternFn = (args: StationFeedArgs, locale: string) => string;

const STATION_FEED_BODY_PATTERNS_FR: Record<StationFeedKind, BodyPatternFn> = {
  reservation_cancelled_by_client: ({ clientName, startsAt, amount }, locale) =>
    `${clientName} a annulé sa réservation${startsAt ? ` du ${formatDateTime(startsAt, locale)}` : ''}${amount ? ` (${amount} $)` : ''}.`,
  queue_cancelled_by_client: ({ clientName, createdAt, amount }, locale) =>
    `${clientName} a annulé sa place en file${createdAt ? ` (ajoutée le ${formatDateTime(createdAt, locale)})` : ''}${amount ? ` (${amount} $)` : ''}.`,
  queue_new: ({ clientName, createdAt, amount }, locale) =>
    `${clientName} a rejoint la file d'attente${createdAt ? ` le ${formatDateTime(createdAt, locale)}` : ''}${amount ? ` (${amount} $)` : ''}.`,
  queue_upgraded_to_reservation: ({ clientName, startsAt, amount }, locale) =>
    `${clientName} a converti sa place en réservation${startsAt ? ` pour le ${formatDateTime(startsAt, locale)}` : ''}${amount ? ` (${amount} $)` : ''}.`,
  reservation_new: ({ clientName, startsAt, amount }, locale) =>
    `${clientName} a réservé un créneau${startsAt ? ` pour le ${formatDateTime(startsAt, locale)}` : ''}${amount ? ` (${amount} $)` : ''}.`,
  delay_request: ({ clientName, message }) =>
    message && message.trim().length > 0
      ? `Message du client : ${message.trim().slice(0, 200)}`
      : `${clientName} signale un retard pour sa réservation.`,
  station_promo_enrollment: ({ clientName }) =>
    `${clientName} vient de rejoindre Hurryline grâce à votre QR promotionnel.`,
};

const STATION_FEED_BODY_PATTERNS_EN: Record<StationFeedKind, BodyPatternFn> = {
  reservation_cancelled_by_client: ({ clientName, startsAt, amount }, locale) =>
    `${clientName} cancelled their reservation${startsAt ? ` for ${formatDateTime(startsAt, locale)}` : ''}${amount ? ` (${amount} $)` : ''}.`,
  queue_cancelled_by_client: ({ clientName, createdAt, amount }, locale) =>
    `${clientName} cancelled their queue spot${createdAt ? ` (added on ${formatDateTime(createdAt, locale)})` : ''}${amount ? ` (${amount} $)` : ''}.`,
  queue_new: ({ clientName, createdAt, amount }, locale) =>
    `${clientName} joined the queue${createdAt ? ` on ${formatDateTime(createdAt, locale)}` : ''}${amount ? ` (${amount} $)` : ''}.`,
  queue_upgraded_to_reservation: ({ clientName, startsAt, amount }, locale) =>
    `${clientName} upgraded their queue spot to a reservation${startsAt ? ` for ${formatDateTime(startsAt, locale)}` : ''}${amount ? ` (${amount} $)` : ''}.`,
  reservation_new: ({ clientName, startsAt, amount }, locale) =>
    `${clientName} booked a slot${startsAt ? ` for ${formatDateTime(startsAt, locale)}` : ''}${amount ? ` (${amount} $)` : ''}.`,
  delay_request: ({ clientName, message }) =>
    message && message.trim().length > 0
      ? `Client message: ${message.trim().slice(0, 200)}`
      : `${clientName} is signaling a delay for their reservation.`,
  station_promo_enrollment: ({ clientName }) =>
    `${clientName} just joined Hurryline through your promotional QR.`,
};

/**
 * Inserts a `user_notifications` row addressed to the station owner. Always
 * resolves: failures are logged but never thrown so the calling transaction
 * stays committed.
 * Locale is resolved from the DB for the station owner (recipient).
 */
export async function notifyStationFeed(params: NotifyStationParams): Promise<void> {
  try {
    const [station, prefs] = await Promise.all([
      findStationById(params.stationId),
      getNotificationPrefs(params.stationId),
    ]);
    if (!station?.user_id) return;
    // Deny-by-default: an unknown kind has no mapped preference key, so we should
    // not deliver the notification rather than silently bypass user settings.
    const prefKey = KIND_TO_PREF[params.kind];
    if (!prefKey) return;
    if (prefs && prefs[prefKey] === false) return;

    const locale = await getUserLocale(station.user_id);
    const titles = getStationFeedTitles(locale);
    const bodyFn = locale === 'en'
      ? STATION_FEED_BODY_PATTERNS_EN[params.kind]
      : STATION_FEED_BODY_PATTERNS_FR[params.kind];
    const body = bodyFn(params.args, locale);

    /* Delay requests have a dedicated review page; everything else points back
     * to the dashboard summary. */
    const actionUrl = params.kind === 'delay_request' ? '/station/delays' : '/station/dashboard';
    await insertUserNotification({
      user_id: station.user_id,
      kind: params.kind,
      title: titles[params.kind],
      body,
      action_url: actionUrl,
      payload: { entry_id: params.entryId, station_id: params.stationId },
    });
  } catch (e) {
    console.error('[STATION_FEED] Failed to insert station notification', {
      stationId: params.stationId,
      entryId: params.entryId,
      kind: params.kind,
      error: e instanceof Error ? e.message : String(e),
    });
  }
}


/**
 * Notifies the station owner that a new client joined the platform through their
 * promo QR. Not tied to an entry (the client just registered), so it bypasses the
 * entry-centric feed and writes directly to the owner's notification feed.
 * Best-effort: failures are logged and swallowed so registration never aborts.
 */
export async function notifyStationPromoEnrollment(
  stationId: string,
  clientName: string,
): Promise<void> {
  try {
    const station = await findStationById(stationId);
    if (!station?.user_id) return;
    const locale = await getUserLocale(station.user_id);
    const titles = getStationFeedTitles(locale);
    const bodyFn = locale === 'en'
      ? STATION_FEED_BODY_PATTERNS_EN.station_promo_enrollment
      : STATION_FEED_BODY_PATTERNS_FR.station_promo_enrollment;
    await insertUserNotification({
      user_id: station.user_id,
      kind: 'promo_new_client',
      title: titles.station_promo_enrollment,
      body: bodyFn({ clientName }, locale),
      action_url: '/station/qr',
      payload: { station_id: stationId },
    });
  } catch (e) {
    console.error('[STATION_FEED] Failed to insert promo enrollment notification', {
      stationId,
      error: e instanceof Error ? e.message : String(e),
    });
  }
}
