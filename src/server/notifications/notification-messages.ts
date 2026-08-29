/**
 * Centralised bilingual notification messages for push (FCM), client feed
 * (in-app), admin feed, context labels, and escrow notifications.
 *
 * PUSH_MESSAGES: push notification titles and bodies (used by notifyEntry).
 * FEED_TITLES: client feed notification titles (used by notifyClientFeed).
 * FEED_BODIES: client feed notification bodies (used by notifyClientFeed).
 * CONTEXT_LABELS: labels appended to notification bodies by appendContextToBody.
 * ADMIN_EVENTS: admin notification event specs (used by notifyAdminEvent).
 * ESCROW_MESSAGES: escrow-specific push messages for station and admin.
 *
 * All lookup functions default to French when the locale is not recognised.
 */

import type { NotifyEntryParams } from './notification-service';
import type { ClientFeedKind } from './client-feed-notifications';
import type { AdminNotificationEventType } from './admin-notification-service';

// ---- Push messages (English original + French translation) ----

type PushMessage = { title: string; body: string };

const PUSH_EN: Record<NotifyEntryParams['type'], PushMessage> = {
  reservation_created: { title: 'Reservation confirmed', body: 'Your booking has been registered. Complete payment to confirm.' },
  reservation_confirmed: { title: 'Payment received', body: 'Your reservation is confirmed. See you soon!' },
  payment_failed: { title: 'Payment failed', body: 'Your payment could not be processed. Please try again.' },
  queue_joined: { title: 'You joined the queue', body: 'You are in the walk-in queue. We will notify you when it is your turn.' },
  moved_to_queue: { title: 'Moved to walk-in queue', body: 'Your reservation time has passed. You have been placed at the front of the walk-in queue.' },
  entry_cancelled: { title: 'Booking cancelled', body: 'Your booking has been cancelled.' },
  reservation_cancelled: { title: 'Reservation cancelled', body: 'Your reservation has been cancelled and a refund has been initiated.' },
  invitation_to_rate: { title: 'How was your experience?', body: 'Rate your last visit to help us improve.' },
  reservation_reminder_5h: { title: 'Reminder: upcoming reservation', body: 'Do not forget to confirm your presence 30 minutes before your appointment.' },
  reservation_reminder_30min: { title: 'Reminder: upcoming reservation', body: 'Please confirm your presence now so your slot is kept.' },
  reservation_reminder_24h: { title: 'Reminder: reservation tomorrow', body: 'You have a reservation scheduled for tomorrow. Get ready!' },
  reservation_reminder_2h: { title: 'Reminder: reservation in 2 hours', body: 'Your appointment is coming up in 2 hours. Do not forget!' },
  reservation_reminder_1h: { title: 'Reminder: reservation in 1 hour', body: 'Your appointment is in 1 hour. Please head over soon.' },
  service_started: { title: 'Service started', body: 'Your car wash has begun. We will notify you when it is complete.' },
  service_completed: { title: 'Service complete', body: 'Your car wash is done! Come pick up your vehicle.' },
  client_late: { title: 'You have been moved to the walk-in queue', body: 'Your reservation window has passed. You are now at the front of the walk-in queue.' },
  queue_pick: { title: 'It is your turn!', body: 'The station is ready for you. Please proceed to the wash bay.' },
  queue_position_changed: { title: 'Queue update', body: 'Your position in the queue has been updated.' },
  reservation_rescheduled: { title: 'Reservation rescheduled', body: 'Your reservation has been moved to a new time slot.' },
  reschedule_station_notified: { title: 'Reservation rescheduled', body: 'A client has rescheduled their reservation to a new time slot.' },
  delay_request_received: { title: 'Delay request received', body: 'A client has signaled they will be late for their reservation.' },
  delay_accepted: { title: 'Delay accepted', body: 'The station has accepted your late arrival. Please proceed as soon as possible.' },
  delay_refused: { title: 'Delay refused', body: 'The station cannot accommodate your late arrival. Please proceed to your appointment on time.' },
  support_ticket_created: { title: 'Support ticket created', body: 'Your request has been registered successfully.' },
  support_message_received: { title: 'New support message', body: 'You have received a reply to your support ticket.' },
  tip_received: { title: 'Tip received', body: 'A client has left you a tip for their recent service.' },
  tip_sent: { title: 'Tip sent', body: 'Your tip has been sent successfully. Thank you!' },
  extra_time_delay: { title: 'Appointment delayed', body: 'Your appointment has been delayed. Please check the app for your updated time.' },
  slot_beyond_closing: { title: 'Appointment moved past closing time', body: 'Due to a service overrun, your slot now falls outside station hours. You may cancel for a full refund or keep your appointment - the station will accommodate you.' },
  queue_cancelled_by_client: { title: 'Queue booking cancelled', body: 'You have cancelled your place in the queue. A cancellation fee has been applied.' },
  queue_no_show: { title: 'No-show: booking cancelled', body: 'Your queue booking has been cancelled because the station has closed for the day. A cancellation fee has been applied.' },
};

const PUSH_FR: Record<NotifyEntryParams['type'], PushMessage> = {
  reservation_created: { title: 'Réservation créée', body: 'Votre réservation a été enregistrée. Complétez le paiement pour confirmer.' },
  reservation_confirmed: { title: 'Paiement reçu', body: 'Votre réservation est confirmée. À bientôt !' },
  payment_failed: { title: 'Paiement échoué', body: 'Votre paiement n\'a pas pu être traité. Veuillez réessayer.' },
  queue_joined: { title: 'File d\'attente rejointe', body: 'Vous êtes dans la file d\'attente. Nous vous notifierons quand ce sera votre tour.' },
  moved_to_queue: { title: 'Déplacé en file d\'attente', body: 'Votre créneau de réservation est dépassé. Vous avez été placé en tête de la file d\'attente.' },
  entry_cancelled: { title: 'Réservation annulée', body: 'Votre réservation a été annulée.' },
  reservation_cancelled: { title: 'Réservation annulée', body: 'Votre réservation a été annulée et un remboursement a été initié.' },
  invitation_to_rate: { title: 'Donnez votre avis', body: 'Évaluez votre dernière visite pour nous aider à nous améliorer.' },
  reservation_reminder_5h: { title: 'Rappel : réservation dans 5 heures', body: 'N\'oubliez pas de confirmer votre présence 30 minutes avant votre rendez-vous.' },
  reservation_reminder_30min: { title: 'Rappel : réservation dans 30 minutes', body: 'Veuillez confirmer votre présence maintenant pour conserver votre créneau.' },
  reservation_reminder_24h: { title: 'Rappel : réservation demain', body: 'Vous avez une réservation prévue pour demain. Préparez-vous !' },
  reservation_reminder_2h: { title: 'Rappel : réservation dans 2 heures', body: 'Votre rendez-vous est dans 2 heures. N\'oubliez pas !' },
  reservation_reminder_1h: { title: 'Rappel : réservation dans 1 heure', body: 'Votre rendez-vous est dans 1 heure. Veuillez vous y rendre rapidement.' },
  service_started: { title: 'Service démarré', body: 'Votre lavage a commencé. Vous serez notifié quand il sera terminé.' },
  service_completed: { title: 'Service terminé', body: 'Votre lavage est terminé ! Venez récupérer votre véhicule.' },
  client_late: { title: 'Déplacé en file d\'attente', body: 'Votre créneau de réservation est dépassé. Vous êtes maintenant en tête de la file d\'attente.' },
  queue_pick: { title: 'C\'est votre tour !', body: 'La station est prête pour vous. Veuillez vous rendre à la zone de lavage.' },
  queue_position_changed: { title: 'Position mise à jour', body: 'Votre position dans la file d\'attente a été mise à jour.' },
  reservation_rescheduled: { title: 'Réservation replanifiée', body: 'Votre réservation a été déplacée vers un nouveau créneau.' },
  reschedule_station_notified: { title: 'Réservation replanifiée', body: 'Un client a replanifié sa réservation à un nouveau créneau.' },
  delay_request_received: { title: 'Demande de retard reçue', body: 'Un client a signalé qu\'il sera en retard pour sa réservation.' },
  delay_accepted: { title: 'Retard accepté', body: 'La station a accepté votre arrivée en retard. Veuillez vous présenter dès que possible.' },
  delay_refused: { title: 'Retard refusé', body: 'La station ne peut pas accueillir votre arrivée en retard. Veuillez vous présenter à l\'heure prévue.' },
  support_ticket_created: { title: 'Ticket de support créé', body: 'Votre demande a été enregistrée avec succès.' },
  support_message_received: { title: 'Nouveau message de support', body: 'Vous avez reçu une réponse à votre ticket de support.' },
  tip_received: { title: 'Pourboire reçu', body: 'Un client vous a laissé un pourboire pour son dernier service.' },
  tip_sent: { title: 'Pourboire envoyé', body: 'Votre pourboire a bien été envoyé. Merci !' },
  extra_time_delay: { title: 'Retard de rendez-vous', body: 'Votre rendez-vous a été décalé. Veuillez vérifier l\'application pour l\'heure mise à jour.' },
  slot_beyond_closing: { title: 'Créneau dépassant la fermeture', body: 'En raison d\'un dépassement de service, votre créneau dépasse désormais les heures d\'ouverture. Vous pouvez annuler pour un remboursement complet ou conserver votre rendez-vous - la station vous accueillera.' },
  queue_cancelled_by_client: { title: 'File d\'attente annulée', body: 'Vous avez annulé votre place dans la file d\'attente. Des frais d\'annulation ont été appliqués.' },
  queue_no_show: { title: 'Absence : réservation annulée', body: 'Votre réservation en file d\'attente a été annulée car la station a fermé pour la journée. Des frais d\'annulation ont été appliqués.' },
};

const PUSH_BY_LOCALE: Record<'en' | 'fr', Record<NotifyEntryParams['type'], PushMessage>> = {
  en: PUSH_EN,
  fr: PUSH_FR,
};

// ---- Feed titles (French original + English translation) ----

const FEED_TITLES_FR: Record<ClientFeedKind, string> = {
  reservation_created:       'Réservation créée',
  reservation_confirmed:     'Paiement reçu',
  payment_failed:            'Paiement échoué',
  queue_joined:              "File d'attente rejointe",
  moved_to_queue:            "Déplacé en file d'attente",
  entry_cancelled:           'Réservation annulée',
  reservation_cancelled:     'Réservation annulée',
  queue_cancelled_by_client: "File d'attente annulée",
  queue_no_show:             'Absence : réservation annulée',
  service_started:           'Service démarré',
  service_completed:         'Service terminé',
  client_late:               "Déplacé en file d'attente",
  queue_pick:                "C'est votre tour !",
  queue_position_changed:    'Position mise à jour',
  reservation_rescheduled:   'Réservation replanifiée',
  extra_time_delay:          'Retard de rendez-vous',
  slot_beyond_closing:       'Créneau dépassant la fermeture',
  delay_accepted:            'Retard accepté',
  delay_refused:             'Retard refusé',
  invitation_to_rate:        'Donnez votre avis',
  support_ticket_created:    'Ticket de support créé',
  support_message_received:  'Nouveau message de support',
  tip_sent:                  'Pourboire envoyé',
  reservation_reminder_24h:  'Rappel : réservation demain',
  reservation_reminder_2h:   'Rappel : réservation dans 2 heures',
  reservation_reminder_1h:   'Rappel : réservation dans 1 heure',
  reservation_reminder_5h:   'Rappel : réservation dans 5 heures',
  reservation_reminder_30min:'Rappel : réservation dans 30 minutes',
};

const FEED_TITLES_EN: Record<ClientFeedKind, string> = {
  reservation_created:       'Reservation created',
  reservation_confirmed:     'Payment received',
  payment_failed:            'Payment failed',
  queue_joined:              'Queue joined',
  moved_to_queue:            'Moved to queue',
  entry_cancelled:           'Booking cancelled',
  reservation_cancelled:     'Reservation cancelled',
  queue_cancelled_by_client: 'Queue cancelled',
  queue_no_show:             'No-show: booking cancelled',
  service_started:           'Service started',
  service_completed:         'Service complete',
  client_late:               'Moved to walk-in queue',
  queue_pick:                'It is your turn!',
  queue_position_changed:    'Queue update',
  reservation_rescheduled:   'Reservation rescheduled',
  extra_time_delay:          'Appointment delayed',
  slot_beyond_closing:       'Appointment moved past closing time',
  delay_accepted:            'Delay accepted',
  delay_refused:             'Delay refused',
  invitation_to_rate:        'How was your experience?',
  support_ticket_created:    'Support ticket created',
  support_message_received:  'New support message',
  tip_sent:                  'Tip sent',
  reservation_reminder_24h:  'Reminder: reservation tomorrow',
  reservation_reminder_2h:   'Reminder: reservation in 2 hours',
  reservation_reminder_1h:   'Reminder: reservation in 1 hour',
  reservation_reminder_5h:   'Reminder: upcoming reservation',
  reservation_reminder_30min:'Reminder: upcoming reservation',
};

const FEED_TITLES_BY_LOCALE: Record<'en' | 'fr', Record<ClientFeedKind, string>> = {
  en: FEED_TITLES_EN,
  fr: FEED_TITLES_FR,
};

// ---- Feed bodies (French original from callers + English translation) ----

const FEED_BODIES_FR: Record<ClientFeedKind, string> = {
  reservation_created:       'Votre réservation a été enregistrée. Complétez le paiement pour confirmer.',
  reservation_confirmed:     'Votre réservation est confirmée. À bientôt !',
  payment_failed:            'Votre paiement n\'a pas pu être traité. Veuillez réessayer.',
  queue_joined:              'Vous êtes dans la file d\'attente. Vous serez notifié quand ce sera votre tour.',
  moved_to_queue:            'Votre créneau est passé. Vous avez été placé en tête de file d\'attente.',
  entry_cancelled:           'Votre réservation a été annulée.',
  reservation_cancelled:     'Votre réservation a été annulée et un remboursement a été initié.',
  queue_cancelled_by_client: 'Vous avez annulé votre place dans la file d\'attente.',
  queue_no_show:             'Votre réservation a été annulée car la station a fermé pour la journée.',
  service_started:           'Votre lavage a commencé. Vous serez notifié quand il sera terminé.',
  service_completed:         'Votre lavage est terminé ! Venez récupérer votre véhicule.',
  client_late:               'Votre créneau de réservation est dépassé. Vous avez été placé en tête de la file d\'attente.',
  queue_pick:                'La station est prête pour vous. Rendez-vous à la baie de lavage.',
  queue_position_changed:    'Votre position dans la file d\'attente a été mise à jour.',
  reservation_rescheduled:   'Votre réservation a été déplacée vers un nouveau créneau.',
  extra_time_delay:          'Votre rendez-vous a été décalé. Veuillez vérifier l\'application pour l\'heure mise à jour.',
  slot_beyond_closing:       'Votre créneau dépasse l\'heure de fermeture. Vous pouvez annuler pour un remboursement complet ou conserver votre rendez-vous - la station vous accueillera.',
  delay_accepted:            'La station a accepté votre arrivée tardive. Veuillez vous présenter dès que possible.',
  delay_refused:             'La station ne peut pas accueillir votre arrivée en retard. Veuillez vous présenter à l\'heure prévue.',
  invitation_to_rate:        'Évaluez votre dernière visite pour nous aider à nous améliorer.',
  support_ticket_created:    'Votre demande a été enregistrée avec succès.',
  support_message_received:  'Vous avez reçu une réponse à votre ticket de support.',
  tip_sent:                  'Votre pourboire a bien été envoyé. Merci !',
  reservation_reminder_24h:  'Vous avez une réservation prévue pour demain. Préparez-vous !',
  reservation_reminder_2h:   'Votre rendez-vous est dans 2 heures. N\'oubliez pas !',
  reservation_reminder_1h:   'Votre rendez-vous est dans 1 heure. Veuillez vous y rendre rapidement.',
  reservation_reminder_5h:   'N\'oubliez pas de confirmer votre présence 30 minutes avant votre rendez-vous.',
  reservation_reminder_30min:'Veuillez confirmer votre présence maintenant pour conserver votre créneau.',
};

const FEED_BODIES_EN: Record<ClientFeedKind, string> = {
  reservation_created:       'Your booking has been registered. Complete payment to confirm.',
  reservation_confirmed:     'Your reservation is confirmed. See you soon!',
  payment_failed:            'Your payment could not be processed. Please try again.',
  queue_joined:              'You are in the walk-in queue. We will notify you when it is your turn.',
  moved_to_queue:            'Your reservation time has passed. You have been placed at the front of the walk-in queue.',
  entry_cancelled:           'Your booking has been cancelled.',
  reservation_cancelled:     'Your reservation has been cancelled and a refund has been initiated.',
  queue_cancelled_by_client: 'You have cancelled your place in the queue.',
  queue_no_show:             'Your queue booking has been cancelled because the station has closed for the day.',
  service_started:           'Your car wash has begun. We will notify you when it is complete.',
  service_completed:         'Your car wash is done! Come pick up your vehicle.',
  client_late:               'Your reservation window has passed. You have been placed at the front of the walk-in queue.',
  queue_pick:                'The station is ready for you. Please proceed to the wash bay.',
  queue_position_changed:    'Your position in the queue has been updated.',
  reservation_rescheduled:   'Your reservation has been moved to a new time slot.',
  extra_time_delay:          'Your appointment has been delayed. Please check the app for your updated time.',
  slot_beyond_closing:       'Your slot falls outside station hours due to a service overrun. You may cancel for a full refund or keep your appointment - the station will accommodate you.',
  delay_accepted:            'The station has accepted your late arrival. Please proceed as soon as possible.',
  delay_refused:             'The station cannot accommodate your late arrival. Please proceed to your appointment on time.',
  invitation_to_rate:        'Rate your last visit to help us improve.',
  support_ticket_created:    'Your request has been registered successfully.',
  support_message_received:  'You have received a reply to your support ticket.',
  tip_sent:                  'Your tip has been sent successfully. Thank you!',
  reservation_reminder_24h:  'You have a reservation scheduled for tomorrow. Get ready!',
  reservation_reminder_2h:   'Your appointment is coming up in 2 hours. Do not forget!',
  reservation_reminder_1h:   'Your appointment is in 1 hour. Please head over soon.',
  reservation_reminder_5h:   'Do not forget to confirm your presence 30 minutes before your appointment.',
  reservation_reminder_30min:'Please confirm your presence now so your slot is kept.',
};

const FEED_BODIES_BY_LOCALE: Record<'en' | 'fr', Record<ClientFeedKind, string>> = {
  en: FEED_BODIES_EN,
  fr: FEED_BODIES_FR,
};

// ---- Context labels (appended to notification bodies) ----

type ContextLabels = { station: string; slot: string; amount: string };

const CONTEXT_LABELS_FR: ContextLabels = {
  station: 'Station',
  slot: 'Créneau',
  amount: 'Montant',
};

const CONTEXT_LABELS_EN: ContextLabels = {
  station: 'Station',
  slot: 'Time slot',
  amount: 'Amount',
};

const CONTEXT_LABELS_BY_LOCALE: Record<'en' | 'fr', ContextLabels> = {
  en: CONTEXT_LABELS_EN,
  fr: CONTEXT_LABELS_FR,
};

// ---- Admin event specs (French original + English translation) ----

type AdminEventSpec = {
  kind: string;
  title: string;
  body: string;
  channelKey: 'station_lifecycle' | 'kyc_alerts' | 'support_alerts';
  action_url?: string;
};

const ADMIN_EVENTS_EN: Record<AdminNotificationEventType, AdminEventSpec> = {
  station_application_submitted: {
    kind: 'admin_station_application_submitted',
    title: 'New station application',
    body: 'A station has submitted a new application requiring review.',
    channelKey: 'station_lifecycle',
    action_url: '/admin/stations?status=pending_admin_validation',
  },
  station_application_approved: {
    kind: 'admin_station_application_approved',
    title: 'Station approved',
    body: 'A station application has been approved.',
    channelKey: 'station_lifecycle',
    action_url: '/admin/stations?status=active',
  },
  kyc_expiry_reminder: {
    kind: 'admin_kyc_expiry_reminder',
    title: 'KYC expiry reminder',
    body: 'A station KYC document is approaching expiry.',
    channelKey: 'kyc_alerts',
    action_url: '/admin/stations',
  },
  support_ticket_created: {
    kind: 'admin_support_ticket_created',
    title: 'New support ticket',
    body: 'A new support ticket requires admin attention.',
    channelKey: 'support_alerts',
    action_url: '/admin/support',
  },
  support_message_received: {
    kind: 'admin_support_message_received',
    title: 'Support ticket updated',
    body: 'A support ticket received a new client message.',
    channelKey: 'support_alerts',
    action_url: '/admin/support',
  },
};

const ADMIN_EVENTS_FR: Record<AdminNotificationEventType, AdminEventSpec> = {
  station_application_submitted: {
    kind: 'admin_station_application_submitted',
    title: 'Nouvelle demande de station',
    body: 'Une station a soumis une nouvelle demande nécessitant une révision.',
    channelKey: 'station_lifecycle',
    action_url: '/admin/stations?status=pending_admin_validation',
  },
  station_application_approved: {
    kind: 'admin_station_application_approved',
    title: 'Station approuvée',
    body: 'La demande d\'une station a été approuvée.',
    channelKey: 'station_lifecycle',
    action_url: '/admin/stations?status=active',
  },
  kyc_expiry_reminder: {
    kind: 'admin_kyc_expiry_reminder',
    title: 'Rappel d\'expiration KYC',
    body: 'Un document KYC de station approche de son expiration.',
    channelKey: 'kyc_alerts',
    action_url: '/admin/stations',
  },
  support_ticket_created: {
    kind: 'admin_support_ticket_created',
    title: 'Nouveau ticket de support',
    body: 'Un nouveau ticket de support nécessite l\'attention d\'un administrateur.',
    channelKey: 'support_alerts',
    action_url: '/admin/support',
  },
  support_message_received: {
    kind: 'admin_support_message_received',
    title: 'Ticket de support mis à jour',
    body: 'Un ticket de support a reçu un nouveau message client.',
    channelKey: 'support_alerts',
    action_url: '/admin/support',
  },
};

const ADMIN_EVENTS_BY_LOCALE: Record<'en' | 'fr', Record<AdminNotificationEventType, AdminEventSpec>> = {
  en: ADMIN_EVENTS_EN,
  fr: ADMIN_EVENTS_FR,
};

// ---- Escrow push messages (station + admin) ----

type EscrowPushMessage = { title: string; body: string };

const ESCROW_MESSAGES_EN = {
  station: { title: 'Service completed', body: 'Payment captured and escrow released successfully.' } as EscrowPushMessage,
  admin: { title: 'Escrow released', body: 'A reservation escrow has been released successfully.' } as EscrowPushMessage,
};

const ESCROW_MESSAGES_FR = {
  station: { title: 'Service terminé', body: 'Paiement capturé et escrow libéré avec succès.' } as EscrowPushMessage,
  admin: { title: 'Escrow libéré', body: 'L\'escrow d\'une réservation a été libéré avec succès.' } as EscrowPushMessage,
};

const ESCROW_MESSAGES_BY_LOCALE: Record<'en' | 'fr', typeof ESCROW_MESSAGES_EN> = {
  en: ESCROW_MESSAGES_EN,
  fr: ESCROW_MESSAGES_FR,
};

// ---- KYC expiry reminder messages ----

type KycMessages = {
  title: string;
  body: (docType: string, days: number) => string;
  adminTitle: string;
  adminBody: (stationName: string, docType: string, days: number) => string;
};

const KYC_MESSAGES_FR: KycMessages = {
  title: 'Document KYC expirant bientôt',
  body: (docType: string, days: number) => `Votre document ${docType} expire dans ${days} jours.`,
  adminTitle: 'Document KYC expirant bientôt',
  adminBody: (stationName: string, docType: string, days: number) =>
    `Station "${stationName}" - le document ${docType} expire dans ${days} jours.`,
};

const KYC_MESSAGES_EN: KycMessages = {
  title: 'KYC document expiring soon',
  body: (docType: string, days: number) => `Your ${docType} document expires in ${days} days.`,
  adminTitle: 'KYC document expiring soon',
  adminBody: (stationName: string, docType: string, days: number) =>
    `Station "${stationName}" - document ${docType} expires in ${days} days.`,
};

// ---- Shared humanization helpers ----

export function minutesToHumanEnglish(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h} ${h > 1 ? 'hours' : 'hour'}`);
  if (m > 0) parts.push(`${m} ${m > 1 ? 'minutes' : 'minute'}`);
  return parts.join(' ');
}

export function minutesToHumanFrench(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h} heure${h > 1 ? 's' : ''}`);
  if (m > 0) parts.push(`${m} minute${m > 1 ? 's' : ''}`);
  return parts.join(' ');
}


// ---- Public API ----

/**
 * Returns push notification messages (title + body) for the given locale.
 * Defaults to French when the locale is not recognised.
 */
export function getPushMessages(locale: string): Record<NotifyEntryParams['type'], PushMessage> {
  return PUSH_BY_LOCALE[locale as 'en' | 'fr'] ?? PUSH_FR;
}

/**
 * Returns client feed notification titles for the given locale.
 * Defaults to French when the locale is not recognised.
 */
export function getFeedTitles(locale: string): Record<ClientFeedKind, string> {
  return FEED_TITLES_BY_LOCALE[locale as 'en' | 'fr'] ?? FEED_TITLES_FR;
}

/**
 * Returns client feed notification bodies for the given locale.
 * Defaults to French when the locale is not recognised.
 */
export function getFeedBodies(locale: string): Record<ClientFeedKind, string> {
  return FEED_BODIES_BY_LOCALE[locale as 'en' | 'fr'] ?? FEED_BODIES_FR;
}

/**
 * Returns context labels (station, slot, amount) for the given locale.
 * Used by appendContextToBody to format the detail line.
 * Defaults to French when the locale is not recognised.
 */
export function getContextLabels(locale: string): ContextLabels {
  return CONTEXT_LABELS_BY_LOCALE[locale as 'en' | 'fr'] ?? CONTEXT_LABELS_FR;
}

/**
 * Returns admin notification event specs (title, body, channel) for the given locale.
 * Defaults to French when the locale is not recognised.
 */
export function getAdminEventSpecs(locale: string): Record<AdminNotificationEventType, AdminEventSpec> {
  return ADMIN_EVENTS_BY_LOCALE[locale as 'en' | 'fr'] ?? ADMIN_EVENTS_FR;
}

/**
 * Returns escrow-specific push messages (station + admin) for the given locale.
 * Defaults to French when the locale is not recognised.
 */
export function getEscrowMessages(locale: string): typeof ESCROW_MESSAGES_EN {
  return ESCROW_MESSAGES_BY_LOCALE[locale as 'en' | 'fr'] ?? ESCROW_MESSAGES_FR;
}

/**
 * Returns KYC expiry reminder messages (station + admin) for the given locale.
 * Defaults to French when the locale is not recognised.
 */
export function getKycMessages(locale: string): KycMessages {
  return locale === 'en' ? KYC_MESSAGES_EN : KYC_MESSAGES_FR;
}
