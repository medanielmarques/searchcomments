export type Video = {
  id: string
  title: string
  channel: string
  thumbnail: string
  /** `null` when the channel hides the number or comments are turned off. */
  views: number | null
  likes: number | null
  comments: number | null
}

export type Comment = {
  id: string
  author: string
  avatar: string
  text: string
  publishedAt: string
  likes: number
  replyCount: number
  url: string
}

export type CommentPage = {
  comments: Comment[]
  nextCursor: string | null
}

export type VideoResponse = {
  video: Video
  /** True when the data is made up because no API key is configured in dev. */
  sample: boolean
}
