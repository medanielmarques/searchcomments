import { ApiError } from "@/server/api-error"
import type { Comment, CommentPage, Video } from "@/lib/types"

const API_URL = "https://www.googleapis.com/youtube/v3"

// Only the fields we read. YouTube sends counts as strings on videos.
type CommentResource = {
  id: string
  snippet: {
    authorDisplayName: string
    authorProfileImageUrl: string
    textDisplay: string
    publishedAt: string
    likeCount: number
  }
}
type ThreadResource = {
  snippet: { topLevelComment: CommentResource; totalReplyCount: number }
}
type VideoResource = {
  id: string
  snippet: {
    title: string
    channelTitle: string
    thumbnails: Record<string, { url: string } | undefined>
  }
  statistics: { viewCount?: string; likeCount?: string; commentCount?: string }
}
type ListResponse<T> = { items?: T[]; nextPageToken?: string }

const ERRORS: Record<string, [status: number, message: string]> = {
  commentsDisabled: [403, "Comments are turned off for this video."],
  videoNotFound: [404, "We couldn't find that video. It may be private."],
  commentNotFound: [404, "That comment no longer exists."],
  parentCommentNotFound: [404, "That comment no longer exists."],
  quotaExceeded: [
    503,
    "Today's YouTube quota is used up. It resets at midnight Pacific Time.",
  ],
}

async function list<T>(
  resource: string,
  params: Record<string, string | undefined>,
): Promise<ListResponse<T>> {
  const key = process.env.YOUTUBE_DATA_API_KEY
  if (!key) {
    throw new ApiError(503, "The server is missing its YouTube API key.")
  }

  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(params)) {
    if (value) query.set(name, value)
  }

  const response = await fetch(`${API_URL}/${resource}?${query}`, {
    headers: { "X-Goog-Api-Key": key },
    signal: AbortSignal.timeout(10_000),
  })
  if (response.ok) return (await response.json()) as ListResponse<T>

  const body = (await response.json().catch(() => null)) as {
    error?: { message?: string; errors?: { reason?: string }[] }
  } | null
  const reason = body?.error?.errors?.[0]?.reason ?? "unknown"
  console.error(`YouTube ${resource} failed:`, response.status, reason)

  const [status, message] = ERRORS[reason] ?? [
    502,
    "YouTube didn't answer as expected. Try again in a moment.",
  ]
  throw new ApiError(status, message)
}

const toNumber = (value?: string) => (value === undefined ? null : +value)

function toComment(
  { id, snippet }: CommentResource,
  videoId: string,
  replyCount = 0,
): Comment {
  return {
    id,
    author: snippet.authorDisplayName,
    avatar: snippet.authorProfileImageUrl,
    text: snippet.textDisplay,
    publishedAt: snippet.publishedAt,
    likes: snippet.likeCount,
    replyCount,
    url: `https://www.youtube.com/watch?v=${videoId}&lc=${id}`,
  }
}

export async function getVideo(id: string): Promise<Video> {
  const { items } = await list<VideoResource>("videos", {
    part: "snippet,statistics",
    id,
  })
  const video = items?.[0]
  if (!video) throw new ApiError(...ERRORS.videoNotFound!)

  const { snippet, statistics } = video
  return {
    id,
    title: snippet.title,
    channel: snippet.channelTitle,
    thumbnail:
      (snippet.thumbnails.medium ?? snippet.thumbnails.default)?.url ?? "",
    views: toNumber(statistics.viewCount),
    likes: toNumber(statistics.likeCount),
    comments: toNumber(statistics.commentCount),
  }
}

export async function getComments(
  videoId: string,
  query: string,
  cursor?: string,
): Promise<CommentPage> {
  const page = await list<ThreadResource>("commentThreads", {
    part: "snippet",
    videoId,
    textFormat: "plainText",
    maxResults: "50",
    pageToken: cursor,
    // YouTube rejects order=relevance together with searchTerms.
    ...(query ? { searchTerms: query } : { order: "relevance" }),
  })
  return {
    comments: (page.items ?? []).map(({ snippet }) =>
      toComment(snippet.topLevelComment, videoId, snippet.totalReplyCount),
    ),
    nextCursor: page.nextPageToken ?? null,
  }
}

export async function getReplies(
  videoId: string,
  commentId: string,
  cursor?: string,
): Promise<CommentPage> {
  const page = await list<CommentResource>("comments", {
    part: "snippet",
    parentId: commentId,
    textFormat: "plainText",
    maxResults: "50",
    pageToken: cursor,
  })
  return {
    comments: (page.items ?? []).map((item) => toComment(item, videoId)),
    nextCursor: page.nextPageToken ?? null,
  }
}
