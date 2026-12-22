import { GeistSans } from "geist/font/sans"
import type { Metadata } from "next"
import { Providers } from "@/components/providers"
import "./globals.css"

const title = "Search Comments: find any comment on a YouTube video"
const description =
  "Paste a YouTube link and search through all of its comments. Free, no sign-in."

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={GeistSans.variable} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
