# TUTUGAME

A gamified mission board. Players join a shared room, deploy goals with a
penalty attached, complete them solo or as a duo, and climb a live leaderboard.

## Features

- Google sign-in through Supabase Auth
- Rooms shared by a code, synced in real time
- Difficulty-based points, optional time limits and ranks
- Duo missions that need the partner's confirmation
- Reactions, comments and six color themes
- Optional Discord activity log through a Supabase Edge Function

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, Framer Motion and Supabase.

## Getting started

Requires Node.js 22.12 or newer.

```bash
git clone https://github.com/red1gr/tutugame.git
cd tutugame
npm ci
cp .env.example .env
npm run dev
```

| Variable                 | Description                   |
| :----------------------- | :---------------------------- |
| `VITE_SUPABASE_URL`      | Supabase project URL          |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous (anon) key |

Enable the Google provider under Authentication in your Supabase project.

## Database

The app reads and writes one table, `quests`, with Realtime enabled. Its columns
match the `Quest` type in [`types.ts`](src/features/vault/types.ts).

The schema and Row Level Security policies are not part of this repository.
The anon key is public, so enable RLS and restrict who can update and delete
rows before exposing a deployment.

## Discord logging (optional)

The webhook URL is a server-side secret. Never put it in `.env`.

```bash
supabase secrets set DISCORD_WEBHOOK_URL="<webhook url>"
supabase functions deploy discord-log
```

## Scripts

| Command           | Description                        |
| :---------------- | :--------------------------------- |
| `npm run dev`     | Start the development server       |
| `npm run build`   | Type-check and build into `build/` |
| `npm run preview` | Serve the production build         |
| `npm test`        | Run unit tests                     |
| `npm run lint`    | Lint with ESLint                   |
| `npm run format`  | Check formatting with Prettier     |

## Project structure

```text
src/
  app.tsx                 Application shell
  features/vault/
    api/                  Supabase access
    domain/               Scoring and quest rules
    hooks/                React state and side effects
    components/           UI
    VaultPage.tsx         Screen composition
supabase/functions/       Edge Functions
```

## License

[Apache 2.0](LICENSE)
