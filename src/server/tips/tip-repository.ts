import { db } from '@/lib/db';
import { reservationTips } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export type Tip = typeof reservationTips.$inferSelect;

/**
 * Finds the tip for a given reservation, if any.
 * Used to enforce the one-tip-per-reservation rule before creation.
 */
export async function findTipByReservationId(reservationId: string): Promise<Tip | undefined> {
  return db.query.reservationTips.findFirst({
    where: eq(reservationTips.reservation_id, reservationId),
  });
}

/**
 * Finds a tip by its Stripe PaymentIntent ID.
 * Used by the payment_intent.succeeded webhook to identify which tip was paid.
 */
export async function findTipByPaymentIntentId(paymentIntentId: string): Promise<Tip | undefined> {
  return db.query.reservationTips.findFirst({
    where: eq(reservationTips.stripe_payment_intent_id, paymentIntentId),
  });
}

/**
 * Updates the tip status and optionally records the Stripe transfer ID.
 * Called by the payment_intent.succeeded webhook handler when the transfer completes.
 * Returns undefined if the tip was not found.
 */
export async function updateTip(
  id: string,
  fields: { status: string; stripe_transfer_id?: string }
): Promise<Tip | undefined> {
  const [tip] = await db
    .update(reservationTips)
    .set({ ...fields, updated_at: new Date() })
    .where(eq(reservationTips.id, id))
    .returning();
  return tip;
}
