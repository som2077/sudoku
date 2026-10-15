import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
const globalSecurity = globalThis as typeof globalThis & {
  sudokuSecurityBuckets?: Map<string, Bucket>;
};

function store() {
  return (globalSecurity.sudokuSecurityBuckets ??= buckets);
}

export function requestKey(request: NextRequest, scope: string) {
  const forwarded = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const address = forwarded || request.headers.get("x-real-ip") || "unknown";
  return `${scope}:${createHash("sha256").update(address).digest("hex").slice(0, 24)}`;
}

export function allowRate(
  request: NextRequest,
  scope: string,
  limit: number,
  windowMs: number,
) {
  const key = requestKey(request, scope);
  const now = Date.now();
  const current = store().get(key);
  if (!current || current.resetAt <= now) {
    store().set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export function validDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export function validName(value: unknown) {
  return (
    typeof value === "string" && /^[\p{L}\p{N}_ -]{1,24}$/u.test(value.trim())
  );
}

export function validInteger(
  value: unknown,
  min: number,
  max: number,
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}
