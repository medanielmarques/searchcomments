# Search Comments

Paste a YouTube link and search through the video's comments. No sign-in.

**[search-comments.netlify.app](https://search-comments.netlify.app)**

- Works with regular links, Shorts, live streams, embeds and `youtu.be`
- Highlights matches, ignoring case and accents
- Opens replies in place
- Every search has its own link (`/?v=<video>&q=<words>`)

## Run it

```bash
pnpm install
pnpm dev
```

The app opens on port **3200**, or the next free port up to 3299. Set `PORT` to force one.

Without an API key, development shows sample data. For real comments, enable the
[YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com),
then copy `.env.example` to `.env` and fill in `YOUTUBE_DATA_API_KEY`.

## How it works

Next.js, React Query and Tailwind. There is no database: three small routes keep the
API key on the server and let the CDN cache answers.

| Route           | Returns                             | YouTube quota | Cache |
| --------------- | ----------------------------------- | ------------- | ----- |
| `/api/video`    | Title, channel, counts              | 1 unit        | 1 h   |
| `/api/comments` | Matching comments, 50 per page      | 1 unit        | 5 min |
| `/api/replies`  | Replies to one comment, 50 per page | 1 unit        | 5 min |

The default YouTube quota is 10,000 units per day.

Ideas for what comes next are in [docs/roadmap.md](docs/roadmap.md) (in Portuguese).
