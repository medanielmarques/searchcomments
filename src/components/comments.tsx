"use client"

import { useInfiniteQuery } from "@tanstack/react-query"
import { ChevronDown, ExternalLink, ThumbsUp } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { commentsQuery, repliesQuery } from "@/lib/api"
import { formatCount, plural, timeAgo } from "@/lib/format"
import { splitMatches } from "@/lib/highlight"
import type { Comment } from "@/lib/types"

export function Comments({
  videoId,
  query,
  onClear,
}: {
  videoId: string
  query: string
  onClear: () => void
}) {
  const result = useInfiniteQuery(commentsQuery(videoId, query))
  const { data, error, isPending, hasNextPage, isFetchingNextPage } = result
  const { fetchNextPage, refetch } = result
  const comments = data?.pages.flatMap((page) => page.comments) ?? []

  if (isPending) return <CommentsSkeleton />

  if (error && comments.length === 0) {
    return (
      <Message title={error.message} action="Try again" onAction={refetch} />
    )
  }

  if (comments.length === 0) {
    return query ? (
      <Message
        title={`No comments match “${query}”`}
        hint="Try fewer words, or a different spelling."
        action="Show top comments"
        onAction={onClear}
      />
    ) : (
      <Message title="This video has no comments yet" />
    )
  }

  const count = `${comments.length}${hasNextPage ? "+" : ""}`

  return (
    <section className="mt-8">
      <h2 aria-live="polite" className="text-sm text-muted">
        {query
          ? `${count} ${comments.length === 1 ? "comment matches" : "comments match"} “${query}”`
          : "Top comments"}
      </h2>
      <ul className="mt-2 divide-y divide-line">
        {comments.map((comment) => (
          <li key={comment.id} className="py-6">
            <CommentItem comment={comment} query={query} videoId={videoId} />
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mb-3 text-center text-sm text-danger">
          {error.message}
        </p>
      )}
      {hasNextPage && (
        <LoadMore
          loading={isFetchingNextPage}
          auto={!error}
          onLoad={fetchNextPage}
        />
      )}
    </section>
  )
}

function CommentItem({
  comment,
  query,
  videoId,
}: {
  comment: Comment
  query: string
  videoId?: string
}) {
  const [showReplies, setShowReplies] = useState(false)

  return (
    <article className="flex gap-3.5">
      <Avatar comment={comment} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-medium break-all">{comment.author}</span>
          <time
            dateTime={comment.publishedAt}
            title={new Date(comment.publishedAt).toLocaleString()}
            className="text-muted"
          >
            {timeAgo(comment.publishedAt)}
          </time>
        </p>
        <p className="mt-1.5 leading-relaxed wrap-anywhere whitespace-pre-line">
          {splitMatches(comment.text, query).map((part, index) =>
            part.match ? <mark key={index}>{part.text}</mark> : part.text,
          )}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm text-muted">
          <span
            className="flex items-center gap-1.5 tabular-nums"
            title={plural(comment.likes, "like")}
          >
            <ThumbsUp className="size-3.5" aria-hidden />
            {formatCount(comment.likes)}
            <span className="sr-only">
              {comment.likes === 1 ? "like" : "likes"}
            </span>
          </span>
          {videoId && comment.replyCount > 0 && (
            <button
              type="button"
              aria-expanded={showReplies}
              onClick={() => setShowReplies(!showReplies)}
              className="flex h-9 items-center gap-1 transition-colors hover:text-ink"
            >
              {formatCount(comment.replyCount)}{" "}
              {comment.replyCount === 1 ? "reply" : "replies"}
              <ChevronDown
                className={`size-3.5 transition-transform ${showReplies ? "rotate-180" : ""}`}
                aria-hidden
              />
            </button>
          )}
          <a
            href={comment.url}
            target="_blank"
            rel="noreferrer"
            className="flex h-9 items-center gap-1.5 transition-colors hover:text-ink"
          >
            Open on YouTube
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </div>
        {showReplies && videoId && (
          <Replies videoId={videoId} commentId={comment.id} query={query} />
        )}
      </div>
    </article>
  )
}

function Replies({
  videoId,
  commentId,
  query,
}: {
  videoId: string
  commentId: string
  query: string
}) {
  const { data, error, isFetching, hasNextPage, fetchNextPage, refetch } =
    useInfiniteQuery(repliesQuery(videoId, commentId))
  const replies = data?.pages.flatMap((page) => page.comments) ?? []

  return (
    <div className="mt-3 space-y-5 border-l border-line pl-4 sm:pl-5">
      {replies.map((reply) => (
        <CommentItem key={reply.id} comment={reply} query={query} />
      ))}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      )}
      {isFetching ? (
        <p className="text-sm text-muted">Loading replies…</p>
      ) : (
        (hasNextPage || error) && (
          <button
            type="button"
            onClick={() => (data ? fetchNextPage() : refetch())}
            className="h-9 text-sm text-muted underline underline-offset-4 hover:text-ink"
          >
            {error ? "Try again" : "Show more replies"}
          </button>
        )
      )}
    </div>
  )
}

function Avatar({ comment }: { comment: Comment }) {
  const [failed, setFailed] = useState(false)
  const className = "size-9 shrink-0 rounded-full"

  if (!comment.avatar || failed) {
    return (
      <span
        aria-hidden
        className={`${className} grid place-items-center bg-line text-sm font-medium text-muted uppercase`}
      >
        {comment.author.replace("@", "").charAt(0)}
      </span>
    )
  }
  return (
    <img
      src={comment.avatar}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} bg-line`}
    />
  )
}

/** Loads the next page when scrolled near, and stays clickable as a fallback. */
function LoadMore({
  loading,
  auto,
  onLoad,
}: {
  loading: boolean
  auto: boolean
  onLoad: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!ref.current || loading || !auto) return
    const observer = new IntersectionObserver(
      ([entry]) => entry?.isIntersecting && onLoad(),
      { rootMargin: "400px" },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [loading, auto, onLoad])

  return (
    <button
      ref={ref}
      type="button"
      disabled={loading}
      onClick={() => onLoad()}
      className="mx-auto block h-10 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink disabled:text-muted"
    >
      {loading ? "Loading…" : "Load more"}
    </button>
  )
}

function Message({
  title,
  hint,
  action,
  onAction,
}: {
  title: string
  hint?: string
  action?: string
  onAction?: () => void
}) {
  return (
    <div role="status" className="py-20 text-center">
      <p className="font-medium text-balance">{title}</p>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      {action && (
        <button
          type="button"
          onClick={() => onAction?.()}
          className="mt-5 h-10 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink"
        >
          {action}
        </button>
      )}
    </div>
  )
}

function CommentsSkeleton() {
  return (
    <div className="mt-14 animate-pulse space-y-10" aria-label="Loading">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="flex gap-3.5">
          <div className="size-9 rounded-full bg-line" />
          <div className="flex-1 space-y-2.5 pt-1">
            <div className="h-3.5 w-1/4 rounded bg-line" />
            <div className="h-3.5 w-full rounded bg-line" />
            <div className="h-3.5 w-3/5 rounded bg-line" />
          </div>
        </div>
      ))}
    </div>
  )
}
