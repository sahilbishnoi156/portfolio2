"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Script from "next/script";
import { ArrowUpRightIcon } from "../icons/InterfaceIcons";

type TurnstileWidgetId = string;
type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      theme?: "light" | "dark" | "auto";
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => TurnstileWidgetId;
  reset: (widgetId: TurnstileWidgetId) => void;
  remove?: (widgetId: TurnstileWidgetId) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function NewsletterSignup({
  className = "mt-10 sm:mt-16",
  variant = "default",
}: {
  className?: string;
  variant?: "default" | "borderless";
}) {
  const headingId = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);

  const renderTurnstile = useCallback(() => {
    if (
      !TURNSTILE_SITE_KEY ||
      !window.turnstile ||
      !turnstileContainerRef.current ||
      widgetIdRef.current !== null
    ) {
      return;
    }

    widgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      action: "newsletter",
      theme: "dark",
      callback: (token: string) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
    });
  }, []);

  useEffect(() => {
    renderTurnstile();
    return () => {
      if (widgetIdRef.current !== null && window.turnstile?.remove) {
        window.turnstile.remove(widgetIdRef.current);
      }
      widgetIdRef.current = null;
    };
  }, [renderTurnstile]);

  const resetTurnstile = useCallback(() => {
    if (widgetIdRef.current !== null && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
      setTurnstileToken("");
    }
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          consent,
          turnstileToken,
        }),
      });

      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Subscription could not be completed.");
        resetTurnstile();
        return;
      }

      setStatus("success");
      setMessage(data.message ?? "Subscribed. Your explicit consent has been recorded.");
      setEmail("");
      setConsent(false);
    } catch {
      setStatus("error");
      setMessage("Network error while submitting. Please try again.");
      resetTurnstile();
    }
  };

  const canSubmit =
    consent &&
    status !== "submitting" &&
    (!TURNSTILE_SITE_KEY || turnstileToken.length > 0);

  const surfaceClass =
    variant === "borderless"
      ? "bg-transparent p-0"
      : "border border-white/16 bg-[#080808] p-4 sm:p-6 md:p-8";

  return (
    <section
      aria-labelledby={headingId}
      className={`${surfaceClass} ${className}`}
    >
      {TURNSTILE_SITE_KEY && (
        <Script
          id="cf-turnstile-api"
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderTurnstile}
        />
      )}

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="m-0 text-xs font-semibold uppercase tracking-[.06em] text-[#8a8a8a]">
          Technical Dispatches
        </p>
        <Link
          href="/feed.xml"
          className="text-xs font-semibold uppercase tracking-[.06em] text-[#aaa] no-underline hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
        >
          <span className="inline-flex items-center gap-1">
            RSS Feed <ArrowUpRightIcon className="size-3.5" />
          </span>
        </Link>
      </div>

      <h2
        id={headingId}
        className="mt-2.5 text-[clamp(1.15rem,2.2vw,1.75rem)] font-semibold tracking-[-.03em] text-white sm:mt-3"
      >
        Subscribe for new articles and architecture blueprints.
      </h2>

      <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:mt-6 sm:gap-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
          <label className="flex-1">
            <span className="sr-only">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "success") {
                  setStatus("idle");
                  setMessage("");
                  resetTurnstile();
                }
              }}
              placeholder="you@domain.com"
              className="min-h-11 w-full border border-white/20 bg-black px-3.5 text-sm text-white placeholder:text-[#8a8a8a] focus:border-white focus:outline-none sm:px-4"
            />
          </label>
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center border border-white/30 bg-white px-6 text-xs font-semibold uppercase tracking-[.06em] text-black transition-colors hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:border-white/16 disabled:bg-white/15 disabled:text-white/40 disabled:hover:bg-white/15 disabled:hover:text-white/40 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            {status === "submitting" ? "Recording..." : "Subscribe"}
          </button>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-[1.6] font-semibold text-[#aaa] sm:gap-3">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (status === "success") {
                setStatus("idle");
                setMessage("");
                resetTurnstile();
              }
            }}
            required
            className="mt-0.5 size-4 shrink-0 accent-white"
          />
          <span>
            I explicitly consent to receive technical dispatches at this email
            address under the{" "}
            <Link
              href="/privacy"
              className="border-b border-white/40 text-white no-underline hover:border-white"
            >
              DPDP Act 2023 Privacy Notice
            </Link>
            . Zero tracking, one-click withdrawal anytime.
          </span>
        </label>

        {TURNSTILE_SITE_KEY && (
          <div
            ref={turnstileContainerRef}
            className={status === "success" ? "hidden" : "min-h-[65px]"}
          />
        )}

        {message && (
          <div
            role="status"
            aria-live="polite"
            className={
              status === "error"
                ? "m-0 text-sm text-red-400"
                : "flex items-center gap-3 border border-emerald-400/40 bg-emerald-950/30 px-4 py-3 text-sm font-medium text-white sm:text-base"
            }
          >
            {status === "success" && (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="size-5 shrink-0 text-emerald-400"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            )}
            <p className="m-0">{message}</p>
          </div>
        )}
      </form>
    </section>
  );
}
