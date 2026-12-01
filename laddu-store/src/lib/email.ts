import "server-only";
import { getDb, schema } from "./db";
import { brand, inr } from "./brand";
import type { Order, OrderItem } from "./db/schema";
import { STATUS_LABEL } from "./order-status";

/**
 * Transactional email. Sends through Resend when RESEND_API_KEY is set
 * (EMAIL_FROM must be a verified sender). Every message is also kept in the
 * outbox (Admin → Emails), so nothing is lost if sending isn't configured.
 */
export async function sendEmail(to: string, subject: string, html: string) {
  let status = "logged";
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html }),
      });
      status = res.ok ? "sent" : `failed:${res.status}`;
    } catch {
      status = "failed";
    }
  }
  const db = await getDb();
  await db.insert(schema.emails).values({ to, subject, html, status });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function layout(body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f7f0e3;font-family:Georgia,serif;color:#3a2418">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<div style="font-size:26px;letter-spacing:.04em;color:#7a3e12;text-align:center;margin-bottom:24px">${esc(brand.name)}</div>
<div style="background:#fffaf1;border:1px solid #ead9b8;border-radius:16px;padding:28px">${body}</div>
<p style="font-family:Arial,sans-serif;font-size:12px;color:#8a6a52;text-align:center;margin-top:20px">${esc(brand.address)} · ${esc(brand.email)}</p>
</div></body></html>`;
}

export function orderUrl(order: Pick<Order, "number" | "accessToken">) {
  return `${brand.siteUrl}/orders/${order.number}?t=${order.accessToken}`;
}

export async function sendOrderConfirmation(order: Order, items: OrderItem[]) {
  const rows = items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0;font-family:Arial,sans-serif;font-size:14px">${esc(i.name)} · ${esc(i.variantLabel)} × ${i.qty}</td><td style="text-align:right;font-family:Arial,sans-serif;font-size:14px">${inr(i.lineTotal)}</td></tr>`,
    )
    .join("");
  const html = layout(`
<h1 style="font-weight:normal;font-size:22px;margin:0 0 8px">Thank you, ${esc(order.name.split(" ")[0])}.</h1>
<p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">Your order <b>${order.number}</b> is confirmed. We make everything fresh after you order, and we'll message you when it's on its way.</p>
<table style="width:100%;border-collapse:collapse;margin:16px 0">${rows}
<tr><td style="padding-top:10px;border-top:1px solid #ead9b8;font-family:Arial,sans-serif">Total paid</td><td style="padding-top:10px;border-top:1px solid #ead9b8;text-align:right;font-family:Arial,sans-serif"><b>${inr(order.total)}</b></td></tr></table>
<a href="${orderUrl(order)}" style="display:inline-block;background:#7a3e12;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-family:Arial,sans-serif;font-size:14px">Track your order</a>`);
  await sendEmail(order.email, `Order ${order.number} confirmed · ${brand.name}`, html);
  const admin = process.env.ADMIN_NOTIFY_EMAIL;
  if (admin) await sendEmail(admin, `New order ${order.number} · ${inr(order.total)}`, html);
}

export async function sendStatusUpdate(order: Order) {
  const tracking = order.trackingUrl
    ? `<p style="font-family:Arial,sans-serif;font-size:14px">Courier: ${esc(order.courier ?? "")} ${esc(order.trackingNumber ?? "")}<br><a href="${esc(order.trackingUrl)}">Track the parcel</a></p>`
    : "";
  const html = layout(`
<h1 style="font-weight:normal;font-size:22px;margin:0 0 8px">${esc(STATUS_LABEL[order.status] ?? order.status)}</h1>
<p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">An update on your order <b>${order.number}</b>.</p>${tracking}
<a href="${orderUrl(order)}" style="display:inline-block;background:#7a3e12;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-family:Arial,sans-serif;font-size:14px">View order</a>`);
  await sendEmail(order.email, `Order ${order.number}: ${STATUS_LABEL[order.status] ?? order.status}`, html);
}
