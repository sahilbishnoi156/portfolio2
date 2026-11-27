interface SiteverifyResponse {
  success: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
}

function getExpectedHostnames(): Set<string> {
  return new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((hostname) => hostname.trim())
      .filter(Boolean),
  );
}

export function isTurnstileConfigured(): boolean {
  return Boolean(
    process.env.TURNSTILE_SECRET?.trim() && getExpectedHostnames().size > 0,
  );
}

/**
 * Validates a Cloudflare Turnstile response token server-side via Siteverify.
 * Fails closed on network errors, unexpected actions, or disallowed hostnames.
 */
export async function verifyTurnstileToken({
  token,
  remoteip,
  expectedAction,
}: {
  token: unknown;
  remoteip?: string;
  expectedAction: string;
}): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET?.trim();
  const expectedHostnames = getExpectedHostnames();

  if (
    !secret ||
    expectedHostnames.size === 0 ||
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048
  ) {
    return false;
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      ...(remoteip && remoteip !== "unknown" ? { remoteip } : {}),
    });

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(10_000),
        body,
      },
    );

    if (!response.ok) return false;

    const result = (await response.json()) as SiteverifyResponse;
    return (
      result.success === true &&
      result.action === expectedAction &&
      typeof result.hostname === "string" &&
      expectedHostnames.has(result.hostname)
    );
  } catch {
    return false;
  }
}
