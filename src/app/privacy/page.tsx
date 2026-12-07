import type { Metadata } from "next";
import Link from "next/link";
import { RSS_FEED_ALTERNATES, SITE_NAME, SITE_URL } from "@/data/site";
import { SubpageShell } from "../components/layout/SubpageShell";

export const metadata: Metadata = {
  title: "Privacy Notice (DPDP Act 2023)",
  description:
    "DPDP Act 2023 (India) compliant privacy policy, explicit consent notice, and data erasure rights for Sahil Poonia's portfolio.",
  alternates: {
    canonical: `${SITE_URL}/privacy`,
    types: RSS_FEED_ALTERNATES,
  },
  openGraph: {
    title: `Privacy Notice | ${SITE_NAME}`,
    description:
      "DPDP Act 2023 compliant privacy policy, consent metadata notice, and data withdrawal rights.",
    url: `${SITE_URL}/privacy`,
    type: "website",
  },
};

export default function PrivacyPage() {
  return (
    <SubpageShell>
      <article className="mx-auto w-full max-w-7xl">
        <div className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.75rem] uppercase tracking-[.16em]">
          <span>DPDP</span>
          <span>Privacy Notice</span>
        </div>

        <header className="mt-10">
          <h1 className="m-0 text-[clamp(2.2rem,5vw,4.2rem)] leading-[.96] font-[650] tracking-[-.04em] uppercase">
            Privacy &amp; Consent Notice.
          </h1>
          <p className="mt-4 text-sm uppercase tracking-[.14em] text-[#8a8a8a]">
            Digital Personal Data Protection Act, 2023 (India) · Version v1.0-dpdp-2023
          </p>
        </header>

        <div className="mt-10 space-y-10 border-t border-white/16 pt-8 text-[clamp(.95rem,1.1vw,1.05rem)] leading-[1.75] text-[#d4d4d4]">
          <section aria-labelledby="clear-notice">
            <h2
              id="clear-notice"
              className="m-0 text-lg font-semibold tracking-[-.02em] text-white"
            >
              1. Clear Notice &amp; Purpose Limitation
            </h2>
            <p className="mt-3">
              Only your <strong>email address</strong> is collected when you
              explicitly opt in to receive technical dispatches (new articles
              and engineering blueprints). Purpose is limited strictly to
              delivering those technical dispatches. There are{" "}
              <strong>zero tracking pixels</strong>,{" "}
              <strong>zero third-party analytics</strong>, and{" "}
              <strong>zero ad brokers</strong> on this site.
            </p>
          </section>

          <section aria-labelledby="consent-metadata">
            <h2
              id="consent-metadata"
              className="m-0 text-lg font-semibold tracking-[-.02em] text-white"
            >
              2. Consent Audit Metadata
            </h2>
            <p className="mt-3">
              To maintain verifiable proof of affirmative consent under the DPDP
              Act 2023, each opt-in records the following minimal audit metadata:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                <code className="border border-white/16 bg-[#141414] px-1.5 py-0.5 font-mono text-sm text-white">
                  email
                </code>{" "}
                — The email address you submitted.
              </li>
              <li>
                <code className="border border-white/16 bg-[#141414] px-1.5 py-0.5 font-mono text-sm text-white">
                  consentedAt
                </code>{" "}
                — UTC ISO-8601 timestamp when explicit consent was granted.
              </li>
              <li>
                <code className="border border-white/16 bg-[#141414] px-1.5 py-0.5 font-mono text-sm text-white">
                  consent_version
                </code>{" "}
                — Version identifier of this notice (
                <code className="font-mono text-white">v1.0-dpdp-2023</code>).
              </li>
              <li>
                <code className="border border-white/16 bg-[#141414] px-1.5 py-0.5 font-mono text-sm text-white">
                  ip_hash
                </code>{" "}
                — An anonymized one-way SHA-256 hash of the request IP address
                (raw IP addresses are not retained).
              </li>
            </ul>
          </section>

          <section aria-labelledby="erasure-rights">
            <h2
              id="erasure-rights"
              className="m-0 text-lg font-semibold tracking-[-.02em] text-white"
            >
              3. Right to Erasure &amp; Consent Withdrawal
            </h2>
            <p className="mt-3">
              You may withdraw consent at any time with the same ease as
              granting it:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                <strong>One-click unsubscribe:</strong> Every dispatch includes a
                direct link to{" "}
                <code className="border border-white/16 bg-[#141414] px-1.5 py-0.5 font-mono text-sm text-white">
                  /api/newsletter/unsubscribe
                </code>
                , which immediately revokes consent.
              </li>
              <li>
                <strong>Direct deletion:</strong> Email{" "}
                <a
                  href="mailto:contact@sahilpoonia.dev?subject=DPDP%20Data%20Erasure%20Request"
                  className="border-b border-white/40 text-white no-underline hover:border-white"
                >
                  contact@sahilpoonia.dev
                </a>{" "}
                to request complete erasure or correction of your record.
              </li>
            </ul>
          </section>

          <section aria-labelledby="data-fiduciary">
            <h2
              id="data-fiduciary"
              className="m-0 text-lg font-semibold tracking-[-.02em] text-white"
            >
              4. Data Fiduciary
            </h2>
            <p className="mt-3">
              Data Fiduciary:{" "}
              <strong className="text-white">
                Sahil (contact@sahilpoonia.dev)
              </strong>
              .
            </p>
          </section>
        </div>

        <div className="mt-12 flex flex-wrap gap-4 border-t border-white/16 pt-8">
          <Link
            href="/articles"
            className="inline-flex min-h-11 items-center border border-white/30 px-5 text-[.75rem] uppercase tracking-[.14em] text-white no-underline transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            Back to articles
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center px-5 text-[.75rem] uppercase tracking-[.14em] text-[#aaa] no-underline transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          >
            Home
          </Link>
        </div>
      </article>
    </SubpageShell>
  );
}
