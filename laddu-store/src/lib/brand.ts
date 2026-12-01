/**
 * Brand & store configuration.
 * Everything customer-facing about the business lives here so it can be
 * changed in one place. Values can be overridden with environment variables.
 * Anything marked TODO must be replaced with the business's real details
 * before going live.
 */
export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME ?? "Madhuram",
  descriptor: "Heritage Telugu Kitchen",
  teluguTagline: "తీపి జ్ఞాపకాలు",
  teluguTaglineMeaning: "Sweet memories",
  tagline: "Hand-rolled laddus and Telugu treats, made fresh after you order.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // TODO: replace with the business's real contact details.
  email: process.env.NEXT_PUBLIC_STORE_EMAIL ?? "hello@example.com",
  phoneDisplay: process.env.NEXT_PUBLIC_STORE_PHONE ?? "+91 00000 00000",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "910000000000",
  address: process.env.NEXT_PUBLIC_STORE_ADDRESS ?? "Hyderabad, Telangana, India",
  hours: "Monday to Saturday, 9 am to 6 pm",
  // FSSAI licence number is legally required on food labels and sites in India.
  fssai: process.env.NEXT_PUBLIC_FSSAI_NUMBER ?? "",
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://instagram.com/",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "https://facebook.com/",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL ?? "https://youtube.com/",
    instagramHandle: process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "@madhuram.kitchen",
  },
  gaId: process.env.NEXT_PUBLIC_GA_ID ?? "",
};

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${brand.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const inr = (n: number) =>
  "₹" + Math.round(n).toLocaleString("en-IN");
