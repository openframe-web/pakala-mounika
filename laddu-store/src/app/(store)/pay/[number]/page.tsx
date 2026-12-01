import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getOrderByNumber } from "@/lib/orders";
import { demoPaymentsAllowed } from "@/lib/payments";
import { DemoGateway } from "./DemoGateway";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

export default async function PayPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ t?: string; m?: string }> }) {
  const { number } = await params;
  const { t, m } = await searchParams;
  const data = await getOrderByNumber(number);
  if (!data || data.order.accessToken !== t || !demoPaymentsAllowed()) notFound();
  if (data.order.status !== "pending_payment") redirect(`/orders/${number}?t=${t}`);
  return <DemoGateway number={number} token={t!} total={data.order.total} method={(m as "upi") ?? "upi"} email={data.order.email} />;
}
