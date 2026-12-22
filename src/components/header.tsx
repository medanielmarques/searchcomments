"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

export function Header({ onHome }: { onHome: () => void }) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <header className="mx-auto flex h-16 w-full max-w-2xl items-center justify-between px-4 sm:px-6">
      <button
        type="button"
        onClick={onHome}
        className="rounded-md text-[15px] font-semibold tracking-tight"
      >
        search<mark className="ml-0.5">comments</mark>
      </button>
      <button
        type="button"
        aria-label="Switch between light and dark theme"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        className="-mr-2.5 grid size-10 place-items-center rounded-full text-muted transition-colors hover:text-ink"
      >
        <Moon className="size-[18px] dark:hidden" />
        <Sun className="hidden size-[18px] dark:block" />
      </button>
    </header>
  )
}
