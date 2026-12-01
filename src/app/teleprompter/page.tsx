import Link from "next/link";
import { Check } from "lucide-react";

import MarketingLayout from "@/components/marketing/marketing-layout";
import Breadcrumbs from "@/components/marketing/breadcrumbs";
import StudioCtaButton from "@/components/marketing/studio-cta-button";
import FreeTeleprompter from "@/components/teleprompter/free-teleprompter";
import {
  FREE_TELEPROMPTER_PATH,
  freeTeleprompterFaq,
  howToSteps,
  paceGuide,
  readingTips,
  relatedReads,
} from "@/data/free-teleprompter-content";
import { SITE_URL, safeJsonLdStringify } from "@/lib/json-ld";
import { marketingMetadata } from "@/lib/marketing-metadata";

const TITLE = "Free Online Teleprompter: No Signup, Record Yourself | Yapper";
const DESCRIPTION =
  "A free teleprompter that runs in your browser. Paste your script, set the speed, mirror the text and record yourself. No signup, and nothing is uploaded.";

export const metadata = marketingMetadata(
  TITLE,
  DESCRIPTION,
  FREE_TELEPROMPTER_PATH,
  { brandSuffix: false },
);

const features = [
  "Speed in real words per minute, with a live time-left count",
  "Text size, text width and four color schemes",
  "Mirror mode for beam-splitter glass rigs",
  "Space to start and pause, arrow keys to change speed",
  "3, 5 or 10 second countdown",
  "Full screen with the controls hidden while you read",
  "Camera preview and recording, saved to your device",
  "Script and settings kept in your browser, never uploaded",
];

export default function FreeTeleprompterPage() {
  const url = `${SITE_URL}${FREE_TELEPROMPTER_PATH}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: "Free Online Teleprompter by Yapper",
      url,
      description: DESCRIPTION,
      applicationCategory: "MultimediaApplication",
      applicationSubCategory: "Teleprompter",
      operatingSystem: "Any. Runs in a modern web browser.",
      browserRequirements:
        "Requires JavaScript. Camera recording needs a browser that supports MediaRecorder.",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: features,
      publisher: { "@type": "Organization", name: "Yapper", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: freeTeleprompterFaq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "How to use a free online teleprompter",
      step: howToSteps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: step.text,
      })),
    },
  ];

  return (
    <MarketingLayout>
      {jsonLd.map((data, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(data) }}
        />
      ))}

      <section className="marketing-hero" style={{ paddingBlock: "56px 40px" }}>
        <div className="marketing-container">
          <Breadcrumbs
            items={[
              { label: "Yapper", href: "/" },
              {
                label: "Free online teleprompter",
                href: FREE_TELEPROMPTER_PATH,
              },
            ]}
          />
          <h1 className="type-h1">Free online teleprompter</h1>
          <p className="marketing-lede">
            Paste your script, set the speed and read to the camera. It runs in
            your browser on a laptop, tablet or phone. No signup, no watermark
            and no time limit, and your script never leaves this page.
          </p>
        </div>
      </section>

      <section
        className="marketing-container"
        style={{ paddingBottom: 72 }}
        aria-label="Teleprompter"
      >
        <FreeTeleprompter />
        <p className="marketing-note">
          Shortcuts: <strong>Space</strong> start or pause, <strong>↑ ↓</strong>{" "}
          speed, <strong>+ −</strong> text size, <strong>M</strong> mirror,{" "}
          <strong>F</strong> full screen, <strong>R</strong> back to the top.
        </p>
      </section>

      <section className="marketing-section marketing-rule">
        <div
          className="marketing-container marketing-split"
          style={{ alignItems: "start" }}
        >
          <div>
            <h2 className="type-h2">How to use this teleprompter</h2>
            <ol
              style={{
                marginTop: 24,
                display: "grid",
                gap: 20,
                paddingLeft: 0,
                listStyle: "none",
              }}
            >
              {howToSteps.map((step, index) => (
                <li key={step.title}>
                  <h3 className="type-h3" style={{ fontSize: 20 }}>
                    {index + 1}. {step.title}
                  </h3>
                  <p className="type-description" style={{ marginTop: 6 }}>
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="type-h2">What is in it</h2>
            <ul className="marketing-benefits" style={{ marginTop: 24 }}>
              {features.map((feature) => (
                <li key={feature}>
                  <Check size={16} />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="marketing-section marketing-rule">
        <div className="marketing-container">
          <h2 className="type-h2">How fast should a teleprompter scroll?</h2>
          <p
            className="type-description"
            style={{ marginTop: 16, maxWidth: "62ch" }}
          >
            Speed here is measured in words per minute, the same unit you use
            when you talk. These are starting points. Reading feels different
            once the camera is on, so test a short take before you commit. The{" "}
            <Link
              href="/blog/words-per-minute-speaking"
              className="underline underline-offset-4"
            >
              words per minute guide
            </Link>{" "}
            explains how to measure your own pace.
          </p>
          <div style={{ overflowX: "auto", marginTop: 28 }}>
            <table
              style={{
                width: "100%",
                minWidth: 560,
                borderCollapse: "collapse",
                fontSize: 15,
              }}
            >
              <caption
                style={{
                  position: "absolute",
                  width: 1,
                  height: 1,
                  overflow: "hidden",
                  clip: "rect(0 0 0 0)",
                }}
              >
                Suggested teleprompter speeds by use
              </caption>
              <thead>
                <tr
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid var(--sg-border-strong)",
                  }}
                >
                  <th scope="col" style={{ padding: "10px 12px 10px 0" }}>
                    Use
                  </th>
                  <th scope="col" style={{ padding: "10px 12px" }}>
                    Words per minute
                  </th>
                  <th scope="col" style={{ padding: "10px 0 10px 12px" }}>
                    Why
                  </th>
                </tr>
              </thead>
              <tbody>
                {paceGuide.map(([use, wpm, why]) => (
                  <tr
                    key={use}
                    style={{ borderBottom: "1px solid var(--sg-border)" }}
                  >
                    <th
                      scope="row"
                      style={{
                        padding: "12px 12px 12px 0",
                        textAlign: "left",
                        fontWeight: 500,
                      }}
                    >
                      {use}
                    </th>
                    <td style={{ padding: "12px" }}>{wpm}</td>
                    <td
                      style={{
                        padding: "12px 0 12px 12px",
                        color: "var(--sg-text-muted)",
                      }}
                    >
                      {why}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="marketing-section marketing-rule">
        <div className="marketing-container">
          <h2 className="type-h2">
            How to read a script without sounding like you are reading
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "32px 40px",
              marginTop: 40,
            }}
          >
            {readingTips.map((tip) => (
              <div key={tip.title}>
                <h3 className="type-h3" style={{ fontSize: 20 }}>
                  {tip.title}
                </h3>
                <p
                  className="type-description"
                  style={{ marginTop: 8, color: "var(--sg-text-muted)" }}
                >
                  {tip.text}
                </p>
              </div>
            ))}
          </div>
          <p
            className="type-description"
            style={{ marginTop: 40, maxWidth: "64ch" }}
          >
            Not sure whether to read at all? The{" "}
            <Link
              href="/blog/how-to-memorize-a-script"
              className="underline underline-offset-4"
            >
              memorize-a-script guide
            </Link>{" "}
            shows when talking points or memorizing the opening works better,
            and{" "}
            <Link
              href="/blog/what-is-a-teleprompter"
              className="underline underline-offset-4"
            >
              what a teleprompter is
            </Link>{" "}
            covers glass rigs and when you need one.
          </p>
        </div>
      </section>

      <section className="marketing-section marketing-rule">
        <div
          className="marketing-container marketing-split"
          style={{ alignItems: "start" }}
        >
          <div>
            <h2 className="type-h2">
              A prompter is one step. Yapper Studio does the rest.
            </h2>
            <p className="type-description">
              This page is a standalone tool. If you make videos regularly,
              Yapper Studio keeps the whole job in one place: capture ideas,
              write the script with AI help, record with a built-in
              teleprompter, remove silences and retakes with one-click edit, add
              captions and schedule the post. It runs on the web and as a
              desktop app, which is on Mac today, and mobile is coming soon.
            </p>
            <div className="marketing-actions">
              <StudioCtaButton size="lg" />
              <Link
                href="/features/teleprompter-recorder"
                className="marketing-text-link"
              >
                See the Studio teleprompter recorder
              </Link>
            </div>
            <p className="marketing-note">7 days free. Cancel anytime.</p>
          </div>
          <div>
            <h3 className="type-h3" style={{ fontSize: 20 }}>
              Keep reading
            </h3>
            <ul
              style={{
                marginTop: 16,
                display: "grid",
                gap: 12,
                paddingLeft: 0,
                listStyle: "none",
              }}
            >
              {relatedReads.map((read) => (
                <li key={read.href}>
                  <Link
                    href={read.href}
                    className="underline underline-offset-4"
                  >
                    {read.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="marketing-section marketing-rule">
        <div className="marketing-container">
          <h2 className="type-h2 mb-8">Free teleprompter questions</h2>
          <div className="marketing-faq">
            {freeTeleprompterFaq.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
