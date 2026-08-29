/**
 * Notification services (email, push, cron events).
 * Push notifications are dispatched via fcm-service (stub until Firebase is configured).
 * Used by reservation, queue, reminder, and pick flows.
 */

import { sendPushNotification } from './fcm-service';
import { getPushMessages, minutesToHumanEnglish, minutesToHumanFrench } from './notification-messages';
import { resolveLocaleFromCookies } from './resolve-locale';

export type NotifyEntryParams = {
  entryId: string;
  userId: string;
  stationId?: string;
  type:
    | 'reservation_created'
    | 'reservation_confirmed'
    | 'payment_failed'
    | 'queue_joined'
    | 'moved_to_queue'
    | 'entry_cancelled'
    | 'reservation_cancelled'
    | 'invitation_to_rate'
    | 'reservation_reminder_5h'
    | 'reservation_reminder_30min'
    | 'reservation_reminder_24h'
    | 'reservation_reminder_2h'
    | 'reservation_reminder_1h'
    | 'service_started'
    | 'service_completed'
    | 'client_late'
    | 'queue_pick'
    | 'queue_position_changed'
    | 'reservation_rescheduled'
    | 'reschedule_station_notified'
    | 'delay_request_received'
    | 'delay_accepted'
    | 'delay_refused'
    | 'support_ticket_created'
    | 'support_message_received'
    | 'tip_received'
    | 'tip_sent'
    | 'extra_time_delay'
    | 'slot_beyond_closing'
    | 'queue_cancelled_by_client'
    | 'queue_no_show';
  payload?: Record<string, unknown>;
  reminderMinutes?: number;
  /** User locale for bilingual push messages (defaults to 'fr'). */
  locale?: string;
};

function buildReminderTitle(kind: 'reservation_reminder_5h' | 'reservation_reminder_30min', minutes: number, locale: string): string {
  if (locale === 'en') {
    const human = minutesToHumanEnglish(minutes);
    if (kind === 'reservation_reminder_30min') {
      return `Your appointment is in ${human}`;
    }
    return `Reminder: reservation in ${human}`;
  }
  // French (default)
  const human = minutesToHumanFrench(minutes);
  if (kind === 'reservation_reminder_30min') {
    return `Votre rendez-vous est dans ${human}`;
  }
  return `Rappel : réservation dans ${human}`;
}


/**
 * Sends a push notification for an entry event via FCM and logs the intent.
 * Messages are resolved via the bilingual message table, keyed by locale.
 * When locale is not provided, it is auto-resolved from the NEXT_LOCALE cookie.
 */
export async function notifyEntry(params: NotifyEntryParams): Promise<void> {
  let locale = params.locale;
  if (!locale) {
    locale = await resolveLocaleFromCookies();
  }
  const messages = getPushMessages(locale);
  let title: string | undefined;
  let body: string | undefined;

  if (
    params.reminderMinutes != null &&
    (params.type === 'reservation_reminder_5h' || params.type === 'reservation_reminder_30min')
  ) {
    title = buildReminderTitle(params.type, params.reminderMinutes, locale);
    body = messages[params.type].body;
  } else {
    const message = messages[params.type];
    if (message) {
      title = message.title;
      body = message.body;
    }
  }

  if (title && body) {
    await sendPushNotification(params.userId, {
      title,
      body,
      data: {
        entry_id: params.entryId,
        ...(params.stationId && { station_id: params.stationId }),
        type: params.type,
      },
    });
  }
}


