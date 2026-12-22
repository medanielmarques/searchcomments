import { Suspense } from "react"
import { SearchApp } from "@/components/search-app"

export default function Page() {
  return (
    <Suspense>
      <SearchApp />
    </Suspense>
  )
}
