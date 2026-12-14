import type { Metadata } from "next";
import { PaymentConfirmation } from "@/components/payment-confirmation";

export const metadata: Metadata = { title: "Confirming Payment" };
export const instant = false;

export default async function PaymentConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;
  return <PaymentConfirmation reference={reference ?? null} />;
}
