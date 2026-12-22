import { handler, requireId, shouldUseSampleData } from "@/server/handler"
import { sampleComments } from "@/server/sample"
import { getComments } from "@/server/youtube"

export const GET = handler(300, async (params) => {
  const videoId = requireId(params, "videoId")
  const query = (params.get("q") ?? "").trim().slice(0, 200)
  const cursor = params.get("cursor") ?? undefined
  return shouldUseSampleData()
    ? sampleComments(query, cursor)
    : getComments(videoId, query, cursor)
})
