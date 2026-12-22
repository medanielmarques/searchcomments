"use client"

import { ArrowRight } from "lucide-react"
import { useState } from "react"
import { parseVideoId } from "@/lib/video-id"

export function VideoPicker({ onPick }: { onPick: (id: string) => void }) {
  const [value, setValue] = useState("")
  const [invalid, setInvalid] = useState(false)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const id = parseVideoId(value)
    if (id) onPick(id)
    else setInvalid(true)
  }

  function paste(event: React.ClipboardEvent) {
    const id = parseVideoId(event.clipboardData.getData("text"))
    if (!id) return
    event.preventDefault()
    onPick(id)
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 pb-40 sm:px-6">
      <h1 className="text-4xl leading-[1.24] font-semibold tracking-[-0.035em] text-balance sm:text-[3.25rem]">
        Find any <mark className="rounded-md px-1.5">comment</mark> on a YouTube
        video
      </h1>

      <form onSubmit={submit} className="mt-9" noValidate>
        <label htmlFor="video-url" className="text-sm text-muted">
          Paste a video link to start
        </label>
        <div className="mt-2 flex items-center rounded-2xl border border-line bg-surface p-1.5 pl-4 transition-colors focus-within:border-ink">
          <input
            id="video-url"
            type="url"
            inputMode="url"
            autoFocus
            autoComplete="off"
            placeholder="youtube.com/watch?v=…"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setInvalid(false)
            }}
            onPaste={paste}
            aria-invalid={invalid}
            aria-describedby="video-url-error"
            className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70"
          />
          <button
            type="submit"
            aria-label="Open video"
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-ink text-canvas transition-opacity hover:opacity-85"
          >
            <ArrowRight className="size-5" />
          </button>
        </div>
        <p
          id="video-url-error"
          role="alert"
          className="mt-2 min-h-5 text-sm text-danger"
        >
          {invalid &&
            "That doesn't look like a YouTube video link. Videos, Shorts and live streams all work."}
        </p>
      </form>
    </main>
  )
}
