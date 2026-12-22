export type TextPart = { text: string; match: boolean }

/** Lowercases and strips accents one UTF-16 unit at a time, so indexes line up. */
export function fold(text: string): string {
  return text
    .split("")
    .map((unit) => unit.normalize("NFD").charAt(0).toLowerCase().charAt(0))
    .join("")
}

/** Splits `text` into matching and non-matching parts for each word in `query`. */
export function splitMatches(text: string, query: string): TextPart[] {
  const words = fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))

  if (words.length === 0) return [{ text, match: false }]

  const parts: TextPart[] = []
  let end = 0
  for (const found of fold(text).matchAll(new RegExp(words.join("|"), "g"))) {
    if (found.index > end) {
      parts.push({ text: text.slice(end, found.index), match: false })
    }
    end = found.index + found[0].length
    parts.push({ text: text.slice(found.index, end), match: true })
  }
  if (end < text.length) parts.push({ text: text.slice(end), match: false })
  return parts
}
