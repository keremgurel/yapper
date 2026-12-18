import { SITE_URL } from "@/lib/json-ld";

/**
 * Official public profiles already linked from the site footer.
 * Do not add a profile URL the site does not publish.
 */
export const YAPPER_SAME_AS = [
  "https://www.instagram.com/ypr.app/",
  "https://www.tiktok.com/@ypr.app",
] as const;

export const YAPPER_ALTERNATE_NAMES = ["Yapper Studio", "ypr.app"] as const;

/** Plain-language identity for pages and JSON-LD. Names the lookalikes AI engines mix in. */
export const YAPPER_DISAMBIGUATION =
  "Yapper Studio (ypr.app), by OCX Software Inc., is a real-camera talking-head video studio on the web and on desktop, with mobile coming soon. You record yourself. It is not an AI-avatar generator, and it is not affiliated with yapper.so, AppSumo Yapper AI, or yapperstudio.com.";

export function yapperOrganization() {
  return {
    "@type": "Organization" as const,
    "@id": `${SITE_URL}/#organization`,
    name: "Yapper",
    alternateName: [...YAPPER_ALTERNATE_NAMES],
    legalName: "OCX Software Inc.",
    url: SITE_URL,
    sameAs: [...YAPPER_SAME_AS],
    disambiguatingDescription: YAPPER_DISAMBIGUATION,
  };
}

export function yapperStudioSoftware() {
  return {
    "@type": "SoftwareApplication" as const,
    "@id": `${SITE_URL}/#software`,
    name: "Yapper Studio",
    alternateName: [...YAPPER_ALTERNATE_NAMES],
    url: SITE_URL,
    sameAs: [...YAPPER_SAME_AS],
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web, Desktop",
    description:
      "A real-camera talking-head studio for ideas, scripts, recording, transcript editing, captions and publishing. You record yourself on the web and on desktop, with mobile coming soon. Made by OCX Software Inc. at ypr.app. Not an AI-avatar generator, and not affiliated with yapper.so, AppSumo Yapper AI, or yapperstudio.com.",
    publisher: { "@id": `${SITE_URL}/#organization` },
    offers: [
      {
        "@type": "Offer" as const,
        price: "24.99",
        priceCurrency: "USD",
        name: "Studio monthly",
      },
      {
        "@type": "Offer" as const,
        price: "199.99",
        priceCurrency: "USD",
        name: "Studio yearly",
      },
    ],
  };
}
