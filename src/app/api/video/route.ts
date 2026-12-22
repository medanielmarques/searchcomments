import { handler, requireId, shouldUseSampleData } from "@/server/handler"
import { sampleVideo } from "@/server/sample"
import { getVideo } from "@/server/youtube"
import type { VideoResponse } from "@/lib/types"

export const GET = handler<VideoResponse>(3600, async (params) => {
  const id = requireId(params, "id")
  return shouldUseSampleData()
    ? { video: sampleVideo(id), sample: true }
    : { video: await getVideo(id), sample: false }
})
