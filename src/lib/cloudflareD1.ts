import { createHash } from "node:crypto";

interface D1QueryResult<T> {
  results: T[];
  success: boolean;
}

interface D1ApiResponse<T> {
  success: boolean;
  errors?: Array<{ code: number; message: string }>;
  result?: D1QueryResult<T>[];
}

export interface SubscriberInput {
  email: string;
  consentedAt: string;
  consentVersion: string;
  ipHash: string;
  unsubscribeToken: string;
}

const memoryRateLimits = new Map<string, { count: number; resetAt: number }>();

function getD1Config() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !databaseId || !apiToken) return null;
  return { accountId, databaseId, apiToken };
}

export function isD1Configured(): boolean {
  return getD1Config() !== null;
}

export function extractClientIp(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }

  return headers.get("x-real-ip")?.trim() || "unknown";
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

export async function queryD1<T extends Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const config = getD1Config();
  if (!config) {
    throw new Error("Cloudflare D1 environment variables are not configured.");
  }

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${config.accountId}/d1/database/${config.databaseId}/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql, params }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`D1 HTTP error: ${response.status}`);
  }

  const payload = (await response.json()) as D1ApiResponse<T>;
  if (!payload.success || !payload.result?.[0]?.success) {
    const message = payload.errors?.[0]?.message || "D1 query execution failed.";
    throw new Error(message);
  }

  return payload.result[0].results ?? [];
}

function checkMemoryRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = memoryRateLimits.get(key);

  if (!entry || entry.resetAt <= now) {
    memoryRateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  entry.count += 1;
  if (entry.count > maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Enforces fixed-window per-key rate limits in D1 (or in-memory fallback locally).
 */
export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  if (!isD1Configured()) {
    return checkMemoryRateLimit(key, maxRequests, windowMs);
  }

  const now = Date.now();
  const nextReset = now + windowMs;

  try {
    const rows = await queryD1<{ count: number; reset_at: number }>(
      `INSERT INTO api_rate_limits (key, count, reset_at)
       VALUES (?, 1, ?)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN api_rate_limits.reset_at <= ? THEN 1 ELSE api_rate_limits.count + 1 END,
         reset_at = CASE WHEN api_rate_limits.reset_at <= ? THEN ? ELSE api_rate_limits.reset_at END
       RETURNING count, reset_at;`,
      [key, nextReset, now, now, nextReset],
    );

    const row = rows[0];
    if (!row) {
      return checkMemoryRateLimit(key, maxRequests, windowMs);
    }

    if (Number(row.count) > maxRequests) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((Number(row.reset_at) - now) / 1000)),
      };
    }

    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    return checkMemoryRateLimit(key, maxRequests, windowMs);
  }
}

export async function upsertNewsletterSubscriber(
  input: SubscriberInput,
): Promise<void> {
  await queryD1(
    `INSERT INTO newsletter_subscribers
       (email, status, unsubscribe_token, consented_at, consent_version, ip_hash, revoked_at)
     VALUES (?, 'active', ?, ?, ?, ?, NULL)
     ON CONFLICT(email) DO UPDATE SET
       status = 'active',
       unsubscribe_token = excluded.unsubscribe_token,
       consented_at = excluded.consented_at,
       consent_version = excluded.consent_version,
       ip_hash = excluded.ip_hash,
       revoked_at = NULL;`,
    [
      input.email,
      input.unsubscribeToken,
      input.consentedAt,
      input.consentVersion,
      input.ipHash,
    ],
  );
}

export async function revokeSubscriberByToken(
  token: string,
  revokedAt: string,
): Promise<{ email: string } | null> {
  const rows = await queryD1<{ email: string }>(
    `UPDATE newsletter_subscribers
     SET status = 'unsubscribed', revoked_at = ?
     WHERE unsubscribe_token = ?
     RETURNING email;`,
    [revokedAt, token],
  );

  return rows[0] ?? null;
}
