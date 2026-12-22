import { handler, requireId, shouldUseSampleData } from "@/server/handler"
import { sampleReplies } from "@/server/sample"
import { getReplies } from "@/server/youtube"

export const GET = handler(300, async (params) => {
  const videoId = requireId(params, "videoId")
  const commentId = requireId(params, "commentId")
  const cursor = params.get("cursor") ?? undefined
  return shouldUseSampleData()
    ? sampleReplies(commentId)
    : getReplies(videoId, commentId, cursor)
})
