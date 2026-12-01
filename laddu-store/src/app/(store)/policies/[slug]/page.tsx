import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/lib/brand";
import { PageHero } from "@/components/PageHero";

/*
 * Starter policy text written for a made-to-order food business in India.
 * Have it reviewed against your own operations and by a legal adviser
 * before going live.
 */
const POLICIES: Record<string, { title: string; sections: [string, string][] }> = {
  shipping: {
    title: "Shipping policy",
    sections: [
      ["Made to order", "Every order is prepared after payment is confirmed and dispatched once it's ready, usually within 1–2 days. Dispatch may take longer around major festivals; we'll keep you informed by email and on your order page."],
      ["Where we deliver", "We deliver to PIN codes across India served by our courier partners. Delivery charges depend on your PIN code and are always shown before you pay. Orders above ₹1,499 ship free."],
      ["Delivery times", "Estimated delivery dates are shown on product pages and at checkout. They are estimates; couriers can occasionally be delayed by weather, festivals or local restrictions."],
      ["Packing", "Pickles are sealed in leak-proof pouches (or glass jars if you choose). Sweets and snacks are packed in food-grade, cushioned packaging."],
      ["Tracking", "Once your order ships, the courier name and tracking link appear on your order page and in your email."],
      ["International orders", "Checkout accepts Indian addresses. For orders abroad, please contact us on WhatsApp."],
    ],
  },
  refunds: {
    title: "Refunds & cancellations",
    sections: [
      ["Cancelling an order", "You can cancel free of charge until we begin preparing your order. Contact us on WhatsApp or email with your order number. Paid orders are refunded in full to the original payment method."],
      ["After preparation starts", "Because food is cooked specifically for you, orders can't be cancelled once preparation has begun."],
      ["Damaged, missing or incorrect items", "If anything arrives damaged, missing or different from what you ordered, contact us within 48 hours of delivery with photos of the package and label. We'll replace the item or refund it, whichever you prefer."],
      ["Taste and preference", "For food-safety reasons we can't accept returns of opened food or refund for personal taste. We do read every piece of feedback and would love to hear from you."],
      ["Refund timelines", "Approved refunds are initiated within 3 working days to the original payment method. Your bank may take 5–7 working days to reflect them."],
    ],
  },
  privacy: {
    title: "Privacy policy",
    sections: [
      ["What we collect", "Your name, email, mobile number and delivery address when you place an order or create an account, and your order history. If you subscribe, your email address for our newsletter."],
      ["How we use it", "To process and deliver your orders, send order updates, provide customer support and, if you opt in, send our newsletter. We do not sell your personal data."],
      ["Payments", "Payments are processed by our payment gateway. We never receive or store your full card number, CVV or UPI PIN."],
      ["Sharing", "We share only what's necessary with courier partners (to deliver your order), our payment gateway and our email provider."],
      ["Analytics and cookies", "We use essential cookies to keep you signed in and remember your cart, and may use analytics to understand how the site is used."],
      ["Your rights", `You can ask us to access, correct or delete your personal data at any time by writing to ${brand.email}.`],
    ],
  },
  terms: {
    title: "Terms of service",
    sections: [
      ["About these terms", `These terms apply to purchases from ${brand.name}. By placing an order you agree to them.`],
      ["Products and prices", "Prices are in Indian Rupees and include all applicable taxes. Product images are illustrative; handmade food varies slightly from batch to batch."],
      ["Orders", "An order is confirmed when payment is received. We may cancel and fully refund an order if an item becomes unavailable or a pricing error occurs."],
      ["Allergens", "Our kitchen handles peanuts, sesame and tree nuts, so traces are possible in any product. If you have a food allergy, contact us before ordering."],
      ["Liability", "To the extent permitted by law, our liability for any order is limited to the amount you paid for it."],
      ["Governing law", "These terms are governed by the laws of India, with courts in Hyderabad, Telangana having jurisdiction."],
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = POLICIES[(await params).slug];
  return p ? { title: p.title, alternates: { canonical: `/policies/${(await params).slug}` } } : {};
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = POLICIES[(await params).slug];
  if (!p) notFound();
  return (
    <>
      <PageHero eyebrow="Policies" title={p.title} />
      <div className="container-x max-w-3xl py-14">
        {p.sections.map(([h, body]) => (
          <section key={h} className="border-b border-line py-7 last:border-0">
            <h2 className="text-2xl">{h}</h2>
            <p className="mt-3 text-[1.03rem] leading-relaxed text-brown-soft">{body}</p>
          </section>
        ))}
        <p className="mt-8 text-sm text-muted">Questions? Write to {brand.email}.</p>
      </div>
    </>
  );
}
