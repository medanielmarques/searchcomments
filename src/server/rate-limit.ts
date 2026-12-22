import { ApiError } from "@/server/api-error"

const WINDOW_MS = 10_000
const MAX_REQUESTS = 30
const MAX_TRACKED = 10_000

const hits = new Map<string, { count: number; resetAt: number }>()

/**
 * Best-effort limit that lives in this server instance's memory. It stops a
 * single client from burning the YouTube quota without needing a database.
 */
export function rateLimit(request: Request) {
  // Set by Netlify, so clients can't fake it. Absent in local development.
  const ip = request.headers.get("x-nf-client-connection-ip")
  if (!ip) return

  const now = Date.now()
  if (hits.size > MAX_TRACKED) hits.clear()

  const entry = hits.get(ip)
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return
  }
  entry.count++
  if (entry.count > MAX_REQUESTS) {
    throw new ApiError(429, "Too many requests. Wait a few seconds.")
  }
}
