/**
 * The store's real catalogue, as supplied by the owner.
 *
 * Source: the owner's WhatsApp messages (pinned albums), 2026-10-15. Names,
 * prices and lengths are hers, word for word. Where she named an option but gave
 * no price (Pixie Curls in burgundy/brown, 13x6 lace) it is NOT created as a
 * buyable option — the description points to WhatsApp instead.
 *
 * Products with no photo yet are created as hidden drafts; upload photos in
 * Admin → Products and publish. The previous 41-wig range was retired at the
 * owner's request (it lives on only as a test fixture).
 */
import type { CatalogItem } from "@/server/seed";

const SERVICES_LIVE = new Date("2026-08-10T09:22:16+01:00");

// Pieces with no date of their own went live with the store rebuild; the date
// drives "The Latest Drop" on the homepage, so newer posts must carry theirs.
const STORE_REBUILD = new Date("2026-10-26T12:00:00+01:00");
const NOV_26_POSTS = new Date("2026-11-26T18:54:00+01:00");

const ITEMS: CatalogItem[] = [
  // ---- Services: the owner's priced menu, sent on WhatsApp 2026-11-24 (one photo
  // album per service, prices in the captions — copied exactly). Photos below are
  // stand-ins from her earlier posts until the albums' own photos are saved.
  {
    name: "Hair Installation",
    description: "Wig installation by Doreen. Choose the finish you want — a customised hairline, laid edges, a 5x5 closure install or a braided wig install.",
    kind: "service",
    category: "services",
    specs: ["Salon service", "Bring your own unit", "Book on WhatsApp"],
    variants: [
      { title: "With hairline", price: 35_000 },
      { title: "With edges", price: 29_000 },
      { title: "5x5 install", price: 25_000 },
      { title: "Braided wig install", price: 18_000 },
    ],
    images: [
      // Owner marked this one "should be the first one" (WhatsApp, 2026-11-24 9:32 PM).
      { url: "/assets/services/install-fringe-styled.jpg", alt: "Fringe unit installed and styled by Doreen" },
      { url: "/assets/products/product-custom-install.jpg", alt: "A wig installed and styled by Doreen" },
    ],
    publishedAt: SERVICES_LIVE,
  },
  {
    name: "Straightening Service",
    description: "Sleek, salon-straight finish for your unit. Priced by length, with separate prices for 2x6 hair with 5x5 styling and for frontals.",
    kind: "service",
    category: "services",
    specs: ["Salon service", "Bring your own unit", "Book on WhatsApp"],
    variants: [
      { title: "Short hair", price: 4_000 },
      { title: "Long hair", price: 5_000 },
      { title: "2x6 hair with 5x5 styling — short", price: 6_000 },
      { title: "2x6 hair with 5x5 styling — long", price: 8_000 },
      { title: "Frontal", price: 12_000 },
    ],
    images: [{ url: "/assets/products/product-straightening-service.jpg", alt: "Straightening Service — sleek, salon-straight finish" }],
    publishedAt: SERVICES_LIVE,
  },
  {
    name: "Pixie & Deepwave Curls Styling",
    description: "Defined pixie or deepwave curls styled on your unit. Priced by length, with a price for frontal units.",
    kind: "service",
    category: "services",
    specs: ["Salon service", "Pixie or deepwave curls", "Book on WhatsApp"],
    variants: [
      { title: "Short hair", price: 10_000 },
      { title: "Long hair", price: 12_000 },
      { title: "With frontal", price: 14_000 },
    ],
    images: [
      { url: "/assets/services/curls-styling-book-appointment.jpg", alt: "Long defined curls styled by Doreen" },
      { url: "/assets/products/sdd-pixie-curls-black.jpg", alt: "Long black pixie curls styled in the salon" },
    ],
    publishedAt: SERVICES_LIVE,
  },
  {
    name: "Hairline Customisation",
    description: "Glueless hairline customisation: the lace hairline is shaped and finished so the unit looks natural without glue.",
    kind: "service",
    category: "services",
    specs: ["Salon service", "Glueless", "Book on WhatsApp"],
    variants: [{ title: "Glueless", price: 18_000 }],
    images: [{ url: "/assets/products/product-custom-install.jpg", alt: "A customised glueless hairline" }],
    publishedAt: SERVICES_LIVE,
  },
  {
    name: "SDD Pixie Curls",
    description: "200g SDD Pixie Curls. Price list is for black only. Burgundy and brown are also available — message us on WhatsApp for those.",
    kind: "physical",
    category: "wigs",
    texture: "curly",
    colorFamily: "black",
    specs: ["200g", "SDD", "Pixie curls", "Black (burgundy & brown on request)"],
    variants: [
      { title: '12"', price: 170_000, lengthInches: 12, color: "Black" },
      { title: '14"', price: 195_000, lengthInches: 14, color: "Black" },
      { title: '16"', price: 220_000, lengthInches: 16, color: "Black" },
      { title: '18"', price: 250_000, lengthInches: 18, color: "Black" },
      { title: '20"', price: 300_000, lengthInches: 20, color: "Black" },
      { title: '22"', price: 350_000, lengthInches: 22, color: "Black" },
      { title: '24"', price: 420_000, lengthInches: 24, color: "Black" },
      { title: '26"', price: 445_000, lengthInches: 26, color: "Black" },
    ],
    // The owner asked for the burgundy photo to sit beside this price list.
    images: [
      { url: "/assets/products/sdd-pixie-curls-burgundy.jpg", alt: "SDD Pixie Curls in burgundy on a mannequin" },
      { url: "/assets/products/sdd-pixie-curls-black.jpg", alt: "Long black SDD Pixie Curls worn in the salon" },
    ],
  },
  {
    name: "SDD Bounce FW 5x5",
    description: "SDD bounce FW with a 5x5 closure. Price shown is for black. Also available in brown and burgundy — message us on WhatsApp for those.",
    kind: "physical",
    category: "wigs",
    texture: "wavy",
    colorFamily: "black",
    specs: ["SDD", "5x5 closure", "Black (brown & burgundy on request)"],
    variants: [{ title: "Black", price: 185_000, laceType: "5x5 closure", color: "Black" }],
    images: [{ url: "/assets/products/sdd-bounce-5x5.jpg", alt: "SDD Bounce FW 5x5 — black bouncy waves worn in the salon" }],
  },
  {
    name: "SDD Vietnamese Bone Straight",
    description: "SDD Vietnamese bone straight with a 2x6 closure. Shown in orange. Available colours: tea brown, green, chestnut brown, burgundy, blonde, brown with blonde highlight, Cajun — 155k. Black only: 140k.",
    kind: "physical",
    category: "wigs",
    texture: "straight",
    colorFamily: "fashion",
    specs: ["SDD", "Vietnamese bone straight", "2x6 closure"],
    variants: [
      { title: "Black", price: 140_000, laceType: "2x6 closure", color: "Black" },
      ...["Orange", "Tea brown", "Green", "Chestnut brown", "Burgundy", "Blonde", "Brown with blonde highlight", "Cajun"].map((color) => ({
        title: color, price: 155_000, laceType: "2x6 closure", color,
      })),
    ],
    // 2026-10-23: she asked for the three mannequin photos to go "to the bone straight section".
    images: [
      { url: "/assets/products/sdd-vietnamese-bone-straight-orange.jpg", alt: "SDD Vietnamese Bone Straight bob in orange" },
      { url: "/assets/products/sdd-vietnamese-bone-straight-brown.jpg", alt: "Brown bone straight bob on a mannequin — flawless finishing" },
      { url: "/assets/products/sdd-vietnamese-bone-straight-blonde.jpg", alt: "Blonde bone straight bob with fringe on a mannequin" },
      { url: "/assets/products/sdd-vietnamese-bone-straight-brown-fringe.jpg", alt: "Brown bone straight bob with fringe on a mannequin" },
    ],
  },
  {
    // Source: owner's WhatsApp post, 2026-10-23 9:08 pm.
    name: "SDD Vietnam Bone Straight 2x6 Closure Fringe",
    description: "SDD Vietnam bone straight with a 2x6 closure and fringe. Available in Cajun, chestnut brown, burgundy, black and blonde.",
    kind: "physical",
    category: "wigs",
    texture: "straight",
    lengthGroup: "long",
    specs: ["SDD", "Vietnam bone straight", "2x6 closure", "Fringe"],
    variants: ["Cajun", "Chestnut brown", "Burgundy", "Black", "Blonde"].map((color) => ({
      title: color, price: 290_000, laceType: "2x6 closure", color,
    })),
    images: [{ url: "/assets/products/sdd-vietnam-bone-straight-fringe-cajun.jpg", alt: "SDD Vietnam Bone Straight with fringe in Cajun, worn in the salon" }],
  },
  {
    // Source: owner's WhatsApp post, 2026-10-23 9:53 pm ("Factory wig / Sdd bob wig").
    name: "SDD Bob Wig (Factory Wig)",
    description: 'Factory wig — SDD bob wig, 10". Available in blonde, brown, burgundy without dark root, burgundy with dark root, black and grey. Available with or without fringe.',
    kind: "physical",
    category: "wigs",
    texture: "straight",
    lengthGroup: "bob",
    specs: ['10"', "SDD", "Factory wig", "With or without fringe"],
    variants: ["Blonde", "Brown", "Burgundy without dark root", "Burgundy with dark root", "Black", "Grey"].flatMap((color) =>
      ["with fringe", "without fringe"].map((fringe) => ({ title: `${color}, ${fringe}`, price: 98_000, lengthInches: 10, color })),
    ),
    images: [
      { url: "/assets/products/sdd-bob-wig-grey.jpg", alt: "SDD Bob Wig in grey with fringe, worn" },
      { url: "/assets/products/sdd-bob-wig-blonde-dark-root.jpg", alt: "SDD Bob Wig in blonde with a dark root, worn in the salon" },
    ],
  },
  {
    // Source: owner's WhatsApp post, 2026-10-23 9:51 pm.
    name: "Pixie Curls Fringe",
    description: '14" pixie curls with fringe.',
    kind: "physical",
    category: "wigs",
    texture: "curly",
    colorFamily: "black",
    specs: ['14"', "Pixie curls", "Fringe"],
    variants: [{ title: '14"', price: 158_000, lengthInches: 14 }],
    images: [{ url: "/assets/products/pixie-curls-fringe-14.jpg", alt: '14" pixie curls with fringe, worn' }],
  },
  {
    // Source: owner's WhatsApp post, 2026-10-23 9:16 pm.
    name: "Bouncy Ponytail & Swiss Lace Combo",
    description: '18" bouncy ponytail and 14" Swiss lace combo.',
    kind: "physical",
    category: "ponytails",
    texture: "wavy",
    specs: ['Bouncy ponytail 18"', 'Swiss lace 14"', "Combo"],
    variants: [{ title: "Default", price: 70_000, lengthInches: 18, laceType: "Swiss lace" }],
    images: [
      // Owner (2026-11-26): the old collage showed the hair too small. Split into single photos.
      { url: "/assets/products/bouncy-ponytail-combo-worn.jpg", alt: "Sleek bouncy ponytail worn, side view" },
      { url: "/assets/products/bouncy-ponytail-combo-2.jpg", alt: "Bouncy ponytail combo in its Doreen's Hairgasm packaging" },
      { url: "/assets/products/bouncy-ponytail-combo-worn-2.jpg", alt: "Bouncy ponytail worn, curls falling down the back" },
    ],
  },
  {
    name: "Deepwave Ponytail & Swiss Lace Frontal Combo",
    description: 'Deepwave ponytail (30") with a 14" Swiss lace frontal. Other lengths of frontal are available to shop.',
    kind: "physical",
    category: "ponytails",
    texture: "wavy",
    lengthGroup: "long",
    specs: ['Deepwave ponytail 30"', 'Swiss lace frontal 14"', "Combo"],
    variants: [{ title: "Default", price: 58_000, lengthInches: 30, laceType: "Swiss lace frontal" }],
    images: [{ url: "/assets/products/deepwave-ponytail-combo-1.jpg", alt: "Deepwave ponytail with Swiss lace frontal, worn" }],
  },
  // ---- Added from the owner's WhatsApp posts of 2026-11-26 (captions copied exactly).
  {
    name: "SDD Factory-Made Pixie Curls",
    publishedAt: NOV_26_POSTS,
    description: "SDD factory-made pixie curls. Priced by length, 10\" to 20\".",
    kind: "physical",
    category: "wigs",
    texture: "curly",
    colorFamily: "black",
    specs: ["SDD", "Factory-made", "Pixie curls"],
    variants: [
      { title: '10"', price: 110_000, lengthInches: 10 },
      { title: '12"', price: 130_000, lengthInches: 12 },
      { title: '14"', price: 158_000, lengthInches: 14 },
      { title: '16"', price: 170_000, lengthInches: 16 },
      { title: '18"', price: 195_000, lengthInches: 18 },
      { title: '20"', price: 220_000, lengthInches: 20 },
    ],
    images: [
      { url: "/assets/products/sdd-factory-pixie-curls-1.jpg", alt: "SDD factory-made pixie curls on a mannequin with pink bow clips" },
      { url: "/assets/products/sdd-factory-pixie-curls-2.jpg", alt: "SDD factory-made pixie curls held up to show the lace" },
    ],
  },
  {
    name: "13x6 HD Frontal Lace 22\"",
    publishedAt: NOV_26_POSTS,
    description: "22\" with a 13x6 HD frontal lace, 400g. Also available in 300g — message us on WhatsApp for that price.",
    kind: "physical",
    category: "wigs",
    texture: "wavy",
    lengthGroup: "long",
    colorFamily: "brown",
    specs: ['22"', "13x6 HD lace", "Frontal", "400g (300g on request)"],
    variants: [{ title: '22" · 400g', price: 655_000, lengthInches: 22, laceType: "13x6 HD frontal" }],
    images: [
      { url: "/assets/products/13x6-hd-frontal-22-worn.jpg", alt: "Brown 13x6 HD frontal unit worn in the studio, bouncy curls" },
      { url: "/assets/products/13x6-hd-frontal-22-mannequin.jpg", alt: "Brown 13x6 HD frontal unit on a mannequin beside the Doreen's Hairgasm bag" },
      { url: "/assets/products/13x6-hd-frontal-22-bundle.jpg", alt: "The brown curls beside the Doreen's Hairgasm bag" },
    ],
  },
  {
    name: "13x4 Swiss Frontal Lace",
    description: '13x4 Swiss frontal lace. Also available in 13x6 (14" and 16" only for now) — message us on WhatsApp for 13x6.',
    kind: "physical",
    category: "frontals",
    specs: ["13x4", "Swiss lace", "Frontal"],
    variants: [
      { title: '12"', price: 30_000, lengthInches: 12, laceType: "13x4 Swiss lace" },
      { title: '14"', price: 35_000, lengthInches: 14, laceType: "13x4 Swiss lace" },
      { title: '16"', price: 45_000, lengthInches: 16, laceType: "13x4 Swiss lace" },
      { title: '18"', price: 55_000, lengthInches: 18, laceType: "13x4 Swiss lace" },
    ],
    images: [
      { url: "/assets/products/13x4-frontal-lace-1.jpg", alt: "13x4 Swiss frontal lace packs in 14\", 16\" and 18\"" },
      { url: "/assets/products/13x4-frontal-lace-2.jpg", alt: "13x4 Swiss frontal lace packs held in hand" },
    ],
  },
  {
    name: "Futura Wig",
    description: 'Futura wig, 30". Available in burgundy, black and brown.',
    kind: "physical",
    category: "wigs",
    texture: "wavy",
    lengthGroup: "long",
    specs: ['30" length', "Burgundy, black or brown"],
    variants: ["Burgundy", "Black", "Brown"].map((color) => ({ title: color, price: 70_000, lengthInches: 30, color })),
    images: [
      { url: "/assets/products/futura-wig-burgundy.jpg", alt: "Futura Wig in burgundy, 30 inches" },
      { url: "/assets/products/futura-wig-black.jpg", alt: "Futura Wig in black, 30 inches" },
      { url: "/assets/products/futura-wig-brown.jpg", alt: "Futura Wig in brown, 30 inches" },
      // Added at the owner's request ("add these pictures to that futura wig column"). Pink is
      // not one of her listed colours, so it is a photo only, not a buyable option.
      { url: "/assets/products/futura-wig-pink-and-black-1.jpg", alt: "Futura Wigs in black and pink on a Doreen's Hairgasm box" },
      { url: "/assets/products/futura-wig-pink-and-black-2.jpg", alt: "Futura Wigs in black and pink — which is your vibe?" },
    ],
  },
  {
    name: "Messy Bun & Swiss Frontal Combo",
    description: 'Messy bun with a 14" Swiss frontal.',
    kind: "physical",
    category: "ponytails",
    specs: ["Messy bun", 'Swiss frontal 14"', "Combo"],
    variants: [{ title: "Default", price: 55_000, laceType: "Swiss lace frontal" }],
    images: [
      { url: "/assets/products/messy-bun-combo-1.jpg", alt: "Messy bun with a 14\" Swiss frontal, in its pack" },
      { url: "/assets/products/messy-bun-combo-2.jpg", alt: "Messy bun and frontal combo — four styled looks" },
    ],
  },
  {
    name: "Pixie Cut Wig",
    description: "Pixie cut wig. Price shown is for black. Also available in brown, blonde, orange and wine — message us on WhatsApp for those.",
    kind: "physical",
    category: "wigs",
    lengthGroup: "bob",
    colorFamily: "black",
    specs: ["Pixie cut", "Black (brown, blonde, orange & wine on request)"],
    variants: [{ title: "Black", price: 26_000, color: "Black" }],
    images: [
      { url: "/assets/products/pixie-cut-wig-1.jpg", alt: "Black Pixie Cut Wig worn with glasses" },
      { url: "/assets/products/pixie-cut-wig-2.jpg", alt: "Pixie Cut Wig — curls styled by hand" },
      { url: "/assets/products/pixie-cut-wig-3.jpg", alt: "Pixie Cut Wig — side view" },
    ],
  },
];

export const STORE_CATALOG: CatalogItem[] = ITEMS.map((item) => ({ ...item, publishedAt: item.publishedAt ?? STORE_REBUILD }));
