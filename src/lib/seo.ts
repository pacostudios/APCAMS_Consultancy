/**
 * What search engines and link previews (WhatsApp, Facebook, LinkedIn) see.
 * Page titles use the template in the root layout: "About" becomes "About · AlcheMetanoia".
 */
import type { Metadata } from "next";
import { SITE_ASSETS } from "./site-assets";

export const BRAND = "AlcheMetanoia";

/**
 * The public address used in canonical links, the sitemap and share previews. Kept separate from
 * BETTER_AUTH_URL, which can be a server IP during setup; Google should only ever see the real domain.
 */
export const publicSiteUrl = () => (process.env.SITE_URL || "https://alchemetanoia.com").replace(/\/+$/, "");

export const DEFAULT_DESCRIPTION =
  "Psychotherapy, counselling, meditation and family dispute resolution in Shelley, Perth WA and online. Evidence-based, holistic care. Book a confidential session.";

/** 1200×630 share image (public/og-image.jpg). */
export const OG_IMAGE = { url: "/og-image.jpg", width: 1200, height: 630, alt: "AlcheMetanoia psychotherapy, counselling and mediation" };

/** Search engines show about 155–160 characters; cut longer text at a word. */
const clip = (text: string, max = 158) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max - 1))}…`);

/** Title, description, canonical address and share preview for one public page. */
export function pageMetadata({ title, description, path, image }: { title?: string; description: string; path: string; image?: string }): Metadata {
  const desc = clip(description);
  const images = image ? [{ url: image, alt: title ?? BRAND }] : [OG_IMAGE];
  return {
    // Absolute, so pages nested under another titled layout (service pages) still end in the brand.
    ...(title ? { title: { absolute: `${title} · ${BRAND}` } } : {}),
    description: desc,
    alternates: { canonical: path },
    openGraph: { title: title ? `${title} · ${BRAND}` : undefined, description: desc, url: path, images },
    twitter: { card: "summary_large_image", title: title ? `${title} · ${BRAND}` : undefined, description: desc, images: images.map((i) => i.url) },
  };
}

/** For sign-in, account and similar pages: never in search results. */
export const privatePage = (title: string): Metadata => ({ title, robots: { index: false, follow: false } });

/**
 * Service detail pages, matching the text each page shows (src/app/(site)/service/[slug]/page.tsx).
 * Keep these in step when that copy changes.
 */
export const SERVICE_SEO: Record<string, { name: string; description: string; image: string }> = {
  psychotherapy: {
    name: "Psychotherapy",
    description: "Our psychotherapy services utilize proven therapeutic approaches to help you navigate complex mental health challenges and develop healthy coping strategies.",
    image: SITE_ASSETS.SERVICE_DETAILS.psychotherapy.hero,
  },
  "counselling-services": {
    name: "Counselling Services",
    description: "Deep listening and empathy-driven support for individuals, couples, and families to address communication patterns and systemic harmony.",
    image: SITE_ASSETS.SERVICE_DETAILS.counsellingServices.hero,
  },
  "meditation-programs": {
    name: "Meditation Programs",
    description: "Cultivate presence and reduce stress through guided mindfulness training, breathwork, and transformative wellness retreats.",
    image: SITE_ASSETS.SERVICE_DETAILS.meditationPrograms.hero,
  },
  "personal-growth": {
    name: "Personal Growth",
    description: "Shift from 'What is wrong?' to 'What is right?'. Our growth programs use your internal resources to drive your evolution.",
    image: SITE_ASSETS.SERVICE_DETAILS.personalGrowth.hero,
  },
  "addiction-support": {
    name: "Addiction & Recovery Support",
    description: "Evidence-based treatment for substance abuse and behavioral addictions, focusing on reclaiming your agency and rebuilding your life.",
    image: SITE_ASSETS.SERVICE_DETAILS.addictionSupport.hero,
  },
  "healing-recovery": {
    name: "Healing & Recovery",
    description: "Compassionate support for grief, trauma, and PTSD using trauma-informed care to process difficult experiences and build resilience.",
    image: SITE_ASSETS.SERVICE_DETAILS.healingRecovery.hero,
  },
  mediation: {
    name: "Mediation & Family Dispute Resolution",
    description: "Professional family dispute resolution and mediation for families and couples: a structured, compassionate alternative to costly and stressful court proceedings.",
    image: SITE_ASSETS.SERVICE_DETAILS.mediation.hero,
  },
  "residential-couples-therapy": {
    name: "Residential Couples Therapy",
    description: "An immersive, limited-availability residential program for couples seeking a deeper breakthrough, focused entirely on rebuilding love, connection, and understanding.",
    image: SITE_ASSETS.SERVICE_DETAILS.residentialCouplesTherapy.hero,
  },
};

/** The practice's details as structured data, so search engines can show its name, address and services. */
export function businessJsonLd() {
  const base = publicSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${base}/#business`,
    name: BRAND,
    alternateName: "AlcheMetanoia Psychotherapy, Counselling and Mediation Services",
    description: DEFAULT_DESCRIPTION,
    url: base,
    logo: `${base}/logo.webp`,
    image: `${base}${OG_IMAGE.url}`,
    email: "info@alchemetanoia.com",
    telephone: "0490 2082731",
    address: {
      "@type": "PostalAddress",
      streetAddress: "42 Mosaic Street East",
      addressLocality: "Shelley",
      addressRegion: "WA",
      postalCode: "6148",
      addressCountry: "AU",
    },
    founder: { "@type": "Person", name: "Chacko (James) Vadayil Varkey", jobTitle: "Clinical Psychotherapist & Accredited FDRP" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: Object.entries(SERVICE_SEO).map(([slug, s]) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, url: `${base}/service/${slug}` },
      })),
    },
  };
}
