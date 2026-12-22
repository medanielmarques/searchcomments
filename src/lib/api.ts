import {
  infiniteQueryOptions,
  queryOptions,
  type QueryKey,
} from "@tanstack/react-query"
import type { CommentPage, VideoResponse } from "@/lib/types"

async function get<T>(
  path: string,
  params: Record<string, string | null>,
  signal: AbortSignal,
): Promise<T> {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(params)) {
    if (value) query.set(name, value)
  }
  const response = await fetch(`/api/${path}?${query}`, { signal })
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(body?.error ?? "Something went wrong. Try again.")
  }
  return body as T
}

export const videoQuery = (id: string) =>
  queryOptions({
    queryKey: ["video", id],
    queryFn: ({ signal }) => get<VideoResponse>("video", { id }, signal),
  })

const pagedQuery = (
  path: string,
  queryKey: QueryKey,
  params: Record<string, string>,
) =>
  infiniteQueryOptions({
    queryKey,
    queryFn: ({ signal, pageParam }) =>
      get<CommentPage>(path, { ...params, cursor: pageParam }, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  })

export const commentsQuery = (videoId: string, q: string) =>
  pagedQuery("comments", ["comments", videoId, q], { videoId, q })

export const repliesQuery = (videoId: string, commentId: string) =>
  pagedQuery("replies", ["replies", commentId], { videoId, commentId })
