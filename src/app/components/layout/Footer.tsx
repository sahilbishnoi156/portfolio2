import { RESUME_URL, SITE_NAME, SOCIAL_LINKS } from "@/data/site";
import Link from "next/link";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[.3rem]";

const linkStyle = `group inline-flex min-h-11 items-center gap-1.5 px-2 text-[.65rem] uppercase tracking-[.14em] text-[#aaa] no-underline transition-colors hover:text-white motion-reduce:transition-none ${focusRing}`;

export default function Footer({
  handleBackToTop,
}: {
  handleBackToTop: () => void;
}) {
  return (
    <footer className="relative z-10 mt-auto w-full border-t border-white/16 py-5 text-[#aaa]">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <nav aria-label="Footer links">
            <ul className="m-0 flex list-none flex-wrap items-center gap-x-1 gap-y-1 p-0">
              <li>
                <a className={linkStyle} href={RESUME_URL} aria-label="Download resume">
                  Resume
                </a>
              </li>
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    className={linkStyle}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${link.label}, opens in a new tab`}
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className="text-[.75em] text-[#777] transition-transform group-hover:-translate-y-px group-hover:translate-x-px motion-reduce:transition-none"
                    >
                      ↗
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                <Link className={linkStyle} href="/privacy">
                  Privacy
                </Link>
              </li>
            </ul>
          </nav>
          <p className="mt-2 px-2 text-[.58rem] uppercase tracking-[.14em] text-[#666]">
            © {SITE_NAME}
          </p>
        </div>

        <button
          type="button"
          onClick={handleBackToTop}
          className={`group inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-6 border border-white/24 bg-transparent px-4 text-[.65rem] uppercase tracking-[.14em] text-white transition-colors hover:bg-white hover:text-black motion-reduce:transition-none ${focusRing}`}
        >
          Back to top
          <span
            aria-hidden="true"
            className="text-base leading-none transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            ↑
          </span>
        </button>
      </div>
    </footer>
  );
}
