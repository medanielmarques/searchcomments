"use client"

import { Search, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

const SUGGESTIONS = ["song", "link", "source", "product", "thumbnail"]

export function SearchBar({
  query,
  onSearch,
}: {
  query: string
  onSearch: (query: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState(query)

  // Follow the URL when it changes from outside (suggestions, back button).
  const [lastQuery, setLastQuery] = useState(query)
  if (query !== lastQuery) {
    setLastQuery(query)
    setDraft(query)
  }

  useEffect(() => {
    inputRef.current?.focus()

    function focusOnSlash(event: KeyboardEvent) {
      if (event.key !== "/" || event.target instanceof HTMLInputElement) return
      event.preventDefault()
      inputRef.current?.select()
    }
    window.addEventListener("keydown", focusOnSlash)
    return () => window.removeEventListener("keydown", focusOnSlash)
  }, [])

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 mt-4 bg-canvas px-4 py-3 sm:-mx-6 sm:px-6">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            onSearch(draft.trim())
          }}
          className="flex h-13 items-center rounded-2xl border border-line bg-surface pr-1.5 pl-4 transition-colors focus-within:border-ink"
        >
          <Search className="size-[18px] shrink-0 text-muted" />
          <input
            ref={inputRef}
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search the comments"
            placeholder="Search the comments"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted"
          />
          {draft && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setDraft("")
                if (query) onSearch("")
                inputRef.current?.focus()
              }}
              className="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:text-ink"
            >
              <X className="size-[18px]" />
            </button>
          )}
          <button
            type="submit"
            className="h-10 shrink-0 rounded-xl bg-ink px-4 text-sm font-medium text-canvas transition-opacity hover:opacity-85"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Quick searches">
        {SUGGESTIONS.map((word) => {
          const active = query.toLowerCase() === word
          return (
            <button
              key={word}
              type="button"
              aria-pressed={active}
              onClick={() => onSearch(active ? "" : word)}
              className="h-9 rounded-full border border-line px-3.5 text-sm text-muted transition-colors hover:border-ink hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-canvas"
            >
              {word}
            </button>
          )
        })}
      </div>
    </>
  )
}
