const VIDEO_ID = /^[\w-]{11}$/
const ID_PATHS = new Set(["shorts", "embed", "live", "v"])

/** Reads the video id from any common YouTube link, or from a bare id. */
export function parseVideoId(input: string): string | null {
  const value = input.trim()
  if (VIDEO_ID.test(value)) return value

  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^(www|m|music)\./, "")
  const [first = "", second = ""] = url.pathname.split("/").filter(Boolean)

  let id: string | null = null
  if (host === "youtu.be") {
    id = first
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = ID_PATHS.has(first) ? second : url.searchParams.get("v")
  }

  return id && VIDEO_ID.test(id) ? id : null
}
