import { ApiError } from "@/server/api-error"
import { rateLimit } from "@/server/rate-limit"

/** Dev without an API key falls back to made-up data. Production never does. */
export const shouldUseSampleData = () =>
  process.env.NODE_ENV === "development" && !process.env.YOUTUBE_DATA_API_KEY

/** Wraps a GET route with rate limiting, CDN caching and error responses. */
export function handler<T>(
  cacheSeconds: number,
  getData: (params: URLSearchParams) => Promise<T>,
) {
  return async (request: Request) => {
    try {
      rateLimit(request)
      const data = await getData(new URL(request.url).searchParams)
      return Response.json(data, {
        headers: { "Cache-Control": `public, s-maxage=${cacheSeconds}` },
      })
    } catch (error) {
      if (!(error instanceof ApiError)) console.error(error)
      const { status, message } =
        error instanceof ApiError
          ? error
          : { status: 500, message: "Something went wrong. Try again." }
      return Response.json({ error: message }, { status })
    }
  }
}

/** Reads a required id parameter, rejecting anything that isn't id-shaped. */
export function requireId(params: URLSearchParams, name: string): string {
  const value = params.get(name) ?? ""
  if (!/^[\w.-]{1,128}$/.test(value)) {
    throw new ApiError(400, `Missing or invalid "${name}".`)
  }
  return value
}
