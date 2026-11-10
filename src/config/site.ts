// Central brand + site settings. Change the brand here and it updates everywhere.
export const site = {
  name: "Placeview",
  tagline: "Discover places before you visit",
  description:
    "Explore hotels, venues, properties, campuses and galleries across Zambia through photographs and immersive 360° virtual tours.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_ZM",
  currency: "ZMW",
  currencySymbol: "K",
  contact: {
    email: "hello@example.com", // TODO: replace with real email
    phone: "+260 970 000 000", // TODO: replace with real number
    whatsapp: "260970000000", // digits only, international format, no +
    address: "Lusaka, Zambia",
  },
  social: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    linkedin: "https://linkedin.com/",
  },
  nav: [
    { href: "/discover", label: "Discover" },
    { href: "/#categories", label: "Categories" },
    { href: "/#locations", label: "Locations" },
    { href: "/services", label: "Virtual Tour Services" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
} as const;

export type TourType = "kuula" | "street_view" | "external" | "none";
