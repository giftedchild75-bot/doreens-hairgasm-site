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
const NOV_29_TIWA = new Date("2026-11-29T11:55:00+01:00");
const NOV_29_COLORED_BS = new Date("2026-11-29T15:10:00+01:00");

const ITEMS: CatalogItem[] = [
  // ---- Services: the owner's priced menu, sent on WhatsApp 2026-11-24 (one photo
  // album per service, prices in the captions — copied exactly). Photos are her own
  // album photos (owner's corrections, WhatsApp 2026-12-03: crossed-out stand-ins removed).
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
      // Owner marked this one "Second" (2026-11-24 9:34 PM).
      { url: "/assets/services/install-no-filter-clean.jpg", alt: "Clean install with a finely customised hairline, no filter" },
      { url: "/assets/services/install-book-appointment-sleek.jpg", alt: "Sleek install styled into a low ponytail by Doreen" },
      { url: "/assets/services/install-curly-yellow.jpg", alt: "Curly unit installed by Doreen" },
      { url: "/assets/services/install-curly-long.jpg", alt: "Long curly unit installed with a clean hairline" },
      { url: "/assets/services/install-straight-long.jpg", alt: "Long straight unit installed by Doreen" },
      // Owner (2026-12-03 voice note): this picture belongs to hair install, not the bouncy curls.
      { url: "/assets/services/install-curly-book-appointment.jpg", alt: "Long defined curly install by Doreen" },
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
    // Owner's straightening album (2026-11-24 10:29 PM); the old stand-in was crossed out on 2026-12-03.
    images: [
      { url: "/assets/services/straightening-11.jpg", alt: "Straight bob with a fringe, salon-straight finish" },
      { url: "/assets/services/straightening-12.jpg", alt: "Straightened bob unit on a mannequin" },
      { url: "/assets/services/straightening-13.jpg", alt: "Long straightened unit with brown tones on a mannequin" },
      { url: "/assets/services/straightening-14.jpg", alt: "Long sleek straightened black unit on a mannequin" },
      { url: "/assets/services/straightening-15.jpg", alt: "Long straightened ginger unit" },
    ],
    publishedAt: SERVICES_LIVE,
  },
  {
    // Owner (2026-12-03 voice note): "This is bouncy hair, not Deepwave." Slug kept so links don't break.
    name: "Bouncy Curls Styling",
    slug: "pixie-deepwave-curls-styling",
    description: "Bouncy curls styled on your unit. Priced by length — one price list for 5x5 closure hair, one for frontal hair — plus heatless curls.",
    kind: "service",
    category: "services",
    specs: ["Salon service", "Bouncy curls", "Heatless curls", "Book on WhatsApp"],
    // Owner's "Curling service" price list, WhatsApp 2026-11-29 10:44 am.
    variants: [
      { title: "5x5 hair — short bounce", price: 10_000 },
      { title: "5x5 hair — long bounce", price: 12_000 },
      { title: "Frontal hair — short bounce", price: 12_000 },
      { title: "Frontal hair — long bounce", price: 14_000 },
      { title: "Heatless curls — short hair", price: 8_000 },
      { title: "Heatless curls — long hair", price: 10_000 },
    ],
    images: [
      { url: "/assets/services/curling-bounce-front.jpg", alt: "Black bouncy curls styled on a frontal unit, front view" },
      { url: "/assets/services/curling-bounce-back.jpg", alt: "Black bouncy curls styled on a unit, back view" },
    ],
    publishedAt: SERVICES_LIVE,
  },
  {
    name: "Hairline Customisation",
    description: "Glueless hairline customisation: the lace hairline is shaped and finished so the unit looks natural without glue.",
    kind: "service",
    category: "services",
    specs: ["Salon service", "Glueless", "Book on WhatsApp"],
    // Owner, WhatsApp 2026-11-28 10:37 PM: "18k for frontal unit. 15k for closure units".
    variants: [
      { title: "Frontal unit", price: 18_000 },
      { title: "Closure unit", price: 15_000 },
    ],
    // Her hairline photos (2026-11-28), "First one" = the straight unit on the mannequin, then the claw-clip photo.
    images: [
      { url: "/assets/services/hairline-1.jpg", alt: "Glueless hairline customised on a straight frontal unit" },
      { url: "/assets/services/hairline-2.jpg", alt: "Customised closure hairline beside a blue claw clip" },
      { url: "/assets/services/hairline-3.jpg", alt: "Plucked, natural-looking hairline on a straight unit" },
      { url: "/assets/services/hairline-4.jpg", alt: "Glueless customisation on a curly unit" },
    ],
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
    description: "SDD bounce with a 5x5 closure. Available with or without fringe. Also in piano brown and burgundy — tell us the colour on WhatsApp.",
    kind: "physical",
    category: "wigs",
    texture: "wavy",
    colorFamily: "black",
    specs: ["SDD", "5x5 closure", "With or without fringe", "Black, piano brown, burgundy"],
    // Owner's "5by5 bounce" price list, WhatsApp 2026-11-29 10:41 am; she chose the 3:14 pm photo to go first.
    variants: [
      { title: '16"', price: 160_000, lengthInches: 16, laceType: "5x5 closure" },
      { title: '18"', price: 195_000, lengthInches: 18, laceType: "5x5 closure" },
      { title: '22"', price: 220_000, lengthInches: 22, laceType: "5x5 closure" },
    ],
    images: [
      { url: "/assets/products/sdd-bounce-5x5-black-box.jpg", alt: "Black 5x5 bounce unit held up beside a Doreen's Hairgasm box" },
      { url: "/assets/products/sdd-bounce-5x5-fringe-1.jpg", alt: "Black 5x5 bounce with fringe on a mannequin" },
      { url: "/assets/products/sdd-bounce-5x5-fringe-2.jpg", alt: "Black 5x5 bounce with fringe on a mannequin, angled" },
      { url: "/assets/products/sdd-bounce-5x5.jpg", alt: "SDD Bounce 5x5 — black bouncy waves worn in the salon" },
    ],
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
      // 2026-11-29: she added four orange photos and removed the plain brown and blonde ones.
      { url: "/assets/products/sdd-vietnamese-bone-straight-orange.jpg", alt: "SDD Vietnamese Bone Straight bob in orange" },
      { url: "/assets/products/sdd-vietnamese-bone-straight-orange-1.jpg", alt: "Orange bone straight bob with fringe, worn" },
      { url: "/assets/products/sdd-vietnamese-bone-straight-orange-2.jpg", alt: "Orange bone straight bob with fringe, worn, side view" },
      { url: "/assets/products/sdd-vietnamese-bone-straight-orange-3.jpg", alt: "Orange bone straight bob, back view" },
      { url: "/assets/products/sdd-vietnamese-bone-straight-orange-4.jpg", alt: "Orange bone straight bob with fringe being fitted" },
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
    // Source: owner's WhatsApp post, 2026-11-29 (photos 10:48 am, prices 3:10 pm).
    name: "Colored Bone Straight 5x5 Closure",
    description: "Colored bone straight with a 5x5 closure. 200g and 300g also available. Colours: brown, burgundy, Cajun, orange, chestnut, grey, blonde and wine — tell us the colour on WhatsApp.",
    kind: "physical",
    category: "wigs",
    texture: "straight",
    lengthGroup: "long",
    colorFamily: "fashion",
    specs: ["5x5 closure", "Bone straight", "200g & 300g available", "8 colours"],
    variants: [
      { title: '18"', price: 300_000, lengthInches: 18, laceType: "5x5 closure" },
      { title: '20"', price: 330_000, lengthInches: 20, laceType: "5x5 closure" },
      { title: '22"', price: 370_000, lengthInches: 22, laceType: "5x5 closure" },
      { title: '24"', price: 415_000, lengthInches: 24, laceType: "5x5 closure" },
      { title: '26"', price: 440_000, lengthInches: 26, laceType: "5x5 closure" },
      { title: '28"', price: 500_000, lengthInches: 28, laceType: "5x5 closure" },
    ],
    images: [
      { url: "/assets/products/colored-bone-straight-5x5-1.jpg", alt: "Long bone straight unit with a 5x5 closure on a mannequin, held up" },
      { url: "/assets/products/colored-bone-straight-5x5-2.jpg", alt: "Long bone straight unit with a 5x5 closure on a mannequin stand" },
    ],
    publishedAt: NOV_29_COLORED_BS,
  },
  {
    // Source: owner's WhatsApp post, 2026-11-29 11:55 am.
    name: "Tiwa Wig",
    description: "Tiwa wig, 45k. Extra charge if you want it styled as seen. Available in blonde, black, orange, brown and burgundy.",
    kind: "physical",
    category: "wigs",
    texture: "curly",
    lengthGroup: "bob",
    colorFamily: "blonde",
    specs: ["Short curls", "Styling as seen costs extra", "5 colours"],
    variants: ["Blonde", "Black", "Orange", "Brown", "Burgundy"].map((color) => ({ title: color, price: 45_000, color })),
    images: [
      { url: "/assets/products/tiwa-wig-blonde-1.jpg", alt: "Tiwa wig in blonde with pin curls, side view" },
      { url: "/assets/products/tiwa-wig-blonde-2.jpg", alt: "Tiwa wig in blonde with pin curls, back view" },
      { url: "/assets/products/tiwa-wig-blonde-3.jpg", alt: "Tiwa wig in blonde with a swept fringe" },
    ],
    publishedAt: NOV_29_TIWA,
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
