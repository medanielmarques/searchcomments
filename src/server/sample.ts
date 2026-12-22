// Made-up data so the UI can be developed without an API key.
import { fold } from "@/lib/highlight"
import type { Comment, CommentPage, Video } from "@/lib/types"

const PAGE_SIZE = 20

const TEXTS = [
  "What's the song at 3:42? I've been looking for it everywhere.",
  "The song is Night Drive by Paper Lanterns, it's in the description now.",
  "I came back a year later and this is still the clearest explanation on YouTube.",
  "Does anyone have a link to the keyboard on the desk?",
  "Link to the source code please! I want to try this with my own data.",
  "That thumbnail got me, but the video kept me here.",
  "I rewrote the example in C++ and it runs about four times faster. Happy to share it if people want.",
  "Que música é essa no final? Muito boa!",
  "Small correction: the source for the chart at 8:10 is from 2019, not 2021.\n\nEverything else checks out. Great work.",
  "Which product did you use to clean the lens? Mine always ends up with streaks.",
  "Watching this at 2am instead of sleeping. No regrets.",
  "Could you do a follow-up on the editing setup?",
]
const AUTHORS = [
  "@mira.films",
  "@tomasdev",
  "@quietkeys",
  "@anabeatriz",
  "@northlight",
  "@jo_records",
  "@pixelgarden",
]

function makeComment(index: number, prefix: string, replyCount = 0): Comment {
  const hoursAgo = 3 + index * index * 7
  return {
    id: `${prefix}-${index}`,
    author: AUTHORS[index % AUTHORS.length]!,
    avatar: "",
    text: TEXTS[index % TEXTS.length]!,
    publishedAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
    likes: Math.round(4200 / (index + 1)),
    replyCount,
    url: "https://www.youtube.com",
  }
}

function paginate(comments: Comment[], cursor?: string): CommentPage {
  const start = Number(cursor ?? 0) || 0
  const end = start + PAGE_SIZE
  return {
    comments: comments.slice(start, end),
    nextCursor: end < comments.length ? String(end) : null,
  }
}

export function sampleVideo(id: string): Video {
  return {
    id,
    title: "Building a tiny desk studio from scratch",
    channel: "Sample Channel",
    thumbnail: "",
    views: 636_041,
    likes: 27_903,
    comments: 60,
  }
}

export function sampleComments(query: string, cursor?: string): CommentPage {
  const words = fold(query).split(/\s+/).filter(Boolean)
  const all = Array.from({ length: 60 }, (_, index) =>
    makeComment(index, "sample", index % 3 === 0 ? 3 : 0),
  )
  return paginate(
    all.filter(({ text }) => words.every((word) => fold(text).includes(word))),
    cursor,
  )
}

export function sampleReplies(commentId: string): CommentPage {
  return paginate([1, 2, 3].map((index) => makeComment(index, commentId)))
}
