"use client"

import { useSearchParams } from "next/navigation"
import { Comments } from "@/components/comments"
import { Header } from "@/components/header"
import { SearchBar } from "@/components/search-bar"
import { VideoPicker } from "@/components/video-picker"
import { VideoSummary } from "@/components/video-summary"
import { parseVideoId } from "@/lib/video-id"

/** The URL (`?v=<video>&q=<words>`) is the only app state, so links work. */
function navigate(videoId: string | null, query = "") {
  const params = new URLSearchParams()
  if (videoId) params.set("v", videoId)
  if (query) params.set("q", query)
  window.history.pushState(null, "", videoId ? `/?${params}` : "/")
  window.scrollTo(0, 0)
}

export function SearchApp() {
  const params = useSearchParams()
  const videoId = parseVideoId(params.get("v") ?? "")
  const query = params.get("q") ?? ""

  return (
    <div className="flex min-h-dvh flex-col">
      <Header onHome={() => navigate(null)} />
      {videoId ? (
        <main className="mx-auto w-full max-w-2xl px-4 pt-2 pb-24 sm:px-6">
          <VideoSummary videoId={videoId} onChange={() => navigate(null)} />
          <SearchBar
            query={query}
            onSearch={(next) => navigate(videoId, next)}
          />
          <Comments
            key={`${videoId} ${query}`}
            videoId={videoId}
            query={query}
            onClear={() => navigate(videoId)}
          />
        </main>
      ) : (
        <VideoPicker onPick={navigate} />
      )}
    </div>
  )
}
