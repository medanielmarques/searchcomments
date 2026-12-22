import assert from "node:assert/strict"
import { test } from "node:test"
import { formatCount, plural, timeAgo } from "../src/lib/format.ts"
import { splitMatches } from "../src/lib/highlight.ts"
import { parseVideoId } from "../src/lib/video-id.ts"

const ID = "dQw4w9WgXcQ"

test("parseVideoId reads every common link format", () => {
  for (const input of [
    ID,
    ` https://www.youtube.com/watch?v=${ID} `,
    `https://www.youtube.com/watch?list=PL123&v=${ID}&t=42s`,
    `youtube.com/watch?v=${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/live/${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
  ]) {
    assert.equal(parseVideoId(input), ID, input)
  }
})

test("parseVideoId rejects anything else", () => {
  for (const input of [
    "",
    "hello world",
    "https://www.youtube.com/@somechannelname",
    "https://www.youtube.com/watch?v=short",
    `https://example.com/watch?v=${ID}`,
  ]) {
    assert.equal(parseVideoId(input), null, input)
  }
})

const matches = (text: string, query: string) =>
  splitMatches(text, query)
    .filter((part) => part.match)
    .map((part) => part.text)

test("splitMatches handles regex characters, case and accents", () => {
  assert.deepEqual(matches("I use C++ daily", "c++"), ["C++"])
  assert.deepEqual(matches("what (exactly)?", "("), ["("])
  assert.deepEqual(matches("Que Música boa", "musica"), ["Música"])
  assert.deepEqual(matches("a song, songs", "songs song"), ["song", "songs"])
  assert.deepEqual(matches("anything", "  "), [])
})

test("splitMatches never loses or shifts text", () => {
  const text = "💎 İstanbul ação ﬁn 👕 song\nend"
  for (const query of ["song", "acao", "i", "👕", ""]) {
    const joined = splitMatches(text, query)
      .map((part) => part.text)
      .join("")
    assert.equal(joined, text, query)
  }
  assert.deepEqual(matches(text, "song"), ["song"])
})

test("format helpers", () => {
  const now = Date.parse("2026-01-10T12:00:00Z")
  assert.equal(formatCount(27_903), "27.9K")
  assert.equal(plural(1, "like"), "1 like")
  assert.equal(plural(0, "like"), "0 likes")
  assert.equal(timeAgo("2026-01-10T11:59:40Z", now), "just now")
  assert.equal(timeAgo("2026-01-10T09:00:00Z", now), "3 hours ago")
  assert.equal(timeAgo("2024-01-01T00:00:00Z", now), "2 years ago")
})
