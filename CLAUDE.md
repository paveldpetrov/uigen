# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (Turbopack + node polyfills)
npm run build        # Production build
npm run lint         # ESLint
npm test             # Vitest unit tests (jsdom environment)
npm run setup        # First-time setup: install, prisma generate + migrate
npm run db:reset     # Reset SQLite database (--force)
```

Environment variable required for AI features: `ANTHROPIC_API_KEY`. Without it, the app falls back to a `MockLanguageModel`.

## Architecture

UIGen is an AI-powered React component generator. Users describe UI in a chat interface; the AI writes/edits files in a virtual file system; the result renders live in an iframe.

### Request Flow

1. User submits a prompt → `ChatContext` sends it to `POST /api/chat`
2. `/api/chat` calls Claude (Haiku 4.5 via Vercel AI SDK) with two tools:
   - `str_replace_editor` — create/read/modify files (view, create, str_replace, insert)
   - `file_manager` — rename/delete files
3. Tool call results stream back → `FileSystemContext` updates the in-memory virtual FS
4. `PreviewFrame` re-transpiles changed files and reloads the iframe

### Key Modules

- **`src/lib/file-system.ts`** — Virtual FS (Map-based, no disk I/O). Implements `createFile`, `createDirectory`, `deleteFile`, `readFile`, `rename`, serialize/deserialize.
- **`src/lib/contexts/`** — `ChatContext` (Vercel AI SDK `useChat`, message persistence) and `FileSystemContext` (bridges AI tool calls → FS updates → UI).
- **`src/lib/tools/`** — Zod schemas and handler implementations for `str_replace_editor` and `file_manager`.
- **`src/lib/transform/jsx-transformer.ts`** — Babel standalone transpiles JSX/TSX in-browser; generates blob URLs and an import map for `@/` aliases; entry point resolution order: `App.jsx → App.tsx → index.jsx → index.tsx`.
- **`src/lib/provider.ts`** — Selects `anthropic('claude-haiku-4-5')` or `MockLanguageModel` based on env.
- **`src/lib/prompts/`** — System prompts for code generation.
- **`src/lib/auth.ts`** — JWT sessions (jose, 7-day expiry) + bcrypt passwords.
- **`prisma/schema.prisma`** — SQLite; two models: `User` (email, password) and `Project` (name, messages JSON, data JSON). Reference this file anytime you need to understand the structure of data stored in the database.

### Persistence

- Authenticated users: chat messages saved as JSON in `Project.messages`; FS state serialized into `Project.data` on each `onFinish` callback.
- Anonymous users: work tracked in `localStorage` via `anon-work-tracker.ts`.

### UI Layout

`MainContent` uses `react-resizable-panels` with:
- Left panel: `ChatInterface`
- Right panel: toggle between `PreviewFrame` (live iframe) and code view (`FileTree` + `CodeEditor` via Monaco)

### Path Alias

`@/*` → `./src/*` (configured in `tsconfig.json` and Vitest).

## Code Style

Use comments sparingly. Only comment complex or non-obvious code.
