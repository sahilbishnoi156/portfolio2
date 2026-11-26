import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONSENT_VERSION = "v1.0-dpdp-2023";

function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: NextRequest) {
  let body: { email?: unknown; consent?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; consent?: unknown };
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

  const consentedAt = new Date().toISOString();
  const ipHash = hashIp(extractClientIp(request));

  const auditRecord = {
    email,
    consentedAt,
    consentVersion: CONSENT_VERSION,
    ipHash,
  };

  console.info("[DPDP_CONSENT_RECORDED]", JSON.stringify(auditRecord));

  return NextResponse.json(
    {
      ok: true,
      message: "Subscribed. Your explicit consent has been recorded.",
      audit: {
        consentedAt,
        consentVersion: CONSENT_VERSION,
        ipHash,
      },
      unsubscribeUrl: `/api/newsletter/unsubscribe?email=${encodeURIComponent(email)}`,
    },
    { status: 201 },
  );
}
