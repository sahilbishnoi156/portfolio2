import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(request: NextRequest) {
  const rawEmail = request.nextUrl.searchParams.get("email")?.trim() ?? "";
  const token = request.nextUrl.searchParams.get("token")?.trim() ?? "";
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";

  const ipHash = createHash("sha256").update(ip).digest("hex");

  console.info(
    "[DPDP_CONSENT_REVOKED]",
    JSON.stringify({
      email: rawEmail || undefined,
      token: token || undefined,
      revokedAt: new Date().toISOString(),
      ipHash,
    }),
  );

  const displayEmail = rawEmail
    ? `<p class="email">${escapeHtml(rawEmail)}</p>`
    : "";

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Consent Revoked — Sahil Poonia</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #000;
      color: #fff;
      font-family: Arial, Helvetica, sans-serif;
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
    .email {
      font-family: monospace;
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
    <p class="tag">DPDP Act 2023 · Withdrawal</p>
    <h1>Consent Revoked</h1>
    <p>You have been unsubscribed from all technical dispatches.</p>
    ${displayEmail}
    <a href="/">Return to portfolio</a>
  </main>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
