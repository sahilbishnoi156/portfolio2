import { RESUME_URL, SITE_NAME, SOCIAL_LINKS } from "@/data/site";
import Link from "next/link";
import { NewsletterSignup } from "../newsletter/NewsletterSignup";
import { SocialIcon } from "../SocialIcon";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem]";

const linkStyle = `group inline-flex min-h-11 items-center gap-1.5 px-2 text-[.75rem] uppercase tracking-[.12em] text-[#aaa] no-underline transition-colors hover:text-white motion-reduce:transition-none ${focusRing}`;

const compactLinkStyle = `group inline-flex min-h-9 items-center gap-1.5 text-[.75rem] uppercase tracking-[.12em] text-[#aaa] no-underline transition-colors hover:text-white motion-reduce:transition-none ${focusRing}`;

function FooterLinksList({
  vertical = false,
  includePrivacy = true,
}: {
  vertical?: boolean;
  includePrivacy?: boolean;
}) {
  return (
    <ul
      className={
        vertical
          ? "m-0 flex list-none flex-col items-start gap-1 p-0"
          : "m-0 flex list-none flex-wrap items-center gap-x-1 gap-y-1 p-0"
      }
    >
      <li>
        <a
          className={vertical ? compactLinkStyle : linkStyle}
          href={RESUME_URL}
          aria-label="Download resume"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-5"
          >
            <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" />
          </svg>
          Resume
        </a>
      </li>
      {SOCIAL_LINKS.map((link) => (
        <li key={link.label}>
          <Link
            className={vertical ? compactLinkStyle : linkStyle}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label}, opens in a new tab`}
          >
            <SocialIcon platform={link.platform} compact />
            {link.label}
          </Link>
        </li>
      ))}
      {includePrivacy && (
        <li>
          <Link className={vertical ? compactLinkStyle : linkStyle} href="/privacy">
            Privacy
          </Link>
        </li>
      )}
    </ul>
  );
}

function BackToTopButton({
  handleBackToTop,
  className = "",
}: {
  handleBackToTop: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={handleBackToTop}
      className={`group inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-6 border border-white/24 bg-transparent px-4 text-[.75rem] uppercase tracking-[.12em] text-white transition-colors hover:bg-white hover:text-black motion-reduce:transition-none ${focusRing} ${className}`}
    >
      Back to top
      <span
        aria-hidden="true"
        className="text-base leading-none transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none"
      >
        ↑
      </span>
    </button>
  );
}

export default function Footer({
  handleBackToTop,
  newsletter = false,
}: {
  handleBackToTop: () => void;
  newsletter?: boolean;
}) {
  if (!newsletter) {
    return (
      <footer className="relative z-10 mt-auto w-full border-t border-white/16 py-5 text-[#aaa]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <nav aria-label="Footer links">
              <FooterLinksList />
            </nav>
            <p className="mt-2 px-2 text-[.72rem] uppercase tracking-[.12em] text-[#777]">
              © {SITE_NAME}
            </p>
          </div>

          <BackToTopButton handleBackToTop={handleBackToTop} />
        </div>
      </footer>
    );
  }

  return (
    <footer className="relative z-10 mt-auto w-full pb-6 pt-4 text-[#aaa]">
      <div className="border border-white/16 bg-black">
        <div className="grid grid-cols-1 divide-y divide-white/16 lg:grid-cols-[minmax(12rem,0.85fr)_minmax(0,2fr)_minmax(12rem,0.85fr)] lg:divide-x lg:divide-y-0">
          {/* Left: Links */}
          <div className="order-2 flex flex-col justify-between p-5 sm:p-6 lg:order-1">
            <div>
              <p className="m-0 font-mono text-[.72rem] uppercase tracking-[.14em] text-[#8a8a8a]">
                Links
              </p>
              <nav aria-label="Footer links" className="mt-3">
                <FooterLinksList vertical includePrivacy={false} />
              </nav>
            </div>
            <p className="mt-6 text-[.72rem] uppercase tracking-[.12em] text-[#777] flex flex-wrap items-center gap-1 shrink-0">
              <svg xmlns="http://w3.org" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M14.83 14.83a4 4 0 1 1 0-5.66" />
              </svg>
              {SITE_NAME}
            </p>
          </div>

          {/* Center: Technical Dispatches */}
          <div className="order-1 flex flex-col justify-center bg-[#050505] p-5 sm:p-8 lg:order-2">
            <div className="mx-auto w-full">
              <NewsletterSignup variant="borderless" className="mt-0" />
            </div>
          </div>

          {/* Right: Index & Back to Top */}
          <div className="order-3 flex flex-col justify-between p-5 sm:p-6">
            <div>
              <p className="m-0 font-mono text-[.72rem] uppercase tracking-[.14em] text-[#8a8a8a]">
                Index
              </p>
              <nav aria-label="Site sections" className="mt-3">
                <ul className="m-0 flex list-none flex-col items-start gap-1 p-0">
                  <li>
                    <Link className={compactLinkStyle} href="/">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link className={compactLinkStyle} href="/articles">
                      Articles
                    </Link>
                  </li>
                  <li>
                    <Link className={compactLinkStyle} href="/blueprints">
                      Blueprints
                    </Link>
                  </li>
                  <li>
                    <Link className={compactLinkStyle} href="/privacy">
                      Privacy
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>

            <div className="mt-6">
              <BackToTopButton handleBackToTop={handleBackToTop} className="w-full" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
