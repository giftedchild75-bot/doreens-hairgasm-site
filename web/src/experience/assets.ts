/**
 * Asset manifest: only the owner's real photos (no stock, no borrowed models). Each portrait
 * links to the piece or service it shows, so the world doubles as the shop's front door.
 * Low-quality tier loads the first 8 only.
 */
export interface Portrait {
  src: string;
  label: string;
  href: string;
}

export const PORTRAITS: Portrait[] = [
  { src: "/assets/products/13x6-hd-frontal-22-worn.jpg", label: "13x6 HD Frontal", href: "/products/13x6-hd-frontal-lace-22" },
  { src: "/assets/services/install-fringe-styled.jpg", label: "Hair Installation", href: "/services#hair-installation" },
  { src: "/assets/products/deepwave-ponytail-combo-1.jpg", label: "Deepwave Ponytail", href: "/products/deepwave-ponytail-swiss-lace-frontal-combo" },
  { src: "/assets/products/sdd-vietnam-bone-straight-fringe-cajun.jpg", label: "Bone Straight Fringe", href: "/products/sdd-vietnam-bone-straight-2x6-closure-fringe" },
  { src: "/assets/services/curls-styling-book-appointment.jpg", label: "Curls Styling", href: "/services#pixie-deepwave-curls-styling" },
  { src: "/assets/products/sdd-pixie-curls-burgundy.jpg", label: "SDD Pixie Curls", href: "/products/sdd-pixie-curls" },
  { src: "/assets/products/bouncy-ponytail-combo-worn.jpg", label: "Bouncy Ponytail", href: "/products/bouncy-ponytail-swiss-lace-combo" },
  { src: "/assets/products/sdd-factory-pixie-curls-1.jpg", label: "Factory Pixie Curls", href: "/products/sdd-factory-made-pixie-curls" },
  { src: "/assets/products/futura-wig-burgundy.jpg", label: "Futura Wig", href: "/products/futura-wig" },
  { src: "/assets/products/sdd-bob-wig-blonde-dark-root.jpg", label: "SDD Bob Wig", href: "/products/sdd-bob-wig-factory-wig" },
  { src: "/assets/products/sdd-bounce-5x5.jpg", label: "SDD Bounce 5x5", href: "/products/sdd-bounce-fw-5x5" },
  { src: "/assets/products/pixie-curls-fringe-14.jpg", label: "Pixie Curls Fringe", href: "/products/pixie-curls-fringe" },
];

export const portraitsFor = (quality: 0 | 1 | 2) => (quality === 0 ? PORTRAITS.slice(0, 8) : PORTRAITS);
