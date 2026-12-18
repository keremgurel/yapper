import { SITE_URL as SITE, safeJsonLdStringify } from "@/lib/json-ld";
import {
  yapperOrganization,
  yapperStudioSoftware,
} from "@/lib/seo/brand-entity";

const siteGraph = [
  {
    "@type": "WebSite",
    "@id": `${SITE}/#website`,
    url: SITE,
    name: "Yapper",
    alternateName: ["Yapper Studio", "ypr.app"],
    description:
      "Yapper Studio (ypr.app) is a real-camera talking-head video studio for ideas, scripts, recording, editing and publishing, on the web and on desktop.",
    publisher: { "@id": `${SITE}/#organization` },
    inLanguage: "en",
  },
  yapperOrganization(),
];
const products = {
  studio: yapperStudioSoftware(),
  train: {
    "@type": "SoftwareApplication",
    "@id": `${SITE}/products/train#software`,
    name: "Yapper Train",
    url: `${SITE}/products/train`,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web browser",
    description:
      "Speaking practice with prompts, a timer, recording, and optional AI coaching.",
  },
};
function JsonLd({ graph }: { graph: object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: safeJsonLdStringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }),
      }}
    />
  );
}
export function SiteJsonLd() {
  return <JsonLd graph={siteGraph} />;
}
export function ProductJsonLd({ product }: { product: keyof typeof products }) {
  return <JsonLd graph={[products[product]]} />;
}
export default function HomeJsonLd() {
  return <JsonLd graph={siteGraph} />;
}
