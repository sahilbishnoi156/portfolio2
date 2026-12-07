import type { NextRequest } from "next/server";
import { FONT_STACKS } from "@/lib/fontStacks";
import {
  checkRateLimit,
  extractClientIp,
  hashIp,
  isD1Configured,
  revokeSubscriberByToken,
} from "@/lib/cloudflareD1";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

function renderStatusHtml({
  title,
  tag,
  heading,
  body,
  detailHtml = "",
  status,
  headers = {},
}: {
  title: string;
  tag: string;
  heading: string;
  body: string;
  detailHtml?: string;
  status: number;
  headers?: Record<string, string>;
}): Response {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} — Sahil Poonia</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #000;
      color: #fff;
      font-family: ${FONT_STACKS.sans};
      padding: 24px;
    }
    main {
      max-width: 480px;
      border: 1px solid rgba(255,255,255,0.2);
      background: #080808;
      padding: 36px;
    }
    .tag {
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #8a8a8a;
      margin: 0 0 16px;
    }
    h1 {
      margin: 0 0 12px;
      font-family: ${FONT_STACKS.display};
      font-size: 28px;
      letter-spacing: -0.03em;
      text-transform: uppercase;
    }
    p {
      margin: 0 0 20px;
      color: #aaa;
      line-height: 1.6;
      font-size: 15px;
    }
    .detail {
      font-family: ${FONT_STACKS.mono};
      color: #fff;
      font-size: 13px;
    }
    a {
      display: inline-block;
      border: 1px solid rgba(255,255,255,0.3);
      color: #fff;
      text-decoration: none;
      padding: 10px 18px;
      font-size: 11px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }
    a:hover {
      background: #fff;
      color: #000;
    }
  </style>
</head>
<body>
  <main>
    <p class="tag">${escapeHtml(tag)}</p>
    <h1>${escapeHtml(heading)}</h1>
    <p>${escapeHtml(body)}</p>
    ${detailHtml}
    <a href="/">Return to portfolio</a>
  </main>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

export async function GET(request: NextRequest) {
  const clientIp = extractClientIp(request.headers);
  const ipHash = hashIp(clientIp);

  const rate = await checkRateLimit(`unsubscribe:${ipHash}`, 10, 60_000);
  if (!rate.allowed) {
    return renderStatusHtml({
      title: "Too Many Requests",
      tag: "Rate Limit",
      heading: "Please Wait",
      body: "Too many unsubscribe attempts. Please try again in a few seconds.",
      status: 429,
      headers: { "Retry-After": String(rate.retryAfterSeconds) },
    });
  }

  const token = request.nextUrl.searchParams.get("token")?.trim() ?? "";

  if (!TOKEN_PATTERN.test(token)) {
    return renderStatusHtml({
      title: "Invalid Link",
      tag: "DPDP Act 2023 · Withdrawal",
      heading: "Invalid Unsubscribe Link",
      body: "This unsubscribe link is missing or malformed. Use the unsubscribe link from your email, or email contact@sahilpoonia.dev for immediate erasure.",
      status: 400,
    });
  }

  const revokedAt = new Date().toISOString();

  if (isD1Configured()) {
    try {
      const revoked = await revokeSubscriberByToken(token, revokedAt);
      if (!revoked) {
        return renderStatusHtml({
          title: "Link Not Found",
          tag: "DPDP Act 2023 · Withdrawal",
          heading: "Subscription Not Found",
          body: "No active subscription matches this link, or consent was already withdrawn. Email contact@sahilpoonia.dev for data erasure assistance.",
          status: 404,
        });
      }

      console.info(
        "[DPDP_CONSENT_REVOKED]",
        JSON.stringify({ revokedAt, ipHash }),
      );

      return renderStatusHtml({
        title: "Consent Revoked",
        tag: "DPDP Act 2023 · Withdrawal",
        heading: "Consent Revoked",
        body: "You have been unsubscribed from all technical dispatches.",
        detailHtml: `<p class="detail">${escapeHtml(maskEmail(revoked.email))}</p>`,
        status: 200,
      });
    } catch (error) {
      console.error("[DPDP_D1_REVOKE_ERROR]", error);
      return renderStatusHtml({
        title: "Service Unavailable",
        tag: "DPDP Act 2023 · Withdrawal",
        heading: "Temporary Error",
        body: "Could not process consent withdrawal right now. Please retry shortly or email contact@sahilpoonia.dev.",
        status: 503,
      });
    }
  }

  if (process.env.NODE_ENV === "production") {
    return renderStatusHtml({
      title: "Service Unavailable",
      tag: "DPDP Act 2023 · Withdrawal",
      heading: "Storage Unavailable",
      body: "Newsletter storage is not configured. Email contact@sahilpoonia.dev for immediate erasure.",
      status: 503,
    });
  }

  return renderStatusHtml({
    title: "Consent Revoked",
    tag: "DPDP Act 2023 · Withdrawal",
    heading: "Consent Revoked",
    body: "You have been unsubscribed from all technical dispatches.",
    status: 200,
  });
}
