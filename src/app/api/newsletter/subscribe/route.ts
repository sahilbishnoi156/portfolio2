import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  checkRateLimit,
  extractClientIp,
  hashIp,
  isD1Configured,
  upsertNewsletterSubscriber,
} from "@/lib/cloudflareD1";
import {
  isTurnstileConfigured,
  verifyTurnstileToken,
} from "@/lib/turnstile";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONSENT_VERSION = "v1.0-dpdp-2023";

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const ipHash = hashIp(clientIp);

  const rate = await checkRateLimit(`subscribe:${ipHash}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many subscription attempts. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let body: { email?: unknown; consent?: unknown; turnstileToken?: unknown };
  try {
    body = (await request.json()) as {
      email?: unknown;
      consent?: unknown;
      turnstileToken?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const consent = body.consent === true;

  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 },
    );
  }

  if (!consent) {
    return NextResponse.json(
      {
        error:
          "Explicit affirmative consent (consent: true) is required under the DPDP Act 2023.",
      },
      { status: 400 },
    );
  }

  if (isTurnstileConfigured() || process.env.NODE_ENV === "production") {
    const validHuman = await verifyTurnstileToken({
      token: body.turnstileToken,
      remoteip: clientIp,
      expectedAction: "newsletter",
    });

    if (!validHuman) {
      return NextResponse.json(
        { error: "Bot verification failed. Please complete the challenge and retry." },
        { status: 403 },
      );
    }
  }

  const consentedAt = new Date().toISOString();
  const unsubscribeToken = randomBytes(24).toString("base64url");

  if (isD1Configured()) {
    try {
      await upsertNewsletterSubscriber({
        email,
        consentedAt,
        consentVersion: CONSENT_VERSION,
        ipHash,
        unsubscribeToken,
      });
    } catch (error) {
      console.error("[DPDP_D1_UPSERT_ERROR]", error);
      return NextResponse.json(
        { error: "Unable to record subscription right now. Please try again later." },
        { status: 503 },
      );
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Newsletter storage is not configured." },
      { status: 503 },
    );
  }

  console.info(
    "[DPDP_CONSENT_RECORDED]",
    JSON.stringify({ consentedAt, consentVersion: CONSENT_VERSION, ipHash }),
  );

  return NextResponse.json(
    {
      ok: true,
      message: "Subscribed. Your explicit consent has been recorded.",
      audit: {
        consentedAt,
        consentVersion: CONSENT_VERSION,
        ipHash,
      },
      unsubscribeUrl: `/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`,
    },
    { status: 201 },
  );
}
