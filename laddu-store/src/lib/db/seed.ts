import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import catalog from "./catalog.json";

/**
 * Starter catalogue.
 * Product names, pack sizes, prices and shelf-life figures are the market
 * reference values captured from an existing Hyderabad home-kitchen store
 * (December 2026). They are a starting point only: confirm them for your own
 * kitchen and update them in Admin → Products.
 * Ingredients, allergens and nutrition are deliberately left empty: the
 * storefront shows an "ask us" note until the business fills them in.
 * Stock levels are placeholders for inventory tracking.
 */

type CatalogItem = {
  slug: string;
  name: string;
  category: string;
  veg: boolean;
  tagline: string;
  bestseller: boolean;
  variants: { label: string; price: number }[];
  garlicOption: boolean;
  jarExtra: number | null;
  shelfLifeDays: number;
};

const CATEGORIES = [
  {
    slug: "sweets",
    name: "Laddus & Sweets",
    teluguName: "తీపి",
    description: "Hand-rolled laddus and festive Telugu sweets, finished in small batches.",
    sort: 1,
  },
  {
    slug: "snacks",
    name: "Savoury Snacks",
    teluguName: "పిండి వంటలు",
    description: "Murukulu, chekkalu and the crunchy tea-time classics of a Telugu home.",
    sort: 2,
  },
  {
    slug: "pickles",
    name: "Pickles",
    teluguName: "పచ్చళ్ళు",
    description: "Andhra and Telangana pickles with proper heat, packed leak-proof.",
    sort: 3,
  },
  {
    slug: "podis",
    name: "Podis & Masalas",
    teluguName: "పొడులు",
    description: "Spice powders for rice, idli and dosa, ground in small batches.",
    sort: 4,
  },
  {
    slug: "instant-mix",
    name: "Instant Mixes",
    teluguName: "రెడీ మిక్స్",
    description: "Kitchen shortcuts that still taste homemade.",
    sort: 5,
  },
];

// Visual art direction used until real photographs are uploaded.
const ART: Record<string, string> = {
  "boondi-laddu": "laddu:boondi",
  "ravva-laddu": "laddu:ravva",
  "nuvvula-laddu": "laddu:nuvvula",
  "ragi-laddu": "laddu:ragi",
  "dryfruit-laddu": "laddu:dryfruit",
  sunnundalu: "laddu:sunnundalu",
  ariselu: "disc:ariselu",
  gavvalu: "shell:gavvalu",
  chekodilu: "ring:chekodilu",
  "butter-murukulu": "spiral:butter",
  "jonna-murukulu-jowar-flour": "spiral:jonna",
  "ragi-murukulu": "spiral:ragi",
  "murukulu-karapusa": "spiral:karapusa",
  "telangana-chekkalu-rice-crackers": "cracker:chekkalu",
  mixture: "mix:mixture",
  "kara-boondi": "mix:boondi",
  "atukula-mixture-poha-chivda": "mix:poha",
  "cornflakes-mixture": "mix:cornflakes",
  "amla-pickle": "jar:amla",
  "mango-pickle-avakaya": "jar:avakaya",
  "mango-pickle-nuvvula-avakaya": "jar:nuvvula-avakaya",
  "gongura-pickle": "jar:gongura",
  "gongura-pandu-mirchi": "jar:pandumirchi",
  "lemon-pickle": "jar:lemon",
  "tomato-pickle": "jar:tomato",
  "garlic-pickle": "jar:garlic",
  "ginger-pickle-allam-pachadi": "jar:ginger",
  "chicken-pickle": "jar:chicken",
  "chicken-pickle-with-bone": "jar:chicken",
  "mutton-pickle": "jar:mutton",
  "prawns-pickle": "jar:prawns",
  "pulihora-paste": "pouch:pulihora",
  "upma-ravva": "pouch:upma",
};

// Short, non-technical descriptions of each dish. They describe the dish
// and how it is served; they do not make ingredient or health claims.
const DESCRIPTIONS: Record<string, string> = {
  "boondi-laddu":
    "The laddu of every Telugu celebration. Tiny pearls of boondi, gathered warm and rolled by hand into soft, fragrant rounds.",
  "ravva-laddu":
    "A homely, melt-in-the-mouth laddu that has filled steel dabbas for generations. Simple, comforting and made to be shared.",
  "nuvvula-laddu":
    "The Sankranti classic. Pressed by hand while still warm, with a nutty bite that tastes of winter festivals.",
  "ragi-laddu":
    "Finger millet, the grain of the Deccan, turned into an earthy, wholesome laddu for everyday snacking.",
  "dryfruit-laddu":
    "A rich, dense laddu of dates, nuts and seeds with no added sugar. A gift that feels generous.",
  sunnundalu:
    "Andhra's beloved festive laddu, roasted until aromatic and rolled into rounds that crumble beautifully.",
  ariselu:
    "A traditional Sankranti sweet: rice-and-jaggery discs, fried until the edges turn lacy and golden.",
  gavvalu:
    "Little shell-shaped sweets, each one pressed by hand. A festive favourite for children and grandparents alike.",
  chekodilu: "Crunchy rice-flour rings: the snack everyone reaches for first at a Telugu family gathering.",
  "telangana-chekkalu-rice-crackers":
    "Thin, crisp rice crackers from Telangana kitchens. Best with evening chai and good conversation.",
  "butter-murukulu": "Delicate, buttery spirals that shatter at first bite. A tea-time staple done right.",
  "jonna-murukulu-jowar-flour": "Rustic spirals made with jowar flour, with an earthy flavour and a satisfying crunch.",
  "ragi-murukulu": "Millet murukulu with a deep, toasty flavour: a wholesome twist on a classic.",
  "murukulu-karapusa": "Fine, crunchy strands of karapusa, made for snacking by the handful.",
  mixture: "The classic Telugu savoury mixture: crunchy, spicy and impossible to stop eating.",
  "kara-boondi": "Spiced, crisp boondi pearls. Eat them as they are or sprinkle them over curd rice.",
  "atukula-mixture-poha-chivda": "Light, crisp poha chivda: a gentle, savoury snack for any time of day.",
  "cornflakes-mixture": "A crunchy, spiced cornflakes mixture loved by kids and adults alike.",
  "mango-pickle-avakaya":
    "Avakaya: the king of Andhra pickles. Raw mango with proper Andhra heat, the jar every Telugu home keeps.",
  "mango-pickle-nuvvula-avakaya": "A sesame-rich take on the classic avakaya, nutty and fiery in equal measure.",
  "gongura-pickle": "Tangy sorrel-leaf gongura, the pride of Andhra cuisine. Perfect with hot rice and ghee.",
  "gongura-pandu-mirchi": "Gongura with ripe red chillies: bold, tangy and seriously spicy.",
  "amla-pickle": "Tart Indian gooseberry pickle with a bright, puckering sourness and lingering spice.",
  "lemon-pickle": "A sunny, tangy lemon pickle that lifts curd rice, dal and everything in between.",
  "tomato-pickle": "A deep, savoury tomato pickle, slow-cooked until rich. Lovely with dosa and rice.",
  "garlic-pickle": "Whole garlic pods in a fiery, aromatic masala for garlic lovers.",
  "ginger-pickle-allam-pachadi": "Allam pachadi: the sweet-sour-spicy ginger chutney of Andhra breakfasts.",
  "chicken-pickle": "Boneless chicken slow-cooked in spices and oil, in the Andhra non-veg pickle tradition.",
  "chicken-pickle-with-bone": "Andhra-style chicken pickle, made with bone for a fuller, traditional flavour.",
  "mutton-pickle": "Tender boneless mutton in a deep, slow-roasted masala. A celebration in a jar.",
  "prawns-pickle": "Coastal Andhra prawns pickle: spicy, tangy and full of flavour.",
  "idly-karam-podi": "The essential idli and dosa companion. Mix with ghee or oil and dip away.",
  "kandi-podi": "Roasted lentil podi: mix it with hot rice and ghee for the simplest, most comforting meal.",
  "karvepaku-podi": "Curry-leaf podi with a fragrant, herby heat for rice and tiffins.",
  "kobbari-karam-podi": "Coconut chilli podi with a gentle sweetness and slow-building warmth.",
  "munagaku-podi": "Drumstick-leaf podi: an old-fashioned, nourishing podi for rice.",
  "nuvvula-karam-podi": "Sesame chilli podi, nutty and bold. Lovely on rice, idli or dosa.",
  "palli-karam-podi": "Peanut chilli podi, the everyday favourite on dosa and idli.",
  "kakarakaya-karam-podi": "Bitter-gourd podi, roasted until the bitterness mellows into deep flavour.",
  "avisa-karam-podi-flax-seeds-powder": "Flax seed karam podi: a modern favourite with a nutty, spicy taste.",
  "vellulli-karam": "Garlic karam: punchy and aromatic, made for garlic lovers.",
  "sambar-powder": "A home-style sambar powder for a fragrant pot of sambar every time.",
  "garam-masala": "A warm, aromatic garam masala for curries and biryanis.",
  "biryani-masala": "A fragrant biryani masala for celebratory Hyderabadi-style biryanis at home.",
  "chicken-masala": "A robust masala blend for home-style chicken curries.",
  "pulihora-paste": "Tamarind pulihora paste: mix with rice for temple-style pulihora in minutes.",
  "upma-ravva": "Ready upma ravva for a quick, comforting breakfast.",
};

const STORAGE_DRY =
  "Store in a cool, dry place away from sunlight. Keep the container closed after opening.";
const STORAGE_PICKLE =
  "Store in a cool, dry place away from sunlight. Always use a clean, dry spoon and keep the lid closed.";

export async function seed(db: NodePgDatabase<typeof schema>) {
  const [{ count }] = (
    await db.execute(sql`select count(*)::int as count from categories`)
  ).rows as { count: number }[];
  if (count > 0) return;

  const cats = await db.insert(schema.categories).values(CATEGORIES).returning();
  const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  const items = catalog as CatalogItem[];
  for (const item of items) {
    const isPickle = item.category === "pickles";
    const [p] = await db
      .insert(schema.products)
      .values({
        slug: item.slug,
        name: item.name,
        categoryId: catId[item.category],
        tagline: item.tagline || null,
        description: DESCRIPTIONS[item.slug] ?? null,
        veg: item.veg,
        bestseller: item.bestseller || ["boondi-laddu", "nuvvula-laddu", "mango-pickle-avakaya"].includes(item.slug),
        featured: item.category === "sweets",
        giftable: item.category === "sweets" || item.slug === "chekodilu",
        garlicOption: item.garlicOption,
        jarExtra: item.jarExtra,
        shelfLifeDays: item.shelfLifeDays,
        storage: isPickle ? STORAGE_PICKLE : STORAGE_DRY,
        art: ART[item.slug] ?? (item.category === "podis" ? `powder:${item.slug}` : "mix:mixture"),
      })
      .returning();
    await db.insert(schema.variants).values(
      item.variants.map((v, i) => ({
        productId: p.id,
        label: v.label,
        price: v.price,
        stock: 100,
        sku: `${item.slug}-${v.label.replace(/\s+/g, "").toLowerCase()}`,
        sort: i,
      })),
    );
  }

  await db.insert(schema.coupons).values([
    {
      code: "WELCOME10",
      description: "10% off your first order above ₹600",
      type: "percent",
      value: 10,
      minSubtotal: 600,
      maxDiscount: 300,
      firstOrderOnly: true,
    },
    {
      code: "FREESHIP",
      description: "Free delivery on orders above ₹999",
      type: "free_shipping",
      value: 0,
      minSubtotal: 999,
    },
  ]);

  await db.insert(schema.banners).values([
    { placement: "announcement", title: "Free delivery across India on orders above ₹1,499", sort: 1 },
    { placement: "announcement", title: "First order? Use WELCOME10 for 10% off above ₹600", sort: 2 },
    { placement: "announcement", title: "Made fresh in small batches, only after you order", sort: 3 },
    {
      placement: "promo",
      title: "The Sankranti Gift Edit",
      subtitle:
        "Nuvvula laddu, ariselu and chekodilu, packed in keepsake boxes for family, friends and teams.",
      ctaLabel: "Plan a gift order",
      ctaHref: "/gifting",
      sort: 1,
    },
  ]);

  await db.insert(schema.settings).values([
    {
      key: "shipping",
      value: {
        freeAbove: 1499,
        zones: { city: 50, state: 80, south: 100, national: 120 },
        originPrefixes: ["500", "501", "502"],
        homeStatePrefixes: ["50", "51", "52", "53"],
        southPrefixes: ["56", "57", "58", "59", "60", "61", "62", "63", "64", "67", "68", "69"],
        prepDays: [1, 2],
        transitDays: { city: [1, 2], state: [2, 3], south: [3, 4], national: [4, 6] },
      },
    },
    { key: "payments", value: { cod: false, codFee: 0 } },
  ]);

  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  const adminPassword =
    process.env.ADMIN_PASSWORD ??
    (process.env.NODE_ENV === "production" ? crypto.randomUUID() : "admin12345");
  await db.insert(schema.users).values({
    email: adminEmail,
    name: "Store Admin",
    passwordHash: await bcrypt.hash(adminPassword, 10),
    role: "admin",
  });
}
