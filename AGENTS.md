# Working on this repo

A small side project: search the comments of a YouTube video. Prefer less code and
fewer dependencies. See `README.md` for setup and the API routes.

## Commands

- `pnpm dev`: first free port from 3200. Never use port 3000, other projects need it.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`: run all four before finishing.
- `pnpm format`

## Layout

- `src/app/api/*/route.ts`: thin routes built with `handler()` from `src/server/handler.ts`
- `src/server/youtube.ts`: the only file that talks to YouTube
- `src/server/sample.ts`: made-up data, used only in dev without an API key
- `src/lib`: pure helpers and types shared by client and server
- `src/components`: UI, with `search-app.tsx` as the root

## Rules

- The URL (`v` and `q`) is the app state. Don't add a store.
- Every YouTube call spends quota. Don't refetch automatically or search per keystroke.
- YouTube rejects `order=relevance` together with `searchTerms`.
- Throw `ApiError` for messages the user should see. Other errors become a generic 500.
- Colors are tokens in `src/app/globals.css`. Yellow (`mark`) is only for matched text and
  the brand highlight. Check light, dark and mobile.
- No database until a feature needs one. See `docs/roadmap.md`.
- Netlify deploys every push to `main` to https://search-comments.netlify.app. `.nvmrc` sets
  its Node version.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
