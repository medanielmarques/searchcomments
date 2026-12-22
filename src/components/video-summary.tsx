"use client"

import { useQuery } from "@tanstack/react-query"
import { videoQuery } from "@/lib/api"
import { formatCount, plural } from "@/lib/format"

export function VideoSummary({
  videoId,
  onChange,
}: {
  videoId: string
  onChange: () => void
}) {
  const { data, error } = useQuery(videoQuery(videoId))

  if (error) {
    return (
      <div role="alert" className="py-3">
        <p className="font-medium">{error.message}</p>
        <button
          type="button"
          onClick={onChange}
          className="mt-1 text-sm text-muted underline underline-offset-4 hover:text-ink"
        >
          Try another video
        </button>
      </div>
    )
  }

  const video = data?.video
  const stats = video && [
    video.views !== null && `${formatCount(video.views)} views`,
    video.comments !== null && plural(video.comments, "comment"),
  ]

  return (
    <>
      {data?.sample && (
        <p className="mb-4 rounded-xl border border-dashed border-line px-4 py-2.5 text-sm text-muted">
          Showing sample data. Add <code>YOUTUBE_DATA_API_KEY</code> to{" "}
          <code>.env</code> to load real comments.
        </p>
      )}
      <section className="flex items-center gap-4" aria-busy={!video}>
        <div className="aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-line sm:w-36">
          {video?.thumbnail && (
            <img
              src={video.thumbnail}
              alt=""
              className="size-full object-cover"
            />
          )}
        </div>
        {video ? (
          <div className="min-w-0 flex-1">
            <h1 className="line-clamp-2 leading-snug font-semibold tracking-tight">
              <a
                href={`https://www.youtube.com/watch?v=${video.id}`}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-4 hover:underline"
              >
                {video.title}
              </a>
            </h1>
            <p className="mt-1 truncate text-sm text-muted">{video.channel}</p>
            <p className="text-sm text-muted">
              {stats?.filter(Boolean).join(", ")}
            </p>
          </div>
        ) : (
          <div className="flex-1 animate-pulse space-y-2.5">
            <div className="h-4 w-4/5 rounded bg-line" />
            <div className="h-3.5 w-2/5 rounded bg-line" />
          </div>
        )}
        <button
          type="button"
          onClick={onChange}
          className="h-9 shrink-0 rounded-full border border-line px-3.5 text-sm transition-colors hover:border-ink"
        >
          Change
        </button>
      </section>
    </>
  )
}
