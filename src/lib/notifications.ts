import { createAdminClient } from "@/lib/supabase/admin";

export type NotificationEvent =
  | "registration"
  | "email_verification"
  | "payment_success"
  | "order_confirmed"
  | "order_processing"
  | "order_dispatched"
  | "order_delivered";

export async function queueNotification(input: {
  userId: string;
  orderId?: string | null;
  event: NotificationEvent;
  recipientEmail?: string | null;
  payload?: Record<string, unknown>;
}) {
  const admin = createAdminClient();
  await admin.from("notification_logs").insert({
    user_id: input.userId,
    order_id: input.orderId ?? null,
    event: input.event,
    recipient_email: input.recipientEmail ?? null,
    payload: input.payload ?? {},
    provider_status: "not_configured",
  });
}
