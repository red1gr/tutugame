<div align="center">

# TUTUGAME

**Turn goals into missions. Complete them, earn points, climb the leaderboard.**

[![CI](https://github.com/red1gr/tutugame/actions/workflows/ci.yml/badge.svg)](https://github.com/red1gr/tutugame/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

![Mission board with leaderboard](docs/board.png)

</div>

> **Status:** this project is no longer actively maintained. It stays public as
> a portfolio piece.

## Overview

TUTUGAME is a real-time mission board for small groups. Players join a room with
a shared code, set goals with a penalty attached, and complete them alone or
with a partner.

## Features

- **Shared rooms** synced in real time
- **Points and ranks** based on difficulty, from Recruit to Legend
- **Duo missions** that need the partner's confirmation
- **Timed missions** that move to the archive when they expire
- **Reactions and comments** on every mission
- **Six color themes**, remembered between visits
- **Discord activity log** that keeps the webhook on the server

## Tech stack

| Area     | Tools                                     |
| :------- | :---------------------------------------- |
| Frontend | React 19, TypeScript, Vite                |
| Styling  | Tailwind CSS                              |
| Backend  | Supabase (Auth, Postgres, Realtime, Edge) |
| Quality  | ESLint, Prettier, Vitest, GitHub Actions  |

## Architecture

```mermaid
flowchart LR
  UI[Components] --> Hooks
  Hooks --> Domain[Domain rules]
  Hooks --> API[API layer]
  API --> Supabase[(Supabase)]
  API --> Edge[Edge Function] --> Discord
```

```text
src/features/vault/
  api/          Supabase and demo data sources
  domain/       Scoring, ranks and board rules (unit tested)
  hooks/        State and side effects
  components/   Presentation
```

## Try it without a backend

```bash
npm ci
npm run dev
```

Open `http://localhost:5173/?demo`. The demo keeps its data in your browser.

## Running locally

Requires Node.js 22.12+ and a Supabase project with Google sign-in enabled.

```bash
git clone https://github.com/red1gr/tutugame.git
cd tutugame
npm ci
cp .env.example .env   # add your project URL and anon key
npm run dev
```

The database setup is in [`supabase/schema.sql`](supabase/schema.sql), and its
security rules are tested. Only the creator can edit or delete a mission, and
players can only claim in their own name. Known limits: rooms are not private,
reactions and comments can be overwritten, and players are matched by display
name, which they can change.

For the optional Discord log:

```bash
supabase secrets set DISCORD_WEBHOOK_URL="<webhook url>"
supabase functions deploy discord-log
```

## Scripts

| Command          | Description          |
| :--------------- | :------------------- |
| `npm run dev`    | Development server   |
| `npm run build`  | Type-check and build |
| `npm test`       | Unit tests           |
| `npm run lint`   | ESLint               |
| `npm run format` | Prettier check       |

<details>
<summary>Sign-in screen</summary>

![Sign-in screen](docs/login.png)

</details>

<sub>Screenshots use demo data.</sub>

## License

[Apache 2.0](LICENSE)
